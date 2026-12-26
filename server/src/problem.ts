// An error with a message that is safe and useful to show to the person.
export class Problem extends Error {
  
status: number;
  
constructor(status: number, message: string) {
    
super(message);
    
this.status = status;
  
}
}
