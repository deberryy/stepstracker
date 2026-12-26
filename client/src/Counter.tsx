import { useEffect, useRef, useState } from "react";
import { messageOf } from "./api.ts";
import { number } from "./days.ts";
import type { Act } from "./Home.tsx";
import { startWalk, type Walk } from "./walk.ts";
export function Counter({ act, onWalk }: { act: Act; onWalk: (id: string | null) => void }) {
  
const [counting, setCounting] = useState(false);
  
const [busy, setBusy] = useState(false);
  
const [note, setNote] = useState("");
  
const walk = useRef<Walk | null>(null);
  
// Leaving this screen while counting saves what was counted.
  
useEffect(() => () => { void walk.current?.stop().catch(() => walk.current?.end()); }, []);
  
function finish(text: string) {
    
walk.current = null;
    
setCounting(false);
    
onWalk(null);
    
setNote(text);
  
}
  
async function start() {
    
walk.current = await startWalk({
      
onSteps: (steps) => setNote(`${number(steps)} steps on this walk. Keep this page open and the screen on.`),
      
onEntry: onWalk,
      
onNoSensor: () => finish("This device can't count steps here. Use Add steps instead."),
    
});
    
setCounting(true);
    
setNote("Start walking. Keep this page open and the screen on.");
  
}
  
async function toggle() {
    
setBusy(true);
    
try {
      
if (!walk.current) await start();
      
else {
        
const steps = await walk.current.stop();
        
finish(steps ? `Saved ${number(steps)} steps.` : "No steps were counted.");
        
await act(async () => {});
      
}
    
} catch (error) {
      
setNote(messageOf(error));
    
}
    
setBusy(false);
  
}
  
return (
    
<>
      
<button className="solid min-h-14 text-[17px]" onClick={toggle} disabled={busy}>
        
<svg width="16" height="18" viewBox="0 0 16 18" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
          
<path d={counting ? "M2 3h12v12H2z" : "M2 2l12 7-12 7z"} />
        
</svg>
        
{counting ? "Stop and save" : "Count my steps"}
      
</button>
      
<div role="status" className="order-last sm:basis-full"><p className="message mt-0">{note}</p></div>
    
</>
  
);
}
