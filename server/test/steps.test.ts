import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { getInvite } from "../src/accounts.ts";
import { Person, ago, startTest } from "./helpers.ts";
let app: Awaited<ReturnType<typeof startTest>>;
let ama: Person;
let kofi: Person;
before(async () => {
  
app = await startTest("steps");
  
[ama, kofi] = [new Person(app.base), new Person(app.base)];
  
await ama.send("/api/join", { name: "Ama", password: "password-a" });
  
await kofi.send("/api/join", { name: "Kofi", password: "password-k", invite: await getInvite(app.data) });
});
after(() => app.stop());
test("bad entries are refused", async () => {
  
const good = { id: "entry-9999", day: ago(0), steps: 10, source: "typed" };
  
const bad = [{ steps: 0 }, { steps: -5 }, { steps: 1.5 }, { steps: "10" }, { steps: 100_001 }, { day: ago(-3) },
    
{ day: "yesterday" }, { day: "2026-02-30" }, { day: null }, { source: "guess" }, { id: "x" }, { id: { $ne: "" } }];
  
for (const change of bad) assert.equal(await ama.status("/api/entries", { ...good, ...change }), 400, JSON.stringify(change));
  
assert.equal((await ama.view()).total, 0);
});
test("sending an entry again does not count it twice", async () => {
  
for (const steps of [100, 100, 250]) await ama.steps(steps, 0, "walk-0001");
  
assert.equal((await ama.view()).today, 250);
  
assert.equal(await ama.status("/api/entries/remove", { id: "walk-0001" }), 200);
  
assert.equal((await ama.view()).today, 0);
});
test("nobody can see or change another person's steps", async () => {
  
await ama.steps(4321, 0, "same-id-1");
  
assert.ok(!JSON.stringify(await kofi.view()).includes("4321"));
  
assert.equal(await kofi.status("/api/entries/remove", { id: "same-id-1" }), 404);
  
await kofi.steps(7654, 0, "same-id-1");
  
assert.equal((await ama.view()).today, 4321);
  
assert.ok(!JSON.stringify(await ama.view()).includes("7654")); // the owner can't see them either
  
assert.equal(await new Person(app.base).status(`/api/overview?today=${ago(0)}`), 401);
  
await ama.send("/api/entries/remove", { id: "same-id-1" });
});
test("streak, average and best day", async () => {
  
for (const [day, steps] of [[1, 8000], [2, 5000], [2, 4000], [4, 13000]]) await ama.steps(steps, day);
  
let view = await ama.view();
  
assert.equal(view.streak, 2); // today isn't finished, and day 3 has no entry
  
assert.equal(view.days.at(-4).steps, null);
  
assert.equal(view.average, 10000); // three recorded days, not thirty
  
assert.deepEqual(view.best, { day: ago(4), steps: 13000 });
  
await ama.steps(8000);
  
view = await ama.view();
  
assert.equal(view.streak, 3);
  
assert.equal(view.total, 38000);
});
