import { MongoClient, type Collection } from "mongodb";
export interface User {
  
_id: string;
  
name: string;
  
nameKey: string; // lower case, so "Ama" and "ama" can't both join
  
password: string;
  
goal: number;
  
shareAll: boolean; // shows the name and weekly total to everyone with an account
  
recoveryHash?: string; // a hash of the recovery code, never the code itself
  
joinedAt: Date;
  
resetHash?: string; // older one-day reset codes, made before recovery codes
  
resetExpires?: Date;
}
export interface Session {
  
_id: string; // a hash of the sign-in token, never the token itself
  
userId: string;
  
expiresAt: Date;
}
export interface Entry {
  
_id: string;
  
userId: string;
  
entryId: string;
  
day: string; // YYYY-MM-DD, the person's own date
  
steps: number;
  
source: "typed" | "counted";
  
savedAt: Date;
}
export interface Data {
  
users: Collection<User>;
  
sessions: Collection<Session>;
  
entries: Collection<Entry>;
}
export async function connect(uri: string, name: string) {
  
const client = await new MongoClient(uri, { minPoolSize: 5 }).connect();
  
const db = client.db(name);
  
const data: Data = {
    
users: db.collection<User>("users"),
    
sessions: db.collection<Session>("sessions"),
    
entries: db.collection<Entry>("entries"),
  
};
  
await data.users.createIndex({ nameKey: 1 }, { unique: true });
  
await data.sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  
await data.entries.createIndex({ userId: 1, day: 1 });
  
return { client, data };
}
