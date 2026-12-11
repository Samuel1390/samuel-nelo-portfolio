import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

function readRepoFile(relPath) {
  return fs.readFileSync(path.join(ROOT_DIR, relPath), "utf8");
}

function repoExists(relPath) {
  return fs.existsSync(path.join(ROOT_DIR, relPath));
}

function walkFiles(dirPath, options = {}) {
  const { ignoreDirs = new Set(["node_modules", ".git", ".next", "out"]) } =
    options;
  const results = [];
  if (!fs.existsSync(dirPath)) return results;

  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    if (ignoreDirs.has(entry.name)) continue;
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath, options));
    } else {
      results.push(fullPath);
    }
  }
  return results;
}

function stripJsComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
}

// ============================================================================
// R1: Security — app/utils/sendEmail.js, next.config.mjs, .env.example
// ============================================================================

test("R1: sendEmail.js validates inputs, escapes HTML, enforces honeypot & env config, and masks internal errors", async (t) => {
  const { default: sendEmail } = await import("../app/utils/sendEmail.js");

  const originalFetch = globalThis.fetch;
  const originalEndpoint = process.env.FORMSPREE_ENDPOINT;

  t.after(() => {
    globalThis.fetch = originalFetch;
    if (originalEndpoint === undefined) {
      delete process.env.FORMSPREE_ENDPOINT;
    } else {
      process.env.FORMSPREE_ENDPOINT = originalEndpoint;
    }
  });

  const MOCK_ENDPOINT = "https://example.invalid/f/mock-endpoint";

  await t.test("accepts valid English and Spanish submissions and calls fetch once", async () => {
    for (const lang of ["english", "spanish"]) {
      let fetchCalls = 0;
      let capturedUrl = null;
      let capturedInit = null;

      process.env.FORMSPREE_ENDPOINT = MOCK_ENDPOINT;
      globalThis.fetch = async (url, init) => {
        fetchCalls += 1;
        capturedUrl = url;
        capturedInit = init;
        return {
          ok: true,
          status: 200,
          json: async () => ({ ok: true }),
        };
      };

      const res = await sendEmail("visitor@example.com", "Hello there!", lang, "");
      assert.equal(fetchCalls, 1);
      assert.equal(capturedUrl, MOCK_ENDPOINT);
      assert.equal(capturedInit.method, "POST");
      assert.equal(res.status, 200);
      assert.equal(typeof res.message, "string");
      assert.ok(res.message.length > 0);
    }
  });

  await t.test("rejects invalid or header-injected emails without calling fetch", async () => {
    process.env.FORMSPREE_ENDPOINT = MOCK_ENDPOINT;
    let fetchCalls = 0;
    globalThis.fetch = async () => {
      fetchCalls += 1;
      return { ok: true, status: 200, json: async () => ({}) };
    };

    const badEmails = [
      "",
      "   ",
      "bad-email",
      "a@b",
      "a@b.c",
      "a@b.com\nCc:evil@example.com",
      "a@b.com\r\nBcc:evil@example.com",
      "a\r@b.com",
      `${"a".repeat(250)}@example.com`,
      null,
      123,
    ];

    for (const bad of badEmails) {
      const res = await sendEmail(bad, "Valid message body", "english", "");
      assert.equal(res.status, 400, `Expected 400 for email=${String(bad)}`);
      assert.equal(fetchCalls, 0);
    }
  });

  await t.test("rejects empty, non-string, or oversized messages without calling fetch", async () => {
    process.env.FORMSPREE_ENDPOINT = MOCK_ENDPOINT;
    let fetchCalls = 0;
    globalThis.fetch = async () => {
      fetchCalls += 1;
      return { ok: true, status: 200, json: async () => ({}) };
    };

    const badMessages = ["", "   \n\t ", null, 42, "x".repeat(5001)];
    for (const msg of badMessages) {
      const res = await sendEmail("user@example.com", msg, "spanish", "");
      assert.equal(res.status, 400);
      assert.equal(fetchCalls, 0);
    }
  });

  await t.test("rejects invalid language values without calling fetch", async () => {
    process.env.FORMSPREE_ENDPOINT = MOCK_ENDPOINT;
    let fetchCalls = 0;
    globalThis.fetch = async () => {
      fetchCalls += 1;
      return { ok: true, status: 200, json: async () => ({}) };
    };

    for (const badLang of ["french", "", null, undefined, 123]) {
      const res = await sendEmail("user@example.com", "Hello", badLang, "");
      assert.equal(res.status, 400);
      assert.equal(fetchCalls, 0);
    }
  });

  await t.test("rejects non-empty or non-string honeypot without calling fetch", async () => {
    process.env.FORMSPREE_ENDPOINT = MOCK_ENDPOINT;
    let fetchCalls = 0;
    globalThis.fetch = async () => {
      fetchCalls += 1;
      return { ok: true, status: 200, json: async () => ({}) };
    };

    for (const hp of ["https://spam.example", "bot", 123, {}]) {
      const res = await sendEmail("user@example.com", "Hello", "english", hp);
      assert.equal(res.status, 400);
      assert.equal(fetchCalls, 0);
    }
  });

  await t.test("escapes HTML/XSS characters in html_format payload", async () => {
    process.env.FORMSPREE_ENDPOINT = MOCK_ENDPOINT;
    let capturedBody = null;
    globalThis.fetch = async (_url, init) => {
      capturedBody = JSON.parse(init.body);
      return { ok: true, status: 200, json: async () => ({}) };
    };

    const xssPayload =
      `<script>alert(1)</script><img src=x onerror="y"> & 'quote'\nLine2`;
    const res = await sendEmail(
      "user@example.com",
      xssPayload,
      "english",
      "",
    );
    assert.equal(res.status, 200);
    assert.ok(capturedBody);

    if ("html_format" in capturedBody) {
      const html = capturedBody.html_format;
      assert.ok(!html.includes("<script>"), "Raw <script> tag must be escaped");
      assert.ok(!html.includes("<img "), "Raw <img> tag must be escaped");
      assert.ok(html.includes("&lt;script&gt;"), "Expected escaped &lt;script&gt;");
      assert.ok(html.includes("&amp;"), "Expected escaped &amp;");
      assert.ok(html.includes("&quot;"), "Expected escaped &quot;");
      assert.ok(
        html.includes("&#39;") || html.includes("&#x27;"),
        "Expected escaped single quote",
      );
      assert.ok(html.includes("<br>"), "Expected newline converted after escaping");
    }
  });

  await t.test("returns generic 500 when FORMSPREE_ENDPOINT is missing or non-HTTPS", async () => {
    let fetchCalls = 0;
    globalThis.fetch = async () => {
      fetchCalls += 1;
      return { ok: true, status: 200, json: async () => ({}) };
    };

    for (const badEndpoint of [undefined, "", "http://example.invalid/f/x", "not-a-url"]) {
      if (badEndpoint === undefined) {
        delete process.env.FORMSPREE_ENDPOINT;
      } else {
        process.env.FORMSPREE_ENDPOINT = badEndpoint;
      }

      const res = await sendEmail("user@example.com", "Hello", "english", "");
      assert.equal(res.status, 500);
      assert.equal(fetchCalls, 0);
      assert.ok(!res.message.includes("FORMSPREE_ENDPOINT"));
      assert.ok(!res.message.includes("example.invalid"));
    }
  });

  await t.test("masks internal error details when fetch throws or returns non-ok", async () => {
    process.env.FORMSPREE_ENDPOINT = MOCK_ENDPOINT;
    globalThis.fetch = async () => {
      throw new Error("secret-internal-url-leaked");
    };

    const rejectedRes = await sendEmail(
      "user@example.com",
      "Hello",
      "english",
      "",
    );
    assert.equal(rejectedRes.status, 500);
    assert.ok(!rejectedRes.message.includes("secret-internal-url-leaked"));

    globalThis.fetch = async () => ({
      ok: false,
      status: 502,
      json: async () => ({ error: "upstream-secret-detail" }),
    });
    const nonOkRes = await sendEmail("user@example.com", "Hello", "spanish", "");
    assert.ok(nonOkRes.status >= 400);
    assert.ok(!nonOkRes.message.includes("upstream-secret-detail"));
  });

  await t.test("sendEmail.js contains no hardcoded Formspree URL", () => {
    const src = readRepoFile("app/utils/sendEmail.js");
    assert.ok(!/https?:\/\/formspree\.io\/f\//i.test(src));
  });
});

test("R1 & R4: next.config.mjs defines security headers and immutable /models cache headers", async (t) => {
  const originalEnv = process.env.NODE_ENV;
  t.after(() => {
    process.env.NODE_ENV = originalEnv;
  });

  process.env.NODE_ENV = "production";
  const { default: prodConfig } = await import(
    `../next.config.mjs?prod=${Date.now()}`
  );

  assert.equal(typeof prodConfig.headers, "function");
  const rules = await prodConfig.headers();
  assert.ok(Array.isArray(rules) && rules.length >= 2);

  const globalRule = rules.find((r) => r.source === "/(.*)");
  assert.ok(globalRule, "Expected global '/(.*)' headers rule");

  const headerMap = Object.fromEntries(
    globalRule.headers.map((h) => [h.key.toLowerCase(), h.value]),
  );

  const csp = headerMap["content-security-policy"];
  assert.ok(csp, "Expected Content-Security-Policy header");
  assert.ok(csp.includes("default-src 'self'"));
  assert.ok(csp.includes("https://www.gstatic.com"));
  assert.ok(csp.includes("https://avatars.githubusercontent.com"));
  assert.ok(csp.includes("'wasm-unsafe-eval'"));
  assert.ok(csp.includes("object-src 'none'"));
  assert.ok(csp.includes("frame-ancestors 'none'"));
  assert.ok(
    !csp.includes("'unsafe-eval'"),
    "Production CSP must not include 'unsafe-eval'",
  );

  assert.equal(headerMap["x-frame-options"], "DENY");
  assert.equal(headerMap["x-content-type-options"], "nosniff");
  assert.equal(headerMap["referrer-policy"], "strict-origin-when-cross-origin");
  assert.ok(headerMap["permissions-policy"]);
  assert.ok(headerMap["permissions-policy"].includes("camera=()"));
  assert.ok(headerMap["permissions-policy"].includes("microphone=()"));
  assert.ok(headerMap["permissions-policy"].includes("geolocation=()"));

  const modelsRule = rules.find((r) => r.source === "/models/:path*");
  assert.ok(modelsRule, "Expected '/models/:path*' cache rule");
  const modelsHeaders = Object.fromEntries(
    modelsRule.headers.map((h) => [h.key.toLowerCase(), h.value]),
  );
  assert.equal(
    modelsHeaders["cache-control"],
    "public, max-age=31536000, immutable",
  );
});

test("R1: .env.example and .gitignore document env vars without secrets", () => {
  assert.ok(repoExists(".env.example"), "Expected .env.example to exist");
  const envExample = readRepoFile(".env.example");
  assert.ok(envExample.includes("FORMSPREE_ENDPOINT"));
  assert.ok(envExample.includes("RESEND_API_KEY"));
  const formspreeMatch = envExample.match(/^FORMSPREE_ENDPOINT=(.*)$/m);
  assert.ok(formspreeMatch, "Expected FORMSPREE_ENDPOINT in .env.example");
  const formspreeVal = formspreeMatch[1].trim();
  assert.ok(
    formspreeVal === "" ||
      /your[_-]?form|placeholder|example|<.+>/i.test(formspreeVal),
    `Expected placeholder or empty FORMSPREE_ENDPOINT in .env.example, got ${formspreeVal}`,
  );
  const resendMatch = envExample.match(/^RESEND_API_KEY=(.*)$/m);
  assert.ok(resendMatch, "Expected RESEND_API_KEY in .env.example");
  assert.ok(
    resendMatch[1].trim() === "" || /your[_-]|placeholder/i.test(resendMatch[1]),
    "Expected empty or placeholder RESEND_API_KEY in .env.example",
  );

  const gitignore = readRepoFile(".gitignore");
  assert.match(gitignore, /!\.env\.example/);
});

// ============================================================================
// R2: 3D Models (< 1.5 MB), Dead Asset Removal, Conditional Dynamic Loading
// ============================================================================

test("R2: public/models/*.glb total size < 1.5 MB, game_room.glb removed, all useGLTF paths valid", () => {
  const modelsDir = path.join(ROOT_DIR, "public", "models");
  assert.ok(fs.existsSync(modelsDir));
  assert.ok(
    !fs.existsSync(path.join(modelsDir, "game_room.glb")),
    "Unused game_room.glb must be deleted",
  );

  const glbFiles = fs
    .readdirSync(modelsDir)
    .filter((f) => f.toLowerCase().endsWith(".glb"));
  assert.ok(glbFiles.length > 0, "Expected at least one .glb model");

  const totalBytes = glbFiles.reduce(
    (sum, file) => sum + fs.statSync(path.join(modelsDir, file)).size,
    0,
  );
  assert.ok(
    totalBytes < 1_572_864,
    `Expected total public/models/*.glb < 1,572,864 bytes, got ${totalBytes}`,
  );

  // Verify every useGLTF(...) and useGLTF.preload(...) points to an existing file in public/
  const codeFiles = [
    ...walkFiles(path.join(ROOT_DIR, "app")),
    ...walkFiles(path.join(ROOT_DIR, "components")),
  ].filter((f) => /\.(js|jsx|ts|tsx)$/.test(f));

  const gltfCallRe = /useGLTF(?:\.preload)?\(\s*["']([^"']+)["']\s*\)/g;
  let foundCalls = 0;

  for (const file of codeFiles) {
    const content = stripJsComments(fs.readFileSync(file, "utf8"));
    for (const match of content.matchAll(gltfCallRe)) {
      foundCalls += 1;
      const assetPath = match[1];
      assert.ok(
        assetPath.startsWith("/models/"),
        `Expected ${assetPath} in ${path.relative(ROOT_DIR, file)} to start with /models/`,
      );
      const diskPath = path.join(ROOT_DIR, "public", assetPath.slice(1));
      assert.ok(
        fs.existsSync(diskPath),
        `Missing 3D model referenced in ${path.relative(ROOT_DIR, file)}: ${assetPath}`,
      );
    }
  }
  assert.ok(foundCalls >= 5, "Expected active useGLTF/preload calls");
});

test("R2: Top.jsx and Achivements.jsx gate 3D canvases with dynamic ssr:false and useSyncExternalStore", () => {
  const topSrc = readRepoFile("app/components/top/Top.jsx");
  assert.match(topSrc, /^["']use client["'];/m);
  assert.ok(!/import\s+GameRoom3D\s+from/.test(topSrc));
  assert.match(topSrc, /dynamic\s*\(\s*\(\)\s*=>\s*import\([^)]+GameRoom3D/);
  assert.match(topSrc, /ssr:\s*false/);
  assert.match(topSrc, /useSyncExternalStore/);
  assert.match(topSrc, /960px/);

  const achSrc = readRepoFile("app/components/aboutMe/Achivements.jsx");
  assert.match(achSrc, /^["']use client["'];/m);
  assert.match(achSrc, /dynamic\s*\(/);
  assert.match(achSrc, /ssr:\s*false/);
  assert.match(achSrc, /useSyncExternalStore/);
  assert.match(achSrc, /890px/);
  assert.ok(
    !/from\s+["'][^"']*GameRoom3D["']/.test(achSrc),
    "Achivements.jsx must not import GameRoom3D directly",
  );
  assert.match(
    achSrc,
    /<Achievements\b[^>]*language=\{language\}/,
    "Fallback Achievements must receive language={language}",
  );

  // Check Canvas frameloop="demand" and Suspense inside Canvas
  const canvasSource = repoExists("app/components/aboutMe/AchievementsCanvas.jsx")
    ? readRepoFile("app/components/aboutMe/AchievementsCanvas.jsx")
    : achSrc;
  assert.match(canvasSource, /<Canvas[^>]*frameloop=["']demand["']/);

  const canvasStart = canvasSource.search(/<Canvas\b/);
  const canvasEnd = canvasSource.lastIndexOf("</Canvas>");
  assert.ok(canvasStart !== -1 && canvasEnd > canvasStart);
  const insideCanvas = canvasSource.slice(canvasStart, canvasEnd);
  assert.match(insideCanvas, /<(?:React\.)?Suspense\b/);

  const kbSrc = readRepoFile("app/components/aboutMe/Mechanical_keyboard.js");
  assert.match(kbSrc, /export\s+default\s+function\s+Model/);
  assert.match(kbSrc, /invalidate\(/);
});

// ============================================================================
// R3: Images, CSS/GPU & Bundle Cleanup
// ============================================================================

test("R3: Images migrated to next/image and local assets; no external image URLs remain", () => {
  const projectsJsx = readRepoFile("app/components/Projects.jsx");
  assert.match(projectsJsx, /import\s+Image\s+from\s+["']next\/image["']/);
  assert.match(projectsJsx, /<Image\b/);
  assert.ok(!/<img\b/.test(projectsJsx), "Projects.jsx must not use raw <img>");
  assert.ok(
    !/<picture\b/.test(projectsJsx),
    "Projects.jsx must not wrap images in <picture>",
  );

  const profileCss = readRepoFile(
    "app/components/top/right-side/ProfilePicture.css",
  );
  const profileUrls = [...profileCss.matchAll(/url\(([^)]+)\)/g)].map((m) =>
    m[1].replace(/["']/g, "").trim(),
  );
  assert.ok(profileUrls.length >= 2);
  for (const url of profileUrls) {
    assert.ok(
      url.endsWith(".webp"),
      `Expected WebP image in ProfilePicture.css, got ${url}`,
    );
    assert.ok(
      repoExists(path.join("public", url.replace(/^\//, ""))),
      `Missing profile picture asset: ${url}`,
    );
  }

  const aboutCss = readRepoFile("app/components/aboutMe/AboutMe.css");
  assert.ok(
    !/depositphotos\.com/i.test(aboutCss),
    "AboutMe.css must not reference depositphotos.com",
  );
  for (const match of aboutCss.matchAll(/url\(([^)]+)\)/g)) {
    const u = match[1].replace(/["']/g, "").trim();
    if (u.startsWith("/")) {
      assert.ok(
        repoExists(path.join("public", u.replace(/^\//, ""))),
        `Missing AboutMe.css asset: ${u}`,
      );
    }
  }

  const projectsData = stripJsComments(readRepoFile("app/projects.js"));
  assert.ok(
    !/https?:\/\/github\.com\/[^\s"']+\?raw=true/i.test(projectsData),
    "app/projects.js must not reference external GitHub raw image URLs",
  );
  for (const match of projectsData.matchAll(/image:\s*["']([^"']+)["']/g)) {
    const imgPath = match[1];
    assert.ok(
      imgPath.startsWith("/"),
      `Expected local image path in app/projects.js, got ${imgPath}`,
    );
    assert.ok(
      repoExists(path.join("public", imgPath.replace(/^\//, ""))),
      `Missing project image asset: ${imgPath}`,
    );
  }
});

test("R3: mesh-gradient.tsx removes blur() & feTurbulence and supports prefers-reduced-motion", () => {
  const meshSrc = readRepoFile("components/ui/mesh-gradient.tsx");
  assert.match(meshSrc, /export\s+function\s+MeshGradientBackground/);
  assert.match(meshSrc, /export\s+default\s+function\s+MeshGradientBackgroundDemo/);
  assert.ok(!/blur\s*\(/i.test(meshSrc), "mesh-gradient.tsx must not use blur()");
  assert.ok(
    !/feTurbulence/i.test(meshSrc),
    "mesh-gradient.tsx must not use feTurbulence",
  );
  assert.match(meshSrc, /prefers-reduced-motion/);
});

test("R3: Dynamic sweetalert2 import, unified lucide-react icons, cleaned deps and dead files", () => {
  const contactSrc = readRepoFile(
    "app/components/top/left-side/ContactForm.jsx",
  );
  assert.ok(
    !/^\s*import\s+Swal\s+from\s+["']sweetalert2["']/m.test(contactSrc),
    "sweetalert2 must not be statically imported",
  );
  assert.match(contactSrc, /import\(\s*["']sweetalert2["']\s*\)/);

  const pkg = JSON.parse(readRepoFile("package.json"));
  const allDeps = { ...pkg.dependencies, ...pkg.devDependencies };
  for (const removedDep of [
    "@emotion/react",
    "styled-components",
    "radix-ui",
    "shadcn",
    "react-icons",
    "@heroicons/react",
  ]) {
    assert.ok(
      !(removedDep in allDeps),
      `Unused dependency ${removedDep} must be removed from package.json`,
    );
  }

  const globalsCss = readRepoFile("app/globals.css");
  assert.ok(!globalsCss.includes("shadcn/tailwind.css"));

  const sourceFiles = [
    ...walkFiles(path.join(ROOT_DIR, "app")),
    ...walkFiles(path.join(ROOT_DIR, "components")),
  ].filter((f) => /\.(js|jsx|ts|tsx)$/.test(f));

  for (const file of sourceFiles) {
    const content = fs.readFileSync(file, "utf8");
    assert.ok(
      !/from\s+["'](?:react-icons|@heroicons\/react)/.test(content),
      `Legacy icon library still imported in ${path.relative(ROOT_DIR, file)}`,
    );
  }

  const allRepoFiles = walkFiles(ROOT_DIR);
  const zoneFiles = allRepoFiles.filter((f) => f.endsWith(":Zone.Identifier"));
  assert.equal(zoneFiles.length, 0, `Found Zone.Identifier files: ${zoneFiles.join(", ")}`);

  assert.ok(!repoExists("app/projects-DESKTOP-QP3BM7M.js"));
  assert.ok(!repoExists("components/ui/button.tsx"));
  assert.ok(!repoExists("public/fonts/Roboto/static"));
  assert.ok(repoExists("public/fonts/Roboto/Roboto_Regular.json"));
  assert.ok(!repoExists("public/profile-pictures-imgs/img-portfolio.png"));
  assert.ok(!repoExists("public/profile-pictures-imgs/img-portfolio-no-bg.png"));
});

// ============================================================================
// R4: React Stability, Security Attributes & Functional Bug Fixes (ES/EN)
// ============================================================================

test("R4: useIntersectionObserver.js and LanguageProvider.jsx hooks stability", () => {
  const obsSrc = readRepoFile("app/components/hooks/useIntersectionObserver.js");
  assert.match(obsSrc, /threshold/);
  assert.match(obsSrc, /rootMargin/);
  assert.ok(
    !/\[\s*options\s*\]/.test(obsSrc),
    "useIntersectionObserver must not depend on raw options object",
  );

  const langSrc = readRepoFile("app/components/context/LanguageProvider.jsx");
  assert.match(langSrc, /useSyncExternalStore/);
  assert.ok(
    !/useEffect\([\s\S]*?setLanguage\(/m.test(langSrc),
    "LanguageProvider must not call setLanguage synchronously inside useEffect",
  );
});

test("R4: Top.jsx, QuickLinks.jsx, Projects.jsx, ContactForm.jsx, AboutMe.jsx functional fixes", () => {
  const topSrc = readRepoFile("app/components/top/Top.jsx");
  assert.ok(!/\.innerHTML\b/.test(topSrc), "Top.jsx must not use innerHTML");
  assert.ok(!/dangerouslySetInnerHTML/.test(topSrc));
  assert.ok(!/\brenderCounter\b/.test(topSrc));
  assert.ok(!/console\.log\s*\(/.test(topSrc));
  assert.equal(
    (topSrc.match(/target=["']_blank["']/g) || []).length,
    3,
  );
  assert.equal(
    (topSrc.match(/rel=["']noopener noreferrer["']/g) || []).length,
    3,
  );

  const quickLinksSrc = readRepoFile(
    "app/components/top/left-side/QuickLinks.jsx",
  );
  assert.match(quickLinksSrc, /"noopener noreferrer"/);

  const contactSrc = readRepoFile(
    "app/components/top/left-side/ContactForm.jsx",
  );
  assert.ok(!/console\.log\s*\(/.test(contactSrc));
  assert.match(
    contactSrc,
    /placeholder=\{\s*language\s*===\s*["']spanish["']\s*\?\s*["']Introduce tu email["']\s*:\s*["']Write your email["']\s*\}/,
  );
  // Ensure honeypot field is wired in ContactForm
  assert.match(contactSrc, /honeypot|website/i);

  const projectsSrc = readRepoFile("app/components/Projects.jsx");
  assert.ok(
    !/title\s*\+\s*["']\s*["']\s*\+\s*language\s*===/.test(projectsSrc),
    "Projects.jsx alt operator precedence bug still present",
  );
  assert.match(
    projectsSrc,
    /language\s*===\s*["']spanish["']\s*\?[\s\S]*?\$\{title\}[\s\S]*?projectDescription[\s\S]*?:[\s\S]*?\$\{title\}[\s\S]*?projectDescriptionEn/,
  );
  assert.equal(
    (projectsSrc.match(/target=["']_blank["']/g) || []).length,
    3,
  );
  assert.equal(
    (projectsSrc.match(/rel=["']noopener noreferrer["']/g) || []).length,
    3,
  );

  const aboutSrc = readRepoFile("app/components/aboutMe/AboutMe.jsx");
  assert.ok(
    !/\/>\s*\*\s*<\/div>/.test(aboutSrc),
    "Stray '*' literal must be removed from AboutMe.jsx",
  );
  assert.ok(
    !/<button[^>]*>[\s\S]*?<a\b/.test(aboutSrc),
    "<a> must not be nested inside <button> in AboutMe.jsx",
  );
});

// ============================================================================
// R1 (UI): Scroll-Reveal Transitions & Project Diagonal White Border
// ============================================================================

test("R1 UI: useIntersectionObserver.js uses low default threshold, early ref guard, one-shot unobserve, and async SSR/no-IO fallback", () => {
  const obsSrc = stripJsComments(
    readRepoFile("app/components/hooks/useIntersectionObserver.js"),
  );

  // Default threshold <= 0.1 so tall mobile containers trigger promptly
  const thresholdMatch = obsSrc.match(/\bthreshold\s*=\s*(\d+(?:\.\d+)?)/);
  assert.ok(
    thresholdMatch,
    "useIntersectionObserver must define a numeric default threshold",
  );
  const defaultThreshold = Number(thresholdMatch[1]);
  assert.ok(
    defaultThreshold > 0 && defaultThreshold <= 0.1,
    `Expected default threshold in (0, 0.1], got ${defaultThreshold}`,
  );

  // Early ref guard before creating observer
  assert.match(
    obsSrc,
    /if\s*\(\s*!currentRef\s*\)\s*return\b/,
    "useIntersectionObserver must guard with `if (!currentRef) return`",
  );

  // Preserves scalar dependency array [threshold, root, rootMargin]
  assert.match(
    obsSrc,
    /\[\s*threshold\s*,\s*root\s*,\s*rootMargin\s*\]/,
    "useIntersectionObserver must preserve [threshold, root, rootMargin] deps",
  );
  assert.ok(
    !/\[\s*options\s*\]/.test(obsSrc),
    "useIntersectionObserver must not depend on raw options object",
  );

  // Handles multi-entry batches and unobserves once visible
  assert.match(
    obsSrc,
    /entries\.some\s*\(/,
    "IntersectionObserver callback must check entries.some(...)",
  );
  assert.match(
    obsSrc,
    /\.unobserve\s*\(/,
    "useIntersectionObserver must call observer.unobserve(...) after reveal",
  );

  // Non-resetting visibility: never calls setIsVisible(false)
  assert.ok(
    !/setIsVisible\s*\(\s*false\s*\)/.test(obsSrc),
    "useIntersectionObserver must never reset isVisible back to false",
  );

  // No synchronous setIsVisible(...) in top-level useEffect body; async fallback when IO is missing
  assert.match(
    obsSrc,
    /typeof\s+IntersectionObserver\s*===\s*["']undefined["']/,
    "useIntersectionObserver must handle environments without IntersectionObserver",
  );
  assert.match(
    obsSrc,
    /(?:requestAnimationFrame|setTimeout)\s*\(\s*\(\)\s*=>\s*(?:\{\s*)?setIsVisible\s*\(\s*true\s*\)/,
    "Fallback reveal must schedule setIsVisible(true) asynchronously via requestAnimationFrame or setTimeout",
  );
  assert.ok(
    !/if\s*\(\s*typeof\s+IntersectionObserver\s*===\s*["']undefined["']\s*\)\s*\{\s*setIsVisible\s*\(/m.test(
      obsSrc,
    ),
    "useIntersectionObserver must not call setIsVisible synchronously inside useEffect",
  );
});

test("R1 UI: app/globals.css preserves .project-img diagonal clip-path and adds white diagonal bottom border via .projects-picture::after", () => {
  const globalsCss = readRepoFile("app/globals.css");

  assert.match(
    globalsCss,
    /\.project-img\s*\{[\s\S]*?clip-path:\s*polygon\(\s*0(?:%|px)?\s+0(?:%|px)?\s*,\s*100%\s+0(?:%|px)?\s*,\s*100%\s+90%\s*,\s*0(?:%|px)?\s+100%\s*\)/,
    "globals.css must preserve .project-img diagonal clip-path polygon(0 0, 100% 0, 100% 90%, 0% 100%)",
  );

  const afterRuleMatch = globalsCss.match(
    /\.projects-picture::after\s*\{([\s\S]*?)\}/,
  );
  assert.ok(
    afterRuleMatch,
    "globals.css must define .projects-picture::after for the diagonal white bottom border",
  );
  const afterBody = afterRuleMatch[1];
  assert.match(afterBody, /content:\s*["']{2}/);
  assert.match(afterBody, /position:\s*absolute/);
  assert.match(afterBody, /pointer-events:\s*none/);
  assert.match(
    afterBody,
    /background(?:-color)?:\s*(?:#ffffff|#fff|white|rgb\(\s*255\s*,\s*255\s*,\s*255\s*\))/i,
    ".projects-picture::after must draw a solid #ffffff white border",
  );
  assert.match(
    afterBody,
    /clip-path:\s*polygon\([\s\S]*?100%[\s\S]*?90%[\s\S]*?\)/,
    ".projects-picture::after must use a matching 100% -> 90% diagonal clip-path",
  );
  assert.match(
    globalsCss,
    /@media\s*\(\s*prefers-reduced-motion:\s*reduce\s*\)/,
    "globals.css must keep prefers-reduced-motion reduced animation rule",
  );
});

test("R1 UI: Projects.jsx defines top-level ProjectCard with per-card scroll reveal, motion-reduce safety, and preserved Image/picture structure", () => {
  const projectsSrc = stripJsComments(
    readRepoFile("app/components/Projects.jsx"),
  );

  // Module top-level ProjectCard (column-0 declaration outside Projects)
  const cardDeclMatch = projectsSrc.match(
    /^(?:export\s+)?(?:function\s+ProjectCard\b|const\s+ProjectCard\s*=)/m,
  );
  const projectsDeclMatch = projectsSrc.match(
    /^(?:export\s+)?function\s+Projects\b/m,
  );
  assert.ok(
    cardDeclMatch && projectsDeclMatch,
    "Projects.jsx must declare top-level ProjectCard and export function Projects",
  );
  assert.match(projectsSrc, /<ProjectCard\b/);

  // Per-card useIntersectionObserver inside ProjectCard and heading observer in Projects (>= 2 calls)
  const ioCalls = projectsSrc.match(/\buseIntersectionObserver\s*\(/g) || [];
  assert.ok(
    ioCalls.length >= 2,
    `Expected at least 2 useIntersectionObserver calls in Projects.jsx (heading + ProjectCard), got ${ioCalls.length}`,
  );
  assert.ok(
    !/refProject/.test(projectsSrc),
    "Projects.jsx must not gate the entire grid with refProject",
  );

  // Subtle transition classes and permanent visible + motion-reduce fallbacks
  assert.match(
    projectsSrc,
    /transition-\[opacity,translate(?:,transform)?\]/,
  );
  assert.match(
    projectsSrc,
    /(?:opacity-100\s+translate-y-0|translate-y-0\s+opacity-100)/,
  );
  assert.match(projectsSrc, /motion-reduce:opacity-100/);
  assert.match(projectsSrc, /motion-reduce:translate-y-0/);
  assert.match(projectsSrc, /motion-reduce:transition-none/);
  assert.ok(
    !/animate-fade-in-(?:up|down)/.test(projectsSrc),
    "Projects.jsx must not use animate-fade-in-up or animate-fade-in-down scroll gating",
  );

  // Preserved projects-picture + next/image structure
  assert.match(
    projectsSrc,
    /className=\{?\s*["'`][^"'`]*\bprojects-picture\b/,
  );
  assert.match(
    projectsSrc,
    /<Image\b[\s\S]*?\bfill\b[\s\S]*?className=\{?\s*["'`][^"'`]*\bproject-img\b/,
  );
});

test("R1 UI: AboutMe, AiWorkflow, and Skills components use subtle permanent scroll-reveal transitions with motion-reduce safety", () => {
  const components = [
    {
      path: "app/components/aboutMe/AboutMe.jsx",
      minObservers: 2,
      rejectHighThreshold: true,
    },
    {
      path: "app/components/aboutMe/AiWorkflow.jsx",
      minObservers: 3, // heading + AI card + programmer card
      rejectHighThreshold: true,
    },
    {
      path: "app/components/skills/Skills.jsx",
      minObservers: 1,
      rejectHighThreshold: true,
    },
    {
      path: "app/components/skills/EnglishLevel.jsx",
      minObservers: 1,
      rejectHighThreshold: true,
    },
    {
      path: "app/components/skills/SoftSkills.jsx",
      minObservers: 1,
      rejectHighThreshold: true,
    },
    {
      path: "app/components/skills/TechSkillsSphere.jsx",
      minObservers: 1,
      rejectHighThreshold: true,
    },
  ];

  for (const spec of components) {
    const src = stripJsComments(readRepoFile(spec.path));

    const ioCount = (src.match(/\buseIntersectionObserver\s*\(/g) || []).length;
    assert.ok(
      ioCount >= spec.minObservers,
      `${spec.path}: expected >= ${spec.minObservers} useIntersectionObserver calls, got ${ioCount}`,
    );

    if (spec.rejectHighThreshold) {
      for (const m of src.matchAll(
        /useIntersectionObserver\s*\(\s*\{[^}]*threshold:\s*(\d+(?:\.\d+)?)/g,
      )) {
        assert.ok(
          Number(m[1]) <= 0.1,
          `${spec.path}: expected threshold <= 0.1 for mobile safety, got ${m[1]}`,
        );
      }
    }

    assert.match(
      src,
      /transition-\[opacity,translate(?:,transform)?\]/,
      `${spec.path}: expected transition-[opacity,translate]`,
    );
    assert.match(
      src,
      /(?:opacity-100\s+translate-y-0|translate-y-0\s+opacity-100)/,
      `${spec.path}: expected permanent opacity-100 translate-y-0 state`,
    );
    assert.match(
      src,
      /motion-reduce:opacity-100/,
      `${spec.path}: expected motion-reduce:opacity-100`,
    );
    assert.match(
      src,
      /motion-reduce:translate-y-0/,
      `${spec.path}: expected motion-reduce:translate-y-0`,
    );
    assert.match(
      src,
      /motion-reduce:transition-none/,
      `${spec.path}: expected motion-reduce:transition-none`,
    );
    assert.ok(
      !/animate-fade-in-(?:up|down)/.test(src),
      `${spec.path}: must not retain animate-fade-in-up or animate-fade-in-down scroll gating`,
    );
  }

  // TechSkillsSphere must preserve its interactive hover skill badge
  const sphereSrc = readRepoFile(
    "app/components/skills/TechSkillsSphere.jsx",
  );
  assert.match(sphereSrc, /hoveredIndex\s*!==\s*null\s*&&\s*activeSkill/);
});
