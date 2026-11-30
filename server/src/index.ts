import app from "./app";
import { getDb } from "./db";

const PORT = process.env.PORT ?? 4000;

getDb(); // initialize + seed on startup

app.listen(PORT, () => {
  console.log(`Coy server running on http://localhost:${PORT}`);
});
