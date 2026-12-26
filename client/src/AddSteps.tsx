import { useRef, useState, type FormEvent } from "react";
import { saveEntry } from "./api.ts";
import { localDay, newId } from "./days.ts";
import type { Act } from "./Home.tsx";
export function AddSteps({ act, problem }: { act: Act; problem: string }) {
  
const [busy, setBusy] = useState(false);
  
const [tried, setTried] = useState(false);
  
const id = useRef(newId());
  
const box = useRef<HTMLDialogElement>(null);
  
const form = useRef<HTMLFormElement>(null);
  
function open() {
    
setTried(false);
    
form.current?.reset();
    
form.current!.day.value = localDay();
    
box.current?.showModal();
  
}
  
async function submit(event: FormEvent<HTMLFormElement>) {
    
event.preventDefault();
    
const fields = new FormData(event.currentTarget);
    
setBusy(true);
    
const saved = await act(() => saveEntry({
      
id: id.current, day: String(fields.get("day")), steps: Number(fields.get("steps")), source: "typed",
    
}));
    
setBusy(false);
    
setTried(!saved);
    
if (!saved) return; // keeps the same id, so pressing Save again can't count twice
    
id.current = newId();
    
box.current?.close();
  
}
  
return (
    
<>
      
<button className="outlined min-h-14 text-[17px] ring-0" onClick={open}>
        
<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M9 2v14M2 9h14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
        
Add steps
      
</button>
      
<dialog ref={box} aria-labelledby="add-title"
        
className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-[28px] bg-page p-6 text-ink backdrop:bg-[#0d3b40]/60">
        
<form ref={form} onSubmit={submit} className="grid gap-4">
          
<h2 id="add-title">Add steps</h2>
          
<label className="font-semibold">Steps
            
<input className="field" name="steps" type="number" inputMode="numeric" min={1} max={100000} required autoFocus /></label>
          
<label className="font-semibold">Day
            
<input className="field" name="day" type="date" max={localDay()} required /></label>
          
<p role="alert" className="font-semibold empty:hidden">{tried && problem}</p>
          
<div className="mt-1 grid grid-cols-2 gap-3">
            
<button className="outlined" type="button" onClick={() => box.current?.close()}>Cancel</button>
            
<button className="solid" disabled={busy}>Save</button>
          
</div>
        
</form>
      
</dialog>
    
</>
  
);
}
