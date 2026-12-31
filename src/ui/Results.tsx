import { useEffect, useRef } from "react";
import type { Contract } from "../content/contract";
import { formatIssue } from "../core/language/issue";
import type { Score } from "../core/scoring/score";
import { en } from "../strings/en";

const text = en.results;

interface Props {
  contract: Contract;
  score: Score;
  /** Missing after the last contract. */
  onNext: (() => void) | undefined;
}

export function Results({ contract, score, onNext }: Props) {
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
      {score.passed ? (
        <Passed contract={contract} score={score} onNext={onNext} />
      ) : (
        <Failed contract={contract} score={score} />
      )}
    </section>
  );
}

function Passed({ contract: { par }, score, onNext }: Props) {
  const { stars, ticks, size } = score;
  return (
    <>
      <h2>{text.passed}</h2>
      <ul className="stars">
        <Star earned label={text.pass} />
        <Star earned={stars.speed} label={text.speed(ticks, par.ticks)} />
        <Star earned={stars.tidy} label={text.tidy(size, par.size)} />
      </ul>
      {stars.speed !== stars.tidy && <p>{text.differentRuns}</p>}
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

function Failed({ contract: { goals }, score }: Omit<Props, "onNext">) {
  // The first layout that failed is the one worth explaining.
  const result = score.layouts.find(({ passed }) => !passed);
  if (!result) return null;
  const { trace, cleanEnough, cleanPercent, atDock } = result;
  if (trace.error) {
    return (
      <>
        <h2>{text.error}</h2>
        <p>{formatIssue(trace.error)}</p>
      </>
    );
  }
  const bumps = trace.frames.filter(({ bumped }) => bumped).length;
  return (
    <>
      <h2>{text.failed}</h2>
      <ul>
        {trace.ending === "battery" && <li>{text.battery}</li>}
        {trace.ending === "tick-limit" && <li>{text.tickLimit}</li>}
        {!cleanEnough && (
          <li>{text.cleaned(cleanPercent, goals.cleanPercent)}</li>
        )}
        {goals.returnToDock && !atDock && <li>{text.notDocked}</li>}
        {bumps > 0 && <li>{text.bumps(bumps)}</li>}
      </ul>
    </>
  );
}
