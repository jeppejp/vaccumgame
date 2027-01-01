import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";
import { button, clickBlocks, code } from "./helpers";

async function finishContractOne(page: Page) {
  await button(page, "New game").click();
  await expect(code(page)).toHaveText("forward()");
  await clickBlocks(page, "clean");
  await clickBlocks(page, "move forward", "clean", "move forward", "clean");
  await expect(page.getByText("6 statements", { exact: true })).toBeVisible();
  await button(page, "Run").click();
  await button(page, "Skip").click();
  await expect(page.getByText("The client is happy!")).toBeVisible();
}

test("keeps progress after a reload", async ({ page }) => {
  await page.goto("/");
  await expect(button(page, "Continue")).toHaveCount(0);
  await finishContractOne(page);
  await expect(page.getByText("holds 120 battery")).toBeVisible();

  await page.reload();
  await button(page, "Continue").click();
  await expect(page.getByLabel("3 of 3 stars")).toBeVisible();
  await expect(button(page, "Start: Around the Corner")).toBeEnabled();
  await expect(button(page, "Start: The Long Hallway")).toBeDisabled();

  // The program is kept, and the robot has its new battery.
  await button(page, "Play again: First Charge").click();
  await expect(code(page)).toHaveText(/^(forward\(\)\s+clean\(\)\s*){3}$/);
  await expect(page.getByText("120 / 120")).toBeVisible();
});

test("saves to a file and loads it again", async ({ page }) => {
  await page.goto("/");
  await finishContractOne(page);
  await page.reload();
  const downloading = page.waitForEvent("download");
  await button(page, "Save progress to a file").click();
  const file = await (await downloading).path();
  expect(JSON.parse(readFileSync(file, "utf8")).version).toBe(1);

  await button(page, "New game").click();
  await button(page, "Erase and continue").click();
  await expect(code(page)).toHaveText("forward()");
  await button(page, "← Contracts").click();
  await expect(button(page, "Start: Around the Corner")).toBeDisabled();
  await button(page, "← Title screen").click();

  await page.locator("input[type=file]").setInputFiles(file);
  await button(page, "Erase and continue").click();
  await expect(button(page, "Start: Around the Corner")).toBeEnabled();
});

test("keeps a save it cannot read", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("vacuumgame-save", "broken"));
  await page.reload();
  await expect(page.getByText("could not be read")).toBeVisible();
  await button(page, "New game").click();
  await expect(code(page)).toHaveText("forward()");
  expect(
    await page.evaluate(() =>
      localStorage.getItem("vacuumgame-unreadable-save"),
    ),
  ).toBe("broken");
});

test("follows progress made in another tab", async ({ page, context }) => {
  await page.goto("/");
  const other = await context.newPage();
  await other.goto("/");
  await page.bringToFront();
  await finishContractOne(page);
  await other.bringToFront();
  await button(other, "Continue").click();
  await expect(button(other, "Start: Around the Corner")).toBeEnabled();
});
