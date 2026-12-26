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
    
<div className="text-center">
      
<button className="solid" onClick={toggle} disabled={busy}>{counting ? "Stop and save" : "Count my steps"}</button>
      
<p role="status" className="mt-3 empty:hidden">{note}</p>
    
</div>
  
);
}
