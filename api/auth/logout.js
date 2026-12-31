import {clearSession} from "./_session.js";
export default function handler(req,res) {
  if (req.method!=="POST" && req.method!=="GET") return res.status(405).json({error:"method_not_allowed"});
  clearSession(res);
  return res.status(200).json({ok:true});
}
