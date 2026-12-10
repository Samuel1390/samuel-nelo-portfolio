import React from "react";
import { cn } from "@/lib/utils";
const Card = ({ children, className, ...props }) => {
  return (
    <div
      className={cn(
        "bg-radial from-black to-gray-900 shadow-neutral-900/60 shadow-md relative p-6 backdrop-blur-sm border rounded-lg border-neutral-400 overflow-hidden",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
