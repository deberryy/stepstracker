import { existsSync } from "node:fs";
import { join as joinPath } from "node:path";
import express, { type NextFunction, type Request, type Response } from "express";
import { SESSION_LENGTH, join, signIn, signOut, slowDown, userFor } from "./accounts.ts";
import type { Data } from "./db.ts";
import { changeSettings, deleteAccount, exportMine, replaceRecoveryCode, resetPassword } from "./members.ts";
import { Problem } from "./problem.ts";
import { group, overview, removeEntry, saveEntry } from "./steps.ts";
const online = process.env.NODE_ENV === "production";
const tokenFrom = (req: Request) => /(?:^|; )session=([\w-]+)/.exec(req.headers.cookie ?? "")?.[1];
export function createApp(data: Data) {
  
const app = express();
  
app.disable("x-powered-by");
  
if (online) app.set("trust proxy", 1);
  
app.use((req, res, next) => {
    
res.set({
      
"Content-Security-Policy": "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
      
"X-Content-Type-Options": "nosniff",
      
"Referrer-Policy": "no-referrer",
    
});
    
next();
  
});
  
// Other websites can't send this content type here without permission, which we never give.
  
app.use("/api", (req, res, next) => {
    
res.set("Cache-Control", "no-store");
    
if (req.method !== "GET" && !req.is("application/json")) throw new Problem(415, "Send JSON.");
    
next();
  
}, express.json({ limit: "10kb" }));
  
app.get("/api/health", async (req, res) => {
    
await data.users.findOne({}, { projection: { _id: 1 } });
    
res.json({ ok: true, database: "connected" });
  
});
  
const me = async (req: Request) => {
    
const user = await userFor(data, tokenFrom(req));
    
if (!user) throw new Problem(401, "Please sign in.");
    
return user;
  
};
  
const setSession = (res: Response, token: string) => {
    
res.cookie("session", token, { httpOnly: true, sameSite: "strict", secure: online, maxAge: SESSION_LENGTH });
  
};
  
app.get("/api/start", async (req, res) => {
    
res.json({ signedIn: (await userFor(data, tokenFrom(req))) !== null });
  
});
  
app.post("/api/join", async (req, res) => {
    
slowDown(`join ${req.ip}`, 100); // many people can share one address on a phone network
    
const { token, recovery } = await join(data, req.body);
    
setSession(res, token);
    
res.json({ recovery });
  
});
  
app.post("/api/sign-in", async (req, res) => {
    
slowDown(`sign-in ${String(req.body.name).trim().toLowerCase().slice(0, 40)}`);
    
setSession(res, await signIn(data, req.body));
    
res.json({});
  
});
  
app.post("/api/sign-out", async (req, res) => {
    
await signOut(data, tokenFrom(req));
    
res.clearCookie("session").json({});
  
});
  
app.post("/api/reset", async (req, res) => {
    
slowDown(`reset ${String(req.body.name).trim().toLowerCase().slice(0, 40)}`);
    
const { token, recovery } = await resetPassword(data, req.body);
    
setSession(res, token);
    
res.json({ recovery });
  
});
  
app.get("/api/overview", async (req, res) => {
    
const user = await me(req);
    
// Asks for everything at once, because each trip to the database takes time.
    
const [mine, everyone] = await Promise.all([overview(data, user, req.query.today), group(data, user, req.query.today)]);
    
const mySettings = { name: user.name, goal: user.goal, share: user.shareAll ?? false, hasRecovery: Boolean(user.recoveryHash) };
    
res.json({ me: mySettings, ...mine, group: everyone });
  
});
  
app.post("/api/entries", async (req, res) => {
    
await saveEntry(data, await me(req), req.body);
    
res.json({});
  
});
  
app.post("/api/entries/remove", async (req, res) => {
    
await removeEntry(data, await me(req), req.body.id);
    
res.json({});
  
});
  
app.post("/api/settings", async (req, res) => {
    
await changeSettings(data, await me(req), req.body);
    
res.json({});
  
});
  
app.post("/api/recovery", async (req, res) => {
    
const user = await me(req);
    
slowDown(`recovery ${user._id}`);
    
res.json({ recovery: await replaceRecoveryCode(data, user, req.body.password) });
  
});
  
app.get("/api/export", async (req, res) => {
    
const mine = await exportMine(data, await me(req));
    
res.attachment("my-steps.json").send(JSON.stringify(mine, null, 2));
  
});
  
app.post("/api/delete-account", async (req, res) => {
    
const user = await me(req);
    
slowDown(`delete ${user._id}`);
    
await deleteAccount(data, user, req.body.password);
    
res.clearCookie("session").json({});
  
});
  
app.use("/api", () => {
    
throw new Problem(404, "There is nothing here.");
  
});
  
// Once the website is built, this server hands it out too, so everything has one address.
  
const site = joinPath(import.meta.dirname, "../../client/dist");
  
if (existsSync(site)) app.use(express.static(site));
  
app.use((error: unknown, req: Request, res: Response, next: NextFunction) => {
    
if (error instanceof Problem) return void res.status(error.status).json({ error: error.message });
    
const status = (error as { status?: number }).status ?? 500;
    
if (status < 500) return void res.status(status).json({ error: "The server couldn't read that request." });
    
console.error(error);
    
res.status(500).json({ error: "Something went wrong on the server." });
  
});
  
return app;
}
