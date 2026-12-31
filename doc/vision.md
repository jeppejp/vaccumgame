# Vision

## The idea

You run a one-robot cleaning business. Each client's home is a puzzle: write a program, press Run, and watch your vacuum follow it exactly, including the mistakes. Every finished home unlocks new hardware or sensors, and a more capable language along the way.

## Who it is for

1. **Curious beginners** who have never programmed. Blocks get them started without syntax errors.
2. **Puzzle players** who enjoy optimising, as in *Human Resource Machine* or *Opus Magnum*.
3. **People who already code**, who will move quickly to the text levels and chase the bonus stars.

Beginners win when these groups conflict in the early game; puzzle players win in the late game.

## Design pillars

Use these to settle arguments about features.

1. **The robot does exactly what you said.** No randomness and no hidden rules. The same program on the same layout always gives the same result.
2. **Failure is funny and informative.** Watching the robot ram a sofa should make you smile and show you which line caused it.
3. **New tools arrive when you want them.** Introduce a feature just after a contract that was tedious without it.
4. **What you learn is real.** Loops, conditions, variables, functions and lists work as they do in real languages.

## What makes it interesting

- **Blocks lead into text.** While you build with blocks, the matching code is shown beside them, so the later switch is to something you have been reading for hours.
- **Several layouts per contract.** Once sensors arrive, a hard-coded route no longer works because the furniture moves. You need a real algorithm.
- **Two kinds of growth.** New hardware improves the robot; new firmware improves what you can express. Both come from completing contracts.

## Not in scope

These are deliberate exclusions for version 1.0:

- Multiplayer, accounts, online leaderboards or any server
- Realistic physics or driving the robot by hand
- Several robots at once
- A level editor or user-made levels
- A mobile phone layout (tablets are a maybe)
- In-app purchases or ads

## How we will know it works

Targets for playtests with new players:

- Someone who has never coded completes the first contract within 5 minutes, without help.
- Most testers who finish contract 6 choose to keep going after text code unlocks.
- When a run fails, testers can usually say why before they edit the program.
