import {readAllRows} from './remoteRows';
import {createClient} from '@supabase/supabase-js';
export const supabase=import.meta.env.VITE_SUPABASE_URL&&import.meta.env.VITE_SUPABASE_ANON_KEY?createClient(import.meta.env.VITE_SUPABASE_URL,import.meta.env.VITE_SUPABASE_ANON_KEY):null;
const DATE_TABLES=new Set(['reports','ads']);
export async function loadRemote(dateRange){const tables=['reports','ads','assignments','catalog','packageCorrections','leadReports','profiles','sl_teams','kpi_targets'];const results=await Promise.all(tables.map(t=>readAllRows(supabase,t,500,dateRange&&DATE_TABLES.has(t)?dateRange:undefined)));const obj=Object.fromEntries(tables.map((t,i)=>[t,results[i]]));obj.slTeams=obj.sl_teams;delete obj.sl_teams;obj.kpiTargets=obj.kpi_targets;delete obj.kpi_targets;return obj;}
export async function loadTimeSeries(dateRange){const[reports,ads]=await Promise.all([readAllRows(supabase,'reports',500,dateRange),readAllRows(supabase,'ads',500,dateRange)]);return{reports,ads};}
export async function saveRemote(table,value,existing){const {data,error}=await (existing?supabase.from(table).update(value).eq('id',value.id):supabase.from(table).insert(value)).select().single();if(error)throw error;return data;}

export async function changeAccountRole(userId,role){const {error}=await supabase.rpc('change_account_role',{p_user_id:userId,p_role:role});if(error)throw error;}
export async function deactivateAccount(userId){const {error}=await supabase.rpc('deactivate_account',{p_user_id:userId});if(error)throw error;}

export async function addSlTeamMember(slName,csName){const {data,error}=await supabase.from('sl_teams').insert({sl_name:slName,cs_name:csName}).select().single();if(error)throw error;return data;}
export async function removeSlTeamMember(id){const {error}=await supabase.from('sl_teams').delete().eq('id',id);if(error)throw error;}

export async function fetchCSNames(){
  if(!supabase)return[];
  try{
    const session=await supabase.auth.getSession();
    const token=session?.data?.session?.access_token;
    if(!token)return[];
    const res=await fetch('/api/laporan-bridge?action=cs-list',{
      headers:{'X-Admin-Token':token,'Content-Type':'application/json'}
    });
    if(!res.ok)return[];
    const data=await res.json();
    return(data.csNames||[]).map(p=>p.nama).filter(Boolean);
  }catch{return[];}
}

export async function fetchAdvNames(){
  if(!supabase)return[];
  try{
    const session=await supabase.auth.getSession();
    const token=session?.data?.session?.access_token;
    if(!token)return[];
    const res=await fetch('/api/laporan-bridge?action=adv-list',{
      headers:{'X-Admin-Token':token,'Content-Type':'application/json'}
    });
    if(!res.ok)return[];
    const data=await res.json();
    return(data.advNames||[]).map(p=>p.name).filter(Boolean);
  }catch{return[];}
}

export async function deleteReport(reportId){const {error}=await supabase.rpc('delete_report',{p_report_id:reportId});if(error)throw error;}
export async function deleteAd(adId){const {error}=await supabase.rpc('delete_ad',{p_ad_id:adId});if(error)throw error;}

export async function loadAiEvaluations(periodStart,periodEnd){
  if(!supabase)return{};
  const{data,error}=await supabase.from('ai_evaluations').select('tab,entity_name,ai_text').eq('period_start',periodStart).eq('period_end',periodEnd);
  if(error||!data)return{};
  const map={};
  for(const r of data)map[`${r.tab}-${r.entity_name}`]=r.ai_text;
  return map;
}

export async function saveAiEvaluations(periodStart,periodEnd,texts){
  if(!supabase)return;
  const rows=Object.entries(texts).map(([key,ai_text])=>{
    const dash=key.indexOf('-');
    return{period_start:periodStart,period_end:periodEnd,tab:key.slice(0,dash),entity_name:key.slice(dash+1),ai_text,generated_at:new Date().toISOString()};
  });
  if(!rows.length)return;
  const{error}=await supabase.from('ai_evaluations').upsert(rows,{onConflict:'period_start,period_end,tab,entity_name'});
  if(error)console.error('Save AI evaluations error:',error);
}

export async function syncBotWA(start,end){
  if(!supabase)throw new Error('Hanya tersedia setelah Supabase dihubungkan.');
  const session=await supabase.auth.getSession();
  const token=session?.data?.session?.access_token;
  if(!token)throw new Error('Belum login.');
  const res=await fetch('/api/laporan-bridge?action=admin-sync',{
    method:'POST',
    headers:{'X-Admin-Token':token,'Content-Type':'application/json'},
    body:JSON.stringify({start,end})
  });
  const data=await res.json();
  if(!res.ok)throw new Error(data.error||`HTTP ${res.status}`);
  return data;
}

export async function correctRemote({reportId,packageId,delta,reason,expected}){const {error}=await supabase.rpc('correct_package',{p_report_id:reportId,p_package_id:packageId,p_delta:delta,p_reason:reason,p_expected:expected});if(error)throw error;}
export async function saveDailyRemote(report,counts,notes){const {error}=await supabase.rpc('save_cs_daily_report',{p_report:report,p_counts:counts,p_notes:notes});if(error)throw error;}
