export type TestSession = { accessToken: string; expiresAt: string };
export type TestCredentials = { email: string; password: string };
export type TestProfile = { id: string; displayName: string; avatarUrl: string | null };

const endpoint = process.env.EXPO_PUBLIC_API_URL;
export const testSignInEnabled = process.env.EXPO_PUBLIC_TRAVELGO_ENV === "test";

export class TestAuthError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
  }
}

function apiUrl(path: string): string {
  if (!testSignInEnabled || !endpoint) throw new TestAuthError("Chưa cấu hình backend kiểm thử.");
  const url = new URL(endpoint);
  if (url.username || url.password || url.search || url.hash) {
    throw new TestAuthError("Địa chỉ backend kiểm thử không hợp lệ.");
  }
  const loopback = ["localhost", "127.0.0.1", "[::1]", "10.0.2.2"].includes(url.hostname);
  const localDevelopment = __DEV__ && /^(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)[\d.]+$/.test(url.hostname);
  if (url.protocol !== "https:" && !(url.protocol === "http:" && (loopback || localDevelopment))) {
    throw new TestAuthError("Backend kiểm thử cần dùng HTTPS.");
  }
  return `${url.href.replace(/\/$/, "")}${path}`;
}

async function request(path: string, options: RequestInit): Promise<Response> {
  let url: string;
  try {
    url = apiUrl(path);
  } catch (error) {
    if (error instanceof TestAuthError) throw error;
    throw new TestAuthError("Địa chỉ backend kiểm thử không hợp lệ.");
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  let response: Response;
  try {
    response = await fetch(url, { ...options, credentials: "omit", signal: controller.signal });
  } catch {
    throw new TestAuthError("Không kết nối được backend kiểm thử. Hãy thử lại.");
  } finally {
    clearTimeout(timeout);
  }
  if (response.ok) return response;

  switch (response.status) {
    case 400: throw new TestAuthError(path === "/me" ? "Họ và tên phải có từ 1 đến 100 ký tự." : path.endsWith("/login") ? "Kiểm tra email và mật khẩu đã nhập." : "Dữ liệu chuyến hoặc lời mời không hợp lệ.", 400);
    case 401: throw new TestAuthError(path.endsWith("/login") ? "Thông tin đăng nhập không hợp lệ." : "Phiên kiểm thử đã hết hiệu lực.", 401);
    case 403: throw new TestAuthError("Bạn không có quyền thực hiện thao tác này.", 403);
    case 404: throw new TestAuthError(path === "/me" ? "Không tìm thấy hồ sơ." : path.startsWith("/test-auth/") ? "Backend này chưa mở tài khoản thử nghiệm." : "Không tìm thấy chuyến hoặc lời mời.", 404);
    case 409: throw new TestAuthError("Lời mời không còn khớp với dòng thành viên được cấp.", 409);
    case 410: throw new TestAuthError("Lời mời đã hết hạn hoặc bị thu hồi.", 410);
    case 429: throw new TestAuthError("Bạn thử quá nhiều lần. Hãy đợi rồi thử lại.", 429);
    default: throw new TestAuthError("Backend kiểm thử chưa xử lý được yêu cầu. Hãy thử lại.", response.status);
  }
}

export async function logIntoTestBackend(credentials: TestCredentials): Promise<TestSession> {
  const response = await request("/test-auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
  try {
    const data: unknown = await response.json();
    if (typeof data === "object" && data !== null && "accessToken" in data && "expiresAt" in data &&
      typeof data.accessToken === "string" && /^[A-Za-z0-9_-]{43}$/.test(data.accessToken) &&
      typeof data.expiresAt === "string" && Date.parse(data.expiresAt) > Date.now()) {
      return { accessToken: data.accessToken, expiresAt: data.expiresAt };
    }
  } catch {
    // Never expose response contents in errors.
  }
  throw new TestAuthError("Backend kiểm thử không trả về phiên hợp lệ.");
}

export async function logOutFromTestBackend(session: TestSession): Promise<void> {
  try {
    await request("/test-auth/logout", {
      method: "POST",
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });
  } catch (error) {
    if (!(error instanceof TestAuthError && error.status === 401)) throw error;
  }
}

export async function requestTestProfile(session: TestSession, displayName?: string): Promise<TestProfile> {
  const authorization = `Bearer ${session.accessToken}`;
  const response = await request("/me", displayName === undefined ? {
    method: "GET",
    headers: { Authorization: authorization },
  } : {
    method: "PATCH",
    headers: { Authorization: authorization, "Content-Type": "application/json" },
    body: JSON.stringify({ displayName }),
  });
  try {
    const profile: unknown = await response.json();
    if (typeof profile === "object" && profile !== null && "id" in profile && "displayName" in profile && "avatarUrl" in profile &&
      typeof profile.id === "string" && typeof profile.displayName === "string" && (profile.avatarUrl === null || typeof profile.avatarUrl === "string")) {
      return { id: profile.id, displayName: profile.displayName, avatarUrl: profile.avatarUrl };
    }
  } catch {
    // Never expose profile data in errors.
  }
  throw new TestAuthError("Backend kiểm thử không trả về hồ sơ hợp lệ.");
}

export async function requestTestTrip<T>(session: TestSession, path: string, method = "GET", payload?: unknown): Promise<T> {
  const response = await request(path, {
    method,
    headers: { Authorization: `Bearer ${session.accessToken}`, ...(payload === undefined ? {} : { "Content-Type": "application/json" }) },
    body: payload === undefined ? undefined : JSON.stringify(payload),
  });
  return response.status === 204 ? undefined as T : await response.json() as T;
}
