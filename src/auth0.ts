import type { IncomingMessage } from "http";
import { ApiClient, getToken } from "@auth0/auth0-api-js";
import { InvalidTokenError } from "@modelcontextprotocol/sdk/server/auth/errors";
import { FastMCPAuthSession } from "./types";
import { getTools } from "./openfga";

const AUTH0_DOMAIN = process.env.AUTH0_DOMAIN as string;
const AUTH0_AUDIENCE = process.env.AUTH0_AUDIENCE as string;

const apiClient = new ApiClient({
  domain: AUTH0_DOMAIN,
  audience: AUTH0_AUDIENCE,
});

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

export const authenticate = async (
  request: IncomingMessage,
): Promise<FastMCPAuthSession> => {
  try {
    const accessToken = getToken(request.headers);
    const decoded = await apiClient.verifyAccessToken({
      accessToken,
    });

    if (!isNonEmptyString(decoded.sub)) {
      throw new InvalidTokenError(
        "Token is missing required subject (sub) claim",
      );
    }

    let clientId: string | null = null;
    if (isNonEmptyString(decoded.client_id)) {
      clientId = decoded.client_id;
    } else if (isNonEmptyString(decoded.azp)) {
      clientId = decoded.azp;
    }

    if (!clientId) {
      throw new InvalidTokenError(
        "Token is missing required client identification (client_id or azp claim).",
      );
    }

    let availableTools = await getTools(decoded.sub);

    return {
      token: accessToken,
      clientId,
      scopes:
        typeof decoded.scope === "string"
          ? decoded.scope.split(" ").filter(Boolean)
          : [],
      ...(decoded.exp && { expiresAt: decoded.exp }),
      availableTools,
      extra: {
        sub: decoded.sub,
        ...(isNonEmptyString(decoded.client_id) && {
          client_id: decoded.client_id,
        }),
        ...(isNonEmptyString(decoded.azp) && { azp: decoded.azp }),
        ...(isNonEmptyString(decoded.name) && { name: decoded.name }),
        ...(isNonEmptyString(decoded.email) && { email: decoded.email }),
      },
    } satisfies FastMCPAuthSession;
  } catch (error) {
    console.error(error);
    throw new Response(null, {
      status: 401,
      statusText: "Unauthorized",
    });
  }
};
