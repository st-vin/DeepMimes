import { useState, useEffect, useRef, useCallback } from "react";

export function useTimer(durationSeconds: number, onTimeUp: () => void) {
  const [timeLeft, setTimeLeft] = useState(durationSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const startTimeRef = useRef<number | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const onTimeUpRef = useRef(onTimeUp);

  useEffect(() => {
    onTimeUpRef.current = onTimeUp;
  }, [onTimeUp]);

  const tick = useCallback(() => {
    if (!startTimeRef.current) return;
    
    const now = Date.now();
    const elapsed = Math.floor((now - startTimeRef.current) / 1000);
    const remaining = Math.max(0, durationSeconds - elapsed);
    
    setTimeLeft(remaining);
    
    if (remaining <= 0) {
      setIsRunning(false);
      onTimeUpRef.current();
    } else {
      animationFrameRef.current = requestAnimationFrame(tick);
    }
  }, [durationSeconds]);

  const start = useCallback(() => {
    if (isRunning) return;
    startTimeRef.current = Date.now();
    setIsRunning(true);
    animationFrameRef.current = requestAnimationFrame(tick);
  }, [isRunning, tick]);

  const stop = useCallback(() => {
    setIsRunning(false);
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  }, []);

  const reset = useCallback(() => {
    stop();
    setTimeLeft(durationSeconds);
    startTimeRef.current = null;
  }, [durationSeconds, stop]);

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  return { timeLeft, isRunning, start, stop, reset };
}
