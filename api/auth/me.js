import {getSession} from "./_session.js";
export default function handler(req,res) {
  if (req.method!=="GET") return res.status(405).json({error:"method_not_allowed"});
  const session=getSession(req);
  if (!session) return res.status(401).json({authenticated:false});
  const {user,roles}=session;
  return res.status(200).json({authenticated:true,user,roles:roles||[]});
}
