import { createApiServer } from "./api.js";

const port = Number(process.env.API_PORT || 4175);
const server = await createApiServer(port);

console.log(`API running at http://127.0.0.1:${port}/api/bundle`);

process.on("SIGINT", () => {
  server.close(() => process.exit(0));
});
