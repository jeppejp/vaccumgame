# Interface

## Screens

| Screen | Purpose |
| --- | --- |
| Title | Continue, new game, save export and import |
| Contract board | Choose a contract; shows stars, what each contract unlocks, and what is still locked |
| Workshop | The main screen: room, program and playback |
| Robot | See unlocked hardware and sensors, and what they do |
| Results | Stars, new unlocks, next contract |
| Settings | Sound, motion, colours, text size (Milestone 5) |

The title screen appears each time the game opens. **New game** goes straight into contract 1, and **Continue** goes to the contract board. Starting a new game or loading a file asks first if it would erase progress. Results appear inside the workshop, below the room.

## Workshop layout

```text
+----------------------------------------------------------+
| < Contracts    5. They Moved the Sofa                    |
+---------------------------+------------------------------+
| Layout  [1] [2] [3]       |  Blocks | Text               |
|                           |                              |
|                           |                              |
|          ROOM             |        PROGRAM EDITOR        |
|                           |                              |
|                           |                              |
+---------------------------+------------------------------+
| Goal: 90% clean           |  Log / errors                |
| Battery 42/60   Tick 18   |  Program size 7              |
+---------------------------+------------------------------+
| [Run] [Back] [Step] [Reset] |<---o--->| [Skip] 1x 2x 8x  |
+----------------------------------------------------------+
```

Room and editor sit side by side because players look back and forth constantly. The text version of a block program sits beside the blocks in a wide window, and below them in a narrow one. Dragging the divider is still to come. The design target is a window at least 1024 pixels wide.

The room explains itself: a legend shows what each dirt level and floor in this room means for the current robot, pointing at a tile describes it, and the robot's battery and suction power are always visible.

## Playback

Pressing Run calculates every layout immediately, then animates the selected one. This allows:

- Pause, step forward, step **backward**, and dragging a timeline
- Speeds of 1x, 2x and 8x, or skipping straight to the result
- Highlighting the current block or line at every moment
- Jumping to the first error or bump

Layouts are marked as passed or failed once the player has watched or skipped a run. If one failed, the results describe the first failing layout and offer to play it. Editing the program ends playback and resets the room.

## Editors

**Blocks:** a toolbox with only the unlocked blocks, in the order actions, conditions, control. The tall control blocks come last, so that as many blocks as possible fit without scrolling. New blocks will be badged the first time they appear. A panel shows the matching text.

Blocks are added by dragging them, or by clicking them in the toolbox. A clicked block becomes the selected block, so clicking several builds a program from top to bottom:

- An action or control block goes inside the selected block if that has an empty body, and otherwise below it. With nothing selected it goes at the end of the program.
- A condition goes into the nearest empty condition, looking outwards from the selected block and then through the whole program. If there is none, it is placed loose below the program.

**Text:** syntax highlighting, autocomplete for unlocked functions, errors underlined while typing, and a reference panel listing everything available. Locked features are listed with how to unlock them.

## Teaching

- No long tutorials. Each new idea gets one short client message and a contract that needs it.
- Hints are opt-in, in up to three steps from a nudge to a partial solution. They cost nothing.
- Contract 1 starts with one block already placed, so pressing Run does something right away.

## Look and sound

- A clean, flat, top-down style with warm homes and a slightly grumpy robot.
- Dirt levels differ in shape and density, not only colour.
- Personality comes from small animations: a wobble on bumping, a droop on empty battery, a spin on success.
- Soft motor and suction sounds, a bump sound, and a completion chime.

The final art direction is an [open question](decisions.md#open-questions). Development starts with simple shapes.

## Accessibility

- Everything works with the keyboard, including the block editor, where [Blockly provides it](architecture.md#block-editor).
- Colour is never the only signal.
- A reduced-motion setting, defaulting to the system preference.
- Adjustable text size in the editor.
- Every sound has a visual equivalent.
- Run results are also given as text for screen readers.
