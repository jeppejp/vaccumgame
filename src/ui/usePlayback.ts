import { useCallback, useEffect, useState } from "react";

const millisecondsPerTick = 350;

export interface Playback {
  /** In ticks. Fractions are part of the way through an action. */
  time: number;
  playing: boolean;
  /** Plays until a time, or from the start if `from` is 0. */
  play(until: number, from?: number): void;
  pause(): void;
  jump(time: number): void;
}

export function usePlayback(speed: number): Playback {
  const [time, setTime] = useState(0);
  const [target, setTarget] = useState(0);
  const playing = time < target;

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let request = requestAnimationFrame(function advance(now) {
      const ticks = (Math.max(0, now - last) * speed) / millisecondsPerTick;
      last = now;
      setTime((current) => Math.min(target, current + ticks));
      request = requestAnimationFrame(advance);
    });
    return () => cancelAnimationFrame(request);
  }, [playing, target, speed]);

  const play = useCallback((until: number, from?: number) => {
    if (from !== undefined) setTime(from);
    setTarget(until);
  }, []);
  const jump = useCallback((to: number) => {
    setTime(to);
    setTarget(to);
  }, []);
  // Pausing finishes the current action, so the robot stops on a tile.
  const pause = useCallback(() => {
    jump(Math.ceil(time));
  }, [jump, time]);

  return { time, playing, play, pause, jump };
}
