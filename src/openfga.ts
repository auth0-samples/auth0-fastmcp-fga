import {
  OpenFgaClient,
  CredentialsMethod,
  ConsistencyPreference,
} from "@openfga/sdk";

const FGA_API_URL = process.env.FGA_API_URL as string;
const FGA_STORE_ID = process.env.FGA_STORE_ID as string;
const FGA_API_TOKEN_ISSUER = process.env.FGA_API_TOKEN_ISSUER as string;
const FGA_API_AUDIENCE = process.env.FGA_API_AUDIENCE as string;
const FGA_CLIENT_ID = process.env.FGA_CLIENT_ID as string;
const FGA_CLIENT_SECRET = process.env.FGA_CLIENT_SECRET as string;

let fgaClient = new OpenFgaClient({
  apiUrl: FGA_API_URL,
  storeId: FGA_STORE_ID,
  credentials: {
    method: CredentialsMethod.ClientCredentials,
    config: {
      apiTokenIssuer: FGA_API_TOKEN_ISSUER,
      apiAudience: FGA_API_AUDIENCE,
      clientId: FGA_CLIENT_ID,
      clientSecret: FGA_CLIENT_SECRET,
    },
  },
});

export async function getTools(userId: string): Promise<string[]> {
  const currentTime = new Date().toISOString();
  const toolNames = ["get_whoami", "get_datetime", "get_documents"];
  const checks = toolNames.map((toolName) => ({
    user: `user:${userId}`,
    relation: "can_use",
    object: `tool:${toolName}`,
    context: {
      current_time: currentTime,
    },
  }));
  const response = await fgaClient.batchCheck(
    { checks },
    {
      consistency: ConsistencyPreference.HigherConsistency,
    },
  );
  const allowedTools: string[] = [];
  response.result?.forEach((checkResult) => {
    if (checkResult.allowed) {
      const toolName = checkResult.request?.object?.replace("tool:", "");
      if (toolName) {
        allowedTools.push(toolName);
      }
    }
  });
  return allowedTools;
}

export async function checkPrivateDocumentsAccess(
  userId: string,
): Promise<boolean> {
  const currentTime = new Date().toISOString();
  const { allowed } = await fgaClient.check(
    {
      user: `user:${userId}`,
      relation: "can_view_private_documents",
      object: `tool:get_documents`,
      context: {
        current_time: currentTime,
      },
    },
    {
      consistency: ConsistencyPreference.HigherConsistency,
    },
  );
  return allowed ?? false;
}

export { fgaClient };
