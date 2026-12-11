"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BarChart3,
  Bot,
  Brain,
  Cpu,
  Grid3x3,
  Plug,
  Sigma,
  Table,
  Terminal,
  Triangle,
} from "lucide-react";
import {
  CssSvg,
  GitSvg,
  GithubSvg,
  HtmlSvg,
  JsSvg,
  NextSvg,
  PyTorchSvg,
  PythonSvg,
  ReactSvg,
  TailwindSvg,
  TypescriptSvg,
} from "../Icons";
import Card from "./Card";
import { useIntersectionObserver } from "../hooks/useIntersectionObserver";

const SKILLS_LIST = [
  { id: "html", es: "HTML", en: "HTML" },
  { id: "css", es: "CSS", en: "CSS" },
  { id: "javascript", es: "JavaScript", en: "JavaScript" },
  { id: "typescript", es: "TypeScript", en: "TypeScript" },
  { id: "react", es: "React", en: "React" },
  { id: "nextjs", es: "Next.js", en: "Next.js" },
  { id: "tailwind", es: "Tailwind CSS", en: "Tailwind CSS" },
  { id: "git", es: "Git", en: "Git" },
  { id: "github", es: "GitHub", en: "GitHub" },
  { id: "math", es: "Matemáticas", en: "Mathematics" },
  { id: "discrete", es: "Matemáticas Discretas", en: "Discrete Mathematics" },
  { id: "linalg", es: "Álgebra Lineal", en: "Linear Algebra" },
  { id: "vectorcalc", es: "Cálculo Vectorial", en: "Vector Calculus" },
  { id: "numpy", es: "NumPy", en: "NumPy" },
  { id: "pandas", es: "Pandas", en: "Pandas" },
  { id: "matplotlib", es: "Matplotlib", en: "Matplotlib" },
  { id: "ml", es: "Machine Learning", en: "Machine Learning" },
  { id: "python", es: "Python", en: "Python" },
  { id: "pytorch", es: "PyTorch", en: "PyTorch" },
  { id: "dl", es: "Deep Learning", en: "Deep Learning" },
  { id: "linux", es: "Linux", en: "Linux" },
  { id: "apis", es: "Manejo de APIs", en: "API Integration" },
  { id: "agents", es: "Orquestación de Agentes", en: "Agent Orchestration" },
  { id: "vercel", es: "Vercel", en: "Vercel" },
];

function renderSkillIcon(id) {
  switch (id) {
    case "html":
      return <HtmlSvg className="w-7 h-7 shrink-0 fill-orange-500 text-orange-500" />;
    case "css":
      return <CssSvg className="w-7 h-7 shrink-0 fill-sky-500 text-sky-500" />;
    case "javascript":
      return <JsSvg className="w-7 h-7 shrink-0 fill-yellow-400 text-yellow-400" />;
    case "typescript":
      return (
        <TypescriptSvg
          className="w-7 h-7 shrink-0 text-blue-500"
          fillColor="#0f172a"
        />
      );
    case "react":
      return <ReactSvg className="w-7 h-7 shrink-0 text-cyan-400" />;
    case "nextjs":
      return <NextSvg className="w-7 h-7 shrink-0 text-white" />;
    case "tailwind":
      return <TailwindSvg className="w-7 h-7 shrink-0 text-cyan-400" />;
    case "git":
      return <GitSvg className="w-7 h-7 shrink-0 fill-orange-500 text-orange-500" />;
    case "github":
      return <GithubSvg className="w-7 h-7 shrink-0 fill-white text-white" />;
    case "python":
      return <PythonSvg className="w-7 h-7 shrink-0 text-yellow-300" />;
    case "pytorch":
      return <PyTorchSvg className="w-7 h-7 shrink-0 text-orange-500" />;
    case "math":
    case "discrete":
    case "linalg":
    case "vectorcalc":
      return <Sigma className="w-7 h-7 shrink-0 text-emerald-400" />;
    case "numpy":
      return <Grid3x3 className="w-7 h-7 shrink-0 text-sky-400" />;
    case "pandas":
      return <Table className="w-7 h-7 shrink-0 text-indigo-400" />;
    case "matplotlib":
      return <BarChart3 className="w-7 h-7 shrink-0 text-amber-400" />;
    case "ml":
      return <Brain className="w-7 h-7 shrink-0 text-purple-400" />;
    case "dl":
      return <Cpu className="w-7 h-7 shrink-0 text-pink-400" />;
    case "linux":
      return <Terminal className="w-7 h-7 shrink-0 text-emerald-300" />;
    case "apis":
      return <Plug className="w-7 h-7 shrink-0 text-cyan-300" />;
    case "agents":
      return <Bot className="w-7 h-7 shrink-0 text-emerald-400" />;
    case "vercel":
      return <Triangle className="w-7 h-7 shrink-0 text-white fill-white" />;
    default:
      return <Sigma className="w-7 h-7 shrink-0 text-emerald-400" />;
  }
}

const INACTIVITY_RESUME_MS = 2000;
const AUTO_ROTATION_RAD_PER_SEC = 0.32;

function buildFibonacciSpherePoints(count) {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const points = [];
  for (let i = 0; i < count; i++) {
    const y = 1 - ((i + 0.5) / count) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const x = Math.cos(theta) * radiusAtY;
    const z = Math.sin(theta) * radiusAtY;
    points.push({ x, y, z });
  }
  return points;
}

function multiplyMatrices(a, b) {
  const res = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      res[r][c] = a[r][0] * b[0][c] + a[r][1] * b[1][c] + a[r][2] * b[2][c];
    }
  }
  return res;
}

function rotationY(angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [
    [c, 0, s],
    [0, 1, 0],
    [-s, 0, c],
  ];
}

function rotationX(angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [
    [1, 0, 0],
    [0, c, -s],
    [0, s, c],
  ];
}

function orthonormalize(m) {
  const [r0, r1] = m;
  const len0 = Math.hypot(r0[0], r0[1], r0[2]) || 1;
  const x = [r0[0] / len0, r0[1] / len0, r0[2] / len0];

  const dot01 = x[0] * r1[0] + x[1] * r1[1] + x[2] * r1[2];
  const yRaw = [
    r1[0] - dot01 * x[0],
    r1[1] - dot01 * x[1],
    r1[2] - dot01 * x[2],
  ];
  const len1 = Math.hypot(yRaw[0], yRaw[1], yRaw[2]) || 1;
  const y = [yRaw[0] / len1, yRaw[1] / len1, yRaw[2] / len1];

  const z = [
    x[1] * y[2] - x[2] * y[1],
    x[2] * y[0] - x[0] * y[2],
    x[0] * y[1] - x[1] * y[0],
  ];
  return [x, y, z];
}

function applyMatrix(m, p) {
  return {
    x: m[0][0] * p.x + m[0][1] * p.y + m[0][2] * p.z,
    y: m[1][0] * p.x + m[1][1] * p.y + m[1][2] * p.z,
    z: m[2][0] * p.x + m[2][1] * p.y + m[2][2] * p.z,
  };
}

export default function TechSkillsSphere({ language }) {
  const [ref, isVisible] = useIntersectionObserver({ threshold: 0.05 });
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const projectedRef = useRef([]);
  const hoveredIndexRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [displayIndex, setDisplayIndex] = useState(null);

  const unitPoints = useMemo(
    () => buildFibonacciSpherePoints(SKILLS_LIST.length),
    [],
  );

  // Initial subtle tilt so the 3D distribution feels natural immediately
  const rotMatrixRef = useRef(
    multiplyMatrices(rotationX(-0.22), rotationY(0.35)),
  );
  const pointerStateRef = useRef({
    active: false,
    lastX: 0,
    lastY: 0,
    lastInteractionTime: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = container.clientWidth || 640;
    let height = container.clientHeight || 420;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = container.clientWidth || 640;
      height = container.clientHeight || 420;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    let animationFrameId = 0;
    let lastFrameTime = performance.now();

    const renderFrame = (now) => {
      const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;

      const ps = pointerStateRef.current;
      const idleElapsed = now - ps.lastInteractionTime;
      const shouldAutoRotate =
        !ps.active &&
        (ps.lastInteractionTime === 0 || idleElapsed >= INACTIVITY_RESUME_MS);

      if (shouldAutoRotate) {
        // Clockwise orbital rotation around the vertical Y axis
        rotMatrixRef.current = orthonormalize(
          multiplyMatrices(
            rotationY(-AUTO_ROTATION_RAD_PER_SEC * dt),
            rotMatrixRef.current,
          ),
        );
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const minDim = Math.min(width, height);
      const radius = minDim * 0.34;
      const perspective = radius * 3.1;
      const centerX = width / 2;
      const centerY = height / 2;
      const baseFontSize = Math.max(11, Math.min(14.5, minDim * 0.032));

      // Project points and sort back-to-front
      const projected = unitPoints.map((unit, index) => {
        const rotated = applyMatrix(rotMatrixRef.current, unit);
        const x3d = rotated.x * radius;
        const y3d = rotated.y * radius;
        const z3d = rotated.z * radius;
        const scale = perspective / (perspective - z3d);
        const screenX = centerX + x3d * scale;
        const screenY = centerY + y3d * scale;
        const depthNorm = (rotated.z + 1) * 0.5; // 0 (back) -> 1 (front)
        const alpha = 0.18 + 0.82 * Math.pow(depthNorm, 1.35);
        const fontSize = Math.round(baseFontSize * (0.84 + 0.24 * scale));
        const label =
          language === "spanish"
            ? SKILLS_LIST[index].es
            : SKILLS_LIST[index].en;

        ctx.font = `600 ${fontSize}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        const halfWidth = ctx.measureText(label).width * 0.5;

        return {
          index,
          z: rotated.z,
          screenX,
          screenY,
          scale,
          alpha,
          fontSize,
          halfWidth,
          label,
        };
      });

      projected.sort((a, b) => a.z - b.z);
      projectedRef.current = projected;

      ctx.textBaseline = "middle";
      ctx.textAlign = "center";

      for (const item of projected) {
        const isHovered = item.index === hoveredIndexRef.current;
        const dotRadius =
          Math.max(2.1, 3.6 * item.scale) * (isHovered ? 1.45 : 1);
        const effectiveAlpha = isHovered ? 1 : item.alpha;
        const color = isHovered
          ? "rgba(38, 255, 172, 1)"
          : `rgba(255, 255, 255, ${effectiveAlpha.toFixed(3)})`;

        // Draw point on the sphere (no axes, no arrows)
        ctx.beginPath();
        ctx.arc(item.screenX, item.screenY, dotRadius, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        // Draw skill label
        ctx.font = `600 ${item.fontSize}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        ctx.fillStyle = color;
        ctx.fillText(
          item.label,
          item.screenX,
          item.screenY - dotRadius - item.fontSize * 0.72,
        );
      }

      animationFrameId = window.requestAnimationFrame(renderFrame);
    };

    animationFrameId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
    };
  }, [language, unitPoints]);

  const findHoveredSkill = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const mx = clientX - rect.left;
    const my = clientY - rect.top;

    const list = projectedRef.current;
    // Traverse front-to-back so closer points win overlaps
    for (let i = list.length - 1; i >= 0; i--) {
      const item = list[i];
      const hitHalfW = Math.max(22, item.halfWidth + 10);
      const labelCenterY = item.screenY - item.fontSize * 0.45;
      if (
        Math.abs(mx - item.screenX) <= hitHalfW &&
        Math.abs(my - labelCenterY) <= 20
      ) {
        return item.index;
      }
    }
    return null;
  };

  const updateHovered = (nextIndex) => {
    if (hoveredIndexRef.current !== nextIndex) {
      hoveredIndexRef.current = nextIndex;
      setHoveredIndex(nextIndex);
      if (nextIndex !== null) {
        setDisplayIndex(nextIndex);
      }
    }
  };

  const handlePointerDown = (e) => {
    const canvas = canvasRef.current;
    if (canvas && canvas.setPointerCapture) {
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }
    }
    pointerStateRef.current.active = true;
    pointerStateRef.current.lastX = e.clientX;
    pointerStateRef.current.lastY = e.clientY;
    pointerStateRef.current.lastInteractionTime = performance.now();
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    const ps = pointerStateRef.current;
    if (!ps.active) {
      updateHovered(findHoveredSkill(e.clientX, e.clientY));
      return;
    }

    const dx = e.clientX - ps.lastX;
    const dy = e.clientY - ps.lastY;
    ps.lastX = e.clientX;
    ps.lastY = e.clientY;
    ps.lastInteractionTime = performance.now();

    const sensitivity = 0.0065;
    rotMatrixRef.current = orthonormalize(
      multiplyMatrices(
        rotationX(-dy * sensitivity),
        multiplyMatrices(rotationY(dx * sensitivity), rotMatrixRef.current),
      ),
    );
  };

  const handlePointerEnd = (e) => {
    const canvas = canvasRef.current;
    if (canvas && canvas.releasePointerCapture) {
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if not captured
      }
    }
    pointerStateRef.current.active = false;
    pointerStateRef.current.lastInteractionTime = performance.now();
    setIsDragging(false);
  };

  const handlePointerLeave = () => {
    if (!pointerStateRef.current.active) {
      updateHovered(null);
    }
  };

  const activeSkill =
    displayIndex !== null ? SKILLS_LIST[displayIndex] : null;
  const cursorStyle = isDragging
    ? "cursor-grabbing"
    : hoveredIndex !== null
      ? "cursor-pointer"
      : "cursor-grab";

  return (
    <Card
      ref={ref}
      className={`skill md:col-span-2 transition-[opacity,translate] duration-700 ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
    >
      <div className="flex flex-col items-center gap-1 mb-2">
        <h2 className="subtitle text-center !mb-0">
          {language === "spanish" ? "Habilidades técnicas" : "Technical Skills"}
        </h2>
        <p className="text-xs text-neutral-400 text-center">
          {language === "spanish"
            ? "Espacio R³ interactivo · Pasa el cursor o arrastra para rotar"
            : "Interactive R³ space · Hover or drag to rotate"}
        </p>
      </div>
      <div
        ref={containerRef}
        className="relative w-full h-[360px] sm:h-[430px] select-none touch-none"
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onPointerLeave={handlePointerLeave}
          aria-label={
            language === "spanish"
              ? "Esfera 3D interactiva de habilidades técnicas"
              : "Interactive 3D sphere of technical skills"
          }
          className={`w-full h-full block ${cursorStyle}`}
        />

        {/* Hover skill badge with smooth fade-in / fade-out */}
        <div
          aria-live="polite"
          className={`pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 px-4 py-2 rounded-lg border border-emerald-400/50 bg-neutral-950/90 backdrop-blur-md shadow-lg transition-all duration-300 ease-out ${
            hoveredIndex !== null && activeSkill
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-2"
          }`}
        >
          {activeSkill && (
            <>
              {renderSkillIcon(activeSkill.id)}
              <span className="text-sm font-semibold text-white whitespace-nowrap">
                {language === "spanish" ? activeSkill.es : activeSkill.en}
              </span>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
