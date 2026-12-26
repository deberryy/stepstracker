import { CopyButton } from "./RecoveryCode.tsx";
export function Invite() {
  
return (
    
<section className="section">
      
<h2>Invite people</h2>
      
<p className="mt-1 mb-2 text-soft">Anyone can create an account. Just send them this address.</p>
      
<div className="flex flex-wrap items-end gap-2.5">
        
<input className="field w-32 flex-1 text-ellipsis" readOnly aria-label="App address" value={location.origin} onFocus={(e) => e.target.select()} />
        
<CopyButton text={location.origin} />
      
</div>
    
</section>
  
);
}
