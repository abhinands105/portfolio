import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { getNeuronCenter } from "../utils/getNeuronCenter";
export interface NeuronPosition {
  id: string;
  x: number;
  y: number;
}

export default function useNeuronPositions() {
  const [positions, setPositions] = useState<NeuronPosition[]>([]);
  const elements = useRef(new Map<string, HTMLElement>());
  const containerRef = useRef<HTMLDivElement>(null);
  const frame = useRef<number | null>(null);

  const registerNeuron = useCallback((id: string, element: HTMLElement | null) => {
    if (element) elements.current.set(id, element);
    else elements.current.delete(id);
  }, []);

  const refreshPositions = useCallback(() => {
    if (frame.current !== null) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      const container = containerRef.current;
      if (!container || !container.offsetWidth) return;
      const next = Array.from(elements.current, ([id, element]) => ({
        id,
        ...getNeuronCenter(element, container),
      }));
      setPositions((old) =>
        old.length === next.length &&
        old.every((p, i) => p.id === next[i].id && p.x === next[i].x && p.y === next[i].y)
          ? old
          : next,
      );
    });
  }, []);

  useLayoutEffect(() => {
    const observer = new ResizeObserver(refreshPositions);
    if (containerRef.current) observer.observe(containerRef.current);
    window.addEventListener("resize", refreshPositions);
    refreshPositions();
    return () => {
      window.removeEventListener("resize", refreshPositions);
      observer.disconnect();
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = null;
    };
  }, [refreshPositions]);
  return { containerRef, positions, registerNeuron, refreshPositions };
}
