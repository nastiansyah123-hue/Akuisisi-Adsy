import React,{useState}from'react';import{ChevronDown,ChevronRight,Inbox}from'lucide-react';import ResponsiveTable from'./ResponsiveTable';
const money=n=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n||0);
const num=n=>new Intl.NumberFormat('id-ID').format(n||0);
const pct=n=>`${(n*100).toFixed(1)}%`;
export default function ProductReport({reports,ads,hideSpend}){
 const[expanded,setExpanded]=useState(new Set());
 const byProd={};
 for(const r of reports){
  const pk=r.product;
  if(!byProd[pk])byProd[pk]={product:pk,leads:0,closing:0,units:0,revenue:0,spend:0,advertisers:{},csMap:{}};
  const p=byProd[pk];
  const leads=Number(r.leads),closing=Number(r.closing)-Number(r.invalid),units=Number(r.units)-Number(r.invalidUnits),revenue=Number(r.revenue);
  p.leads+=leads;p.closing+=closing;p.units+=units;p.revenue+=revenue;
  // aggregate by advertiser
  const advK=r.advertiser;
  if(!p.advertisers[advK])p.advertisers[advK]={advertiser:advK,leads:0,closing:0,units:0,revenue:0,spend:0};
  const av=p.advertisers[advK];
  av.leads+=leads;av.closing+=closing;av.units+=units;av.revenue+=revenue;
  // aggregate by CS
  const csK=r.cs;
  if(!p.csMap[csK])p.csMap[csK]={cs:csK,leads:0,closing:0,units:0,revenue:0};
  const cv=p.csMap[csK];
  cv.leads+=leads;cv.closing+=closing;cv.units+=units;cv.revenue+=revenue;
 }
 // add spend from ads
 for(const a of (ads||[])){
  const pk=a.product;
  if(!byProd[pk])byProd[pk]={product:pk,leads:0,closing:0,units:0,revenue:0,spend:0,advertisers:{},csMap:{}};
  const p=byProd[pk];
  const spend=Number(a.budget)*(1+Number(a.tax)/100);
  p.spend+=spend;
  const advK=a.advertiser;
  if(!p.advertisers[advK])p.advertisers[advK]={advertiser:advK,leads:0,closing:0,units:0,revenue:0,spend:0};
  p.advertisers[advK].spend+=spend;
 }
 const rows=Object.values(byProd).sort((a,b)=>b.revenue-a.revenue);
 function toggle(name){setExpanded(prev=>{const next=new Set(prev);if(next.has(name))next.delete(name);else next.add(name);return next})}
 if(!rows.length)return <div className="empty"><Inbox size={30}/><strong>Belum ada data produk</strong><p>Ubah filter atau tunggu laporan masuk.</p></div>;
 return <>{rows.map((r,i)=>{
  const isOpen=expanded.has(r.product);
  const advs=Object.values(r.advertisers).sort((a,b)=>b.revenue-a.revenue);
  const css=Object.values(r.csMap).sort((a,b)=>b.revenue-a.revenue);
  const upsell=r.closing>0?(r.units/r.closing):0;
  return <section key={r.product} className="card adv-card" style={{marginBottom:12}}>
   <div className="adv-card-header" onClick={()=>toggle(r.product)}>
    <span className="adv-rank">{i+1}</span>
    <span className="person"><span className="person-avatar" style={{background:'#e0f0fa',color:'#007da8'}}>{r.product.slice(0,2).toUpperCase()}</span><div><strong>{r.product}</strong><small className="cell-sub">{advs.length} advertiser · {css.length} CS</small></div></span>
    <div className="adv-card-metrics">
     <div><small>Leads</small><strong>{num(r.leads)}</strong></div>
     <div><small>Closing</small><strong>{num(r.closing)}</strong></div>
     <div><small>CR</small><strong><span className="rate">{pct(r.leads?r.closing/r.leads:0)}</span></strong></div>
     {!hideSpend&&<div><small>Biaya Iklan</small><strong>{money(r.spend)}</strong></div>}
     <div><small>Omzet</small><strong className="money">{money(r.revenue)}</strong></div>
     <div><small>Upsell</small><strong>{upsell?upsell.toFixed(2)+'×':'—'}</strong></div>
     {!hideSpend&&<div><small>CAQ</small><strong>{r.revenue&&r.spend?pct(r.spend/r.revenue):'—'}</strong></div>}
    </div>
    {isOpen?<ChevronDown size={16}/>:<ChevronRight size={16}/>}
   </div>
   {isOpen&&<div className="adv-card-detail">
    <h3 style={{margin:'12px 22px 6px',fontSize:13,color:'#5b7a8c',fontWeight:600}}>Per Advertiser</h3>
    <div className="table-wrap"><ResponsiveTable><thead><tr><th>Advertiser</th><th>Leads</th><th>Closing</th><th>CR</th>{!hideSpend&&<th>Biaya Iklan</th>}<th>Omzet</th>{!hideSpend&&<th>CAC</th>}{!hideSpend&&<th>CAQ</th>}</tr></thead><tbody>{advs.map(d=>
     <tr key={d.advertiser}>
      <td><strong>{d.advertiser}</strong></td>
      <td>{num(d.leads)}</td>
      <td>{num(d.closing)}</td>
      <td><span className="rate">{pct(d.leads?d.closing/d.leads:0)}</span></td>
      {!hideSpend&&<td>{money(d.spend)}</td>}
      <td className="money">{money(d.revenue)}</td>
      {!hideSpend&&<td>{d.closing&&d.spend?money(d.spend/d.closing):'—'}</td>}
      {!hideSpend&&<td>{d.revenue&&d.spend?pct(d.spend/d.revenue):'—'}</td>}
     </tr>
    )}</tbody></ResponsiveTable></div>
    <h3 style={{margin:'16px 22px 6px',fontSize:13,color:'#5b7a8c',fontWeight:600}}>Per CS</h3>
    <div className="table-wrap"><ResponsiveTable><thead><tr><th>CS</th><th>Leads</th><th>Closing</th><th>CR</th><th>Unit</th><th>Omzet</th><th>Upsell</th></tr></thead><tbody>{css.map(d=>{
     const u=d.closing>0?(d.units/d.closing):0;
     return <tr key={d.cs}>
      <td><span className="person"><span className="person-avatar">{d.cs.slice(0,2).toUpperCase()}</span>{d.cs}</span></td>
      <td>{num(d.leads)}</td>
      <td>{num(d.closing)}</td>
      <td><span className="rate">{pct(d.leads?d.closing/d.leads:0)}</span></td>
      <td>{num(d.units)}</td>
      <td className="money">{money(d.revenue)}</td>
      <td>{u?u.toFixed(2)+'×':'—'}</td>
     </tr>})}</tbody></ResponsiveTable></div>
   </div>}
  </section>})}</>;
}
