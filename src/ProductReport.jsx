import React,{useState,useMemo,useRef}from'react';import{ChevronDown,ChevronRight,Inbox,Layers,TrendingUp,Wallet,Megaphone,ShoppingBag,Target,Package}from'lucide-react';import ResponsiveTable from'./ResponsiveTable';
const money=n=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n||0);
const num=n=>new Intl.NumberFormat('id-ID').format(n||0);
const pct=n=>`${(n*100).toFixed(1)}%`;
const colors=['#073b56','#00a8df','#ffd12a','#70cee8','#a6bed0','#d7a400','#45c582','#9987b0','#bb976a','#7895aa'];

function StatCard({label,value,icon:Icon,note,color}){return <section className="stat card"><div className="stat-top"><span>{label}</span><span className={`stat-icon ${color}`}><Icon size={18}/></span></div><strong>{value}</strong><div className="stat-note"><span className={`tiny-dot ${color}`}/>{note}</div></section>}

function ProductTrendChart({dailyByProd,productNames}){
 const[hover,setHover]=useState(null);
 const wrapRef=useRef(null);
 const allDates=new Set();
 for(const pk of productNames)for(const d of (dailyByProd[pk]||[]))allDates.add(d.date);
 const days=[...allDates].sort();
 if(days.length<2)return <div style={{padding:'0 22px 17px',color:'#587488',fontSize:11}}>Butuh minimal 2 hari data untuk menampilkan grafik.</div>;
 const lookup={};
 for(const pk of productNames){lookup[pk]={};for(const d of (dailyByProd[pk]||[]))lookup[pk][d.date]=d.value}
 const max=Math.max(1,...productNames.flatMap(pk=>days.map(d=>lookup[pk]?.[d]||0)));
 const W=700,H=180,step=W/Math.max(days.length-1,1);
 const point=(pk,i)=>{const v=lookup[pk]?.[days[i]]||0;return `${i*step},${H-12-v/max*(H-30)}`};
 const line=pk=>days.map((_,i)=>point(pk,i)).join(' ');
 const prods=productNames.slice(0,8);
 const onMove=e=>{const rect=wrapRef.current?.querySelector('svg')?.getBoundingClientRect();if(!rect)return;const x=(e.clientX-rect.left)/rect.width*W;const idx=Math.round(x/step);if(idx>=0&&idx<days.length)setHover(idx);else setHover(null)};
 return <div className="chart">
  <div className="chart-legend">{prods.map((pk,i)=><span key={pk}><i style={{width:7,height:7,borderRadius:2,background:colors[i%colors.length],display:'inline-block'}}/>{pk}</span>)}</div>
  <div className="chart-plot">
   <div className="y-axis">{[1,.75,.5,.25,0].map(v=><span key={v}>{max*v>=1e6?`${(max*v/1e6).toFixed(1)} jt`:`${Math.round(max*v/1000)} rb`}</span>)}</div>
   <div className="svg-wrap" ref={wrapRef} onMouseMove={onMove} onMouseLeave={()=>setHover(null)} style={{position:'relative'}}>
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label="Tren omzet per produk">
     {[0,1,2,3,4].map(i=><line key={i} x1="0" x2={W} y1={i*(H-12)/4} y2={i*(H-12)/4} stroke="#e3eef5" strokeDasharray="4 4"/>)}
     {hover!==null&&<line x1={hover*step} x2={hover*step} y1="0" y2={H} stroke="#587488" strokeWidth="1" strokeDasharray="3 3" opacity=".5"/>}
     {prods.map((pk,pi)=><polyline key={pk} points={line(pk)} fill="none" stroke={colors[pi%colors.length]} strokeWidth={pi===0?"2.5":"1.8"} strokeOpacity={pi===0?1:0.7} vectorEffect="non-scaling-stroke"/>)}
     {prods.map((pk,pi)=>{const idx=hover!==null?hover:days.length-1;const v=lookup[pk]?.[days[idx]]||0;const cx=idx*step;const cy=H-12-v/max*(H-30);return <circle key={pk+'dot'} cx={cx} cy={cy} r={hover!==null?4:3} fill={colors[pi%colors.length]}/>})}
    </svg>
    {hover!==null&&days[hover]&&<div className="chart-tooltip" style={{left:`${hover*step/W*100}%`}}><strong>{days[hover].split('-').reverse().join('/')}</strong>{prods.map((pk,pi)=>{const v=lookup[pk]?.[days[hover]]||0;return v>0?<div key={pk}><i style={{width:6,height:6,borderRadius:2,background:colors[pi%colors.length],display:'inline-block'}}/> {pk}: {money(v)}</div>:null})}</div>}
    <div className="x-axis">{days.filter((_,i)=>days.length<12||i%Math.ceil(days.length/8)===0).map(d=><span key={d}>{d.slice(8)} {new Intl.DateTimeFormat('id',{month:'short'}).format(new Date(d+'T12:00:00'))}</span>)}</div>
   </div>
  </div>
 </div>;
}

function ProductDonut({rows,totalRevenue}){
 if(!totalRevenue)return <div className="empty"><Inbox size={30}/><strong>Belum ada data</strong></div>;
 const entries=rows.map(r=>[r.product,r.revenue]).filter(([,v])=>v>0);
 let offset=0;
 const gradient=entries.map(([_,v],i)=>{const start=offset;offset+=v/totalRevenue*100;return `${colors[i%colors.length]} ${start}% ${offset}%`}).join(',');
 return <div className="product-body">
  <div className="donut" style={{background:`conic-gradient(${gradient})`}}><div><small>Total produk</small><strong>{entries.length}</strong><span>produk aktif</span></div></div>
  <div className="product-legend">{entries.map(([p,v],i)=><div key={p}><i style={{background:colors[i%colors.length]}}/><span>{p}</span><strong>{pct(v/totalRevenue)}</strong></div>)}</div>
 </div>;
}

function ContribBar({value,total,color}){
 const ratio=total>0?value/total:0;
 return <div style={{display:'flex',alignItems:'center',gap:8,minWidth:120}}>
  <div style={{flex:1,height:6,borderRadius:3,background:'#e8eff4',overflow:'hidden',minWidth:60}}>
   <div style={{width:`${Math.max(ratio*100,1)}%`,height:'100%',borderRadius:3,background:color||'#007da8',transition:'width .3s'}}/>
  </div>
  <span style={{fontSize:11,color:'#5b7a8c',fontWeight:600,whiteSpace:'nowrap'}}>{(ratio*100).toFixed(1)}%</span>
 </div>;
}

function ProductDetail({product,advs,css,reports,ads,hideSpend}){
 const[tab,setTab]=useState('daily');
 // Build pivot: dates as rows, advertisers as column groups (budget, omzet, caq)
 const{advNames:pivotAdvs,dates:pivotDates,lookup:pivotLookup}=useMemo(()=>{
  const map={};
  const advTotals={};
  for(const r of reports){
   if(r.product!==product)continue;
   const k=r.date+'|'+r.advertiser;
   if(!map[k])map[k]={date:r.date,advertiser:r.advertiser,revenue:0,spend:0};
   map[k].revenue+=Number(r.revenue);
   advTotals[r.advertiser]=(advTotals[r.advertiser]||0)+Number(r.revenue);
  }
  for(const a of (ads||[])){
   if(a.product!==product)continue;
   const k=a.date+'|'+a.advertiser;
   if(!map[k])map[k]={date:a.date,advertiser:a.advertiser,revenue:0,spend:0};
   map[k].spend+=Number(a.budget)*(1+Number(a.tax)/100);
   if(!advTotals[a.advertiser])advTotals[a.advertiser]=0;
  }
  const names=Object.entries(advTotals).sort((a,b)=>b[1]-a[1]).map(([n])=>n);
  const allDates=[...new Set(Object.values(map).map(d=>d.date))].sort((a,b)=>b.localeCompare(a));
  const lk={};
  for(const d of Object.values(map))lk[d.date+'|'+d.advertiser]=d;
  return{advNames:names,dates:allDates,lookup:lk};
 },[reports,ads,product]);

 const dayNames=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
 const fmtDate=d=>{const dt=new Date(d+'T12:00:00');return `${dayNames[dt.getDay()]}, ${d.split('-')[2]} ${new Intl.DateTimeFormat('id',{month:'long'}).format(dt)} ${d.split('-')[0]}`};

 return <div className="adv-card-detail">
  <div style={{display:'flex',gap:6,padding:'12px 22px 8px'}}>
   <button onClick={()=>setTab('daily')} style={{padding:'7px 14px',borderRadius:6,fontSize:11,fontWeight:tab==='daily'?650:500,background:tab==='daily'?'#eaf4fa':'transparent',color:tab==='daily'?'#073b56':'#587488',border:tab==='daily'?'1px solid #cce0ec':'1px solid transparent'}}>Rekap Harian</button>
   <button onClick={()=>setTab('summary')} style={{padding:'7px 14px',borderRadius:6,fontSize:11,fontWeight:tab==='summary'?650:500,background:tab==='summary'?'#eaf4fa':'transparent',color:tab==='summary'?'#073b56':'#587488',border:tab==='summary'?'1px solid #cce0ec':'1px solid transparent'}}>Ringkasan</button>
  </div>

  {tab==='daily'?<>
   {!pivotDates.length&&<div style={{padding:'20px 22px',color:'#587488',fontSize:11}}>Belum ada data harian</div>}
   {pivotDates.length>0&&<div className="table-wrap" style={{overflowX:'auto',overflowY:'auto',maxHeight:480}}>
    <table style={{width:'auto',minWidth:'100%',borderCollapse:'collapse',whiteSpace:'nowrap',fontSize:11}}>
     <thead>
      <tr>
       <th rowSpan={2} style={{position:'sticky',left:0,zIndex:2,background:'#eaf4fa',padding:'10px 16px',borderBottom:'1px solid #d8e7f0',fontSize:9,color:'#587488',textAlign:'left',verticalAlign:'bottom'}}>TANGGAL</th>
       {pivotAdvs.map(adv=><th key={adv} colSpan={hideSpend?1:3} style={{padding:'10px 8px 4px',borderBottom:'1px solid #eaf4fa',borderLeft:'2px solid #d8e7f0',fontSize:11,color:'#073b56',fontWeight:650,textAlign:'center'}}>{adv}</th>)}
      </tr>
      <tr>
       {pivotAdvs.map(adv=><React.Fragment key={adv+'sub'}>
        {!hideSpend&&<th style={{padding:'4px 10px 10px',borderBottom:'1px solid #d8e7f0',borderLeft:'2px solid #d8e7f0',fontSize:8,color:'#587488',textAlign:'right',fontWeight:500}}>BUDGET</th>}
        <th style={{padding:'4px 10px 10px',borderBottom:'1px solid #d8e7f0',fontSize:8,color:'#587488',textAlign:'right',fontWeight:500,...(hideSpend?{borderLeft:'2px solid #d8e7f0'}:{})}}>OMZET</th>
        {!hideSpend&&<th style={{padding:'4px 10px 10px',borderBottom:'1px solid #d8e7f0',fontSize:8,color:'#587488',textAlign:'right',fontWeight:500}}>CAQ</th>}
       </React.Fragment>)}
      </tr>
     </thead>
     <tbody>{pivotDates.map(date=><tr key={date} style={{borderBottom:'1px solid #eaf4fa'}}>
      <td style={{position:'sticky',left:0,zIndex:1,background:'#fff',padding:'11px 16px',fontWeight:550,color:'#1d5c7b',borderRight:'1px solid #eaf4fa'}}>{fmtDate(date)}</td>
      {pivotAdvs.map(adv=>{
       const d=pivotLookup[date+'|'+adv];
       const caqVal=d&&d.revenue&&d.spend?d.spend/d.revenue:0;
       return <React.Fragment key={adv}>
        {!hideSpend&&<td style={{padding:'11px 10px',textAlign:'right',borderLeft:'2px solid #f0f5f9',color:'#587488'}}>{d&&d.spend?money(d.spend):'—'}</td>}
        <td style={{padding:'11px 10px',textAlign:'right',fontWeight:550,color:'#1d5c7b',...(hideSpend?{borderLeft:'2px solid #f0f5f9'}:{})}}>{d&&d.revenue?money(d.revenue):'—'}</td>
        {!hideSpend&&<td style={{padding:'11px 10px',textAlign:'right',...(caqVal>0.55?{background:'#fbefeb'}:{})}}>{caqVal?<span className="rate" style={caqVal>0.55?{background:'#f8ddd5',color:'#a35343'}:{}}>{pct(caqVal)}</span>:'—'}</td>}
       </React.Fragment>})}
     </tr>)}</tbody>
     <tfoot><tr style={{borderTop:'2px solid #d8e7f0',background:'#f4f9fc',position:'sticky',bottom:0,zIndex:1}}>
      <td style={{position:'sticky',left:0,zIndex:2,background:'#eaf4fa',padding:'12px 16px',fontWeight:700,color:'#073b56',borderRight:'1px solid #d8e7f0',fontSize:11}}>TOTAL</td>
      {pivotAdvs.map(adv=>{
       const totSpend=pivotDates.reduce((s,date)=>{const d=pivotLookup[date+'|'+adv];return s+(d?.spend||0)},0);
       const totRev=pivotDates.reduce((s,date)=>{const d=pivotLookup[date+'|'+adv];return s+(d?.revenue||0)},0);
       const totCaq=totRev&&totSpend?totSpend/totRev:0;
       return <React.Fragment key={adv+'tot'}>
        {!hideSpend&&<td style={{padding:'12px 10px',textAlign:'right',borderLeft:'2px solid #d8e7f0',fontWeight:650,color:'#073b56',fontSize:11}}>{totSpend?money(totSpend):'—'}</td>}
        <td style={{padding:'12px 10px',textAlign:'right',fontWeight:700,color:'#073b56',fontSize:11,...(hideSpend?{borderLeft:'2px solid #d8e7f0'}:{})}}>{totRev?money(totRev):'—'}</td>
        {!hideSpend&&<td style={{padding:'12px 10px',textAlign:'right',...(totCaq>0.55?{background:'#fbefeb'}:{})}}>{totCaq?<span className="rate" style={{fontWeight:650,...(totCaq>0.55?{background:'#f8ddd5',color:'#a35343'}:{})}}>{pct(totCaq)}</span>:'—'}</td>}
       </React.Fragment>})}
     </tr></tfoot>
    </table>
   </div>}
  </>:<>
   <h3 style={{margin:'8px 22px 6px',fontSize:13,color:'#5b7a8c',fontWeight:600}}>Per Advertiser</h3>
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
  </>}
 </div>;
}

export default function ProductReport({reports,ads,hideSpend}){
 const[expanded,setExpanded]=useState(new Set());

 const{rows,totalRevenue,total,dailyByProd,productNames}=useMemo(()=>{
  const byProd={};
  const daily={};
  for(const r of reports){
   const pk=r.product;
   if(!byProd[pk])byProd[pk]={product:pk,leads:0,closing:0,units:0,revenue:0,spend:0,advertisers:{},csMap:{}};
   const p=byProd[pk];
   const leads=Number(r.leads),closing=Number(r.closing)-Number(r.invalid),units=Number(r.units)-Number(r.invalidUnits),revenue=Number(r.revenue);
   p.leads+=leads;p.closing+=closing;p.units+=units;p.revenue+=revenue;
   const advK=r.advertiser;
   if(!p.advertisers[advK])p.advertisers[advK]={advertiser:advK,leads:0,closing:0,units:0,revenue:0,spend:0};
   const av=p.advertisers[advK];
   av.leads+=leads;av.closing+=closing;av.units+=units;av.revenue+=revenue;
   const csK=r.cs;
   if(!p.csMap[csK])p.csMap[csK]={cs:csK,leads:0,closing:0,units:0,revenue:0};
   const cv=p.csMap[csK];
   cv.leads+=leads;cv.closing+=closing;cv.units+=units;cv.revenue+=revenue;
   if(!daily[pk])daily[pk]={};
   if(!daily[pk][r.date])daily[pk][r.date]=0;
   daily[pk][r.date]+=revenue;
  }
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
  const rowArr=Object.values(byProd).sort((a,b)=>b.revenue-a.revenue);
  const tot={revenue:0,leads:0,closing:0,units:0,spend:0};
  for(const r of rowArr){tot.revenue+=r.revenue;tot.leads+=r.leads;tot.closing+=r.closing;tot.units+=r.units;tot.spend+=r.spend}
  const dailySorted={};
  for(const[pk,dayMap]of Object.entries(daily)){
   dailySorted[pk]=Object.entries(dayMap).sort(([a],[b])=>a.localeCompare(b)).map(([date,value])=>({date,value}));
  }
  return{rows:rowArr,totalRevenue:tot.revenue,total:tot,dailyByProd:dailySorted,productNames:rowArr.map(r=>r.product)};
 },[reports,ads]);

 function toggle(name){setExpanded(prev=>{const next=new Set(prev);if(next.has(name))next.delete(name);else next.add(name);return next})}

 if(!rows.length)return <div className="empty"><Inbox size={30}/><strong>Belum ada data produk</strong><p>Ubah filter atau tunggu laporan masuk.</p></div>;

 const cr=total.leads?total.closing/total.leads:0;
 const upsellAll=total.closing?total.units/total.closing:0;
 const caq=!hideSpend&&total.revenue?total.spend/total.revenue:null;

 return <>
  <div className="stats">
   <StatCard label="Total omzet" value={money(total.revenue)} icon={Wallet} note={`${rows.length} produk aktif`} color="green"/>
   {!hideSpend?<StatCard label="Biaya iklan + pajak" value={money(total.spend)} icon={Megaphone} note="Gabungan semua produk" color="orange"/>:<StatCard label="Jumlah leads" value={num(total.leads)} icon={Megaphone} note="Total leads semua produk" color="orange"/>}
   <StatCard label="Total closing" value={num(total.closing)} icon={ShoppingBag} note={`${num(total.units)} unit terjual`} color="blue"/>
   <StatCard label="Closing rate" value={pct(cr)} icon={Target} note={`${num(total.leads)} leads ditangani`} color="violet"/>
   {!hideSpend?<StatCard label="CAQ" value={caq!==null?pct(caq):'—'} icon={TrendingUp} note="Biaya iklan ÷ omzet" color="green"/>:<StatCard label="Upsell" value={upsellAll?upsellAll.toFixed(2)+'×':'—'} icon={TrendingUp} note="Unit ÷ closing" color="green"/>}
  </div>
  <div className="charts">
   <section className="card growth">
    <div className="card-head"><div><h2>Tren omzet per produk</h2><p>Perbandingan omzet harian antar produk</p></div><span className="live-tag"><span/>Rekap otomatis</span></div>
    <ProductTrendChart dailyByProd={dailyByProd} productNames={productNames}/>
   </section>
   <section className="card product-card">
    <div className="card-head"><div><h2>Kontribusi produk</h2><p>Berdasarkan omzet bersih</p></div><Layers size={17}/></div>
    <ProductDonut rows={rows} totalRevenue={totalRevenue}/>
   </section>
  </div>

  {rows.map((r,i)=>{
   const isOpen=expanded.has(r.product);
   const advs=Object.values(r.advertisers).sort((a,b)=>b.revenue-a.revenue);
   const css=Object.values(r.csMap).sort((a,b)=>b.revenue-a.revenue);
   const upsell=r.closing>0?(r.units/r.closing):0;
   return <section key={r.product} className="card adv-card" style={{marginBottom:12}}>
    <div className="adv-card-header" onClick={()=>toggle(r.product)}>
     <span className="adv-rank">{i+1}</span>
     <span className="person"><span className="person-avatar" style={{background:colors[i%colors.length]+'22',color:colors[i%colors.length]}}>{r.product.slice(0,2).toUpperCase()}</span><div><strong>{r.product}</strong><small className="cell-sub">{advs.length} advertiser · {css.length} CS</small></div></span>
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
    <div style={{padding:'0 22px 8px',display:'flex',alignItems:'center',gap:10}}>
     <small style={{fontSize:11,color:'#8ca3b3',whiteSpace:'nowrap'}}>Kontribusi omzet</small>
     <ContribBar value={r.revenue} total={totalRevenue} color={colors[i%colors.length]}/>
    </div>
    {isOpen&&<ProductDetail product={r.product} advs={advs} css={css} reports={reports} ads={ads} hideSpend={hideSpend}/>}
   </section>})}
 </>;
}
