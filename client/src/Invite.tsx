import { useState } from "react";
import { call, type Overview } from "./api.ts";
import type { Act } from "./Home.tsx";
export function Invite({ owner, act }: { owner: NonNullable<Overview["owner"]>; act: Act }) {
  
const [copied, setCopied] = useState(false);
  
const [member, setMember] = useState(owner.members[0]);
  
const [code, setCode] = useState<{ name: string; code: string } | null>(null);
  
const link = `${location.origin}/?join=${owner.invite}`;
  
async function copy() {
    
try {
      
await navigator.clipboard.writeText(link);
      
setCopied(true);
      
setTimeout(() => setCopied(false), 2000);
    
} catch { /* some browsers refuse; the link can still be selected by hand */ }
  
}
  
return (
    
<section className="section">
      
<h2>Invite people</h2>
      
<p className="mt-1 mb-2 text-soft">Anyone with this link can join.</p>
      
<div className="flex flex-wrap items-end gap-2.5">
        
<input className="field w-32 flex-1 text-ellipsis" readOnly aria-label="Invite link" value={link} onFocus={(e) => e.target.select()} />
        
<button className="solid" onClick={copy}>{copied ? "Copied" : "Copy"}</button>
      
</div>
      
<button className="link mt-1" onClick={() => act(() => call("/api/new-invite", {}))}>Replace the link, so the old one stops working</button>
      
<h3 className="mt-4 mb-1 font-bold">Someone forgot their password?</h3>
      
<div className="flex flex-wrap items-end gap-2.5">
        
<select className="field w-32 flex-1" aria-label="Member" value={member} onChange={(e) => setMember(e.target.value)}>
          
{owner.members.map((name) => <option key={name}>{name}</option>)}
        
</select>
        
<button className="outlined" onClick={() => act(async () => {
          
setCode({ name: member, ...(await call<{ code: string }>("/api/reset-code", { name: member })) });
        
})}>Make a reset code</button>
      
</div>
      
<p role="status" className="mt-3 empty:hidden">{code && `Give ${code.name} this code: ${code.code}. It works once, for 24 hours.`}</p>
    
</section>
  
);
}
