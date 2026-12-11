"use client";
import { useEffect, useRef, useState } from "react";

export function useIntersectionObserver(options = {}) {
  const { threshold = 0.05, root = null, rootMargin = "0px" } = options;
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const currentRef = ref.current;
    if (!currentRef) return;

    if (typeof IntersectionObserver === "undefined") {
      if (typeof requestAnimationFrame === "function") {
        const frameId = requestAnimationFrame(() => {
          setIsVisible(true);
        });
        return () => cancelAnimationFrame(frameId);
      }
      const timeoutId = setTimeout(() => {
        setIsVisible(true);
      }, 0);
      return () => clearTimeout(timeoutId);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries.some(
            (entry) => entry.isIntersecting || entry.intersectionRatio > 0,
          )
        ) {
          setIsVisible(true);
          observer.unobserve(currentRef);
          observer.disconnect();
        }
      },
      { threshold, root, rootMargin },
    );

    observer.observe(currentRef);

    return () => {
      observer.unobserve(currentRef);
      observer.disconnect();
    };
  }, [threshold, root, rootMargin]);

  return [ref, isVisible];
}
