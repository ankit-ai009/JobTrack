const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

const message = (d) => {
  if (typeof d.detail === "string") return /No active account/.test(d.detail) ? "Wrong email or password." : d.detail;
  const v = Object.values(d)[0];
  return Array.isArray(v) ? v[0] : typeof v === "string" ? v : "Something went wrong.";
};

export async function api(path, method = "GET", body) {
  const headers = { "Content-Type": "application/json" };
  const t = localStorage.getItem("t");
  if (t) headers.Authorization = "Bearer " + t;
  const r = await fetch(API + "/api" + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const d = r.status === 204 ? {} : await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(message(d));
  return d;
}
