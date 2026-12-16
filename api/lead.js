// Vercel Serverless Function: يحفظ/يحدّث الليد في Supabase (المفتاح السري يبقى في السيرفر)
const COLS=['session_id','status','step','proprio','situation','frein','attente','type','chambres','ville','quartier','quartier_groupe','quartier_personnalise','prenom','tel','email','consent','utm_source','utm_medium','utm_campaign','utm_content','fbclid','device','page','referrer','lang'];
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
  res.status(r.ok?200:500).json({ok:r.ok});
};
