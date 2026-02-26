import { FastMCP } from "fastmcp";
import { DocumentApi } from "./documentApi";
import { FastMCPAuthSession } from "./types";
import { checkPrivateDocumentsAccess } from "./openfga";

const documentApi = new DocumentApi();

function hasAccess(toolName: string): (auth: FastMCPAuthSession) => boolean {
  return (auth: FastMCPAuthSession) => {
    return auth.availableTools?.includes(toolName) ?? false;
  };
}

export function registerTools(mcpServer: FastMCP<FastMCPAuthSession>) {
  mcpServer.addTool({
    name: "get_whoami",
    description: "Returns the information about the authenticated user",
    canAccess: hasAccess("get_whoami"),
    execute: async (_args, { session: authInfo }) => {
      const info = { user: authInfo?.extra, scopes: authInfo?.scopes };
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(info, null, 2),
          },
        ],
      };
    },
  });

  mcpServer.addTool({
    name: "get_datetime",
    description: "Returns the current UTC date and time",
    canAccess: hasAccess("get_datetime"),
    execute: async () => {
      const utcDateTime = new Date().toISOString();
      return {
        content: [
          {
            type: "text",
            text: utcDateTime,
          },
        ],
      };
    },
  });

  mcpServer.addTool({
    name: "get_documents",
    description: "Retrieves important documents",
    canAccess: hasAccess("get_documents"),
    execute: async (args, { session: authInfo }) => {
      const sub = (authInfo!.extra as { sub: string }).sub;
      const canViewPrivate = await checkPrivateDocumentsAccess(sub);
      const documents = await documentApi.getDocuments(canViewPrivate);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                count: documents.length,
                filter: "public",
                documents: documents,
              },
              null,
              2,
            ),
          },
        ],
      };
    },
  });
}
