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
  
if (problem) return <p className="p-5" role="alert">{problem} <button className="link" onClick={check}>Try again</button></p>;
  
if (!start) return <p className="p-5">Loading...</p>;
  
if (!start.signedIn) return <Door firstPerson={start.firstPerson} onDone={check} />;
  
return <Home onSignedOut={check} />;
}
