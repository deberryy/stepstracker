import { useState, type FormEvent } from "react";
import { call, messageOf } from "./api.ts";
import { Scene } from "./Scene.tsx";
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
    
<main className="relative flex min-h-dvh flex-col bg-sky md:justify-center">
      
<Scene kind="phone" walked={.72} className="block max-h-80 w-full md:hidden" />
      
<Scene kind="wide" walked={.7} className="absolute inset-0 hidden size-full md:block" />
      
<div className="relative -mt-8 flex-1 rounded-t-4xl bg-page px-6 py-7 md:my-8 md:ml-[max(2rem,calc(50vw-590px))] md:w-[26rem] md:flex-none md:rounded-4xl md:p-9">
        
<h1 className="text-4xl leading-tight">{firstPerson ? "Set up your tracker" : title}</h1>
        
<p className="mt-2 text-soft">{firstPerson ? "You're the first one here, so you'll be able to invite others." : intro}</p>
        
<form onSubmit={submit} className="my-5 grid gap-4 font-semibold">
          
<label>Name <input className="field font-normal" name="name" autoComplete="username" required maxLength={30} /></label>
          
{kind === "reset" && <label>Reset code <input className="field font-normal" name="code" autoComplete="off" required /></label>}
          
<label>{kind === "reset" ? "New password" : "Password"}
            
<input className="field font-normal" name="password" type="password" required minLength={8} maxLength={200}
              
autoComplete={kind === "sign-in" ? "current-password" : "new-password"} />
          
</label>
          
<button className="solid mt-1 min-h-14 text-[17px]" disabled={busy}>{busy ? "One moment..." : button}</button>
          
<p role="alert" className="empty:hidden">{problem}</p>
        
</form>
        
{kind === "join" && <p className="text-sm text-soft">Your steps are private. Other people see your weekly total only if you turn on sharing.</p>}
        
{!firstPerson && (
          
<nav className="mt-2 flex flex-wrap gap-x-5">
            
{other("sign-in", "I have an account")}
            
{invite && other("join", "Join")}
            
{other("reset", "I have a reset code")}
          
</nav>
        
)}
      
</div>
    
</main>
  
);
}
