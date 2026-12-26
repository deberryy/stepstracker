import express from "express";
import type { Data } from "./db.ts";

export function createApp(data: Data) {
  const app = express();
  app.disable("x-powered-by");

  app.get("/api/health", async (req, res) => {
    await data.settings.findOne();
    res.json({ ok: true, database: "connected" });
  });

  return app;
}
