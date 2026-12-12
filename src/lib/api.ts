/**
 * Client chung cho travelgo-api. Mọi màn gọi API qua đây để thống nhất cách
 * kiểm tra địa chỉ, gắn phiên và hiển thị lỗi (giữ thông báo tiếng Việt của server).
 */

const endpoint = process.env.EXPO_PUBLIC_API_URL;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly code?: string,
    readonly details: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

export function apiBaseUrl(): string {
  if (!endpoint) throw new ApiError("Chưa cấu hình EXPO_PUBLIC_API_URL.");
  let url: URL;
  try {
    url = new URL(endpoint);
  } catch {
    throw new ApiError("Địa chỉ API không hợp lệ.");
  }
  if (url.username || url.password || url.search || url.hash) throw new ApiError("Địa chỉ API không hợp lệ.");
  const loopback = ["localhost", "127.0.0.1", "[::1]", "10.0.2.2"].includes(url.hostname);
  const lan = __DEV__ && /^(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)[\d.]+$/.test(url.hostname);
  if (url.protocol !== "https:" && !(url.protocol === "http:" && (loopback || lan))) {
    throw new ApiError("API cần dùng HTTPS.");
  }
  return url.href.replace(/\/$/, "");
}

const fallbackMessages: Record<number, string> = {
  400: "Dữ liệu gửi lên không hợp lệ.",
  401: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
  403: "Bạn không có quyền thực hiện thao tác này.",
  404: "Không tìm thấy dữ liệu.",
  409: "Dữ liệu đã thay đổi. Hãy tải lại rồi thử lại.",
  410: "Liên kết đã hết hạn hoặc bị thu hồi.",
  422: "Cần bổ sung thông tin.",
  429: "Bạn thử quá nhiều lần. Hãy đợi rồi thử lại.",
  503: "Dịch vụ tạm thời chưa sẵn sàng. Hãy thử lại sau.",
};

async function errorFrom(response: Response): Promise<ApiError> {
  let body: Record<string, unknown> = {};
  try {
    const parsed: unknown = await response.json();
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) body = parsed as Record<string, unknown>;
  } catch {
    // Không có JSON: dùng câu mặc định.
  }
  const raw = body.message;
  const message = typeof raw === "string" ? raw : Array.isArray(raw) && typeof raw[0] === "string" ? raw[0] : undefined;
  return new ApiError(
    message ?? fallbackMessages[response.status] ?? "Máy chủ chưa xử lý được yêu cầu. Hãy thử lại.",
    response.status,
    typeof body.code === "string" ? body.code : undefined,
    body,
  );
}

export async function apiRequest<T>(
  path: string,
  { method = "GET", token, body }: { method?: string; token?: string; body?: unknown } = {},
): Promise<T> {
  const url = `${apiBaseUrl()}${path}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      credentials: "omit",
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.");
  } finally {
    clearTimeout(timeout);
  }
  if (!response.ok) throw await errorFrom(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
