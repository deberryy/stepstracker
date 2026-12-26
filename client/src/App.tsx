import { useCallback, useEffect, useState } from "react";
import { call, messageOf } from "./api.ts";
import { Door } from "./Door.tsx";
import { Home } from "./Home.tsx";
export function App() {
  
const [start, setStart] = useState<{ signedIn: boolean; firstPerson: boolean } | null>(null);
  
const [problem, setProblem] = useState("");
  
const check = useCallback(async () => {
    
try {
      
setStart(await call("/api/start"));
      
setProblem("");
    
} catch (error) {
      
setProblem(messageOf(error));
    
}
  
}, []);
  
useEffect(() => { void check(); }, [check]);
  
if (problem) return (
    
<div className="grid min-h-dvh place-content-center gap-4 daytime p-5 text-center">
      
<p role="alert">{problem}</p>
      
<button className="solid justify-self-center" onClick={check}>Try again</button>
    
</div>
  
);
  
if (!start) return <p className="grid min-h-dvh place-content-center daytime">Loading...</p>;
  
if (!start.signedIn) return <Door firstPerson={start.firstPerson} onDone={check} />;
  
return <Home onSignedOut={check} />;
}
