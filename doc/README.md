# Vacuum Game: project documentation

A browser game where you program a robot vacuum, clean people's homes, and unlock better hardware with every home you finish. You start with drag-and-drop blocks and graduate to text code.

"Vacuum Game" is a working title. **Status:** contracts 1 to 4 are playable in the browser with blocks. There is no progression or saving yet. Setup steps are in the [root README](../README.md).

## Contents

| Document | What it covers |
| --- | --- |
| [vision.md](vision.md) | What the game is, who it is for, what it is not |
| [gameplay.md](gameplay.md) | Rules: tiles, actions, battery, scoring |
| [progression.md](progression.md) | Contracts and the hardware, sensors and firmware they unlock |
| [language.md](language.md) | The programming language, in blocks and text |
| [ui.md](ui.md) | Screens, editors, playback, accessibility |
| [architecture.md](architecture.md) | Tech stack, modules, data formats, testing |
| [decisions.md](decisions.md) | Every decision with its reasoning, plus open questions |
| [roadmap.md](roadmap.md) | Milestones and what "done" means for each |
| [todo.md](todo.md) | The working task list |

## Glossary

| Term | Meaning |
| --- | --- |
| Contract | A level: a home to clean, with a goal and something to unlock |
| Layout | One arrangement of a contract's room. A contract can have several, and one program must handle all of them |
| Tick | One unit of game time. Each action takes one |
| Hardware | Robot upgrades and sensors unlocked by completing contracts, such as a bigger battery |
| Firmware | Language features unlocked by completing contracts |
| Par | The time or program size to match or beat for a bonus star |
| Trace | The recorded result of a run, which the game plays back |

## Keeping this up to date

- Each fact lives in one document; the others link to it.
- When a decision changes, add a new entry to [decisions.md](decisions.md) and mark the old one as replaced. Do not rewrite it.
- Update the docs in the same commit as the code that changes them.
- Numbers marked *starting value* are guesses to be tuned by playtesting.
