const webpush=require("web-push"),redis=require("./_redis");
module.exports=async(req,res)=>{
const k=process.env.CRON_SECRET;
if(!k||(req.headers.authorization!=="Bearer "+k&&req.query.key!==k))return res.status(401).end();
webpush.setVapidDetails(process.env.VAPID_SUBJECT||"mailto:you@example.com",process.env.VAPID_PUBLIC_KEY,process.env.VAPID_PRIVATE_KEY);
const ids=await redis("SMEMBERS","subs");let sent=0;
for(const id of ids){try{
const u=JSON.parse((await redis("GET",id))||"null");if(!u){await redis("SREM","subs",id);continue}
const p=Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:u.tz,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false}).formatToParts(new Date()).map(x=>[x.type,x.value]));
const today=p.year+"-"+p.month+"-"+p.day,now=(+p.hour%24)*60+ +p.minute,[h,m]=u.time.split(":").map(Number);
if(now<h*60+m||u.sent===today||u.last===today)continue;
const body=u.streak?"Keep your "+u.streak+"-day streak alive! 🔥":"Your mind won’t read itself. 🔮";
try{await webpush.sendNotification(u.sub,JSON.stringify({title:"Arcana",body}));u.sent=today;await redis("SET",id,JSON.stringify(u));sent++}
catch(e){if(e.statusCode===404||e.statusCode===410){await redis("DEL",id);await redis("SREM","subs",id)}}
}catch(e){}}
res.json({sent,total:ids.length})};
