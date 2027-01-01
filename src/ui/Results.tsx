import { useEffect, useRef } from "react";
import type { Contract } from "../content/contract";
import { formatIssue } from "../core/language/issue";
import type { Unlock } from "../core/progression/unlocks";
import type { Score } from "../core/scoring/score";
import { en } from "../strings/en";
import { UnlockList } from "./Unlocks";

const text = en.results;

interface Props {
  contract: Contract;
  score: Score;
  /** What this contract unlocked, if it was passed for the first time. */
  unlock: Unlock | undefined;
  /** The layout on screen. */
  selected: number;
  onWatch: (layout: number) => void;
  /** Missing after the last contract. */
  onNext: (() => void) | undefined;
}

export function Results(props: Props) {
  const { score } = props;
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    // In a small window, the results can appear below the visible part.
    section.current?.scrollIntoView({ block: "nearest" });
  }, []);
  return (
    <section
      ref={section}
      className={`results ${score.passed ? "passed" : "failed"}`}
    >
      {score.passed ? <Passed {...props} /> : <Failed {...props} />}
    </section>
  );
}

function Passed({ contract: { par }, score, unlock, onNext }: Props) {
  const { stars, ticks, size } = score;
  return (
    <>
      <h2>{text.passed}</h2>
      <ul className="stars">
        <Star earned label={text.pass} />
        <Star
          earned={stars.speed}
          label={text.speed(ticks, par.ticks, score.layouts.length)}
        />
        <Star earned={stars.tidy} label={text.tidy(size, par.size)} />
      </ul>
      {stars.speed !== stars.tidy && <p>{text.differentRuns}</p>}
      {unlock && (
        <>
          <h3>{text.unlocked}</h3>
          <UnlockList unlock={unlock} />
        </>
      )}
      {onNext ? (
        <button className="primary" onClick={onNext}>
          {text.next}
        </button>
      ) : (
        <p>{text.last}</p>
      )}
    </>
  );
}

function Star({ earned, label }: { earned: boolean; label: string }) {
  return (
    <li className={earned ? "earned" : ""}>
      <span role="img" aria-label={earned ? text.earned : text.missed}>
        {earned ? "★" : "☆"}
      </span>
      {label}
    </li>
  );
}

function Failed({ contract: { goals }, score, selected, onWatch }: Props) {
  // The first layout that failed is the one worth explaining.
  const index = score.layouts.findIndex(({ passed }) => !passed);
  const result = score.layouts[index];
  if (!result) return null;
  const { trace, cleanEnough, cleanPercent, atDock } = result;
  const where = score.layouts.length > 1 && <p>{text.inLayout(index + 1)}</p>;
  const watch = index !== selected && (
    <button onClick={() => onWatch(index)}>{text.show(index + 1)}</button>
  );
  if (trace.error) {
    return (
      <>
        <h2>{text.error}</h2>
        {where}
        <p>{formatIssue(trace.error)}</p>
        {watch}
      </>
    );
  }
  const bumps = trace.frames.filter(({ bumped }) => bumped).length;
  return (
    <>
      <h2>{text.failed}</h2>
      {where}
      <ul>
        {trace.ending === "battery" && <li>{text.battery}</li>}
        {trace.ending === "tick-limit" && <li>{text.tickLimit}</li>}
        {!cleanEnough && (
          <li>{text.cleaned(cleanPercent, goals.cleanPercent)}</li>
        )}
        {goals.returnToDock && !atDock && <li>{text.notDocked}</li>}
        {bumps > 0 && <li>{text.bumps(bumps)}</li>}
      </ul>
      {watch}
    </>
  );
}
