import { saveEntry } from "./api.ts";
import { localDay, newId } from "./days.ts";
import { StepDetector } from "./stepDetector.ts";
interface Listeners {
  
onSteps: (steps: number) => void;
  
onEntry: (id: string) => void; // the entry this walk is being saved to
  
onNoSensor: () => void;
}
// iPhones ask for permission first. Other phones don't have this function.
type AskFirst = { requestPermission?: () => Promise<string> };
export async function startWalk({ onSteps, onEntry, onNoSensor }: Listeners) {
  
if (!window.isSecureContext) throw new Error("Phones only allow step counting on an https address. Use Add steps for now.");
  
if (typeof DeviceMotionEvent === "undefined") throw new Error("This device can't count steps here. Use Add steps instead.");
  
const ask = (DeviceMotionEvent as AskFirst).requestPermission;
  
if (ask && (await ask.call(DeviceMotionEvent)) !== "granted")
    
throw new Error("Step counting needs permission to use the motion sensor.");
  
const detector = new StepDetector();
  
let [id, day, before, saved, heard] = [newId(), localDay(), 0, 0, false];
  
let saving: Promise<void> = Promise.resolve();
  
let light: WakeLockSentinel | undefined;
  
onEntry(id);
  
const onMotion = (event: DeviceMotionEvent) => {
    
const a = event.accelerationIncludingGravity;
    
if (a?.x == null || a.y == null || a.z == null) return;
    
heard = true;
    
const last = detector.steps;
    
if (detector.add(a.x, a.y, a.z, event.timeStamp) !== last) onSteps(detector.steps);
  
};
  
// Saves one at a time, always to the same entry, so nothing counts twice.
  
const save = () => {
    
const next = saving.catch(() => {}).then(async () => {
      
const total = detector.steps;
      
if (total > before + saved) {
        
await saveEntry({ id, day, steps: total - before, source: "counted" });
        
saved = total - before;
      
}
      
if (day !== localDay()) { // past midnight: later steps belong to the new day
        
[id, day, before, saved] = [newId(), localDay(), total, 0];
        
onEntry(id);
      
}
    
});
    
saving = next;
    
return next;
  
};
  
const saveQuietly = () => void save().catch(() => {}); // the next save tries again; the count is kept
  
const keepAwake = async () => {
    
try { light = await navigator.wakeLock?.request("screen"); } catch { /* the page asks to keep the screen on */ }
  
};
  
const onVisible = () => { if (document.visibilityState === "visible") void keepAwake(); else saveQuietly(); };
  
const timer = setInterval(saveQuietly, 15_000);
  
addEventListener("devicemotion", onMotion);
  
document.addEventListener("visibilitychange", onVisible);
  
void keepAwake();
  
const end = () => {
    
clearInterval(timer);
    
clearTimeout(silence);
    
removeEventListener("devicemotion", onMotion);
    
document.removeEventListener("visibilitychange", onVisible);
    
void light?.release();
  
};
  
const silence = setTimeout(() => { if (!heard) { end(); onNoSensor(); } }, 2000);
  
return {
    
end,
    
// If saving fails the walk carries on, so stopping can be tried again.
    
async stop() {
      
await save();
      
end();
      
return detector.steps;
    
},
  
};
}
export type Walk = Awaited<ReturnType<typeof startWalk>>;
