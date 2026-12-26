import { useCallback, useEffect, useState } from "react";
import { Account } from "./Account.tsx";
import { AddSteps } from "./AddSteps.tsx";
import { ApiError, call, messageOf, type Overview } from "./api.ts";
import { Counter } from "./Counter.tsx";
import { localDay } from "./days.ts";
import { Entries } from "./Entries.tsx";
import { Figures } from "./Figures.tsx";
import { Group } from "./Group.tsx";
import { Invite } from "./Invite.tsx";
import { Progress } from "./Progress.tsx";
import { Settings } from "./Settings.tsx";
import { Today } from "./Today.tsx";
// Runs an action, then loads the newest numbers. Shows any problem at the bottom of the screen.
export type Act = (action: () => Promise<unknown>) => Promise<boolean>;
export function Home({ onSignedOut }: { onSignedOut: () => Promise<void> }) {
  
const [view, setView] = useState<Overview | null>(null);
  
const [problem, setProblem] = useState("");
  
const [walkId, setWalkId] = useState<string | null>(null);
  
const act: Act = useCallback(async (action) => {
    
try {
      
await action();
      
setView(await call<Overview>(`/api/overview?today=${localDay()}`));
      
setProblem("");
      
return true;
    
} catch (error) {
      
if (error instanceof ApiError && error.status === 401) await onSignedOut();
      
else setProblem(messageOf(error));
      
return false;
    
}
  
}, [onSignedOut]);
  
useEffect(() => {
    
const load = () => { if (document.visibilityState === "visible") void act(async () => {}); };
    
load();
    
document.addEventListener("visibilitychange", load);
    
return () => document.removeEventListener("visibilitychange", load);
  
}, [act]);
  
if (!view) return <p className="grid min-h-dvh place-content-center daytime p-5" role="status">{problem || "Loading..."}</p>;
  
const { me } = view;
  
const bar = (
    
<header className="flex min-h-18 items-center justify-between gap-4">
      
<span className="font-title text-xl font-extrabold">StepsTracker</span>
      
<nav aria-label="Sections" className="hidden gap-7 font-semibold md:flex">
        
{["Today", "Progress", "Group", "Settings"].map((name) => (
          
<a key={name} href={`#${name.toLowerCase()}`} className="py-3 underline-offset-6 hover:underline">{name}</a>
        
))}
      
</nav>
      
<Account name={me.name} onSignOut={() => act(() => call("/api/sign-out", {}))} />
    
</header>
  
);
  
return (
    
<main>
      
<Today today={view.today} goal={me.goal} bar={bar}>
        
<div className="grid gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
          
<Counter act={act} onWalk={setWalkId} />
          
<AddSteps act={act} problem={problem} />
        
</div>
      
</Today>
      
<div className="wrap grid gap-3.5 pt-6 pb-16 sm:gap-5 sm:pt-8 lg:grid-cols-12">
        
{!me.hasRecovery && (
          
<p className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-[28px] bg-tint p-5 ring-1 ring-rule ring-inset sm:px-7 lg:col-span-full">
            
<span className="flex-1 basis-60">You don't have a recovery code yet. Without one, a forgotten password can't be replaced.</span>
            
<a className="solid" href="#recovery">Get my code</a>
          
</p>
        
)}
        
<Progress view={view} />
        
<Group group={view.group} share={me.share} act={act} />
        
<Figures view={view} />
        
<div className="grid min-w-0 gap-3.5 sm:gap-5 lg:col-span-full lg:auto-cols-fr lg:grid-flow-col">
          
<Entries entries={view.entries.filter((e) => e.id !== walkId)} act={act} />
          
<Invite />
          
<Settings goal={me.goal} hasRecovery={me.hasRecovery} act={act} />
        
</div>
      
</div>
      
<p role="alert" className="message fixed inset-x-4 bottom-4 z-30 mx-auto bg-[#0d3b40] text-white shadow-xl">{problem}</p>
    
</main>
  
);
}
