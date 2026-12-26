export class ApiError extends Error {
  
status: number;
  
constructor(message: string, status: number) {
    
super(message);
    
this.status = status;
  
}
}
// With a body it sends data, without one it reads.
export async function call<T = unknown>(path: string, body?: object): Promise<T> {
  
let response: Response;
  
try {
    
response = await fetch(path, body && {
      
method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    
});
  
} catch {
    
throw new ApiError("Can't reach the tracker. Check your connection.", 0);
  
}
  
const result = await response.json().catch(() => ({}));
  
if (!response.ok) throw new ApiError(result.error ?? "Something went wrong. Try again in a minute.", response.status);
  
return result;
}
export const messageOf = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong.");
export interface Entry {
  
id: string;
  
day: string;
  
steps: number;
  
source: "typed" | "counted";
}
export interface Overview {
  
me: { name: string; goal: number; share: boolean };
  
today: number;
  
days: { day: string; steps: number | null }[];
  
streak: number;
  
best: { day: string; steps: number } | null;
  
average: number | null;
  
daysRecorded: number;
  
total: number;
  
entries: Entry[];
  
group: { name: string; steps: number; me: boolean }[];
  
owner: { invite: string; members: string[] } | null;
}
export const saveEntry = (entry: Entry) => call("/api/entries", entry);
