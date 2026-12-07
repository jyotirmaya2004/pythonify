"use client";

import { LottieSvg } from "lottie-react";
import { useEffect, useState } from "react";
import codePulse from "@/data/lottie/code-pulse.json";
import pythonOrbit from "@/data/lottie/python-orbit.json";

const ANIMATIONS = {
  orbit: pythonOrbit,
  pulse: codePulse,
} as const;

export function LottieVector({
  variant,
  className = "w-16 h-16",
}: {
  variant: keyof typeof ANIMATIONS;
  className?: string;
}) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <LottieSvg
      src={ANIMATIONS[variant]}
      className={className}
      loop={!reducedMotion}
      autoplay={!reducedMotion}
      aria-hidden="true"
    />
  );
}
