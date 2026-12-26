import { call, type Entry } from "./api.ts";
import { dayName, number } from "./days.ts";
import type { Act } from "./Home.tsx";
export function Entries({ entries, act }: { entries: Entry[]; act: Act }) {
  
return (
    
<section className="section">
      
<h2>Recent entries</h2>
      
{!entries.length && <p className="mt-3">Nothing yet. Your entries will show here.</p>}
      
<ul>
        
{entries.map((e) => (
          
<li key={e.id} className="flex min-h-13 items-center gap-4 border-b border-rule">
            
<span className="flex-1">{dayName(e.day)} <small className="text-soft">{e.source === "counted" ? "counted by phone" : "typed in"}</small></span>
            
<b className="tabular-nums">{number(e.steps)}</b>
            
<button className="link" aria-label={`Remove ${number(e.steps)} steps on ${dayName(e.day)}`}
              
onClick={() => act(() => call("/api/entries/remove", { id: e.id }))}>Remove</button>
          
</li>
        
))}
      
</ul>
    
</section>
  
);
}
