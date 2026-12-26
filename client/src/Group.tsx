import { call, type Overview } from "./api.ts";
import { number } from "./days.ts";
import type { Act } from "./Home.tsx";
export function Group({ group, share, act }: { group: Overview["group"]; share: boolean; act: Act }) {
  
return (
    
<section className="section">
      
<h2>The group this week</h2>
      
<p className="mt-3">{group.length
        
? "Steps over the last 7 days, for people who chose to share."
        
: "Nobody is sharing yet. Totals stay private until someone turns this on."}</p>
      
<ol>
        
{group.map((p) => (
          
<li key={p.name} className="flex min-h-13 items-center justify-between border-b border-rule">
            
<span>{p.name}{p.me && " (you)"}</span><b className="tabular-nums">{number(p.steps)}</b>
          
</li>
        
))}
      
</ol>
      
<label className="mt-5 flex items-center gap-3">
        
<input type="checkbox" className="size-6 accent-track" checked={share}
          
onChange={(e) => { const next = e.target.checked; void act(() => call("/api/settings", { share: next })); }} />
        
Show my name and weekly total to the group
      
</label>
    
</section>
  
);
}
