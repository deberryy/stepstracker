import type { Data, User } from "./db.ts";
import { Problem } from "./problem.ts";
const addDays = (day: string, count: number) => {
  
const date = new Date(`${day}T00:00:00Z`);
  
date.setUTCDate(date.getUTCDate() + count);
  
return date.toISOString().slice(0, 10);
};
export function checkDay(day: unknown) {
  
const real = typeof day === "string" && /^\d{4}-\d\d-\d\d$/.test(day)
    
&& !Number.isNaN(Date.parse(day)) && addDays(day, 0) === day;
  
// The person's own "today" can be a day ahead of UTC.
  
if (!real || day < "2000-01-01" || day > addDays(new Date().toISOString().slice(0, 10), 1))
    
throw new Problem(400, "Pick today or a day in the past.");
  
return day;
}
// Saving the same id again replaces that entry, so a retry never counts steps twice.
export async function saveEntry(data: Data, user: User, body: Record<string, unknown>) {
  
const { id, steps, source } = body;
  
const day = checkDay(body.day);
  
if (typeof id !== "string" || !/^[A-Za-z0-9-]{8,64}$/.test(id)) throw new Problem(400, "The entry has no valid id.");
  
if (typeof steps !== "number" || !Number.isInteger(steps) || steps < 1 || steps > 100_000)
    
throw new Problem(400, "Enter a whole number of steps from 1 to 100,000.");
  
if (source !== "typed" && source !== "counted")
    
throw new Problem(400, "The entry must say if the steps were typed or counted.");
  
await data.entries.updateOne(
    
{ _id: `${user._id}:${id}` },
    
{ $set: { userId: user._id, entryId: id, day, steps, source, savedAt: new Date() } },
    
{ upsert: true });
}
export async function removeEntry(data: Data, user: User, id: unknown) {
  
const { deletedCount } = await data.entries.deleteOne({ _id: `${user._id}:${String(id)}` });
  
if (!deletedCount) throw new Problem(404, "That entry is already gone.");
}
export async function overview(data: Data, user: User, todayText: unknown) {
  
const today = checkDay(todayText);
  
const [perDay, entries] = await Promise.all([
    
data.entries.aggregate<{ _id: string; steps: number }>([
      
{ $match: { userId: user._id, day: { $lte: today } } },
      
{ $group: { _id: "$day", steps: { $sum: "$steps" } } },
      
{ $sort: { _id: 1 } },
    
]).toArray(),
    
data.entries.find({ userId: user._id }).sort({ day: -1, savedAt: -1 }).limit(20).toArray(),
  
]);
  
const totals = new Map(perDay.map((d) => [d._id, d.steps]));
  
// A day without an entry stays null: nothing recorded is not the same as zero steps.
  
const days = Array.from({ length: 30 }, (_, i) => {
    
const day = addDays(today, i - 29);
    
return { day, steps: totals.get(day) ?? null };
  
});
  
// Today only extends the streak once the goal is met. Until then it doesn't break it.
  
const met = (day: string) => (totals.get(day) ?? 0) >= user.goal;
  
let streak = 0;
  
for (let day = met(today) ? today : addDays(today, -1); met(day); day = addDays(day, -1)) streak++;
  
const recorded = days.flatMap((d) => (d.steps === null ? [] : [d.steps]));
  
const best = perDay.reduce<{ day: string; steps: number } | null>(
    
(top, d) => (!top || d.steps >= top.steps ? { day: d._id, steps: d.steps } : top), null);
  
return {
    
today: totals.get(today) ?? 0,
    
days,
    
streak,
    
best,
    
average: recorded.length ? Math.round(recorded.reduce((a, b) => a + b) / recorded.length) : null,
    
daysRecorded: recorded.length,
    
total: perDay.reduce((sum, d) => sum + d.steps, 0),
    
entries: entries.map((e) => ({ id: e.entryId, day: e.day, steps: e.steps, source: e.source })),
  
};
}
// Weekly totals of people who chose to share: the 20 with the most steps, and you if you share.
export async function group(data: Data, user: User, todayText: unknown) {
  
const today = checkDay(todayText);
  
const sharing = await data.users.aggregate<{ _id: string; name: string; steps: number }>([
    
{ $match: { shareAll: true } },
    
{ $lookup: {
      
from: data.entries.collectionName, localField: "_id", foreignField: "userId", as: "week",
      
pipeline: [{ $match: { day: { $gt: addDays(today, -7), $lte: today } } }],
    
} },
    
{ $project: { name: 1, steps: { $sum: "$week.steps" } } },
  
]).toArray();
  
return sharing
    
.map((u) => ({ name: u.name, steps: u.steps, me: u._id === user._id }))
    
.sort((a, b) => b.steps - a.steps || a.name.localeCompare(b.name))
    
.filter((person, i) => i < 20 || person.me);
}
