const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const getToken = () => localStorage.getItem("token");
export const setToken = (token) => (token ? localStorage.setItem("token", token) : localStorage.removeItem("token"));

export async function request(path, method = "GET", body) {
  const res = await fetch(`${BASE}/api${path}`, {
    method,
    headers: {
      ...(body && { "Content-Type": "application/json" }),
      ...(getToken() && { Authorization: `Bearer ${getToken()}` }),
    },
    body: body && JSON.stringify(body),
  });
  if (res.status === 401 && !path.startsWith("/auth")) {
    setToken(null);
    window.location.assign("/login");
  }
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(typeof data.detail === "string" ? data.detail : `Request failed (${res.status})`);
  }
  return res.status === 204 ? null : res.json();
}
