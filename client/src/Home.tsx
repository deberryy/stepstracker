import { useCallback, useEffect, useState } from "react";
import { AddSteps } from "./AddSteps.tsx";
import { ApiError, call, messageOf, type Overview } from "./api.ts";
import { Counter } from "./Counter.tsx";
import { localDay } from "./days.ts";
import { Entries } from "./Entries.tsx";
import { Group } from "./Group.tsx";
import { Invite } from "./Invite.tsx";
import { Progress } from "./Progress.tsx";
import { Settings } from "./Settings.tsx";
import { Track } from "./Track.tsx";
// Runs an action, then loads the newest numbers. Shows any problem at the top.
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
  
if (!view) return <p className="p-5" role="status">{problem || "Loading..."}</p>;
  
return (
    
<main>
      
<section className="section border-0 bg-track text-white">
        
<header className="flex justify-between">
          
<span>{view.me.name}</span>
          
<button className="link" onClick={() => act(() => call("/api/sign-out", {}))}>Sign out</button>
        
</header>
        
<Track today={view.today} goal={view.me.goal} />
        
<Counter act={act} onWalk={setWalkId} />
        
<AddSteps act={act} />
        
<p role="alert" className="mt-4 text-center font-semibold empty:hidden">{problem}</p>
      
</section>
      
<Progress view={view} />
      
<Entries entries={view.entries.filter((e) => e.id !== walkId)} act={act} />
      
<Group group={view.group} share={view.me.share} act={act} />
      
{view.owner && <Invite owner={view.owner} act={act} />}
      
<Settings goal={view.me.goal} act={act} />
    
</main>
  
);
}
