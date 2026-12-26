import type { ReactNode } from "react";
import { number } from "./days.ts";
import { Scene } from "./Scene.tsx";
// Today's steps as a walk along a trail. The flag is the goal.
export function Today({ today, goal, bar, children }: { today: number; goal: number; bar: ReactNode; children: ReactNode }) {
  
const walked = Math.min(1, today / goal);
  
const size = today < 100_000 ? "text-8xl md:text-[132px]" : "text-7xl md:text-[104px]";
  
return (
    
<section id="today" className="daytime relative">
      
<Scene kind="wide" walked={walked} className="absolute inset-x-0 bottom-0 hidden h-[min(42.5vw,720px)] w-full md:block" />
      
<div className="wrap relative pb-4 md:pb-0 md:min-h-[max(580px,min(42.5vw,720px))]">
        
{bar}
        
<strong className={`mt-1 block font-title font-extrabold tracking-tight tabular-nums leading-none md:mt-5 ${size}`}>{number(today)}</strong>
        
<p className="mt-1 mb-5 text-lg font-semibold md:mb-6 md:text-xl">
          
{today >= goal ? "steps today. You reached the flag!" : `steps today, ${number(goal - today)} to the flag`}
        
</p>
        
{children}
      
</div>
      
<Scene kind="phone" walked={walked} className="relative -mt-1 block w-full overflow-visible md:hidden" />
    
</section>
  
);
}
