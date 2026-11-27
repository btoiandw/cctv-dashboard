const URL = import.meta.env.VITE_API_URL;
export const hasApi = !!URL;
// Apps Script Web App: ใช้ POST + text/plain เพื่อเลี่ยง CORS preflight
export async function api(action, body = {}) {
  if (!URL) throw new Error("ยังไม่ได้ตั้งค่า VITE_API_URL");
  const r = await fetch(URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ action, ...body }),
  });
  const j = await r.json();
  if (!j.ok) throw new Error(j.error);
  return j.data;
}
