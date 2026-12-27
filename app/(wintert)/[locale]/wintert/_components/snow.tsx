"use client";

import { cn } from "@lib/utils";
import { useReducedMotion } from "motion/react";
import {
  createContext,
  type ReactNode,
  use,
  useEffect,
  useRef,
  useState,
} from "react";

import { SnowEngine } from "./snow-engine";

const SnowContext = createContext<SnowEngine | null>(null);

export function useSnow() {
  const engine = use(SnowContext);
  if (!engine) throw new Error("useSnow needs a <SnowProvider>");
  return engine;
}

/** Falling snow over the whole page, plus the engine that ledges talk to. */
export function SnowProvider({ children }: { children: ReactNode }) {
  const [engine] = useState(() => new SnowEngine());
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reduceMotion) return;
    engine.start(canvas);
    return () => {
      engine.stop();
    };
  }, [engine, reduceMotion]);

  return (
    <SnowContext value={engine}>
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-40 h-lvh w-full motion-reduce:hidden"
      />
    </SnowContext>
  );
}

type LedgeProps = {
  max?: number;
  className?: string;
};

function useLedge(max: number, text?: string) {
  const engine = useSnow();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    return engine.register(host, canvas, { max, text });
  }, [engine, max, text]);

  return canvasRef;
}

/** Collects snow along the top edge of its `relative` parent. */
export function SnowLedge({ max = 12, className }: LedgeProps) {
  const canvasRef = useLedge(max);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn("pointer-events-none absolute z-10", className)}
    />
  );
}

/** One line of text that collects snow on the letters themselves. */
export function SnowText({
  children,
  max = 12,
  className,
}: LedgeProps & { children: string }) {
  const canvasRef = useLedge(max, children);

  return (
    <span className={cn("relative inline-block whitespace-nowrap", className)}>
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute"
      />
    </span>
  );
}
