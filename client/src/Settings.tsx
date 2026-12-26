import { useState, type FormEvent } from "react";
import { call } from "./api.ts";
import type { Act } from "./Home.tsx";
import { RecoveryCode } from "./RecoveryCode.tsx";
export function Settings({ goal, hasRecovery, act }: { goal: number; hasRecovery: boolean; act: Act }) {
  
const [code, setCode] = useState("");
  
function makeCode(event: FormEvent<HTMLFormElement>) {
    
event.preventDefault();
    
const password = new FormData(event.currentTarget).get("password");
    
void act(async () => setCode((await call<{ recovery: string }>("/api/recovery", { password })).recovery));
  
}
  
const submit = (path: string, read: (fields: FormData) => object) => (event: FormEvent<HTMLFormElement>) => {
    
event.preventDefault();
    
const fields = new FormData(event.currentTarget);
    
void act(() => call(path, read(fields)));
  
};
  
return (
    
<section id="settings" className="section">
      
<h2>Settings</h2>
      
<form className="mt-3 flex flex-wrap items-end gap-2.5" onSubmit={submit("/api/settings", (f) => ({ goal: Number(f.get("goal")) }))}>
        
<label className="w-32 flex-1">Daily goal
          
<input className="field" key={goal} name="goal" type="number" inputMode="numeric" min={100} max={100000} defaultValue={goal} required />
        
</label>
        
<button className="solid">Save goal</button>
      
</form>
      
<div id="recovery" className="mt-4 scroll-mt-6 border-t border-rule pt-4">
        
<h3 className="font-bold">Recovery code</h3>
        
{code ? <div className="mt-3"><RecoveryCode code={code} /></div> : (
          
<form className="mt-1" onSubmit={makeCode}>
            
<p className="text-sm text-soft">{hasRecovery
              
? "Lost your code? Get a new one here. The old one stops working."
              
: "It lets you set a new password if you forget yours."}</p>
            
<div className="mt-2 flex flex-wrap items-end gap-2.5">
              
<label className="w-32 flex-1 basis-40">Your password
                
<input className="field" name="password" type="password" autoComplete="current-password" required /></label>
              
<button className="outlined">{hasRecovery ? "Get a new code" : "Get my code"}</button>
            
</div>
          
</form>
        
)}
      
</div>
      
<p className="mt-4 border-t border-rule pt-2"><a className="link" href="/api/export" download="my-steps.json">Download everything stored about me</a></p>
      
<details>
        
<summary className="link">Delete my account</summary>
        
<form className="mt-2 grid max-w-sm gap-3" onSubmit={submit("/api/delete-account", (f) => ({ password: f.get("password") }))}>
          
<p>This removes your account and all your steps for good.</p>
          
<label>Your password <input className="field" name="password" type="password" autoComplete="current-password" required /></label>
          
<button className="outlined text-[#b3341a] dark:text-[#ffa58c]">Delete everything</button>
        
</form>
      
</details>
    
</section>
  
);
}
