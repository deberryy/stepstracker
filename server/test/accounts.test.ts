import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { getInvite } from "../src/accounts.ts";
import { Person, startTest } from "./helpers.ts";
let app: Awaited<ReturnType<typeof startTest>>;
let ama: Person;
before(async () => { app = await startTest("accounts"); ama = new Person(app.base); });
after(() => app.stop());
test("the first person can join without an invite", async () => {
  
assert.deepEqual((await ama.send("/api/start")).body, { signedIn: false, firstPerson: true });
  
assert.equal(await ama.status("/api/join", { name: "Ama", password: "password-a" }), 200);
  
assert.deepEqual((await ama.send("/api/start")).body, { signedIn: true, firstPerson: false });
});
test("everyone else needs the invite, a free name and a long password", async () => {
  
const kofi = new Person(app.base);
  
const invite = await getInvite(app.data);
  
assert.equal(await kofi.status("/api/join", { name: "Kofi", password: "password-k" }), 403);
  
assert.equal(await kofi.status("/api/join", { name: "Kofi", password: "password-k", invite: "wrong" }), 403);
  
assert.equal(await kofi.status("/api/join", { name: "AMA", password: "password-k", invite }), 409);
  
assert.equal(await kofi.status("/api/join", { name: "Kofi", password: "short", invite }), 400);
  
assert.equal(await kofi.status("/api/join", { name: "Kofi", password: "password-k", invite }), 200);
});
test("signing out and in", async () => {
  
await ama.send("/api/sign-out", {});
  
assert.equal((await ama.send("/api/start")).body.signedIn, false);
  
assert.equal(await ama.status("/api/sign-in", { name: "ama", password: "wrong-password" }), 401);
  
assert.equal(await ama.status("/api/sign-in", { name: { $ne: "" }, password: { $ne: "" } }), 401);
  
assert.equal(await ama.status("/api/sign-in", { name: "ama", password: "password-a" }), 200);
  
assert.equal((await ama.send("/api/start")).body.signedIn, true);
});
test("password guessing is slowed down", async () => {
  
const guesser = new Person(app.base);
  
const codes = [];
  
for (let i = 0; i < 11; i++) codes.push(await guesser.status("/api/sign-in", { name: "Kofi", password: "wrong-guess" }));
  
assert.deepEqual(codes, [...Array(10).fill(401), 429]);
});
test("passwords and sign-in tokens are not stored readably", async () => {
  
const stored = JSON.stringify([await app.data.users.find().toArray(), await app.data.sessions.find().toArray()]);
  
assert.ok(!stored.includes("password-a"));
  
assert.ok(!stored.includes(ama.cookie.split("=")[1]));
});
test("other websites can't send requests", async () => {
  
assert.equal(await ama.status("/api/sign-out", {}, "text/plain"), 415);
});
