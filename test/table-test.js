import assert from "node:assert/strict";
import {table} from "../src/index.js";
import it from "./jsdom.js";

function mockIntersectionObserver() {
  let observer;
  window.IntersectionObserver = class {
    constructor(callback, options) {
      observer = this;
      this.callback = callback;
      this.options = options;
      this.targets = new Set();
    }
    observe(target) {
      this.targets.add(target);
    }
    disconnect() {
      this.targets.clear();
    }
    intersect(target, isIntersecting = true) {
      this.callback([{target, isIntersecting}]);
    }
  };
  return () => observer;
}

it("Inputs.table() loads more rows whenever the last row becomes visible", () => {
  const observer = mockIntersectionObserver();
  const t = table(Array.from({length: 8}, (_, i) => ({i})), {rows: 2, height: 400});
  const body = t.querySelector("tbody");
  assert.strictEqual(body.children.length, 4);
  const last = body.lastElementChild;
  assert.strictEqual(observer().options.root, t);
  assert.deepStrictEqual([...observer().targets], [last]);
  observer().intersect(last, false);
  assert.strictEqual(body.children.length, 4);
  observer().intersect(last);
  assert.strictEqual(body.children.length, 6);
  assert.deepStrictEqual([...observer().targets], [body.lastElementChild]);
  observer().intersect(last); // ignore a stale notification
  assert.strictEqual(body.children.length, 6);
  observer().intersect(body.lastElementChild);
  assert.strictEqual(body.children.length, 8);
  assert.strictEqual(observer().targets.size, 0);
  assert.deepStrictEqual(Array.from(body.querySelectorAll("td:last-child"), d => Number(d.textContent)), [0, 1, 2, 3, 4, 5, 6, 7]);
});

it("Inputs.table() observes the new last row after sorting", () => {
  const observer = mockIntersectionObserver();
  const t = table(Array.from({length: 8}, (_, i) => ({i})), {rows: 2, height: 400});
  const body = t.querySelector("tbody");
  t.scrollTo = () => {};
  const old = body.lastElementChild;
  observer().intersect(old);
  const th = t.querySelector("th:last-child");
  th.dispatchEvent(new window.MouseEvent("click", {altKey: true}));
  assert.strictEqual(body.children.length, 4);
  assert.deepStrictEqual([...observer().targets], [body.lastElementChild]);
  observer().intersect(old);
  assert.strictEqual(body.children.length, 4);
  observer().intersect(body.lastElementChild);
  assert.deepStrictEqual(Array.from(body.querySelectorAll("td:last-child"), d => Number(d.textContent)), [7, 6, 5, 4, 3, 2]);
});

it("Inputs.table() stops observing when an iterable's end is discovered", () => {
  const observer = mockIntersectionObserver();
  const data = {
    *[Symbol.iterator]() {
      for (let i = 0; i < 7; ++i) yield {i};
    }
  };
  const t = table(data, {columns: ["i"], rows: 2, height: 400});
  const body = t.querySelector("tbody");
  observer().intersect(body.lastElementChild);
  observer().intersect(body.lastElementChild);
  assert.strictEqual(body.children.length, 7);
  assert.strictEqual(observer().targets.size, 0);
});

it("Inputs.table() retains scroll pagination without IntersectionObserver", () => {
  const t = table(Array.from({length: 8}, (_, i) => ({i})), {rows: 2, height: 400});
  const body = t.querySelector("tbody");
  Object.defineProperties(t, {
    clientHeight: {value: 120},
    scrollHeight: {value: 200}
  });
  t.scrollTop = 70;
  t.dispatchEvent(new Event("scroll"));
  assert.strictEqual(body.children.length, 6);
});
