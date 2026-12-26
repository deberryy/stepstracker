import { useRef, useState, type FormEvent } from "react";
import { saveEntry } from "./api.ts";
import { localDay, newId } from "./days.ts";
import type { Act } from "./Home.tsx";
export function AddSteps({ act }: { act: Act }) {
  
const [open, setOpen] = useState(false);
  
const [busy, setBusy] = useState(false);
  
const id = useRef(newId());
  
async function submit(event: FormEvent<HTMLFormElement>) {
    
event.preventDefault();
    
const fields = new FormData(event.currentTarget);
    
setBusy(true);
    
const saved = await act(() => saveEntry({
      
id: id.current, day: String(fields.get("day")), steps: Number(fields.get("steps")), source: "typed",
    
}));
    
setBusy(false);
    
if (!saved) return; // keeps the same id, so pressing Save again can't count twice
    
id.current = newId();
    
setOpen(false);
  
}
  
if (!open) {
    
return <div className="mt-3 text-center"><button className="outlined" onClick={() => setOpen(true)}>Add steps</button></div>;
  
}
  
return (
    
<form onSubmit={submit} className="mx-auto mt-3 grid max-w-md grid-cols-2 gap-3">
      
<label>Steps <input className="field" name="steps" type="number" inputMode="numeric" min={1} max={100000} required autoFocus /></label>
      
<label>Day <input className="field" name="day" type="date" defaultValue={localDay()} max={localDay()} required /></label>
      
<button className="solid" disabled={busy}>Save</button>
      
<button className="outlined" type="button" onClick={() => setOpen(false)}>Cancel</button>
    
</form>
  
);
}
