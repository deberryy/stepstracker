import { useState, type FormEvent } from "react";
import { call, messageOf } from "./api.ts";
type Kind = "join" | "sign-in" | "reset";
const invite = new URLSearchParams(location.search).get("join") ?? "";
const words: Record<Kind, [title: string, intro: string, button: string]> = {
  
"join": ["Join the tracker", "Pick a name and a password.", "Join"],
  
"sign-in": ["Welcome back", "Sign in to see your steps.", "Sign in"],
  
"reset": ["Pick a new password", "Use the reset code you were given.", "Save and sign in"],
};
export function Door({ firstPerson, onDone }: { firstPerson: boolean; onDone: () => Promise<void> }) {
  
const [kind, setKind] = useState<Kind>(firstPerson || invite ? "join" : "sign-in");
  
const [problem, setProblem] = useState("");
  
const [busy, setBusy] = useState(false);
  
const [title, intro, button] = words[kind];
  
async function submit(event: FormEvent<HTMLFormElement>) {
    
event.preventDefault();
    
const fields = Object.fromEntries(new FormData(event.currentTarget));
    
setBusy(true);
    
setProblem("");
    
try {
      
await call(`/api/${kind}`, { ...fields, invite });
      
history.replaceState(null, "", "/");
      
await onDone();
    
} catch (error) {
      
setProblem(messageOf(error));
      
setBusy(false);
    
}
  
}
  
const other = (to: Kind, text: string) =>
    
kind !== to && <button className="link" onClick={() => { setKind(to); setProblem(""); }}>{text}</button>;
  
return (
    
<main className="min-h-dvh bg-track px-5 py-10 text-white sm:px-[calc(50vw-340px)]">
      
<h1 className="text-4xl font-bold">{firstPerson ? "Set up your tracker" : title}</h1>
      
<p className="mt-3">{firstPerson ? "You're the first one here, so you'll be able to invite others." : intro}</p>
      
<form onSubmit={submit} className="my-6 grid max-w-sm gap-4">
        
<label>Name <input className="field" name="name" autoComplete="username" required maxLength={30} /></label>
        
{kind === "reset" && <label>Reset code <input className="field" name="code" autoComplete="off" required /></label>}
        
<label>{kind === "reset" ? "New password" : "Password"}
          
<input className="field" name="password" type="password" required minLength={8} maxLength={200}
            
autoComplete={kind === "sign-in" ? "current-password" : "new-password"} />
        
</label>
        
<button className="solid" disabled={busy}>{busy ? "One moment..." : button}</button>
        
<p role="alert" className="font-semibold empty:hidden">{problem}</p>
      
</form>
      
{kind === "join" && <p className="max-w-md">Your steps are private. Other people see your weekly total only if you turn on sharing.</p>}
      
{!firstPerson && (
        
<nav className="mt-6 flex flex-wrap gap-5">
          
{other("sign-in", "I have an account")}
          
{invite && other("join", "Join")}
          
{other("reset", "I have a reset code")}
        
</nav>
      
)}
    
</main>
  
);
}
