"use client";
import { useEffect, useRef } from "react";
import { start } from "./fx.js";

export default function Fx() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => start(ref.current!), []);
  return (
    <>
      <div aria-hidden className="sky"><i className="neb n1" /><i className="neb n2" /><i className="mist" /></div>
      <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-40" />
    </>
  );
}
