import { useState } from "react";
export function CopyButton({ text }: { text: string }) {
  
const [copied, setCopied] = useState(false);
  
async function copy() {
    
try {
      
await navigator.clipboard.writeText(text);
      
setCopied(true);
      
setTimeout(() => setCopied(false), 2000);
    
} catch { /* some browsers refuse; the text can still be selected by hand */ }
  
}
  
return <button type="button" className="outlined" onClick={copy}>{copied ? "Copied" : "Copy"}</button>;
}
// A code is shown once, right after it is made.
export function RecoveryCode({ code }: { code: string }) {
  
return (
    
<div role="status">
      
<p className="rounded-2xl bg-tint px-4 py-4 text-center text-[19px] font-bold tracking-wide tabular-nums ring-1 ring-rule ring-inset select-all">{code}</p>
      
<div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        
<CopyButton text={code} />
        
<span className="flex-1 basis-40 text-sm text-soft">Keep it somewhere safe. It is shown only now.</span>
      
</div>
    
</div>
  
);
}
