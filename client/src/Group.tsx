import { call, type Overview } from "./api.ts";
import { number } from "./days.ts";
import type { Act } from "./Home.tsx";
export function Group({ group, share, act }: { group: Overview["group"]; share: boolean; act: Act }) {
  
const most = Math.max(1, ...group.map((p) => p.steps));
  
return (
    
<section id="group" className="section open lg:col-span-5 lg:pl-9">
      
<h2>The group this week</h2>
      
<p className="mt-1 text-soft">{group.length
        
? "The most steps over the last 7 days, among people who chose to share. Anyone with an account can see this."
        
: "Nobody is sharing yet. Totals stay private until someone turns this on."}</p>
      
<ol>
        
{group.map((p) => (
          
<li key={p.name} className={`mt-4 flex items-center gap-3.5 ${p.me ? "font-bold" : ""}`}>
            
<span className={`avatar size-11 ${p.me ? "mine" : ""}`} aria-hidden="true">{Array.from(p.name)[0]?.toUpperCase()}</span>
            
<div className="min-w-0 flex-1">
              
<div className="flex justify-between gap-3">
                
<span className="truncate">{p.name}{p.me && " (you)"}</span><b className="tabular-nums">{number(p.steps)}</b>
              
</div>
              
<div className="mt-1.5 h-2 overflow-hidden rounded-full bg-rule/60">
                
<div className={`h-full rounded-full ${p.me ? "bg-coral" : "bg-bar"}`} style={{ width: `${(100 * p.steps) / most}%` }} />
              
</div>
            
</div>
          
</li>
        
))}
      
</ol>
      
<label className="mt-5 flex min-h-11 items-center gap-3">
        
<input type="checkbox" className="size-6 shrink-0 accent-[#23787a]" checked={share}
          
onChange={(e) => { const next = e.target.checked; void act(() => call("/api/settings", { share: next })); }} />
        
<span>Show my name and weekly total here. Anyone can create an account, so anyone could see them.</span>
      
</label>
    
</section>
  
);
}
