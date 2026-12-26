import { useEffect, useRef, useState } from "react";
const item = "flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left font-semibold hover:bg-tint";
const icon = { width: 20, height: 20, viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: 1.8,
  
strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
// The button with your name, and the menu it opens.
export function Account({ name, owner, onSignOut }: { name: string; owner: boolean; onSignOut: () => void }) {
  
const [open, setOpen] = useState(false);
  
const box = useRef<HTMLDivElement>(null);
  
const button = useRef<HTMLButtonElement>(null);
  
const first = Array.from(name)[0]?.toUpperCase();
  
useEffect(() => {
    
if (!open) return;
    
const press = (event: PointerEvent) => { if (!box.current?.contains(event.target as Node)) setOpen(false); };
    
const key = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); button.current?.focus(); } };
    
document.addEventListener("pointerdown", press);
    
document.addEventListener("keydown", key);
    
return () => { document.removeEventListener("pointerdown", press); document.removeEventListener("keydown", key); };
  
}, [open]);
  
return (
    
<div ref={box} className="relative min-w-0" onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      
<button ref={button} aria-expanded={open} aria-controls="account-menu" onClick={() => setOpen(!open)}
        
className="flex min-h-12 max-w-full items-center gap-2.5 rounded-full bg-white py-1 pr-4 pl-1 font-semibold shadow-[0_2px_10px_#0d3b4026] hover:shadow-[0_3px_14px_#0d3b4040]">
        
<span className="avatar mine size-10" aria-hidden="true">{first}</span>
        
<span className="max-w-32 truncate sm:max-w-44">{name}</span>
        
<svg {...icon} width={14} height={14} className={open ? "rotate-180" : ""}><path d="M4 7l6 6 6-6" strokeWidth="2.6" /></svg>
      
</button>
      
{open && (
        
<div id="account-menu" className="absolute top-full right-0 z-20 mt-2 w-64 rounded-[20px] bg-white p-2 shadow-[0_14px_40px_#0d3b4047]">
          
<div className="flex items-center gap-3 px-3 pt-2 pb-3">
            
<span className="avatar mine size-11 text-lg" aria-hidden="true">{first}</span>
            
<div className="min-w-0">
              
<div className="font-bold break-words">{name}</div>
              
<div className="text-sm text-soft">{owner ? "Owner of this tracker" : "Member"}</div>
            
</div>
          
</div>
          
<div className="border-t border-rule pt-2">
            
<a className={item} href="#settings" onClick={() => setOpen(false)}>
              
<svg {...icon}><path d="M3 6h7M14 6h3M3 14h3M10 14h7" /><circle cx="12" cy="6" r="2" /><circle cx="8" cy="14" r="2" /></svg>
              
Settings
            
</a>
            
<button className={`${item} text-[#b3341a]`} onClick={onSignOut}>
              
<svg {...icon}><path d="M8 3H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3M13 6l4 4-4 4M17 10H8" /></svg>
              
Sign out
            
</button>
          
</div>
        
</div>
      
)}
    
</div>
  
);
}
