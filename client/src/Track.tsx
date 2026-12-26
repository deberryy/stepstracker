import { number } from "./days.ts";
// Today's steps as one lap of a running track.
export function Track({ today, goal }: { today: number; goal: number }) {
  
const percent = Math.min(100, (100 * today) / goal);
  
return (
    
<>
      
<div className="relative mx-auto mt-2 max-w-[560px]">
        
<svg viewBox="0 0 400 230" aria-hidden="true" fill="none" stroke="#fff" strokeWidth="26">
          
<rect x="24" y="24" width="352" height="182" rx="91" strokeOpacity=".25" />
          
{percent > 0 && (
            
<path d="M200 206H115a91 91 0 0 1 0-182h170a91 91 0 0 1 0 182H200" pathLength="100"
              
strokeDasharray={`${percent} 100`} className="motion-safe:transition-all motion-safe:duration-700" />
          
)}
          
<path d="M200 190v32" strokeWidth="3" />
        
</svg>
        
<div className="absolute inset-0 grid place-content-center text-center">
          
<strong className="text-5xl tabular-nums sm:text-8xl">{number(today)}</strong>
          
<span>of {number(goal)} steps today</span>
        
</div>
      
</div>
      
<p className="my-3 text-center text-lg">
        
{today >= goal ? "You reached your goal today." : `${number(goal - today)} to go.`}
      
</p>
    
</>
  
);
}
