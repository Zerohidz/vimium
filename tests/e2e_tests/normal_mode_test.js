import { assert, context, setup, should, teardown } from "../vendor/shoulda.js";
import * as e2e from "./harness.js";

const tallPage = `<div style="height: 5000px">Tall page</div>`;

context("normal mode", () => {
  setup(e2e.setup);
  teardown(e2e.teardown);

  should("smoothly scroll half a page with Ctrl+D and Ctrl+U", async ({ tab }) => {
    const shortcuts = await tab.harness.evalInBackground(() => chrome.commands.getAll());
    for (const name of ["halfPageDown", "halfPageUp"]) {
      assert.equal(true, Boolean(shortcuts.find((command) => command.name === name)?.shortcut));
    }
    await tab.load(tallPage);
    await tab.evaluate(() => {
      globalThis.scrollPositions = [];
      addEventListener("scroll", () => globalThis.scrollPositions.push(scrollY));
    });

    await tab.page.keyboard.down("Control");
    await tab.page.keyboard.down("d");
    await tab.waitFor(() => tab.evaluate(() => scrollY >= innerHeight / 2 - 1));
    // Keep the keys held long enough for continuous scrolling to overshoot the target.
    await tab.evaluate(() => new Promise((resolve) => setTimeout(resolve, 200)));
    const down = await tab.evaluate(() => ({
      position: scrollY,
      halfPage: innerHeight / 2,
      frames: globalThis.scrollPositions.length,
    }));
    assert.equal(true, Math.abs(down.position - down.halfPage) <= 1);
    assert.equal(true, down.frames > 1);
    await tab.page.keyboard.up("d");

    await tab.page.keyboard.down("u");
    await tab.waitFor(() => tab.evaluate(() => scrollY === 0));
    await tab.page.keyboard.up("u");
    await tab.page.keyboard.up("Control");
  });

  should("use a custom key mapping from settings", async ({ tab }) => {
    await tab.harness.setSettings({ keyMappings: "map x scrollToBottom" });
    await tab.load(tallPage);
    await tab.keys("x");
    await tab.waitFor(() =>
      tab.evaluate(() => globalThis.scrollY + globalThis.innerHeight >= document.body.scrollHeight)
    );
  });

  should("ignore keys on a page matched by an exclusion rule", async ({ tab }) => {
    await tab.harness.setSettings({
      exclusionRules: [{ pattern: "http://localhost*", passKeys: "" }],
    });
    await tab.load(`<a href="/fixtures/link_destination.html">target</a>`);
    await tab.keys("f");
    assert.equal([], await tab.hintMarkers());
  });
});
