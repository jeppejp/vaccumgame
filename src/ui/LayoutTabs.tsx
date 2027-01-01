import type { LayoutResult } from "../core/scoring/score";
import { en } from "../strings/en";

const text = en.layouts;

interface Props {
  count: number;
  selected: number;
  /** Missing until a run has been shown. */
  results: readonly LayoutResult[] | undefined;
  onSelect: (index: number) => void;
}

export function LayoutTabs({ count, selected, results, onSelect }: Props) {
  return (
    <div className="layouts" role="group" aria-label={text.heading}>
      <span aria-hidden="true">{text.heading}</span>
      {Array.from({ length: count }, (_, index) => {
        const passed = results?.[index]?.passed;
        const result =
          passed === undefined ? "" : passed ? text.passed : text.failed;
        return (
          <button
            key={index}
            aria-pressed={index === selected}
            aria-label={`${text.heading} ${index + 1} ${result}`.trim()}
            onClick={() => onSelect(index)}
          >
            {index + 1}
            {passed !== undefined && (passed ? " ✓" : " ✗")}
          </button>
        );
      })}
    </div>
  );
}
