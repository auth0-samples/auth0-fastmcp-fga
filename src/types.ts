import type { AuthInfo } from "@modelcontextprotocol/sdk/server/auth/types";

export type FastMCPAuthSession = AuthInfo & {
  availableTools?: string[];
  [key: string]: unknown;
};
