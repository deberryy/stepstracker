import { checkPassword, digest, nameKey, newRecoveryCode, passwordMatches, startSession } from "./accounts.ts";
import type { Data, User } from "./db.ts";
import { Problem } from "./problem.ts";
// Asks for the password, so someone holding an unlocked phone can't take over the account.
export async function replaceRecoveryCode(data: Data, user: User, password: unknown) {
  
if (!(await passwordMatches(password, user.password))) throw new Problem(403, "That password isn't right.");
  
const { code, hash } = newRecoveryCode();
  
await data.users.updateOne({ _id: user._id }, { $set: { recoveryHash: hash } });
  
return code;
}
export async function resetPassword(data: Data, body: Record<string, unknown>) {
  
const password = await checkPassword(body.password);
  
const typed = typeof body.code === "string" ? body.code.trim() : "";
  
const next = newRecoveryCode();
  
// Finding and using up the code is one action, so a code can't be used twice.
  
const user = await data.users.findOneAndUpdate(
    
{ nameKey: nameKey(body.name), $or: [
      
{ recoveryHash: digest(typed.toUpperCase().replace(/[^A-Z0-9]/g, "")) },
      
{ resetHash: digest(typed), resetExpires: { $gt: new Date() } },
    
] },
    
{ $set: { password, recoveryHash: next.hash }, $unset: { resetHash: "", resetExpires: "" } });
  
if (!user) throw new Problem(403, "That name and recovery code don't match.");
  
await data.sessions.deleteMany({ userId: user._id });
  
return { token: await startSession(data, user._id), recovery: next.code };
}
export async function changeSettings(data: Data, user: User, body: Record<string, unknown>) {
  
const { goal = user.goal, share = user.shareAll ?? false } = body;
  
if (typeof goal !== "number" || !Number.isInteger(goal) || goal < 100 || goal > 100_000)
    
throw new Problem(400, "Pick a daily goal between 100 and 100,000 steps.");
  
if (typeof share !== "boolean") throw new Problem(400, "Sharing must be on or off.");
  
await data.users.updateOne({ _id: user._id }, { $set: { goal, shareAll: share } });
}
export async function exportMine(data: Data, user: User) {
  
const entries = await data.entries.find({ userId: user._id }).sort({ day: 1, savedAt: 1 }).toArray();
  
return {
    
name: user.name, joinedAt: user.joinedAt, dailyGoal: user.goal, sharingWeeklyTotal: user.shareAll ?? false,
    
entries: entries.map(({ day, steps, source, savedAt }) => ({ day, steps, source, savedAt })),
  
};
}
export async function deleteAccount(data: Data, user: User, password: unknown) {
  
if (!(await passwordMatches(password, user.password)))
    
throw new Problem(403, "That password isn't right, so nothing was deleted.");
  
await data.entries.deleteMany({ userId: user._id });
  
await data.users.deleteOne({ _id: user._id });
  
await data.sessions.deleteMany({ userId: user._id });
}
