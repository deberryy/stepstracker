import { createApp } from "./app.ts";
import { connect } from "./db.ts";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is missing. Put it in server/.env");
  process.exit(1);
}

const port = Number(process.env.PORT ?? 3001);
const { data } = await connect(uri, "stepstracker");
const app = createApp(data);

app.listen(port, () => {
  console.log(`StepsTracker server is running at http://localhost:${port}`);
});
