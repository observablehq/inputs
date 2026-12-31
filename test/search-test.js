import assert from "node:assert";
import * as Inputs from "../src/index.js";
import it from "./jsdom.js";

it("Inputs.search(data) exposes the current query during input events", () => {
  const s = Inputs.search(["red", "green", "blue"], {query: "gr"});
  const events = [];
  s.addEventListener("input", () => events.push([s.query, s.value]));
  assert.strictEqual(s.query, "gr");
  s.query = "bl";
  assert.deepStrictEqual(s.value, ["blue"]);
  for (const query of ["re", ""]) {
    s.elements.input.value = query;
    s.elements.input.dispatchEvent(new Event("input", {bubbles: true}));
  }
  assert.deepStrictEqual(events, [
    ["re", ["red"]],
    ["", ["red", "green", "blue"]]
  ]);
});

it("Inputs.search(data) handles word boundaries", () => {
  const s = Inputs.search(["red", "blue", "The Real", "Mr.Real", "un-real"], {query: "re"});
  assert.deepStrictEqual(s.value, ["red", "The Real", "Mr.Real"]);
});

it("Inputs.search(data) supports Cyrillic symbols", () => {
  const s = Inputs.search(["red", "дом", "чудо", "Река Дон"], {query: "до"});
  assert.deepStrictEqual(s.value, ["дом", "Река Дон"]);
});
