import {getSession} from "./auth/_session.js";

export default async function handler(req,res){
  if(req.method!=="POST") return res.status(405).json({error:"method_not_allowed"});
  const session=getSession(req);
  if(!session?.user?.id) return res.status(401).json({error:"unauthorized"});
  const secret=process.env.SOLAR_STAFF_API_SECRET;
  if(!secret) return res.status(500).json({error:"api_secret_missing"});
  try{
    const upstream=await fetch("https://kaito-api.squareweb.app/api/solar/admin",{
      method:"POST",
      headers:{
        "Authorization":"Bearer "+secret,
        "X-Hallow-User-Id":String(session.user.id),
        "Content-Type":"application/json",
        "Accept":"application/json"
      },
      body:JSON.stringify(req.body||{}),
      cache:"no-store"
    });
    const body=await upstream.text();
    res.setHeader("Cache-Control","private, no-store, max-age=0");
    res.status(upstream.status);
    res.setHeader("Content-Type","application/json; charset=utf-8");
    return res.send(body);
  }catch(error){
    return res.status(502).json({error:"kaito_unavailable"});
  }
}
