import {disposal} from "./disposal.js";
import {bubbles} from "./event.js";

export function bind(target, source, invalidation = disposal(target)) {
  let dispatched;
  const sourceEvent = eventof(source);
  const onsource = (event) => {
    const value = get(source);
    // Preserve the edit when the source kept the target's value.
    if (event !== dispatched || !Object.is(value, get(target))) set(target, value);
  };
  const ontarget = () => {
    set(source, get(target));
    const previous = dispatched;
    dispatched = new Event(sourceEvent, bubbles);
    try {
      source.dispatchEvent(dispatched);
    } finally {
      dispatched = previous;
    }
  };
  set(target, get(source));
  target.addEventListener(eventof(target), ontarget);
  source.addEventListener(sourceEvent, onsource);
  invalidation.then(() => source.removeEventListener(sourceEvent, onsource));
  return target;
}

function get(input) {
  switch (input.type) {
    case "range":
    case "number": return input.valueAsNumber;
    case "date": return input.valueAsDate;
    case "checkbox": return input.checked;
    case "file": return input.multiple ? input.files : input.files[0];
    default: return input.value;
  }
}

function set(target, value) {
  switch (target.type) {
    case "range":
    case "number": target.valueAsNumber = value; break;
    case "date": target.valueAsDate = value; break;
    case "checkbox": target.checked = value; break;
    case "file": target.multiple ? (target.files = value) : (target.files = [value]); break;
    default: target.value = value; break;
  }
}

function eventof(input) {
  switch (input.type) {
    case "button":
    case "submit": return "click";
    case "file": return "change";
    default: return "input";
  }
}
