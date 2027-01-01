import { expect, type Locator, type Page } from "@playwright/test";

export const button = (page: Page, name: string | RegExp) =>
  page.getByRole("button", { name, exact: typeof name === "string" });

export const code = (page: Page) => page.locator(".code pre");

/**
 * The label that is `which` places from the top. Blockly changes the order of
 * blocks in the page when they are clicked, so only their position is reliable.
 */
export async function labelFromTop(blocks: Locator, label: string, which = 0) {
  const matches = await blocks.getByText(label, { exact: true }).all();
  const placed = await Promise.all(
    matches.map(async (match) => ({
      match,
      y: (await match.boundingBox())?.y ?? Infinity,
    })),
  );
  const found = placed.sort((a, b) => a.y - b.y)[which];
  if (!found) throw new Error(`No block "${label}"`);
  return found.match;
}

/** Adds blocks by clicking them in the toolbox, scrolling to them if needed. */
export async function clickBlocks(page: Page, ...labels: string[]) {
  const toolbox = page.locator(".blocklyFlyout").first();
  for (const label of labels) {
    await expect(async () => {
      // "if" and "if else" share a label, and the plain one is higher up.
      const block = await labelFromTop(toolbox, label);
      const area = await page.locator(".blocks").boundingBox();
      const target = await block.boundingBox();
      if (!area || !target) throw new Error(`No block "${label}"`);
      const above = area.y - target.y;
      const below = target.y + target.height - (area.y + area.height);
      if (above <= 0 && below <= 0) return block.click();
      await page.mouse.move(area.x + 60, area.y + 200);
      await page.mouse.wheel(0, above > 0 ? -above - 40 : below + 40);
      throw new Error(`"${label}" is out of view`);
    }).toPass({ timeout: 5000 });
  }
}
