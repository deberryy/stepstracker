// These use made-up motion signals, not real walks.
import assert from "node:assert/strict";
import { test } from "node:test";
import { StepDetector } from "../src/stepDetector.ts";
function count(signal: (seconds: number) => number) {
  
const detector = new StepDetector();
  
for (let t = 0; t < 60_000; t += 1000 / 60) detector.add(0, 0, 9.81 + signal(t / 1000), t);
  
return detector.steps;
}
const near = (got: number, want: number) => assert.ok(Math.abs(got - want) <= 5, `counted ${got}, expected about ${want}`);
test("a minute of walking", () => near(count((t) => 2.5 * Math.sin(2 * Math.PI * 1.8 * t)), 108));
test("a minute of running", () => near(count((t) => 7 * Math.sin(2 * Math.PI * 2.8 * t)), 168));
test("lying still", () => assert.equal(count((t) => 0.1 * Math.sin(40 * t)), 0));
test("picked up now and then", () => assert.equal(count((t) => (t % 10 < 0.3 ? 6 : 0)), 0));
