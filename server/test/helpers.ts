import type { AddressInfo } from "node:net";
import { createApp } from "../src/app.ts";
import { connect } from "../src/db.ts";
// Starts the real server on a separate, emptied test database.
export async function startTest(name: string) {
  
const { client, data } = await connect(process.env.MONGODB_URI!, `stepstracker_test_${name}`);
  
const clear = () => Promise.all([
    
data.users.deleteMany(), data.sessions.deleteMany(), data.entries.deleteMany(), data.settings.deleteMany()]);
  
await clear();
  
const server = createApp(data).listen(0);
  
await new Promise((ready) => server.once("listening", ready));
  
const base = `http://localhost:${(server.address() as AddressInfo).port}`;
  
const stop = async () => {
    
await clear();
    
server.closeAllConnections();
    
server.close();
    
await client.close();
  
};
  
return { base, data, stop };
}
export const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);
export class Person {
  
base: string;
  
cookie = "";
  
count = 0;
  
constructor(base: string) {
    
this.base = base;
  
}
  
async send(path: string, body?: unknown, type = "application/json") {
    
const response = await fetch(this.base + path, {
      
method: body === undefined ? "GET" : "POST",
      
headers: { cookie: this.cookie, "content-type": type },
      
body: body === undefined ? undefined : JSON.stringify(body),
    
});
    
this.cookie = response.headers.get("set-cookie")?.split(";")[0] ?? this.cookie;
    
return { status: response.status, body: await response.json() };
  
}
  
async status(path: string, body?: unknown, type?: string) {
    
return (await this.send(path, body, type)).status;
  
}
  
async view() {
    
return (await this.send(`/api/overview?today=${ago(0)}`)).body;
  
}
  
steps(steps: number, daysAgo = 0, id = `entry-${String(++this.count).padStart(4, "0")}`) {
    
return this.status("/api/entries", { id, day: ago(daysAgo), steps, source: "typed" });
  
}
}
