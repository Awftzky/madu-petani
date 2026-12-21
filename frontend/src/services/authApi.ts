export const API_BASE_URL = import.meta.env.VITE_API_URL?.trim().replace(/\/$/, "") || (import.meta.env.DEV ? "http://localhost:3001" : "/api");
const TOKEN_KEY = "madu-petani-admin-token";

export interface AdminSession {
  accessToken: string;
  admin: { username: string; role: "OWNER" };
}

interface AdminResponse {
  admin: { username: string; role: "OWNER" };
}

interface ApiErrorResponse {
  message?: string | string[];
}

function translateAuthError(status: number, message?: string): string {
  if (status === 401) return "Nama pengguna atau kata sandi salah.";
  if (status === 429) return "Terlalu banyak percobaan masuk. Tunggu beberapa saat, lalu coba lagi.";
  const length = /^(username|password) must be (longer|shorter) than or equal to (\d+) characters$/.exec(message ?? "");
  if (length) {
    const field = length[1] === "username" ? "Nama pengguna" : "Kata sandi";
    const limit = length[2] === "longer" ? "minimal" : "maksimal";
    return `${field} harus ${limit} ${length[3]} karakter.`;
  }
  if (message === "username must be a string" || message === "password must be a string") {
    return "Nama pengguna dan kata sandi harus berupa teks.";
  }
  return "Permintaan belum berhasil. Silakan coba lagi.";
}

async function readResponse<T>(response: Response): Promise<T> {
  const body: unknown = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorBody = body as ApiErrorResponse;
    const message = Array.isArray(errorBody.message)
      ? errorBody.message[0]
      : errorBody.message;
    throw new Error(translateAuthError(response.status, message));
  }

  return body as T;
}

export async function loginAdmin(
  username: string,
  password: string,
): Promise<AdminSession> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const session = await readResponse<AdminSession>(response);
  window.sessionStorage.setItem(TOKEN_KEY, session.accessToken);
  return session;
}

export async function getCurrentAdmin(): Promise<AdminResponse> {
  const token = getAdminToken();
  if (!token) throw new Error("Sesi pengelola tidak ditemukan.");

  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (response.status === 401) clearAdminToken();
  return readResponse<AdminResponse>(response);
}

export function getAdminToken(): string | null {
  return window.sessionStorage.getItem(TOKEN_KEY);
}

export function isAdminAuthenticated(): boolean {
  return getAdminToken() !== null;
}

export function clearAdminToken(): void {
  window.sessionStorage.removeItem(TOKEN_KEY);
}
