"use client";
import React, { useRef } from "react";
import { Canvas } from "@react-three/fiber";
import MechanicalKeyBoard from "./Mechanical_keyboard";
import { Spinner } from "../shared/Spinner3D";

const AchievementsCanvas = ({ onClick, onPointerLeave }) => {
  const invalidateRef = useRef(null);

  return (
    <Canvas
      frameloop="demand"
      onCreated={({ invalidate }) => {
        invalidateRef.current = invalidate;
      }}
      onPointerMove={() => invalidateRef.current?.()}
      onClick={onClick}
      onPointerLeave={onPointerLeave}
      className="absolute inset-0 max-h-[700px]"
    >
      <ambientLight intensity={1} />
      <directionalLight position={[10, 10, 10]} />
      <React.Suspense fallback={<Spinner />}>
        <MechanicalKeyBoard scale={10} />
      </React.Suspense>
    </Canvas>
  );
};

export default AchievementsCanvas;
