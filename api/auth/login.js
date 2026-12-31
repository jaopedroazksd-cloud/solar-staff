import crypto from "node:crypto";
import {makeCookie,setCookie,stateCookieName} from "./_session.js";

export default function handler(req,res) {
  if (req.method!=="GET") return res.status(405).json({error:"method_not_allowed"});
  const clientId=process.env.CLIENT_ID;
  const redirectUri=process.env.DISCORD_REDIRECT_URI;
  if (!clientId || !redirectUri || !process.env.CLIENT_SECRET) return res.status(500).json({error:"discord_oauth_not_configured"});
  const state=crypto.randomBytes(24).toString("hex");
  setCookie(res,stateCookieName,makeCookie({state,exp:Date.now()+10*60*1000}),600);
  const params=new URLSearchParams({client_id:clientId,redirect_uri:redirectUri,response_type:"code",scope:"identify guilds.members.read",state,prompt:"consent"});
  return res.redirect("https://discord.com/oauth2/authorize?"+params.toString());
}
