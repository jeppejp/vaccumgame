import { expect, type Page, test } from "@playwright/test";
import { button, clickBlocks, code, labelFromTop } from "./helpers";

/** The blocks of the program, not those in the toolbox or the bin. */
const program = (page: Page) =>
  page.locator(".blocklyBlockCanvas:not(.blocklyFlyout *)");

/** Selects a block in the program, so the next one goes after or inside it. */
async function select(page: Page, label: string, which = 0) {
  const text = await labelFromTop(program(page), label, which);
  await text.click();
}

async function setRepeat(page: Page, count: number) {
  await program(page).locator(".blocklyNumberField").last().click();
  await page.keyboard.type(String(count));
  await page.keyboard.press("Enter");
}

async function pass(page: Page, text: string) {
  await expect
    .poll(async () => (await code(page).innerText()).trim())
    .toBe(text.trim());
  await button(page, "Run").click();
  await button(page, "Skip").click();
  await expect(page.getByText("The client is happy!")).toBeVisible();
}

test("plays from a new game to the end of contract 6", async ({ page }) => {
  const errors: Error[] = [];
  page.on("pageerror", (error) => errors.push(error));
  const next = () => button(page, "Next contract").click();
  const [go, left, right] = ["move forward", "turn left ↺", "turn right ↻"];

  await page.goto("/");
  await button(page, "New game").click();
  await expect(code(page)).toHaveText("forward()");
  await clickBlocks(page, "clean", go, "clean", go, "clean");
  await pass(
    page,
    "forward()\nclean()\nforward()\nclean()\nforward()\nclean()",
  );
  await next();

  const leg = [go, go, "clean"];
  await clickBlocks(page, ...leg, right, ...leg, left, ...leg);
  const legText = "forward()\nforward()\nclean()\n";
  await pass(page, `${legText}turn_right()\n${legText}turn_left()\n${legText}`);
  await next();

  await clickBlocks(page, "repeat");
  await setRepeat(page, 12);
  await clickBlocks(page, go, "clean");
  await pass(page, "repeat 12:\n    forward()\n    clean()");
  await next();

  // Going back to the left for every row.
  await clickBlocks(page, "repeat", "repeat", go, "clean");
  await select(page, "repeat", 1);
  await clickBlocks(page, right, right, "repeat", go);
  await select(page, "repeat", 2);
  await clickBlocks(page, left, go, "clean", left);
  await pass(
    page,
    `
repeat 4:
    repeat 4:
        forward()
        clean()
    turn_right()
    turn_right()
    repeat 4:
        forward()
    turn_left()
    forward()
    clean()
    turn_left()`,
  );
  await next();

  // A program for one layout fails, and the game shows where.
  await clickBlocks(page, "repeat");
  await setRepeat(page, 15);
  await clickBlocks(page, go);
  await button(page, "Run").click();
  await button(page, "Skip").click();
  await expect(page.getByText("In layout 1:")).toBeVisible();
  await button(page, "Layout 2 failed").click();
  await button(page, "Watch layout 1").click();
  await expect(button(page, "Pause")).toBeVisible();

  await button(page, "Reset").click();
  await select(page, "repeat");
  await page.keyboard.press("Delete");
  await expect(code(page)).toContainText("Click blocks");
  await clickBlocks(page, "repeat");
  await setRepeat(page, 15);
  await clickBlocks(page, "if", "blocked ahead?", right);
  await select(page, "if");
  await clickBlocks(page, go, "if", "dirt here?", "clean");
  await pass(
    page,
    `
repeat 15:
    if blocked_ahead():
        turn_right()
    forward()
    if dirt_here():
        clean()`,
  );
  await expect(button(page, "Layout 3 passed")).toBeVisible();
  await next();

  await clickBlocks(page, go, "while", "not", "at dock?");
  await clickBlocks(page, "if", "dirt here?", "clean");
  await select(page, "if");
  await clickBlocks(page, left, "while", "blocked ahead?", right);
  await select(page, "while", 1);
  await clickBlocks(page, go);
  await pass(
    page,
    `
forward()
while not at_dock():
    if dirt_here():
        clean()
    turn_left()
    while blocked_ahead():
        turn_right()
    forward()`,
  );
  await expect(page.getByText("last contract so far")).toBeVisible();

  await page.reload();
  await button(page, "Continue").click();
  await expect(page.getByRole("img", { name: "of 3 stars" })).toHaveCount(6);
  await button(page, "My robot").click();
  await expect(page.getByText("Still to come")).toHaveCount(0);
  expect(errors).toEqual([]);
});
