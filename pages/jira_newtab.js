import "../lib/utils.js";
import "../lib/settings.js";
import "../lib/keyboard_utils.js";
import "../lib/dom_utils.js";
import { JiraPanel } from "./jira_panel.js";

await Settings.onLoaded();

const newTab = document.querySelector("main");
const searchForm = newTab.querySelector("form");
const dialog = document.querySelector("dialog");
const panel = new JiraPanel(dialog.querySelector("form"), {
  dismiss,
  navigate(url) {
    dismiss();
    void chrome.tabs.create({ url });
  },
});

function dismiss() {
  panel.reset();
  dialog.close();
  newTab.focus();
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = searchForm.elements.query.value.trim();
  if (text) void chrome.search.query({ text, disposition: "CURRENT_TAB" });
});

dialog.addEventListener("cancel", (event) => event.preventDefault());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dismiss();
});

let prefixUntil = 0;
document.addEventListener("focusin", () => {
  prefixUntil = 0;
});
globalThis.addEventListener("blur", () => {
  prefixUntil = 0;
});
document.addEventListener("keydown", (event) => {
  if (!event.isTrusted || event.isComposing || event.repeat || dialog.open) return;
  if (KeyboardUtils.isEscape(event)) {
    event.preventDefault();
    prefixUntil = 0;
    newTab.focus();
    return;
  }
  if (event.key === "Shift") return;
  if (event.altKey || event.ctrlKey || event.metaKey || searchForm.contains(event.target)) {
    prefixUntil = 0;
    return;
  }

  const now = performance.now();
  const opensJira = now < prefixUntil && event.key.toLowerCase() === "m";
  prefixUntil = event.key === "g" ? now + 1000 : 0;
  if (!opensJira) return;

  const project = event.shiftKey || event.key === "M" ? "MOS" : "MGM";
  event.preventDefault();
  dialog.showModal();
  void panel.show(project);
});
