import assert from "node:assert";
import * as Inputs from "../src/index.js";
import it from "./jsdom.js";

it("Inputs.search(data) handles word boundaries", () => {
  const s = Inputs.search(["red", "blue", "The Real", "Mr.Real", "un-real"], {query: "re"});
  assert.deepStrictEqual(s.value, ["red", "The Real", "Mr.Real"]);
});

it("Inputs.search(data) supports Cyrillic symbols", () => {
  const s = Inputs.search(["red", "дом", "чудо", "Река Дон"], {query: "до"});
  assert.deepStrictEqual(s.value, ["дом", "Река Дон"]);
});

it("Inputs.search(data, {columns}) limits matching without hiding other columns", () => {
  const data = [{a: "red", b: "blue"}, {a: "blue", b: "red"}];
  const s = Inputs.search(data, {columns: ["a"], query: "red"});
  assert.deepStrictEqual(s.value, [data[0]]);
});

it("Inputs.search(data, {columns}) preserves the original columns even for empty results", () => {
  const data = [{a: "red", b: "blue"}];
  data.columns = ["b", "a"];
  const s = Inputs.search(data, {columns: ["a"], query: "blue"});
  assert.strictEqual(s.value.length, 0);
  assert.deepStrictEqual(s.value.columns, ["b", "a"]);
});
