import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createContext, runInContext } from "node:vm";

const source = readFileSync(new URL("../script.js", import.meta.url), "utf8");

function setup({ value = "Coder\nBuilding things", modern, legacy = () => false } = {}) {
  const calls = [];
  const result = {
    value,
    focus() { calls.push("focus"); },
    select() { calls.push("select"); },
  };
  const status = { textContent: "" };
  const document = {
    getElementById(id) {
      return {
        result,
        "copy-status": status,
        name: { value: "Sample Person" },
        profession: { value: "Engineer" },
        category: { value: "coder" },
      }[id];
    },
    execCommand(method) {
      calls.push(method);
      return legacy();
    },
  };
  const clipboard = modern && {
    async writeText(text) {
      calls.push(["writeText", text]);
      return modern();
    },
  };
  const context = createContext({
    document,
    navigator: { clipboard },
    alert(message) { calls.push(["alert", message]); },
  });
  runInContext(source, context);
  return { calls, status, copy: context.copyBio, generate: context.generateBio };
}

test("blank results do not attempt a copy or claim success", async () => {
  const { copy, calls, status } = setup({ value: "" });
  await copy();
  assert.deepEqual(calls, []);
  assert.equal(status.textContent, "Generate a bio first.");
});

test("copies the exact multiline result through the modern clipboard", async () => {
  const { copy, calls, status } = setup({ modern: async () => {} });
  await copy();
  assert.deepEqual(calls, [["writeText", "Coder\nBuilding things"]]);
  assert.equal(status.textContent, "Bio copied.");
});

test("when writing is unavailable, confirms a successful legacy copy", async () => {
  const { copy, calls, status } = setup({ legacy: () => true });
  await copy();
  assert.deepEqual(calls, ["focus", "select", "copy"]);
  assert.equal(status.textContent, "Bio copied.");
});

test("clipboard denial reports manual copy rather than success", async () => {
  const { copy, calls, status } = setup({
    modern: async () => { throw new Error("Clipboard denied"); },
  });
  await copy();
  assert.deepEqual(calls, [["writeText", "Coder\nBuilding things"], "focus", "select", "copy"]);
  assert.equal(status.textContent, "Couldn’t copy automatically. Copy the selected bio manually.");
});

test("a thrown legacy copy error still gives manual instructions", async () => {
  const { copy, status } = setup({
    legacy: () => { throw new Error("Legacy clipboard blocked"); },
  });
  await copy();
  assert.match(status.textContent, /Copy the selected bio manually/);
});


test("generating a new bio clears feedback from the old copy", async () => {
  const { copy, generate, status } = setup({ legacy: () => true });
  await copy();
  assert.equal(status.textContent, "Bio copied.");
  generate();
  assert.equal(status.textContent, "");
});
