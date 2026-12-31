import {getSession,parseCookies,readCookie,setCookie,stateCookieName,sessionCookieName} from "./_session.js";

const GUILD_ID="1444433317125558294";
export default async function handler(req,res) {
  if (req.method!=="GET") return res.status(405).send("Method not allowed");
  const {code,state,error}=req.query;
  const cookies=parseCookies(req);
  const saved=readCookie(cookies[stateCookieName]);
  res.setHeader("Set-Cookie",[
    stateCookieName+"=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0"
  ]);
  if (error || !code || !state || !saved || saved.state!==state) return res.redirect("/?login=failed");
  try {
    const tokenResponse=await fetch("https://discord.com/api/oauth2/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({client_id:process.env.CLIENT_ID,client_secret:process.env.CLIENT_SECRET,grant_type:"authorization_code",code:String(code),redirect_uri:process.env.DISCORD_REDIRECT_URI})});
    const token=await tokenResponse.json();
    if (!tokenResponse.ok || !token.access_token) throw new Error("token_exchange_failed");
    const headers={Authorization:"Bearer "+token.access_token};
    const [userResponse,memberResponse]=await Promise.all([
      fetch("https://discord.com/api/users/@me",{headers}),
      fetch("https://discord.com/api/users/@me/guilds/"+GUILD_ID+"/member",{headers})
    ]);
    const user=await userResponse.json();
    const member=await memberResponse.json();
    if (!userResponse.ok || !memberResponse.ok || !user.id) throw new Error("not_a_server_member");
    const payload={user:{id:user.id,username:user.username,global_name:user.global_name||user.username,avatar:user.avatar||null},roles:Array.isArray(member.roles)?member.roles:[],access_token:token.access_token,refresh_token:token.refresh_token||null,exp:Date.now()+Math.min((token.expires_in||28800),28800)*1000};
    setCookie(res,sessionCookieName, (await import("./_session.js")).makeCookie(payload),Math.min(token.expires_in||28800,28800));
    return res.redirect("/");
  } catch (e) {
    return res.redirect("/?login=failed");
  }
}
