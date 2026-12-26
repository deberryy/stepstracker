import type { Overview } from "./api.ts";
import { dayName, number } from "./days.ts";
export function Figures({ view }: { view: Overview }) {
  
const days = (n: number) => (n === 1 ? "day" : "days");
  
const figures = [
    
["Goal streak", `${view.streak} ${days(view.streak)}`, "in a row at your goal"],
    
["Daily average", view.average === null ? "None yet" : number(view.average),
      
`over ${view.daysRecorded} recorded ${days(view.daysRecorded)} in the last 30`],
    
["Best day", view.best ? number(view.best.steps) : "None yet", view.best ? dayName(view.best.day) : ""],
    
["All time", number(view.total), "steps"],
  
];
  
return (
    
<dl className="grid grid-cols-2 gap-x-4 gap-y-5 rounded-[28px] bg-band p-6 text-white sm:p-7 lg:col-span-full lg:grid-cols-4">
      
{figures.map(([label, value, note]) => (
        
<div key={label} className="min-w-0">
          
<dt>{label}</dt>
          
<dd className="font-title text-[28px] leading-tight font-bold text-[#ffc79f] sm:text-[34px]">
            
{value}<small className="block font-sans text-sm font-normal text-white">{note}</small>
          
</dd>
        
</div>
      
))}
    
</dl>
  
);
}
