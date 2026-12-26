import type { FormEvent } from "react";
import { call } from "./api.ts";
import type { Act } from "./Home.tsx";
export function Settings({ goal, act }: { goal: number; act: Act }) {
  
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
      
<p className="mt-3"><a className="link" href="/api/export" download="my-steps.json">Download everything stored about me</a></p>
      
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
