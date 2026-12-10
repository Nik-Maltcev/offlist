function escapeHtml(v:string){
 return v.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

export type PaymentAlertInput={
 email:string;
 plan:'week'|'month';
 mode:string;
 amountUsd:string;
 promoCode?:string;
 roles:string[];
 referenceId?:string;
};

export async function notifyAdminPayment(input:PaymentAlertInput):Promise<boolean>{
 const to=(process.env.ADMIN_ALERT_EMAIL||'').trim();
 const key=(process.env.RESEND_API_KEY||'').trim();
 const from=(process.env.RESEND_FROM||'').trim();
 if(!to||!key||!from)return false;

 const planLabel=input.plan==='month'?'Monthly Subscription':'Week Pass';
 const promoTag=input.promoCode?` · ${input.promoCode} (-${input.promoCode==='OFFLIST50'?50:30}%)`:'';
 const subject=`💰 Новая оплата Offlist: ${input.amountUsd} (${planLabel}${promoTag})`;
 const rolesText=input.roles.length?input.roles.join(', '):'—';
 const html=`<div style="background:#eef1f5;padding:24px;font-family:Arial,Helvetica,sans-serif">
  <div style="max-width:560px;margin:0 auto;border:1px solid #c6ccd6;background:#ffffff">
   <div style="border-bottom:1px solid #c6ccd6;padding:16px 22px;display:flex;justify-content:space-between;align-items:center">
    <strong style="font-size:20px;color:#111315">off<span style="color:#475569;font-weight:normal">list</span></strong>
    <span style="font-size:12px;font-weight:bold;color:#047857;background:#ecfdf5;border:1px solid #a7f3d0;padding:3px 8px">NEW PAYMENT</span>
   </div>
   <div style="padding:22px">
    <h2 style="margin:0 0 14px;font-size:22px;color:#111315">${escapeHtml(input.amountUsd)} <span style="font-size:14px;font-weight:normal;color:#475569">${escapeHtml(planLabel)}${escapeHtml(promoTag)}</span></h2>
    <table style="width:100%;border-collapse:collapse;font-size:13.5px;color:#1e293b">
     <tr><td style="padding:7px 0;border-bottom:1px solid #e4e8ef;color:#64748b;width:130px">Email</td><td style="padding:7px 0;border-bottom:1px solid #e4e8ef"><strong>${escapeHtml(input.email)}</strong></td></tr>
     <tr><td style="padding:7px 0;border-bottom:1px solid #e4e8ef;color:#64748b">Режим</td><td style="padding:7px 0;border-bottom:1px solid #e4e8ef">${escapeHtml(input.mode||'jobs')}</td></tr>
     <tr><td style="padding:7px 0;border-bottom:1px solid #e4e8ef;color:#64748b">Роль</td><td style="padding:7px 0;border-bottom:1px solid #e4e8ef">${escapeHtml(rolesText)}</td></tr>
     <tr><td style="padding:7px 0;border-bottom:1px solid #e4e8ef;color:#64748b">Промокод</td><td style="padding:7px 0;border-bottom:1px solid #e4e8ef">${escapeHtml(input.promoCode||'—')}</td></tr>
     <tr><td style="padding:7px 0;color:#64748b">PayPal Ref</td><td style="padding:7px 0;font-family:monospace;font-size:12px">${escapeHtml(input.referenceId||'—')}</td></tr>
    </table>
   </div>
  </div>
 </div>`;

 try{
  const res=await fetch('https://api.resend.com/emails',{
   method:'POST',
   headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
   body:JSON.stringify({from,to:[to],subject,html}),
   signal:AbortSignal.timeout(10000),
  });
  return res.ok;
 }catch{
  return false;
 }
}
