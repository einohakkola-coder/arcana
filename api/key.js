module.exports=(q,s)=>s.status(200).json({key:process.env.VAPID_PUBLIC_KEY||null});
