import { FastMCP } from "fastmcp";
import { DocumentApi } from "./documentApi";
import { FastMCPAuthSession } from "./types";

const documentApi = new DocumentApi();

export function registerTools(mcpServer: FastMCP<FastMCPAuthSession>) {
  mcpServer.addTool({
    name: "get_whoami",
    description: "Returns the information about the authenticated user",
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
    execute: async (args) => {
      const canViewPrivate = false;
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
