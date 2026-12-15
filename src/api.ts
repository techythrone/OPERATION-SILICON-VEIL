const API = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8787";
const TOKEN_KEY = "dp_session_v1";
type ApiResult = { ok: boolean; error?: string; completed?: string[]; currentChapter?: number; complete?: boolean; revelation?: string; finalSeal?: string };

function token() { return localStorage.getItem(TOKEN_KEY); }
export async function startSession(): Promise<ApiResult> {
  const existing = token();
  if (existing) {
    const check = await fetch(`${API}/api/progress`, { headers: { Authorization: `Bearer ${existing}` } }).catch(() => null);
    if (check?.ok) return check.json();
  }
  const res = await fetch(`${API}/api/session`, { method: "POST" });
  const data = await res.json();
  if (data.token) localStorage.setItem(TOKEN_KEY, data.token);
  return data;
}
export async function getProgress(): Promise<ApiResult> {
  const res = await fetch(`${API}/api/progress`, { headers: { Authorization: `Bearer ${token()}` } });
  if (!res.ok) throw new Error("Archive session unavailable.");
  return res.json();
}
export async function submitAnswer(questionId: string, answer: string): Promise<ApiResult> {
  const res = await fetch(`${API}/api/answer`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
    body: JSON.stringify({ questionId, answer })
  });
  return res.json();
}
export async function revealFinal(): Promise<ApiResult> {
  const res = await fetch(`${API}/api/final/reveal`, { method: "POST", headers: { Authorization: `Bearer ${token()}` } });
  return res.json();
}
