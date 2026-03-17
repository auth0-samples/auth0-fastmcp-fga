import type { AuthInfo } from "@modelcontextprotocol/sdk/server/auth/types.js";

export type FastMCPAuthSession = AuthInfo & {
  [key: string]: unknown;
};
