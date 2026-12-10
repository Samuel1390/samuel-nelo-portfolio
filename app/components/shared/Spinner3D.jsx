"use client";
import { Html } from "@react-three/drei";

export const Spinner = ({
  text = "",
  className = "w-10 h-10 border-blue-500",
}) => {
  return (
    <Html
      center
      className="flex absolute justify-center flex-col items-center gap-5 min-h-[100px]"
    >
      <span className="text-lg whitespace-nowrap">{text}</span>
      <div
        className={`
          ${className}
          border-4
          border-gray-200
          border-t-transparent
          rounded-full
          animate-spin
        `}
      />
    </Html>
  );
};

export default Spinner;
