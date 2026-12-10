"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Card from "./Card";
import { useIntersectionObserver } from "../hooks/useIntersectionObserver";

const SKILLS_LIST = [
  { es: "HTML", en: "HTML" },
  { es: "CSS", en: "CSS" },
  { es: "JavaScript", en: "JavaScript" },
  { es: "TypeScript", en: "TypeScript" },
  { es: "React", en: "React" },
  { es: "Next.js", en: "Next.js" },
  { es: "Tailwind CSS", en: "Tailwind CSS" },
  { es: "Git", en: "Git" },
  { es: "GitHub", en: "GitHub" },
  { es: "Matemáticas", en: "Mathematics" },
  { es: "Matemáticas Discretas", en: "Discrete Mathematics" },
  { es: "Álgebra Lineal", en: "Linear Algebra" },
  { es: "Cálculo Vectorial", en: "Vector Calculus" },
  { es: "NumPy", en: "NumPy" },
  { es: "Pandas", en: "Pandas" },
  { es: "Matplotlib", en: "Matplotlib" },
  { es: "Machine Learning", en: "Machine Learning" },
  { es: "Python", en: "Python" },
  { es: "PyTorch", en: "PyTorch" },
  { es: "Deep Learning", en: "Deep Learning" },
  { es: "Linux", en: "Linux" },
  { es: "Manejo de APIs", en: "API Integration" },
  { es: "Orquestación de Agentes", en: "Agent Orchestration" },
  { es: "Vercel", en: "Vercel" },
];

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
  const [ref, isVisible] = useIntersectionObserver();
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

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

        return {
          index,
          z: rotated.z,
          screenX,
          screenY,
          scale,
          alpha,
          label:
            language === "spanish"
              ? SKILLS_LIST[index].es
              : SKILLS_LIST[index].en,
        };
      });

      projected.sort((a, b) => a.z - b.z);

      ctx.textBaseline = "middle";
      ctx.textAlign = "center";

      for (const item of projected) {
        const dotRadius = Math.max(2.1, 3.6 * item.scale);
        const fontSize = Math.round(baseFontSize * (0.84 + 0.24 * item.scale));

        // Draw point on the sphere (no axes, no arrows)
        ctx.beginPath();
        ctx.arc(item.screenX, item.screenY, dotRadius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${item.alpha.toFixed(3)})`;
        ctx.fill();

        // Draw skill label
        ctx.font = `600 ${fontSize}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        ctx.fillStyle = `rgba(255, 255, 255, ${item.alpha.toFixed(3)})`;
        ctx.fillText(
          item.label,
          item.screenX,
          item.screenY - dotRadius - fontSize * 0.72,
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
    if (!ps.active) return;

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

  return (
    <Card
      ref={ref}
      className={`skill md:col-span-2 ${isVisible ? "animate-fade-in-up" : "opacity-0"}`}
    >
      <div className="flex flex-col items-center gap-1 mb-2">
        <h2 className="subtitle text-center !mb-0">
          {language === "spanish" ? "Habilidades técnicas" : "Technical Skills"}
        </h2>
        <p className="text-xs text-neutral-400 text-center">
          {language === "spanish"
            ? "Espacio R³ interactivo · Arrastra para rotar"
            : "Interactive R³ space · Drag to rotate"}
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
          aria-label={
            language === "spanish"
              ? "Esfera 3D interactiva de habilidades técnicas"
              : "Interactive 3D sphere of technical skills"
          }
          className={`w-full h-full block ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
        />
      </div>
    </Card>
  );
}
