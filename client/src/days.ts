export const number = (n: number) => n.toLocaleString();
// The date where the person is, not in UTC.
export function localDay(date = new Date()) {
  
const two = (n: number) => String(n).padStart(2, "0");
  
return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}
export const asDate = (day: string) => new Date(`${day}T12:00`);
export const dayName = (day: string) => day === localDay() ? "Today"
  
: asDate(day).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
export const newId = () =>
  
Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");
