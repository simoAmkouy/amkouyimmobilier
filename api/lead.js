const COLS=['session_id','status','step','proprio','situation','frein','attente','type','chambres','ville','quartier','quartier_groupe','quartier_personnalise','prenom','tel','email','consent','utm_source','utm_medium','utm_campaign','utm_content','fbclid','device','page','referrer','lang'];

// إشعار فوري عند وصول ليد كامل (Telegram و/أو Email)
async function alertLead(r){
  let n=String(r.tel||'').replace(/\D/g,'');
  if(n.startsWith('00212'))n=n.slice(5);else if(n.startsWith('212'))n=n.slice(3);else if(n.startsWith('0'))n=n.slice(1);
  const area=(r.quartier_personnalise||r.quartier||'-')+(r.quartier_personnalise?' (حي جديد)':'');
  const text=[
    '🔔 ليد جديد!',
    '👤 '+(r.prenom||'-'),
    '📞 '+(r.tel||'-'),
    '💬 https://wa.me/212'+n,
    '🏠 '+(r.type||'-')+' · '+(r.chambres||'-')+' غرف',
    '📍 '+area,
    '🎯 '+(r.attente||'-'),
    '📣 '+(r.utm_campaign||'-')
  ].join('\n');
  const jobs=[];
  if(process.env.TELEGRAM_BOT_TOKEN&&process.env.TELEGRAM_CHAT_ID){
    jobs.push(fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({chat_id:process.env.TELEGRAM_CHAT_ID,text,disable_web_page_preview:true})}));
  }
  if(process.env.RESEND_API_KEY&&process.env.ALERT_EMAIL){
    jobs.push(fetch('https://api.resend.com/emails',{
      method:'POST',headers:{Authorization:`Bearer ${process.env.RESEND_API_KEY}`,'Content-Type':'application/json'},
      body:JSON.stringify({from:'Amkouy Leads <onboarding@resend.dev>',to:[process.env.ALERT_EMAIL],subject:'ليد جديد: '+(r.prenom||'')+' '+(r.tel||''),text})}));
  }
  await Promise.allSettled(jobs);
}

module.exports=async(req,res)=>{
  if(req.method!=='POST')return res.status(405).end();
  let d=req.body;
  try{if(typeof d==='string')d=JSON.parse(d)}catch(e){return res.status(400).end()}
  if(!d||!d.session_id)return res.status(400).end();
  const row={updated_at:new Date().toISOString()};
  for(const c of COLS)if(d[c]!==undefined&&d[c]!=='')row[c]=c==='step'?Number(d[c]):String(d[c]).slice(0,500);
  const r=await fetch(`${process.env.SUPABASE_URL}/rest/v1/leads?on_conflict=session_id`,{
    method:'POST',
    headers:{apikey:process.env.SUPABASE_SERVICE_KEY,Authorization:`Bearer ${process.env.SUPABASE_SERVICE_KEY}`,'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},
    body:JSON.stringify(row)});
  if(!r.ok)console.error('Supabase error',r.status,await r.text());
  if(r.ok&&row.status==='complete'){try{await alertLead(row)}catch(e){console.error('Alert error',e)}}
  res.status(r.ok?200:500).json({ok:r.ok});
};
