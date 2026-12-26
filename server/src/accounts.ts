import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { MongoServerError } from "mongodb";
import type { Data, User } from "./db.ts";
import { Problem } from "./problem.ts";
const DAY = 24 * 60 * 60 * 1000;
export const SESSION_LENGTH = 60 * DAY;
export const digest = (text: string) => createHash("sha256").update(text).digest("hex");
const same = (a: string, b: string) => timingSafeEqual(Buffer.from(digest(a)), Buffer.from(digest(b)));
const isDuplicate = (error: unknown) => error instanceof MongoServerError && error.code === 11000;
async function hashPassword(password: string, salt = randomBytes(16).toString("hex")) {
  
const key = await new Promise<Buffer>((resolve, reject) =>
    
scrypt(password, salt, 32, (error, result) => (error ? reject(error) : resolve(result))));
  
return `${salt}:${key.toString("hex")}`;
}
export async function passwordMatches(password: unknown, stored: string) {
  
if (typeof password !== "string" || password.length > 200) return false;
  
return same(await hashPassword(password, stored.split(":")[0]), stored);
}
const noSuchPassword = await hashPassword(randomUUID());
export const nameKey = (name: unknown) => (typeof name === "string" ? name.trim().replace(/\s+/g, " ").toLowerCase() : "");
function checkName(name: unknown) {
  
const clean = typeof name === "string" ? name.trim().replace(/\s+/g, " ") : "";
  
if (!/^[\p{L}\p{N} .'_-]{2,30}$/u.test(clean)) throw new Problem(400, "Pick a name of 2 to 30 letters or numbers.");
  
return clean;
}
export function checkPassword(password: unknown) {
  
if (typeof password !== "string" || password.length < 8 || password.length > 200)
    
throw new Problem(400, "Use a password of at least 8 characters.");
  
return hashPassword(password);
}
// Slows down password and invite guessing: a set number of tries in 15 minutes.
const tries = new Map<string, number[]>();
export function slowDown(key: string, limit = 10) {
  
const now = Date.now();
  
for (const [k, times] of tries) if (times.at(-1)! < now - 15 * 60_000) tries.delete(k);
  
const recent = (tries.get(key) ?? []).filter((time) => time > now - 15 * 60_000);
  
if (recent.length >= limit) throw new Problem(429, "Too many tries. Wait 15 minutes, then try again.");
  
tries.set(key, [...recent, now]);
}
export async function getInvite(data: Data) {
  
const fresh = randomBytes(9).toString("base64url");
  
const found = await data.settings.findOneAndUpdate(
    
{ _id: "invite" }, { $setOnInsert: { value: fresh } }, { upsert: true, returnDocument: "after" });
  
return found!.value;
}
export const getOwner = async (data: Data) => (await data.settings.findOne({ _id: "owner" }))?.value;
export async function startSession(data: Data, userId: string) {
  
const token = randomBytes(32).toString("base64url");
  
await data.sessions.insertOne({ _id: digest(token), userId, expiresAt: new Date(Date.now() + SESSION_LENGTH) });
  
return token;
}
// The first person to join becomes the owner. Everyone after needs the invite link.
export async function join(data: Data, body: Record<string, unknown>) {
  
const name = checkName(body.name);
  
const password = await checkPassword(body.password);
  
const user: User = {
    
_id: randomUUID(), name, nameKey: nameKey(name), password, goal: 8000, share: false, joinedAt: new Date(),
  
};
  
let first = true;
  
try {
    
await data.settings.insertOne({ _id: "owner", value: user._id });
  
} catch (error) {
    
if (!isDuplicate(error)) throw error;
    
first = false;
  
}
  
if (!first && !same(String(body.invite ?? ""), await getInvite(data)))
    
throw new Problem(403, "You need an invite link to join. Ask the person who runs this tracker.");
  
try {
    
await data.users.insertOne(user);
  
} catch (error) {
    
if (first) await data.settings.deleteOne({ _id: "owner", value: user._id });
    
if (isDuplicate(error)) throw new Problem(409, "That name is taken. Try another one.");
    
throw error;
  
}
  
return startSession(data, user._id);
}
export async function signIn(data: Data, body: Record<string, unknown>) {
  
const user = await data.users.findOne({ nameKey: nameKey(body.name) });
  
// Always do the slow check, so timing does not reveal which names exist.
  
const good = await passwordMatches(body.password, user?.password ?? noSuchPassword);
  
if (!user || !good) throw new Problem(401, "That name and password don't match.");
  
return startSession(data, user._id);
}
export async function userFor(data: Data, token: string | undefined) {
  
if (!token) return null;
  
// One trip to the database: finds the session and its person together.
  
const [user] = await data.sessions.aggregate<User>([
    
{ $match: { _id: digest(token), expiresAt: { $gt: new Date() } } },
    
{ $lookup: { from: data.users.collectionName, localField: "userId", foreignField: "_id", as: "user" } },
    
{ $unwind: "$user" },
    
{ $replaceRoot: { newRoot: "$user" } },
  
]).toArray();
  
return user ?? null;
}
export async function signOut(data: Data, token: string | undefined) {
  
if (token) await data.sessions.deleteOne({ _id: digest(token) });
}
