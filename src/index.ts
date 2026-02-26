import "dotenv/config";

import { FastMCP } from "fastmcp";
import { registerTools } from "./tools";
import { authenticate } from "./auth0";
import { FastMCPAuthSession } from "./types";

const PORT = parseInt(process.env.PORT ?? "3001", 10);

export const server = new FastMCP<FastMCPAuthSession>({
  name: "FastMCP Auth0 Example Server",
  version: "1.0.0",
  authenticate,
});

const start = async () => {
  registerTools(server);

  try {
    /**
     * Starts the server.
     */
    await server.start({
      transportType: "httpStream",
      httpStream: {
        port: PORT,
        endpoint: "/mcp",
        stateless: true,
      },
    });
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

start();
