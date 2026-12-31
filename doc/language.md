# Programming language

Working name: **VacScript**. It is a small language with Python-like syntax, built for this game. Blocks and text are two ways to write the same language.

## Goals

- Looks like real code, so the skill carries over to Python.
- Can be paused, stepped, and limited, which the game needs for playback.
- Gives error messages a beginner can act on.

It is not Python and does not try to be compatible.

## Example

This follows a wall until it returns to the dock:

```python
# Leave the dock first
forward()

while not at_dock():
    if dirt_here():
        clean()
    if blocked_ahead():
        turn_right()
    else:
        forward()
```

It works in an empty rectangular room, with the dock in the top-left corner and the robot facing east.

## Features

| Feature | Example | Firmware |
| --- | --- | --- |
| Action | `forward()` | 1.0 |
| Counted loop | `repeat 4:` | 1.1 |
| Condition | `if` / `elif` / `else` | 1.2 |
| Conditional loop | `while not at_dock():` | 1.2 |
| Logic | `not`, `and`, `or`, `True`, `False` | 1.2 |
| Comparison | `==` `!=` `<` `<=` `>` `>=` | 2.0 |
| Variable | `steps = steps + 1` | 2.0 |
| Arithmetic | `+` `-` `*` `//` `%` | 2.0 |
| Loop control | `break`, `continue` | 2.0 |
| Function | `def`, `return` | 2.1 |
| List | `[1, 2, 3]`, `items[0]`, `len(items)`, `append(items, 4)` | 3.0 |
| List loop | `for item in items:` | 3.0 |

## Built-in functions

| Function | Returns | Requires |
| --- | --- | --- |
| `forward()`, `turn_left()`, `turn_right()`, `clean()` | nothing | Firmware 1.0 |
| `wait()` | nothing | Firmware 2.0 |
| `log(value)` | nothing; writes to the run log | Firmware 2.0 |
| `blocked_ahead()` | true if a wall, furniture or pet is ahead | Bump sensor |
| `dirt_here()` | true if this tile is dirty | Dirt sensor |
| `at_dock()` | true if on the dock | Dock sensor |
| `dirt_ahead()` | true if the tile ahead is dirty | Dirt scanner |
| `battery()` | battery left | Battery gauge |
| `distance_ahead()` | free tiles before the next obstacle | Range finder |
| `x()`, `y()` | position in the room | Position tracker |
| `heading()` | 0 north, 1 east, 2 south, 3 west | Position tracker |

All sensors also need firmware 1.2, which unlocks no later than the first of them. See [progression.md](progression.md#contracts-and-unlocks) for when each arrives. Exact action rules are in [gameplay.md](gameplay.md#actions).

## Rules

- **Values** are whole numbers, booleans and lists. Leaving out decimals avoids rounding surprises.
- **Division** `//` rounds down, and `%` matches it, as in Python. Dividing by zero is an error.
- **Conditions must be booleans.** `if 3:` is an error, not true.
- **`and` and `or`** skip the right side when the left side settles the answer.
- **`repeat`** works out its count once, before the loop starts. A negative count is an error.
- **Variables** assigned inside a function are local to it. Functions can read outer variables but not reassign them.
- **Lists** are shared, not copied, when assigned or passed. An index outside the list is an error.
- **Recursion** is allowed, up to a call depth of 100.
- **Indentation** is four spaces per level. The editor converts tabs.
- **Nesting** of blocks and parentheses is limited to 100 levels.

## Compute limits

Thinking is free in game time, so limits stop endless loops from freezing the game:

- 10,000 interpreter steps between two actions
- 1,000,000 interpreter steps in a whole run

Exceeding either fails the run with a message pointing at the loop. An interpreter step is one statement or expression evaluated.

## Blocks

- Blocks cover every 1.x feature and nothing beyond.
- The matching text is shown, read-only, beside the blocks.
- From firmware 2.0, **Convert to text** copies a block program into the text editor. The original blocks are kept.
- There is no conversion from text to blocks.

The reasoning is in [decision 7](decisions.md#7-blocks-convert-to-text-but-not-back).

## Error messages

Each message says what happened, where, and what to try.

| Situation | Message |
| --- | --- |
| Missing colon | Line 3: `while` needs a `:` at the end. |
| Unknown name | Line 5: I don't know `foward`. Did you mean `forward`? |
| Locked feature | Line 2: `def` needs firmware 2.1. Complete contract 8 to unlock it. |
| Missing hardware | Line 4: `battery()` needs the Battery gauge. Complete contract 6 to unlock it. |
| Endless loop | Line 7: this loop kept going without moving the robot. |

## Grammar

`INDENT`, `DEDENT` and `NEWLINE` come from the tokenizer.

```ebnf
program     = { statement } ;
statement   = simple NEWLINE | compound ;
simple      = assignment | call | "break" | "continue" | "return" [ expr ] ;
assignment  = target "=" expr ;
target      = NAME [ "[" expr "]" ] ;
compound    = repeat | while | for | if | def ;
repeat      = "repeat" expr ":" block ;
while       = "while" expr ":" block ;
for         = "for" NAME "in" expr ":" block ;
if          = "if" expr ":" block
              { "elif" expr ":" block }
              [ "else" ":" block ] ;
def         = "def" NAME "(" [ NAME { "," NAME } ] ")" ":" block ;
block       = NEWLINE INDENT statement { statement } DEDENT ;

expr        = and_expr { "or" and_expr } ;
and_expr    = not_expr { "and" not_expr } ;
not_expr    = "not" not_expr | comparison ;
comparison  = sum [ ( "==" | "!=" | "<" | "<=" | ">" | ">=" ) sum ] ;
sum         = term { ( "+" | "-" ) term } ;
term        = unary { ( "*" | "//" | "%" ) unary } ;
unary       = "-" unary | postfix ;
postfix     = atom { "[" expr "]" } ;
atom        = NUMBER | "True" | "False" | call | NAME | list | "(" expr ")" ;
call        = NAME "(" [ expr { "," expr } ] ")" ;
list        = "[" [ expr { "," expr } ] "]" ;
```

`def` is only allowed at the top level of a program, `return` only inside a function, and `break` / `continue` only inside a loop. The parser checks these separately.
