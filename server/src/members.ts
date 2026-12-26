import { randomBytes } from "node:crypto";
import { checkPassword, digest, getInvite, getOwner, nameKey, passwordMatches, startSession } from "./accounts.ts";
import type { Data, User } from "./db.ts";
import { Problem } from "./problem.ts";
async function mustOwn(data: Data, user: User) {
  
if ((await getOwner(data)) !== user._id) throw new Problem(403, "Only the owner can do that.");
}
// The owner sees who joined and the invite code. Everyone else gets null.
export async function ownerView(data: Data, user: User) {
  
// Asks both at once, because each trip to the database takes time.
  
const [settings, members] = await Promise.all([
    
data.settings.find().toArray(),
    
data.users.find({}, { projection: { name: 1 } }).sort({ nameKey: 1 }).toArray(),
  
]);
  
const value = (id: string) => settings.find((s) => s._id === id)?.value;
  
if (value("owner") !== user._id) return null;
  
return { invite: value("invite") ?? (await getInvite(data)), members: members.map((m) => m.name) };
}
export async function replaceInvite(data: Data, user: User) {
  
await mustOwn(data, user);
  
await data.settings.updateOne({ _id: "invite" }, { $set: { value: randomBytes(9).toString("base64url") } }, { upsert: true });
}
export async function makeResetCode(data: Data, user: User, name: unknown) {
  
await mustOwn(data, user);
  
const code = randomBytes(5).toString("hex");
  
const { matchedCount } = await data.users.updateOne(
    
{ nameKey: nameKey(name) },
    
{ $set: { resetHash: digest(code), resetExpires: new Date(Date.now() + 24 * 60 * 60 * 1000) } });
  
if (!matchedCount) throw new Problem(404, "Nobody here has that name.");
  
return code;
}
export async function resetPassword(data: Data, body: Record<string, unknown>) {
  
const password = await checkPassword(body.password);
  
const code = typeof body.code === "string" ? body.code.trim() : "";
  
// Finding and using up the code is one action, so a code can't be used twice.
  
const user = await data.users.findOneAndUpdate(
    
{ nameKey: nameKey(body.name), resetHash: digest(code), resetExpires: { $gt: new Date() } },
    
{ $set: { password }, $unset: { resetHash: "", resetExpires: "" } });
  
if (!user) throw new Problem(403, "That reset code is wrong or has expired.");
  
await data.sessions.deleteMany({ userId: user._id });
  
return startSession(data, user._id);
}
export async function changeSettings(data: Data, user: User, body: Record<string, unknown>) {
  
const { goal = user.goal, share = user.share } = body;
  
if (typeof goal !== "number" || !Number.isInteger(goal) || goal < 100 || goal > 100_000)
    
throw new Problem(400, "Pick a daily goal between 100 and 100,000 steps.");
  
if (typeof share !== "boolean") throw new Problem(400, "Sharing must be on or off.");
  
await data.users.updateOne({ _id: user._id }, { $set: { goal, share } });
}
export async function exportMine(data: Data, user: User) {
  
const entries = await data.entries.find({ userId: user._id }).sort({ day: 1, savedAt: 1 }).toArray();
  
return {
    
name: user.name, joinedAt: user.joinedAt, dailyGoal: user.goal, sharingWeeklyTotal: user.share,
    
entries: entries.map(({ day, steps, source, savedAt }) => ({ day, steps, source, savedAt })),
  
};
}
export async function deleteAccount(data: Data, user: User, password: unknown) {
  
if (!(await passwordMatches(password, user.password)))
    
throw new Problem(403, "That password isn't right, so nothing was deleted.");
  
if ((await getOwner(data)) === user._id) {
    
// Someone must still be able to invite people, so the longest-standing member takes over.
    
const [next] = await data.users.find({ _id: { $ne: user._id } }).sort({ joinedAt: 1 }).limit(1).toArray();
    
if (next) await data.settings.updateOne({ _id: "owner" }, { $set: { value: next._id } });
    
else await data.settings.deleteOne({ _id: "owner" });
  
}
  
await data.entries.deleteMany({ userId: user._id });
  
await data.users.deleteOne({ _id: user._id });
  
await data.sessions.deleteMany({ userId: user._id });
}
