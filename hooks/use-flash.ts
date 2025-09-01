"use client";

import { useEffect, useRef, useState } from "react";

export function useFlash<T>(value: T, duration = 250) {
  const [flash, setFlash] = useState(false);
  const prev = useRef<T>(value);
  useEffect(() => {
    if (value !== prev.current) {
      setFlash(true);
      const t = setTimeout(() => setFlash(false), duration);
      prev.current = value;
      return () => clearTimeout(t);
    }
  }, [value, duration]);
  return flash;
}
