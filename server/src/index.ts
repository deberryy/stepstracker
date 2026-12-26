import { createApp } from "./app.ts";

const port = Number(process.env.PORT ?? 3001);
const app = createApp();

app.listen(port, () => {
  console.log(`StepsTracker server is running at http://localhost:${port}`);
});
