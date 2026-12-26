import { useState } from "react";
import { call, type Entry } from "./api.ts";
import { dayName, number } from "./days.ts";
import type { Act } from "./Home.tsx";
export function Entries({ entries, act }: { entries: Entry[]; act: Act }) {
  
const [all, setAll] = useState(false);
  
return (
    
<section className="section">
      
<h2>Recent entries</h2>
      
{!entries.length && <p className="mt-2 text-soft">Nothing yet. Your entries will show here.</p>}
      
<ul className="mt-1 divide-y divide-rule">
        
{(all ? entries : entries.slice(0, 5)).map((e) => (
          
<li key={e.id} className="flex min-h-16 items-center gap-2">
            
<span className="flex-1">{dayName(e.day)}
              
<small className="block text-sm text-soft">{e.source === "counted" ? "counted by phone" : "typed in"}</small></span>
            
<b className="text-lg tabular-nums">{number(e.steps)}</b>
            
<button className="-mr-3 grid size-11 place-items-center rounded-full text-soft hover:bg-page hover:text-ink" title="Remove"
              
aria-label={`Remove ${number(e.steps)} steps on ${dayName(e.day)}`}
              
onClick={() => act(() => call("/api/entries/remove", { id: e.id }))}>
              
<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            
</button>
          
</li>
        
))}
      
</ul>
      
{entries.length > 5 && <button className="link mt-1" onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show all ${entries.length}`}</button>}
    
</section>
  
);
}
