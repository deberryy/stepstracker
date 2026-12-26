import { useState } from "react";
import type { Overview } from "./api.ts";
import { asDate, dayName, number } from "./days.ts";
function Figure({ label, value, note }: { label: string; value: string; note: string }) {
  
return (
    
<div>
      
<dt className="text-sm text-soft">{label}</dt>
      
<dd className="text-3xl font-bold">{value}<small className="block text-sm font-normal text-soft">{note}</small></dd>
    
</div>
  
);
}
export function Progress({ view }: { view: Overview }) {
  
const [range, setRange] = useState(7);
  
const [picked, setPicked] = useState<number | null>(null);
  
const days = view.days.slice(-range);
  
const goal = view.me.goal;
  
const top = Math.max(goal * 1.15, ...days.map((d) => d.steps ?? 0));
  
const describe = (d: (typeof days)[number]) =>
    
`${dayName(d.day)}: ${d.steps === null ? "nothing recorded" : `${number(d.steps)} steps`}`;
  
const recorded = days.filter((d) => d.steps !== null).length;
  
const label = (day: string, i: number) => {
    
if (range === 7) return asDate(day).toLocaleDateString(undefined, { weekday: "short" });
    
return (days.length - 1 - i) % 7 === 0 ? asDate(day).getDate() : "";
  
};
  
return (
    
<section className="section">
      
<div className="flex flex-wrap items-center justify-between gap-3">
        
<h2>Your progress</h2>
        
<div>
          
{[7, 30].map((n) => (
            
<button key={n} aria-pressed={range === n} onClick={() => { setRange(n); setPicked(null); }}
              
className={`min-h-11 border-b-3 px-3 font-semibold ${range === n ? "border-bar" : "border-transparent text-soft"}`}>{n} days</button>
          
))}
        
</div>
      
</div>
      
<p className="my-3 min-h-12 text-soft" role="status">
        
{picked === null || !days[picked]
          
? `${recorded} of the last ${range} days recorded. The dashed line is your goal. Tap a day for its steps.`
          
: describe(days[picked])}
      
</p>
      
<div className="relative flex h-50 gap-0.5 border-b border-soft" onPointerLeave={() => setPicked(null)}>
        
{days.map((d, i) => (
          
<button key={d.day} aria-label={describe(d)} className="group flex h-full min-w-0 flex-1 items-end justify-center"
            
onPointerEnter={() => setPicked(i)} onFocus={() => setPicked(i)} onBlur={() => setPicked(null)} onClick={() => setPicked(i)}>
            
<span className="w-full max-w-10 rounded-t bg-bar group-hover:brightness-110"
              
style={{ height: `${(100 * (d.steps ?? 0)) / top}%` }} />
          
</button>
        
))}
        
<div className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-ink" style={{ bottom: `${(100 * goal) / top}%` }} />
      
</div>
      
<div className="flex gap-0.5 text-center text-[13px] text-soft" aria-hidden="true">
        
{days.map((d, i) => <span key={d.day} className="min-w-0 flex-1 whitespace-nowrap">{label(d.day, i)}</span>)}
      
</div>
      
<dl className="mt-7 grid grid-cols-2 gap-5 sm:grid-cols-4">
        
<Figure label="Goal streak" value={`${view.streak} ${view.streak === 1 ? "day" : "days"}`} note="in a row at your goal" />
        
<Figure label="Daily average" value={view.average === null ? "None yet" : number(view.average)}
          
note={`over ${view.daysRecorded} recorded ${view.daysRecorded === 1 ? "day" : "days"} in the last 30`} />
        
<Figure label="Best day" value={view.best ? number(view.best.steps) : "None yet"} note={view.best ? dayName(view.best.day) : ""} />
        
<Figure label="All time" value={number(view.total)} note="steps" />
      
</dl>
    
</section>
  
);
}
