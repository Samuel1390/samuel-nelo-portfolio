"use client";
import "../../../globals.css";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Suspense } from "react";
import CompleteModel from "./CompleteModel";
import { Spinner } from "../../shared/Spinner3D";

const GameRoom3D = ({ language }) => {
  return (
    <>
      <div className="max-csm:hidden h-140  relative w-[50vw] max-w-120 z-400 text-white">
        <div className="hover:cursor-grab active:cursor-grabbing  absolute -right-10 h-150 w-screen max-w-170">
          <Canvas
            frameloop="demand"
            dpr={[1, 2]}
            camera={{ position: [3.2, 1.4, 2.8] }}
            shadows
          >
            <Suspense
              fallback={
                <Spinner
                  text={
                    language === "spanish"
                      ? "Cargando objeto 3D..."
                      : "Loading 3D object..."
                  }
                />
              }
            >
              <CompleteModel />
            </Suspense>
            <ambientLight shadows={true} intensity={1} />
            <directionalLight castShadow position={[10, 6, 4]} intensity={2} />
            <OrbitControls
              enableZoom={false}
              enablePan={false}
              enableRotate={true}
              minAzimuthAngle={0}
              maxAzimuthAngle={Math.PI / 2}
              maxPolarAngle={Math.PI / 2.3}
              minPolarAngle={Math.PI / 4}
            />
          </Canvas>
        </div>
      </div>
    </>
  );
};

export default GameRoom3D;
