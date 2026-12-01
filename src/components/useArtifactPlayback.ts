import { useEffect, useRef, useState, type RefObject } from "react";

/** A local clock for an individual drawing. Explicit play begins at the
 * reader's current time; stopping or hiding the drawing freezes that pose. */
export function useArtifactPlayback(duration: number, loop: boolean, visible: boolean, host: RefObject<HTMLElement | null>, secondsPerPass = duration) {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [run, setRun] = useState(0);
  const position = useRef(0);
  // Where a single requested stretch ends; ordinary playback has no stop.
  const until = useRef<number | null>(null);
  const clamp = (seconds: number) => Math.max(0, Math.min(duration, seconds));
  const seek = (seconds: number) => {
    until.current = null;
    setPlaying(false);
    position.current = clamp(seconds);
    setTime(position.current);
  };
  const toggle = () => {
    until.current = null;
    if (!playing && position.current >= duration) seek(0);
    setPlaying(value => !value);
  };
  /** Play one stretch at the ordinary speed and rest at its end. A drawing
   * that cannot animate, or a reader who prefers stillness, sees the end at once. */
  const playTo = (from: number, to: number) => {
    const start = clamp(from), end = clamp(to);
    if (end <= start || !visible || document.hidden || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      seek(end);
      return;
    }
    position.current = start;
    setTime(start);
    until.current = end;
    setRun(count => count + 1);
    setPlaying(true);
  };
  useEffect(() => {
    if (!playing) return;
    const stop = () => setPlaying(false);
    if (!visible || document.hidden || duration <= 0) { stop(); return; }
    const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const started = performance.now(), initial = position.current;
    let frame = 0, lastPaint = -Infinity;
    const tick = (now: number) => {
      const elapsed = initial + Math.max(0, now - started) / (1000 * secondsPerPass) * duration;
      if (until.current !== null && elapsed >= until.current) {
        position.current = until.current; until.current = null;
        setTime(position.current); stop(); return;
      }
      if (elapsed >= duration && (!loop || motion?.matches)) {
        position.current = duration; setTime(duration); stop(); return;
      }
      if (now - lastPaint >= 1000 / 30) {
        position.current = elapsed % duration;
        lastPaint = now;
        setTime(position.current);
      }
      frame = requestAnimationFrame(tick);
    };
    const hidden = () => { if (document.hidden) stop(); };
    const reduced = () => { if (motion?.matches) stop(); };
    const observer = typeof IntersectionObserver === "undefined" ? undefined : new IntersectionObserver(entries => {
      if (entries.some(entry => !entry.isIntersecting)) stop();
    });
    if (host.current) observer?.observe(host.current);
    document.addEventListener("visibilitychange", hidden);
    motion?.addEventListener?.("change", reduced);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      document.removeEventListener("visibilitychange", hidden);
      motion?.removeEventListener?.("change", reduced);
    };
  }, [duration, secondsPerPass, loop, playing, run, visible, host]);
  return { time, seek, playing, toggle, playTo };
}
