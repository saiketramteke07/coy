import express from "express";
import cors from "cors";
import path from "path";
import router from "./routes";

const app = express();
app.use(cors());
app.use(express.json());
app.use(router);

// Serve built React client in production
if (process.env.NODE_ENV === "production") {
  const clientDist = path.join(__dirname, "..", "..", "client", "dist");
  app.use(express.static(clientDist));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

export default app;
