import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { digest } from "../src/accounts.ts";
import { Person, startTest } from "./helpers.ts";
let app: Awaited<ReturnType<typeof startTest>>;
let ama: Person;
let kofi: Person;
let code = "";
before(async () => {
  
app = await startTest("members");
  
[ama, kofi] = [new Person(app.base), new Person(app.base)];
  
await ama.send("/api/join", { name: "Ama", password: "password-a" });
  
code = (await kofi.send("/api/join", { name: "Kofi", password: "password-k" })).body.recovery;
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
test("nobody can list members, make codes for others or change invites", async () => {
  
assert.equal("owner" in (await ama.view()), false);
  
for (const path of ["/api/new-invite", "/api/reset-code"]) assert.equal(await ama.status(path, { name: "Kofi" }), 404);
});
test("a recovery code sets a new password once, signs out other devices and gives a new code", async () => {
  
const phone = new Person(app.base);
  
assert.equal(await phone.status("/api/reset", { name: "Kofi", code: "", password: "new-password" }), 403);
  
assert.equal(await phone.status("/api/reset", { name: "Ama", code, password: "new-password" }), 403);
  
const { status, body } = await phone.send("/api/reset", { name: "kofi", code: ` ${code.toLowerCase().replaceAll("-", " ")}`, password: "new-password" });
  
assert.equal(status, 200);
  
assert.equal((await phone.view()).me.name, "Kofi");
  
assert.equal(await kofi.status("/api/export"), 401);
  
assert.equal(await new Person(app.base).status("/api/reset", { name: "Kofi", code, password: "other-password" }), 403);
  
assert.notEqual(body.recovery, code);
  
[kofi, code] = [phone, body.recovery];
});
test("a new recovery code needs the password and replaces the old one", async () => {
  
assert.equal(await kofi.status("/api/recovery", { password: "wrong-password" }), 403);
  
const { recovery } = (await kofi.send("/api/recovery", { password: "new-password" })).body;
  
assert.equal(await new Person(app.base).status("/api/reset", { name: "Kofi", code, password: "other-password" }), 403);
  
assert.equal(await kofi.status("/api/reset", { name: "Kofi", code: recovery, password: "new-password" }), 200);
});
test("an account from before recovery codes keeps working and can get one", async () => {
  
// Written the way the earlier version stored it, sharing with an invited group.
  
const old = { $set: { share: true }, $unset: { recoveryHash: "", shareAll: "" } };
  
await app.data.users.updateOne({ nameKey: "ama" }, old as object);
  
assert.deepEqual((await ama.view()).me, { name: "Ama", goal: 8000, share: false, hasRecovery: false });
  
assert.deepEqual((await kofi.view()).group, []); // that choice was for invited people, not for everyone
  
assert.equal(await ama.status("/api/reset", { name: "Ama", code: "", password: "taken-over" }), 403);
  
await app.data.users.updateOne({ nameKey: "ama" }, { $set: { resetHash: digest("old-code"), resetExpires: new Date(Date.now() + 60_000) } });
  
assert.equal(await ama.status("/api/reset", { name: "Ama", code: "old-code", password: "password-a" }), 200);
  
assert.equal((await ama.view()).me.hasRecovery, true);
});
test("a bad goal is refused and a download holds only your own data", async () => {
  
assert.equal(await kofi.status("/api/settings", { goal: 5 }), 400);
  
assert.equal(await kofi.status("/api/settings", { goal: 6000 }), 200);
  
const mine = (await kofi.send("/api/export")).body;
  
assert.equal(mine.dailyGoal, 6000);
  
assert.deepEqual(mine.entries, []);
});
test("the group shows the top 20, and you", async () => {
  
await kofi.send("/api/settings", { share: true });
  
const crowd = Array.from({ length: 25 }, (_, i) => ({
    
_id: `p${i}`, name: `Person ${i}`, nameKey: `person ${i}`, password: "x", goal: 8000, shareAll: true, joinedAt: new Date() }));
  
await app.data.users.insertMany(crowd);
  
const today = new Date().toISOString().slice(0, 10);
  
await app.data.entries.insertMany(crowd.map((p, i) => ({
    
_id: `${p._id}:e`, userId: p._id, entryId: "e", day: today, steps: 100 + i, source: "typed" as const, savedAt: new Date() })));
  
const { group } = await kofi.view();
  
assert.equal(group.length, 21);
  
assert.equal(group[0].name, "Person 24");
  
assert.deepEqual(group[20], { name: "Kofi", steps: 0, me: true });
});
test("deleting an account removes everything", async () => {
  
assert.equal(await ama.status("/api/delete-account", { password: "wrong" }), 403);
  
assert.equal(await ama.status("/api/delete-account", { password: "password-a" }), 200);
  
assert.equal(await app.data.users.countDocuments({ nameKey: "ama" }), 0);
  
assert.equal(await app.data.entries.countDocuments({ steps: { $in: [5000, 900] } }), 0);
});
