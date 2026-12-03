import assert from "node:assert";
import * as Inputs from "../src/index.js";
import it from "./jsdom.js";

it("Inputs.bind(button, button) dispatches click events", () => {
  const b1 = document.createElement("button");
  const b2 = Inputs.bind(document.createElement("button"), b1, new Promise(() => {}));
  let clicked = false;
  b1.addEventListener("click", () => void (clicked = true), {once: true});
  b2.dispatchEvent(new Event("click"));
  assert.strictEqual(clicked, true);
});

it("Inputs.bind preserves the edited representation of an unchanged number", () => {
  const source = Inputs.range([0, 100], {value: 0});
  const target = Inputs.bind(Inputs.range([0, 100]), source, new Promise(() => {}));
  const sibling = Inputs.bind(Inputs.range([0, 100]), source, new Promise(() => {}));
  const number = target.elements.number;
  let count = 0;
  source.addEventListener("input", () => ++count);

  number.value = "1.20";
  number.dispatchEvent(new Event("input", {bubbles: true}));

  assert.strictEqual(number.value, "1.20");
  assert.strictEqual(source.value, 1.2);
  assert.strictEqual(sibling.value, 1.2);
  assert.strictEqual(count, 1);

  source.dispatchEvent(new Event("input", {bubbles: true}));
  assert.strictEqual(number.value, "1.2");
});

it("Inputs.bind reflects a number clamped by the source", () => {
  const source = Inputs.range([0, 10], {value: 0});
  const target = Inputs.bind(Inputs.range([0, 100]), source, new Promise(() => {}));
  const number = target.elements.number;

  number.value = "12";
  number.dispatchEvent(new Event("input", {bubbles: true}));

  assert.strictEqual(source.value, 10);
  assert.strictEqual(target.value, 10);
  assert.strictEqual(number.value, "10");
});
