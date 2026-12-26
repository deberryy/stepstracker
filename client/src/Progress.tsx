import { useState } from "react";
import type { Overview } from "./api.ts";
import { asDate, dayName, localDay, number } from "./days.ts";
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
    
if (range === 7) return day === localDay() ? "Today" : asDate(day).toLocaleDateString(undefined, { weekday: "short" });
    
return (days.length - 1 - i) % 7 === 0 ? asDate(day).getDate() : "";
  
};
  
const color = (d: (typeof days)[number]) =>
    
d.day === localDay() ? "bg-coral" : (d.steps ?? 0) >= goal ? "bg-bar" : "bg-pale";
  
const gap = range === 7 ? "gap-1.5 sm:gap-3" : "gap-0.5 sm:gap-1";
  
return (
    
<section id="progress" className="section open lg:col-span-7">
      
<div className="flex flex-wrap items-center justify-between gap-3">
        
<h2>Your progress</h2>
        
<div className="flex rounded-full bg-tint p-1 ring-1 ring-rule ring-inset">
          
{[7, 30].map((n) => (
            
<button key={n} aria-pressed={range === n} onClick={() => { setRange(n); setPicked(null); }}
              
className={`min-h-11 rounded-full px-4 font-semibold ${range === n ? "bg-page shadow-sm" : "text-soft hover:text-ink"}`}>{n} days</button>
          
))}
        
</div>
      
</div>
      
<p className="mt-2 min-h-12 text-soft" role="status">
        
{picked === null || !days[picked]
          
? `${recorded} of the last ${range} days recorded. The dashed line is your goal.`
          
: describe(days[picked])}
      
</p>
      
<div className="mt-6 sm:pr-24">
        
<div className={`relative flex h-55 ${gap}`} onPointerLeave={() => setPicked(null)}>
          
{days.map((d, i) => (
            
<button key={d.day} aria-label={describe(d)} className="group flex h-full min-w-0 flex-1 items-end"
              
onPointerEnter={() => setPicked(i)} onFocus={() => setPicked(i)} onBlur={() => setPicked(null)} onClick={() => setPicked(i)}>
              
<span className={`relative w-full group-hover:brightness-110 ${range === 7 ? "rounded-xl" : "rounded-sm sm:rounded-md"} ${color(d)}`}
                
style={{ height: `${(100 * (d.steps ?? 0)) / top}%` }}>
                
{range === 7 && d.steps !== null && (
                  
<b className="absolute -inset-x-2 bottom-full mb-1 text-[11px] tabular-nums sm:text-sm">{number(d.steps)}</b>
                
)}
              
</span>
            
</button>
          
))}
          
<div className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-ink" style={{ bottom: `${(100 * goal) / top}%` }}>
            
<span className="absolute -top-3 left-full hidden pl-2 text-[13px] font-semibold whitespace-nowrap sm:block">Goal {number(goal)}</span>
          
</div>
        
</div>
        
<div className={`mt-2 flex border-t border-rule pt-2 text-center text-[13px] text-soft sm:text-sm ${gap}`} aria-hidden="true">
          
{days.map((d, i) => <span key={d.day} className="min-w-0 flex-1 whitespace-nowrap">{label(d.day, i)}</span>)}
        
</div>
      
</div>
    
</section>
  
);
}
