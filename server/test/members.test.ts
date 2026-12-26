import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { Person, startTest } from "./helpers.ts";
let app: Awaited<ReturnType<typeof startTest>>;
let ama: Person;
let kofi: Person;
before(async () => {
  
app = await startTest("members");
  
[ama, kofi] = [new Person(app.base), new Person(app.base)];
  
await ama.send("/api/join", { name: "Ama", password: "password-a" });
  
await kofi.send("/api/join", { name: "Kofi", password: "password-k", invite: (await ama.view()).owner.invite });
});
after(() => app.stop());
test("sharing is off until chosen, shows only the weekly total, and can be turned off", async () => {
  
await ama.steps(5000, 6);
  
await ama.steps(900, 7); // outside the last 7 days
  
assert.deepEqual((await kofi.view()).group, []);
  
await ama.send("/api/settings", { share: true });
  
assert.deepEqual((await kofi.view()).group, [{ name: "Ama", steps: 5000, me: false }]);
  
await ama.send("/api/settings", { share: false });
  
assert.deepEqual((await kofi.view()).group, []);
});
test("only the owner can invite people and make reset codes", async () => {
  
assert.equal((await kofi.view()).owner, null);
  
assert.equal(await kofi.status("/api/new-invite", {}), 403);
  
assert.equal(await kofi.status("/api/reset-code", { name: "Ama" }), 403);
  
const old = (await ama.view()).owner.invite;
  
await ama.send("/api/new-invite", {});
  
assert.equal(await new Person(app.base).status("/api/join", { name: "Esi", password: "password-e", invite: old }), 403);
});
test("a reset code works once and signs out other devices", async () => {
  
const { code } = (await ama.send("/api/reset-code", { name: "Kofi" })).body;
  
const phone = new Person(app.base);
  
assert.equal(await phone.status("/api/reset", { name: "Kofi", code: "nope", password: "new-password" }), 403);
  
assert.equal(await phone.status("/api/reset", { name: "Kofi", code, password: "new-password" }), 200);
  
assert.equal((await phone.view()).me.name, "Kofi");
  
assert.equal(await kofi.status("/api/export"), 401);
  
assert.equal(await phone.status("/api/reset", { name: "Kofi", code, password: "other-password" }), 403);
  
kofi = phone;
});
test("a bad goal is refused and a download holds only your own data", async () => {
  
assert.equal(await kofi.status("/api/settings", { goal: 5 }), 400);
  
assert.equal(await kofi.status("/api/settings", { goal: 6000 }), 200);
  
const mine = (await kofi.send("/api/export")).body;
  
assert.equal(mine.dailyGoal, 6000);
  
assert.deepEqual(mine.entries, []);
});
test("deleting an account removes everything and leaves an owner", async () => {
  
assert.equal(await ama.status("/api/delete-account", { password: "wrong" }), 403);
  
assert.equal(await ama.status("/api/delete-account", { password: "password-a" }), 200);
  
assert.equal(await app.data.entries.countDocuments(), 0);
  
assert.equal(await app.data.users.countDocuments({ nameKey: "ama" }), 0);
  
assert.deepEqual((await kofi.view()).owner.members, ["Kofi"]);
});
