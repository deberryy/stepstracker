// Counts walking steps from a phone's motion sensor. Each step gives one bump in acceleration.
// The first few bumps must come in a steady walking rhythm, so picking up the phone doesn't count.
export class StepDetector {
  
steps = 0;
  
private gravity: number | null = null;
  
private smooth = 0;
  
private armed = true;
  
private lastPeak = -Infinity;
  
private pending = 0;
  
// x, y, z in m/s2 including gravity, time in milliseconds. Returns the total so far.
  
add(x: number, y: number, z: number, time: number) {
    
const size = Math.hypot(x, y, z);
    
this.gravity ??= size;
    
this.gravity += 0.02 * (size - this.gravity);
    
this.smooth += 0.3 * (size - this.gravity - this.smooth);
    
if (this.smooth < 0.3) this.armed = true;
    
if (!this.armed || this.smooth <= 1) return this.steps;
    
const gap = time - this.lastPeak;
    
if (gap < 280) return this.steps; // faster than anyone runs
    
this.armed = false;
    
this.lastPeak = time;
    
if (gap > 1500) this.pending = 1; // a pause: wait for a rhythm again
    
else if (this.pending < 6) {
      
if (++this.pending === 6) this.steps += 6;
    
} else this.steps++;
    
return this.steps;
  
}
}
