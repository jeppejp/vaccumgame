import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useState,
} from "react";
import type { Contract } from "../content/contract";
import { check } from "../core/language/checker";
import { formatIssue, type Issue } from "../core/language/issue";
import { print } from "../core/language/printer";
import { type Loadout, unlockTable } from "../core/progression/unlocks";
import { attempt, type Score } from "../core/scoring/score";
import { programSize } from "../core/scoring/size";
import { loadLayout } from "../core/sim/layout";
import { buildRobot } from "../core/sim/robot";
import type { BlockProgram } from "../editor/blocks/blockEditor";
import { firstBump, momentAt, totalDirt } from "../render/playback";
import type { SavedBlocks } from "../save/save";
import { en } from "../strings/en";
import { Controls } from "./Controls";
import { LayoutTabs } from "./LayoutTabs";
import { describeTile, Legend } from "./Legend";
import { Results } from "./Results";
import { RoomCanvas } from "./RoomCanvas";
import { useMediaQuery } from "./useMediaQuery";
import { usePlayback } from "./usePlayback";

// Blockly is large, so it loads separately from the rest of the game.
const BlockPane = lazy(() => import("./BlockPane"));

interface Props {
  contract: Contract;
  number: number;
  loadout: Loadout;
  /** Whether passing unlocks something. */
  firstTime: boolean;
  saved: SavedBlocks | undefined;
  onSave: (saved: SavedBlocks) => void;
  onPass: (score: Score) => void;
  onBack: () => void;
  onNext: (() => void) | undefined;
}

export function Workshop({
  contract,
  number,
  loadout,
  firstTime,
  saved,
  onSave,
  onPass,
  onBack,
  onNext,
}: Props) {
  const dark = useMediaQuery("(prefers-color-scheme: dark)");
  const calm = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [program, setProgram] = useState<BlockProgram>();
  const [score, setScore] = useState<Score>();
  /** The score stays hidden until the player has watched or skipped a run. */
  const [revealed, setRevealed] = useState(false);
  const [layoutIndex, setLayoutIndex] = useState(0);
  const [problem, setProblem] = useState<string>();
  const [problemBlock, setProblemBlock] = useState<string>();
  const [pointed, setPointed] = useState<{ x: number; y: number }>();
  const [speed, setSpeed] = useState(1);
  const playback = usePlayback(speed);
  const { time, playing, play, jump } = playback;

  const layout = contract.layouts[layoutIndex];
  if (!layout) throw new Error(`${contract.id} has no layout`);
  const room = useMemo(() => loadLayout(layout), [layout]);
  const robot = useMemo(() => buildRobot(loadout.hardware), [loadout]);

  const trace = score?.layouts[layoutIndex]?.trace;
  const length = trace?.frames.length;
  const shownTime = calm ? Math.ceil(time) : time;
  const moment = useMemo(
    () => momentAt(room, robot.battery, trace, shownTime),
    [room, robot, trace, shownTime],
  );
  const finished = length !== undefined && time >= length;
  if (finished && !revealed) setRevealed(true);

  const reportPass = useEffectEvent(onPass);
  useEffect(() => {
    if (revealed && score?.passed) reportPass(score);
  }, [revealed, score]);

  const changeProgram = useCallback(
    (changed: BlockProgram) => {
      setProgram(changed);
      onSave(changed.saved);
      setScore(undefined);
      setRevealed(false);
      setProblem(undefined);
      setProblemBlock(undefined);
      jump(0);
    },
    [onSave, jump],
  );

  const showIssue = ({ message, location }: Issue) => {
    setProblem(formatIssue({ message, location }));
    if (location.kind === "block") setProblemBlock(location.blockId);
  };

  /** Calculates the run. Returns its length, or undefined if it cannot run. */
  const calculate = (): number | undefined => {
    if (!program) return undefined;
    if (program.program.body.length === 0) {
      setProblem(en.program.nothingToRun);
      return undefined;
    }
    const [issue] = [...program.issues, ...check(program.program, loadout)];
    if (issue) {
      showIssue(issue);
      return undefined;
    }
    const result = attempt(program.program, contract, robot);
    setScore(result);
    return result.layouts[layoutIndex]?.trace.frames.length;
  };

  const run = () => {
    if (length !== undefined && !finished) {
      play(length);
      return;
    }
    const ticks = length ?? calculate();
    if (ticks !== undefined) play(ticks, 0);
  };
  const step = () => {
    const ticks = length ?? calculate();
    if (ticks !== undefined) play(Math.min(ticks, Math.ceil(time) + 1));
  };

  const showLayout = (index: number) => {
    setLayoutIndex(index);
    jump(0);
  };
  const watchLayout = (index: number) => {
    setLayoutIndex(index);
    play(score?.layouts[index]?.trace.frames.length ?? 0, 0);
  };

  const errorLocation = finished ? trace?.error?.location : undefined;
  const highlight =
    problemBlock ??
    (errorLocation?.kind === "block" ? errorLocation.blockId : undefined) ??
    (moment.frame && program?.blockIds.get(moment.frame.nodeId));

  const showResults = score !== undefined && revealed && !playing;
  const pointedTile = pointed && room.tiles[pointed.y]?.[pointed.x];
  const dirtLeft = totalDirt(moment.dirt);

  return (
    <>
      <header>
        <button onClick={onBack}>← {en.board.heading}</button>
        <h1>
          {number}. {contract.title}
        </h1>
      </header>
      <main className="workshop">
        <section className="left">
          <p className="message">{contract.message}</p>
          {contract.layouts.length > 1 && (
            <LayoutTabs
              count={contract.layouts.length}
              selected={layoutIndex}
              results={revealed ? score?.layouts : undefined}
              onSelect={showLayout}
            />
          )}
          <RoomCanvas room={room} moment={moment} onPoint={setPointed} />
          <p className="pointed">
            {pointed && pointedTile
              ? describeTile(
                  pointedTile,
                  moment.dirt[pointed.y]?.[pointed.x] ?? 0,
                  robot,
                )
              : en.tiles.hint}
          </p>
          <dl className="facts">
            <div>
              <dt>{en.goals.heading}</dt>
              <dd>
                {en.goals.clean(contract.goals.cleanPercent)}
                {contract.goals.returnToDock && `. ${en.goals.dock}`}
              </dd>
            </div>
            <div>
              <dt>{en.robot.dirtLeft}</dt>
              <dd>{dirtLeft}</dd>
            </div>
            <div>
              <dt>{en.robot.battery}</dt>
              <dd>
                {moment.robot.battery} / {robot.battery}
              </dd>
            </div>
            <div title={en.robot.suctionHint(robot.suction)}>
              <dt>{en.robot.suction}</dt>
              <dd>{robot.suction}</dd>
            </div>
          </dl>
          <div role="status">
            {problem && <p className="problem">{problem}</p>}
            {showResults && (
              <Results
                contract={contract}
                score={score}
                unlock={firstTime ? unlockTable[number - 1] : undefined}
                selected={layoutIndex}
                onWatch={watchLayout}
                onNext={onNext}
              />
            )}
          </div>
          {!showResults && <Legend room={room} robot={robot} />}
        </section>
        <Suspense
          fallback={<p className="blocks loading">{en.loadingEditor}</p>}
        >
          <BlockPane
            loadout={loadout}
            dark={dark}
            saved={saved}
            starter={contract.starter ?? []}
            onChange={changeProgram}
            highlight={highlight}
          />
        </Suspense>
        <section className="code">
          <h2>{en.program.heading}</h2>
          <pre tabIndex={0}>
            {(program && print(program.program)) || en.program.empty}
          </pre>
          <p>{en.program.size(program ? programSize(program.program) : 0)}</p>
        </section>
      </main>
      <Controls
        playback={playback}
        length={length}
        firstBump={trace && firstBump(trace)}
        speed={speed}
        onSpeed={setSpeed}
        onRun={run}
        onStep={step}
      />
    </>
  );
}
