const redis=require("./_redis"),crypto=require("crypto");
module.exports=async(req,res)=>{
if(req.method!=="POST")return res.status(405).end();
try{const{sub,on,time,tz,last,streak}=req.body||{};if(!sub||!sub.endpoint)return res.status(400).end();
const id="sub:"+crypto.createHash("sha1").update(sub.endpoint).digest("hex");
if(!on){await redis("DEL",id);await redis("SREM","subs",id);return res.json({ok:1})}
const old=JSON.parse((await redis("GET",id))||"null")||{};
await redis("SET",id,JSON.stringify({sub,time:time||"19:00",tz:tz||"UTC",last:last||"",streak:streak||0,sent:old.sent||""}));
await redis("SADD","subs",id);res.json({ok:1})}catch(e){res.status(500).json({error:e.message})}};
