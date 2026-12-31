import crypto from "node:crypto";

const COOKIE = "solar_staff_session";
const STATE_COOKIE = "solar_staff_oauth_state";

function secret() {
  const value = process.env.CLIENT_SECRET;
  if (!value) throw new Error("CLIENT_SECRET ausente");
  return value;
}
function sign(value) {
  return crypto.createHmac("sha256", secret()).update(value).digest("base64url");
}
export function makeCookie(payload, maxAge=60*60*8) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return body + "." + sign(body);
}
export function readCookie(value) {
  if (!value || !value.includes(".")) return null;
  const [body, signature] = value.split(".");
  const expected = sign(body);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a,b)) return null;
  try {
    const data = JSON.parse(Buffer.from(body,"base64url").toString("utf8"));
    if (!data.exp || data.exp < Date.now()) return null;
    return data;
  } catch { return null; }
}
export function parseCookies(req) {
  return Object.fromEntries((req.headers.cookie||"").split(";").map(v=>v.trim()).filter(Boolean).map(v=>{
    const i=v.indexOf("="); return i<0?[v,""]:[v.slice(0,i),decodeURIComponent(v.slice(i+1))];
  }));
}
export function setCookie(res,name,value,maxAge) {
  res.setHeader("Set-Cookie", name+"="+encodeURIComponent(value)+"; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age="+maxAge);
}
export const sessionCookieName=COOKIE;
export const stateCookieName=STATE_COOKIE;
export function getSession(req) {
  return readCookie(parseCookies(req)[COOKIE]);
}
export function clearSession(res) {
  res.setHeader("Set-Cookie", COOKIE+"=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0");
}
