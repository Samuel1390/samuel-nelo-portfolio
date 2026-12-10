"use client";

import { cn } from "@/lib/utils";
import React from "react";
import "./mesh-gradient.css";

export interface MeshGradientBackgroundProps {
  className?: string;
  children?: React.ReactNode;
  /** Gradient colors */
  colors?: string[];
  /** Animation speed multiplier */
  speed?: number;
  /** Background color */
  backgroundColor?: string;
}

export function MeshGradientBackground({
  className,
  children,
  colors = ["#7c3aed", "#2563eb", "#06b6d4", "#8b5cf6"],
  speed = 10,
  backgroundColor = "#030014",
}: MeshGradientBackgroundProps) {
  const safeSpeed = speed > 0 ? speed : 10;
  const duration1 = 120 / safeSpeed;
  const duration2 = 150 / safeSpeed;
  const duration3 = 180 / safeSpeed;
  const duration4 = 140 / safeSpeed;
  const color1 = colors[0] || "#7c3aed";
  const color2 = colors[1] || color1;
  const color3 = colors[2] || color1;
  const color4 = colors[3] || color1;

  return (
    <div
      className={cn("fixed inset-0 overflow-hidden", className || "")}
      style={{ backgroundColor }}
      data-reduced-motion="prefers-reduced-motion"
    >
      {/* Pre-blurred radial gradient orbs using closest-side so edges never clip */}
      <div className="pointer-events-none absolute inset-0">
        {/* Orb 1 - Top left */}
        <div
          className="mesh-orb motion-reduce:animate-none absolute h-[95%] w-[95%] rounded-full will-change-transform"
          style={{
            left: "-25%",
            top: "-25%",
            background: `radial-gradient(closest-side, ${color1}4d 0%, ${color1}26 38%, ${color1}0a 68%, transparent 100%)`,
            animation: `meshMove1 ${duration1}s ease-in-out infinite`,
          }}
        />

        {/* Orb 2 - Top right */}
        <div
          className="mesh-orb motion-reduce:animate-none absolute h-[85%] w-[85%] rounded-full will-change-transform"
          style={{
            right: "-22%",
            top: "-10%",
            background: `radial-gradient(closest-side, ${color2}42 0%, ${color2}20 38%, ${color2}08 68%, transparent 100%)`,
            animation: `meshMove2 ${duration2}s ease-in-out infinite`,
          }}
        />

        {/* Orb 3 - Bottom center */}
        <div
          className="mesh-orb motion-reduce:animate-none absolute h-[90%] w-[95%] rounded-full will-change-transform"
          style={{
            left: "5%",
            bottom: "-30%",
            background: `radial-gradient(closest-side, ${color3}3a 0%, ${color3}1a 38%, ${color3}06 68%, transparent 100%)`,
            animation: `meshMove3 ${duration3}s ease-in-out infinite`,
          }}
        />

        {/* Orb 4 - Center accent */}
        <div
          className="mesh-orb motion-reduce:animate-none absolute h-[75%] w-[75%] rounded-full will-change-transform"
          style={{
            left: "20%",
            top: "15%",
            background: `radial-gradient(closest-side, ${color4}33 0%, ${color4}16 38%, ${color4}05 68%, transparent 100%)`,
            animation: `meshMove4 ${duration4}s ease-in-out infinite`,
          }}
        />
      </div>

      {/* Content layer */}
      {children && (
        <div className="relative z-10 h-full w-full">{children}</div>
      )}
    </div>
  );
}

export default function MeshGradientBackgroundDemo() {
  return <MeshGradientBackground />;
}
