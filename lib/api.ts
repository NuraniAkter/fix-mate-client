export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type TokenCache = { token: string; expiresAt: number };
let tokenCache: TokenCache | null = null;
let pendingToken: Promise<string> | null = null;

function decodeExpiry(jwt: string) {
  try {
    const payload = JSON.parse(atob(jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return typeof payload.exp === "number" ? payload.exp * 1000 : Date.now() + 30 * 60 * 1000;
  } catch {
    return Date.now() + 30 * 60 * 1000;
  }
}

// Fetches a JWT for the signed-in BetterAuth session (cached until it nears expiry).
export async function getToken(force = false): Promise<string> {
  if (!force && tokenCache && tokenCache.expiresAt > Date.now() + 30000) {
    return tokenCache.token;
  }
  if (!force && pendingToken) return pendingToken;

  pendingToken = (async () => {
    const res = await fetch("/api/auth/token", { cache: "no-store" });
    if (!res.ok) throw new ApiError("Please sign in to continue", 401);
    const data = (await res.json()) as { token: string };
    tokenCache = { token: data.token, expiresAt: decodeExpiry(data.token) };
    return data.token;
  })();

  try {
    return await pendingToken;
  } finally {
    pendingToken = null;
  }
}

export function clearTokenCache() {
  tokenCache = null;
}

type ApiOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  auth?: boolean;
};

async function parseResponse<T>(res: Response): Promise<T> {
  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }
  if (!res.ok) {
    const message =
      (data && typeof data === "object" && "message" in data && typeof data.message === "string"
        ? data.message
        : null) || `Request failed (${res.status})`;
    throw new ApiError(message, res.status);
  }
  return data as T;
}

// Small fetch wrapper for the FixMate Express API. Attaches the Bearer JWT
// and transparently retries once with a fresh token after a 401.
export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { body, auth = true, headers, ...rest } = options;

  const run = async (forceToken: boolean) => {
    const requestHeaders = new Headers(headers);
    let payload: BodyInit | undefined;

    if (body instanceof FormData) {
      payload = body;
    } else if (body !== undefined) {
      requestHeaders.set("Content-Type", "application/json");
      payload = JSON.stringify(body);
    }

    if (auth) {
      const token = await getToken(forceToken);
      requestHeaders.set("Authorization", `Bearer ${token}`);
    }

    const res = await fetch(`${API_URL}${path}`, {
      ...rest,
      headers: requestHeaders,
      body: payload,
      cache: "no-store",
    });
    return res;
  };

  let res = await run(false);
  if (res.status === 401 && auth) {
    clearTokenCache();
    res = await run(true);
  }
  return parseResponse<T>(res);
}
