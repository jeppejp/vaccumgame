# Decisions

Status meanings:

- **Accepted**: chosen or approved by the project owner.
- **Proposed**: a recommendation awaiting the owner's approval.
- **Replaced**: no longer applies; links to the newer entry.

| # | Decision | Status |
| --- | --- | --- |
| 1 | Start with blocks, then unlock text | Accepted |
| 2 | Web game in TypeScript | Accepted |
| 3 | Grid-based, turn-based simulation | Accepted |
| 4 | Upgrade progression | Accepted |
| 5 | Build our own small language | Accepted |
| 6 | Python-like syntax | Accepted |
| 7 | Blocks convert to text, but not back | Accepted |
| 8 | Calculate the whole run before animating | Accepted |
| 9 | Money buys hardware; contracts unlock firmware | Replaced by [15](#15-contracts-unlock-everything-no-money) |
| 10 | One-time payouts and full refunds | Replaced by [15](#15-contracts-unlock-everything-no-money) |
| 11 | Several visible layouts instead of randomness | Accepted |
| 12 | Blockly and CodeMirror for the editors | Accepted |
| 13 | React for the interface, Canvas 2D for the room | Accepted |
| 14 | No server; saves stay in the browser | Accepted |
| 15 | Contracts unlock everything; no money | Accepted |

All entries are dated 2026-12-31.

## 1. Start with blocks, then unlock text

**Why:** the widest audience. Beginners avoid syntax at first, and the switch to text becomes a reward.
**Cost:** two editors to build and maintain. Decisions 5 and 7 limit this.
**Alternatives:** text only (cheaper, but loses beginners); blocks only (no path to real code).

## 2. Web game in TypeScript

**Why:** nothing to install, easy to share for playtests, and mature editor components exist. It can be wrapped as a desktop app later.
**Alternatives:** Godot or Unity. Both are stronger for graphics, but this game is mostly interface and code editing.

## 3. Grid-based, turn-based simulation

**Why:** predictable, easy to reason about, and simple to score and test.
**Cost:** less realistic than a real vacuum.
**Alternative:** continuous movement with imprecise sensors.

## 4. Upgrade progression

**Why:** clear long-term motivation, and a natural way to introduce features gradually.
**Cost:** needs economy balancing, and contracts must work with different hardware.
**Alternatives:** standalone puzzle levels; an open sandbox.

## 5. Build our own small language

**Why:** the game must pause at each action, highlight the current line, stop endless loops, lock features, and give friendly errors. All are simple in an interpreter we control.
**Cost:** we write and test a parser and interpreter. The language is small enough to keep this modest.
**Alternatives:** running player JavaScript in a sandbox (hard to pause, step and restrict); a Python runtime in the browser (large download, hard to restrict).

## 6. Python-like syntax

**Why:** little punctuation, reads nearly like English, and prepares players for a widely taught language.
**Cost:** indentation errors confuse beginners, and the tokenizer is slightly harder to write. The editor should indent automatically.
**Alternative:** JavaScript-like syntax with braces.

## 7. Blocks convert to text, but not back

**Why:** two-way conversion would need a block for every text feature and would lose comments and formatting. One-way conversion gives most of the benefit.
**Cost:** players cannot return to blocks with a program they edited as text. The original blocks are kept to soften this.

## 8. Calculate the whole run before animating

**Why:** programs take no live input, so the result is fixed the moment Run is pressed. Storing it gives rewind, a timeline and instant results, and keeps drawing separate from rules.
**Cost:** features that need input during a run would require rethinking this.

## 9. Money buys hardware; contracts unlock firmware

**Why:** the teaching order stays under our control, while the shop still offers real choices.
**Alternative:** selling language features, which lets players skip or miss essential concepts.

## 10. One-time payouts and full refunds

**Why:** no grinding, and no way to get stuck after a poor purchase.
**Cost:** purchases feel less weighty.
**Alternative:** repeatable income, which rewards repetition over better programs.

## 11. Several visible layouts instead of randomness

**Why:** forces general solutions while staying fair and repeatable.
**Alternative:** random rooms, where passing could be luck and bugs are hard to reproduce.

## 12. Blockly and CodeMirror for the editors

**Why:** both are established open-source libraries, and building either kind of editor ourselves would be a project of its own.
**Cost:** Blockly's look and size. A prototype comes before we commit; see [todo.md](todo.md#research).
**Alternative:** Monaco for text, which is heavier and aimed at full development tools.

## 13. React for the interface, Canvas 2D for the room

**Why:** the interface is panels, lists and forms, which React handles well. The room is a small grid that Canvas 2D can draw without another library.
**Alternatives:** PixiJS or Phaser, worth revisiting if visual effects outgrow Canvas 2D.

## 14. No server; saves stay in the browser

**Why:** no running costs, no accounts, no personal data, and it works on any static host.
**Cost:** no sync between devices. File export and import covers the basics.

## 15. Contracts unlock everything; no money

Replaces: 9 and 10. Also removes the economy balancing mentioned in 4.

**Why:** every level gives a new toy straight away, and there is no shop or economy to build and balance. Everyone reaches a contract with the same tools, so contracts are easier to design and test.
**Cost:** players no longer choose their upgrades, and each contract needs something worth unlocking.
**Alternative:** the shop in 9 and 10.

## Open questions

| Question | Needed by | Current lean |
| --- | --- | --- |
| What is the game called? | Milestone 5 | None yet |
| What is the art style, and who makes the art? | Milestone 5 | Simple shapes until then |
| Free, paid or open source? | Milestone 6 | None yet |
| Which languages will the interface support? | Milestone 2 | English first, with text kept in one place |
| Should bumping carry a penalty or a bonus goal? | Milestone 3 | No penalty |
| Should the robot have a dust bin that fills up? | Milestone 5 | Not in 1.0 unless late contracts need variety |
| What do contracts 11 to 25 unlock? Only Suction III is left after contract 10 | Milestone 5 | More sensors and upgrade tiers, or a shorter game |
| Do tablets need support? | Milestone 5 | Only if it comes cheaply |

## Adding a decision

Copy this to the end of the numbered entries, and add a row to the table:

```markdown
## N. Title

Date: YYYY-MM-DD. Replaces: #M, if any.

**Why:** ...
**Cost:** ...
**Alternatives:** ...
```
