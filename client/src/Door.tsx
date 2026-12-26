import { useState, type FormEvent } from "react";
import { call, messageOf } from "./api.ts";
import { RecoveryCode } from "./RecoveryCode.tsx";
import { Scene } from "./Scene.tsx";
type Kind = "join" | "sign-in" | "reset";
const words: Record<Kind, [title: string, intro: string, button: string]> = {
  
"join": ["Walk with us", "Create a free account to track your steps.", "Create account"],
  
"sign-in": ["Welcome back", "Sign in to see your steps.", "Sign in"],
  
"reset": ["Set a new password", "Use the recovery code you saved. It has 16 letters and numbers.", "Save and sign in"],
};
// Remembers that this browser has had an account, so it opens on Sign in next time.
const known = {
  
get: () => { try { return localStorage.getItem("has-account") !== null; } catch { return false; } },
  
set: () => { try { localStorage.setItem("has-account", "yes"); } catch { /* it only picks which tab opens */ } },
};
export function Door({ onDone }: { onDone: () => Promise<void> }) {
  
const [kind, setKind] = useState<Kind>(known.get() && !location.search.includes("join=") ? "sign-in" : "join");
  
const [problem, setProblem] = useState("");
  
const [busy, setBusy] = useState(false);
  
const [code, setCode] = useState("");
  
const [title, intro, button] = words[kind];
  
async function submit(event: FormEvent<HTMLFormElement>) {
    
event.preventDefault();
    
const fields = Object.fromEntries(new FormData(event.currentTarget));
    
setBusy(true);
    
setProblem("");
    
try {
      
const { recovery } = await call<{ recovery?: string }>(`/api/${kind}`, fields);
      
known.set();
      
history.replaceState(null, "", "/");
      
if (recovery) setCode(recovery);
      
else await onDone();
    
} catch (error) {
      
setProblem(messageOf(error));
    
}
    
setBusy(false);
  
}
  
const go = (to: Kind) => { setKind(to); setProblem(""); };
  
return (
    
<main className="relative flex min-h-dvh flex-col bg-sky md:justify-center">
      
<Scene kind="phone" walked={.72} className="block max-h-64 w-full md:hidden" />
      
<Scene kind="wide" walked={.7} className="absolute inset-0 hidden size-full md:block" />
      
<div className="relative -mt-8 flex-1 rounded-t-4xl bg-page px-6 py-7 md:my-8 md:ml-[max(2rem,calc(50vw-590px))] md:w-[27rem] md:flex-none md:rounded-4xl md:p-9">
        
{code ? (
          
<>
            
<h1 className="text-4xl leading-tight">Save your recovery code</h1>
            
<p className="mt-2 mb-5 text-soft">If you forget your password, this code is the only way back in. Write it down or take a screenshot.</p>
            
<RecoveryCode code={code} />
            
<button className="solid mt-6 min-h-14 w-full text-[17px]" onClick={onDone}>I saved it, continue</button>
          
</>
        
) : (
          
<>
            
{kind !== "reset" && (
              
<div className="mb-6 grid grid-cols-2 rounded-full bg-tint p-1 ring-1 ring-rule ring-inset">
                
{(["join", "sign-in"] as const).map((to) => (
                  
<button key={to} aria-pressed={kind === to} onClick={() => go(to)}
                    
className={`min-h-12 rounded-full font-bold ${kind === to ? "bg-page shadow-sm" : "text-soft hover:text-ink"}`}>{words[to][2]}</button>
                
))}
              
</div>
            
)}
            
<h1 className="text-4xl leading-tight">{title}</h1>
            
<p className="mt-2 text-soft">{intro}</p>
            
<form onSubmit={submit} className="mt-5 grid gap-4 font-semibold">
              
<label>Name <input className="field font-normal" name="name" autoComplete="username" required maxLength={30} /></label>
              
{kind === "reset" && <label>Recovery code
                
<input className="field font-normal" name="code" autoComplete="off" autoCapitalize="characters" spellCheck={false} required /></label>}
              
<label>{kind === "reset" ? "New password" : "Password"}
                
<input className="field font-normal" name="password" type="password" required minLength={8} maxLength={200}
                  
aria-describedby={kind === "sign-in" ? undefined : "password-help"}
                  
autoComplete={kind === "sign-in" ? "current-password" : "new-password"} />
                
{kind !== "sign-in" && <small id="password-help" className="mt-1.5 block text-sm font-normal text-soft">At least 8 characters</small>}
              
</label>
              
<button className="solid mt-1 min-h-14 text-[17px]" disabled={busy}>{busy ? "One moment..." : button}</button>
              
<p role="alert" className="empty:hidden">{problem}</p>
            
</form>
            
{kind === "join" && <p className="mt-4 text-sm text-soft">You sign in with this exact name. Your steps are private unless you turn on sharing.</p>}
            
{kind === "sign-in" && <button className="link mt-2" onClick={() => go("reset")}>I forgot my password</button>}
            
{kind === "reset" && (
              
<>
                
<p className="mt-4 text-sm text-soft">Without the code, nobody can open the account for you. You can always create a new one.</p>
                
<button className="link mt-1" onClick={() => go("sign-in")}>Back to sign in</button>
              
</>
            
)}
          
</>
        
)}
      
</div>
    
</main>
  
);
}
