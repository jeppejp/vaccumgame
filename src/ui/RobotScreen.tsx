import { loadoutAfter, unlockTable } from "../core/progression/unlocks";
import { buildRobot } from "../core/sim/robot";
import { en } from "../strings/en";
import { UnlockList } from "./Unlocks";

const text = en.robotScreen;

interface Props {
  completed: number;
  contractCount: number;
  onBack: () => void;
}

/** What the robot can do now, and what the next contracts add. */
export function RobotScreen({ completed, contractCount, onBack }: Props) {
  const { hardware, firmware } = loadoutAfter(completed);
  const robot = buildRobot(hardware);
  const unlocks = unlockTable.slice(0, contractCount);
  return (
    <>
      <header>
        <button onClick={onBack}>← {en.board.heading}</button>
        <h1>{text.heading}</h1>
      </header>
      <main className="page robot">
        <dl className="facts">
          <div>
            <dt>{en.robot.battery}</dt>
            <dd>{robot.battery}</dd>
          </div>
          <div>
            <dt>{en.robot.suction}</dt>
            <dd>{robot.suction}</dd>
          </div>
          <div>
            <dt>{text.carpetCost}</dt>
            <dd>{robot.carpetWheels ? 1 : 2}</dd>
          </div>
          <div>
            <dt>{text.firmware}</dt>
            <dd>{firmware}</dd>
          </div>
        </dl>
        <section>
          <h2>{text.unlocked}</h2>
          {completed === 0 && <p>{text.nothing}</p>}
          {unlocks.slice(0, completed).map((unlock, index) => (
            <UnlockList key={index} unlock={unlock} />
          ))}
        </section>
        {completed < unlocks.length && (
          <section className="soft">
            <h2>{text.locked}</h2>
            {unlocks.slice(completed).map((unlock, index) => (
              <div key={index}>
                <h3>{text.after(completed + index + 1)}</h3>
                <UnlockList unlock={unlock} />
              </div>
            ))}
          </section>
        )}
      </main>
    </>
  );
}
