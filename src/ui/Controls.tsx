import { en } from "../strings/en";
import type { Playback } from "./usePlayback";

const text = en.controls;
const speeds = [1, 2, 8];

interface Props {
  playback: Playback;
  /** The length of the run in ticks, or undefined before a run. */
  length: number | undefined;
  firstBump: number | undefined;
  speed: number;
  onSpeed: (speed: number) => void;
  onRun: () => void;
  onStep: () => void;
}

export function Controls({
  playback: { time, playing, pause, jump },
  length,
  firstBump,
  speed,
  onSpeed,
  onRun,
  onStep,
}: Props) {
  const tick = Math.ceil(time);
  const total = length ?? 0;
  const finished = length !== undefined && time >= length;
  const runLabel = finished ? text.again : time > 0 ? text.resume : text.run;

  return (
    <footer className="controls">
      <button className="primary run" onClick={playing ? pause : onRun}>
        {playing ? text.pause : runLabel}
      </button>
      <button disabled={tick === 0} onClick={() => jump(tick - 1)}>
        {text.stepBack}
      </button>
      <button disabled={finished} onClick={onStep}>
        {text.stepForward}
      </button>
      <button disabled={tick === 0} onClick={() => jump(0)}>
        {text.reset}
      </button>
      <input
        type="range"
        aria-label={text.timeline}
        aria-valuetext={text.tick(tick, total)}
        min={0}
        max={total}
        value={tick}
        disabled={total === 0}
        onChange={(event) => jump(event.currentTarget.valueAsNumber)}
      />
      <span className="tick">
        {length !== undefined && text.tick(tick, total)}
      </span>
      <button
        disabled={length === undefined || finished}
        onClick={() => jump(total)}
      >
        {text.skip}
      </button>
      <button
        disabled={firstBump === undefined}
        onClick={() => jump(firstBump ?? 0)}
      >
        {text.firstBump}
      </button>
      <fieldset>
        <legend>{text.speed}</legend>
        {speeds.map((value) => (
          <label key={value}>
            <input
              type="radio"
              name="speed"
              checked={speed === value}
              onChange={() => onSpeed(value)}
            />
            {value}×
          </label>
        ))}
      </fieldset>
    </footer>
  );
}
