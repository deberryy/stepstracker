import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { Person, startTest } from "./helpers.ts";
let app: Awaited<ReturnType<typeof startTest>>;
let ama: Person;
before(async () => { app = await startTest("accounts"); ama = new Person(app.base); });
after(() => app.stop());
test("anyone can join with a free name and a long password", async () => {
  
assert.deepEqual((await ama.send("/api/start")).body, { signedIn: false });
  
const { status, body } = await ama.send("/api/join", { name: "Ama", password: "password-a" });
  
assert.equal(status, 200);
  
assert.match(body.recovery, /^([A-Z2-9]{4}-){3}[A-Z2-9]{4}$/);
  
assert.deepEqual((await ama.send("/api/start")).body, { signedIn: true });
  
const kofi = new Person(app.base);
  
assert.equal(await kofi.status("/api/join", { name: "AMA", password: "password-k" }), 409);
  
assert.equal(await kofi.status("/api/join", { name: "Kofi", password: "short" }), 400);
  
assert.equal(await kofi.status("/api/join", { name: "Kofi", password: "password-k", invite: "from-an-old-link" }), 200);
});
test("signing out and in", async () => {
  
await ama.send("/api/sign-out", {});
  
assert.equal((await ama.send("/api/start")).body.signedIn, false);
  
assert.equal(await ama.status("/api/sign-in", { name: "ama", password: "wrong-password" }), 401);
  
assert.equal(await ama.status("/api/sign-in", { name: { $ne: "" }, password: { $ne: "" } }), 401);
  
assert.equal(await ama.status("/api/sign-in", { name: "ama", password: "password-a" }), 200);
  
assert.equal((await ama.send("/api/start")).body.signedIn, true);
});
test("guessing passwords and recovery codes is slowed down", async () => {
  
const guesser = new Person(app.base);
  
const [passwords, codes] = [[], []] as number[][];
  
for (let i = 0; i < 11; i++) {
    
passwords.push(await guesser.status("/api/sign-in", { name: "Kofi", password: "wrong-guess" }));
    
codes.push(await guesser.status("/api/reset", { name: "Kofi", code: `wrong-${i}`, password: "wrong-guess" }));
  
}
  
assert.deepEqual(passwords, [...Array(10).fill(401), 429]);
  
assert.deepEqual(codes, [...Array(10).fill(403), 429]);
});
test("passwords, recovery codes and sign-in tokens are not stored readably", async () => {
  
const esi = new Person(app.base);
  
const { recovery } = (await esi.send("/api/join", { name: "Esi", password: "password-e" })).body;
  
const stored = JSON.stringify([await app.data.users.find().toArray(), await app.data.sessions.find().toArray()]);
  
for (const secret of ["password-e", recovery, recovery.replaceAll("-", ""), esi.cookie.split("=")[1]]) assert.ok(!stored.includes(secret));
});
test("other websites can't send requests", async () => {
  
assert.equal(await ama.status("/api/sign-out", {}, "text/plain"), 415);
});
