import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
export default defineConfig({
  
plugins: [react(), tailwindcss()],
  
// While developing, the website asks this address for data and it is passed on to the server.
  
server: { proxy: { "/api": "http://localhost:3001" } },
});
