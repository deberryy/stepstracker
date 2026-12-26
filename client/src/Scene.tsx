import { useEffect, useRef, useState } from "react";
// One drawing for wide screens and one for phones. The trail runs from the left edge to the flag.
const drawings = {
  
wide: {
    
width: 1366, height: 580, scale: 1,
    
sun: { x: 905, from: 290, rise: 130, size: 74 },
    
far: "M0 400C200 330 330 380 520 350S900 250 1366 330V580H0z",
    
middle: "M0 470C220 400 420 470 640 420S960 250 1110 316 1290 330 1366 290V580H0z",
    
near: "M0 500C180 440 380 540 600 490S980 400 1366 470V580H0z",
    
trail: "M-20 555C180 470 330 590 540 540C700 502 720 430 880 440C1020 449 960 350 1075 318",
    
flag: [1075, 318],
    
trees: [[1200, 372, .9], [1250, 385, 1.25], [1310, 372, .85], [690, 478, .6], [120, 520, .6], [1010, 560, .9], [1060, 568, .6]],
  
},
  
phone: {
    
width: 390, height: 280, scale: .62,
    
sun: { x: 250, from: 95, rise: 50, size: 34 },
    
far: "M0 130C70 90 130 120 200 100S320 60 390 90V280H0z",
    
middle: "M0 170C70 130 130 170 200 140S290 70 330 86 370 100 390 92V280H0z",
    
near: "M0 215C70 180 130 225 200 200S310 170 390 190V280H0z",
    
trail: "M-10 262C90 215 140 290 215 248C270 215 200 175 262 150C310 130 290 100 318 88",
    
flag: [318, 88],
    
trees: [[358, 130, .55], [376, 136, .75], [40, 205, .42], [330, 235, .7], [356, 240, .45]],
  
},
};
// Moves smoothly to a new value, or jumps for people who asked for less motion.
function useSmooth(target: number) {
  
const [value, setValue] = useState(0);
  
const now = useRef(0);
  
useEffect(() => {
    
const from = now.current;
    
const start = performance.now();
    
const length = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1200;
    
let frame = 0;
    
const move = (time: number) => {
      
const part = length ? Math.min(1, Math.max(0, (time - start) / length)) : 1;
      
now.current = from + (target - from) * (1 - (1 - part) ** 3);
      
setValue(now.current);
      
if (part < 1) frame = requestAnimationFrame(move);
    
};
    
frame = requestAnimationFrame(move);
    
return () => cancelAnimationFrame(frame);
  
}, [target]);
  
return value;
}
// The hills, with the trail walked so far. `walked` goes from 0 to 1, and the sun rises with it.
export function Scene({ kind, walked, className }: { kind: keyof typeof drawings; walked: number; className: string }) {
  
const d = drawings[kind];
  
const part = useSmooth(walked);
  
const [trail, setTrail] = useState<SVGPathElement | null>(null);
  
const spot = trail?.getPointAtLength(trail.getTotalLength() * Math.max(part, kind === "wide" ? .045 : .06));
  
const sunY = d.sun.from - d.sun.rise * part;
  
const line = { d: d.trail, fill: "none", strokeWidth: 14 * d.scale, strokeLinecap: "round" } as const;
  
return (
    
<svg viewBox={`0 0 ${d.width} ${d.height}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true" className={className}>
      
<defs>
        
<linearGradient id={`sky-${kind}`} x2="0" y2="1">
          
<stop stopColor="#ffb48c" /><stop offset=".75" stopColor="#ffe6c0" />
        
</linearGradient>
      
</defs>
      
<rect width={d.width} height={d.height} fill={`url(#sky-${kind})`} />
      
<circle cx={d.sun.x} cy={sunY} r={d.sun.size * 1.55} fill="#fff3d3" opacity=".35" />
      
<circle cx={d.sun.x} cy={sunY} r={d.sun.size} fill="#fff6dc" />
      
<path d={d.far} fill="#f6a98a" />
      
<path d={d.middle} fill="#4f9f97" />
      
<path d={d.near} fill="#23787a" />
      
<path {...line} stroke="#0b383c" strokeOpacity=".35" transform={`translate(0 ${5 * d.scale})`} />
      
<path {...line} ref={setTrail} stroke="#7fbcb0" />
      
{part > 0 && <path {...line} stroke="#fff6dc" pathLength="100" strokeDasharray={`${part * 100} 200`} />}
      
{d.trees.map(([x, y, size]) => (
        
<g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
          
<path d="M-3 0v-22h6V0z" fill="#0b383c" />
          
<path d="M0-74c17 0 25 16 25 31S14-14 0-14s-25-14-25-29 8-31 25-31z" fill="#17605f" />
          
<path d="M4-74c14 3 21 17 21 31S14-14 0-14c-6 0-11-2-15-6 22-4 27-32 19-54z" fill="#0f4a4f" />
        
</g>
      
))}
      
<g transform={`translate(${d.flag.join(" ")}) scale(${d.scale})`}>
        
<path d="M0 4v-66" stroke="#0b383c" strokeWidth="5" strokeLinecap="round" />
        
<path d="M2-62l40 13-40 14z" fill="#ef5a36" />
      
</g>
      
{spot && (
        
<g transform={`translate(${spot.x} ${spot.y}) scale(${d.scale})`}>
          
<circle r="21" fill="#fff" /><circle r="15" fill="#ef5a36" />
        
</g>
      
)}
    
</svg>
  
);
}
