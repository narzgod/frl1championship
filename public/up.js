/* Upgrade tab (public). Needs core.js. The whole tab is locked: a team opens it with the password the admin set. Nothing about a team's upgrades is in the public data. */
const UPD={};let UPOPEN='';
const upDn=d=>(S.dr.find(x=>x.did==d)||{}).name||d;
const upItems=(t,items)=>t.d.slice(0,2).filter(Boolean).map(d=>{const it=(items||{})[d]||{},o=[];['e','t'].forEach(k=>UP_NM(k).forEach((c,i)=>{if((it[k]||[])[i])o.push(c+(it[k][i]>1?' +'+it[k][i]:''))}));return esc(upDn(d))+': '+(o.length?o.join(', '):'-')}).join('<br>');
const upWal=(t,e)=>{const w=upW(t),pk=w.pk?(((e||TEV||{}).up||{}).pk||[]).find(x=>x.id==w.pk):null;
 return`<div class=uwal><div><b>${cpF(w.cp)}</b><span>Team CP</span></div><div><b>${w.tires}</b><span>Tyres bought</span></div><div><b>${w.slots}</b><span>Extra sponsor slots</span></div><div><b>${w.pk?(pk?pk.hp+' HP':'Yes'):'-'}</b><span>HP package</span></div></div>`};
function upGrp(e,t,set,dids,k,lb){const tu=t.up,nm=UP_NM(k);
 return`<div class=ucg>${lb}</div><div class=sc><table class=utb><tr><th>Component</th>${dids.map(d=>`<th>${esc(upDn(d))}</th>`).join('')}</tr>`+nm.map((c,i)=>`<tr><td><b>${c}</b></td>`+dids.map(d=>{const m=upMax(set,k,i),l=Math.min(m,+((tu.d[d][k]||[])[i])||0);return`<td><div class=ubx>${upBoxes(l,m,false)}</div><small>${l<m?'Lv.'+l+' &middot; next '+cpF(upCost(e,k,i,l+1))+' CP':'Lv.'+l+' MAX'}</small></td>`}).join('')+'</tr>').join('')+'</table></div>'}
function upPicks(e,t,set,dids){const tu=t.up;return dids.map(d=>`<div class=ucg>${esc(upDn(d))}</div>`+(upTb(e)?['e','t']:['e']).map(k=>UP_NM(k).map((c,i)=>{const m=upMax(set,k,i),l=Math.min(m,+((tu.d[d][k]||[])[i])||0),full=l>=m;
 const op=[...Array(m-l+1).keys()].map(q=>`<option value=${q} data-c=${[...Array(q).keys()].reduce((a,j)=>a+upCost(e,k,i,l+j+1),0)}>${q?'+'+q+' (Lv.'+(l+q)+') &middot; '+cpF([...Array(q).keys()].reduce((a,j)=>a+upCost(e,k,i,l+j+1),0))+' CP':'No upgrade'}</option>`).join('');
 return`<label class="upk${full?' dis':''}"><span>${k=='e'?'Engine':'Turbo'}: ${c} <small class=m>Lv.${l}</small></span>${full?'<em>MAX</em>':`<select id="uk_${t.id}_${d}_${k}${i}" onchange="upTot('${t.id}')" disabled>${op}</select>`}</label>`}).join('')).join('')).join('')}
function upBody(e,t,set,dids){const tu=t.up,w=upW(t),u=e.up,buy=!!w.pk&&!upPkOk(u,tu);
 const roles=['Main driver 1','Main driver 2','Reserve driver 1','Reserve driver 2'];
 return`${upPrices(e)}<div id=uwl_${t.id}>${upWal(t,e)}</div>
<div class=ues><h4>${esc(set.n)}</h4>${upGrp(e,t,set,dids,'e','Engine')}${upTb(e)?upGrp(e,t,set,dids,'t','Turbo'+(set.tn?' &middot; '+esc(set.tn):'')):''}</div>
<details class=ugf><summary>Inspect drivers</summary><div class=urp>${t.d.map((d,i)=>d?`<div class=udr><b>${esc(upDn(d))}</b><span class=m>${roles[i]||'Driver'}${numOn(e)&&(t.num||{})[d]?' &middot; #'+esc((t.num||{})[d]):''}</span></div>`:'').join('')}
<p class=m style="margin:8px 0 0">Upgrades only belong to the 2 main drivers. A reserve driver who replaces a main driver races in that main driver's car.</p></div></details>
${upSpDet(e,t)}
<details class=ugf><summary>Team actions</summary>
${buy?'<p class=m style="margin-top:10px">Your team bought an HP package, so car upgrades are closed.</p>':`<label class=k>CP budget for this report</label><input id=ubd_${t.id} type=number min=1 inputmode=numeric oninput="upTot('${t.id}')"><p class=m style="margin:6px 0 12px">Step 1: enter the CP budget. The upgrade options stay locked until you do. The budget is shared by the split below; each driver's upgrades must fit inside their part.</p><p class=m>Choose how many levels to add to each component, any number up to its maximum. The cost is counted for you.</p>${upPicks(e,t,set,dids)}<div class=utot>Total: <b id=upt_${t.id}>0</b> CP</div>
<label class=k>Split between the two drivers${tu.lk?' (locked by the admin)':''}</label><select id=ums_${t.id} onchange="upTot('${t.id}')"${tu.lk?' disabled':''}>${[['50','50:50 (equal)']].concat(dids.map(d=>['70:'+d,'70:30, focus '+upDn(d)])).map(([v,l])=>`<option value="${v}"${(tu.lk&&((tu.m=='70'&&v=='70:'+tu.f)||(tu.m!='70'&&v=='50')))?' selected':''}>${esc(l)}</option>`).join('')}</select>
<div id=usp_${t.id}></div>
<label class=k>Note (optional)</label><input id=un_${t.id} maxlength=300><button class=bt onclick="upSend('${t.id}')">Send report</button>`}
<div class=ucg>Buy with team CP</div>
<div class=ubuy><span>Tyre &middot; ${cpF(u.tireCp||2000)} CP each</span><input id=utq_${t.id} type=number min=1 max=20 value=1><button class="bt s" onclick="upBuy('${t.id}','tire')">Buy</button></div>
<div class=ubuy><span>Sponsor slot &middot; ${cpF(u.slotCp||1000)} CP</span><button class="bt s" onclick="upBuy('${t.id}','slot')">Buy</button></div>
${(u.pk||[]).map(p=>`<div class=ubuy><span>${p.hp} HP package &middot; ${cpF(p.cp)} CP</span><button class="bt s" onclick="upBuy('${t.id}','pack','${p.id}')"${w.pk?' disabled':''}>${w.pk==p.id?'Bought':'Buy'}</button></div>`).join('')}
<p class=m>An HP package can be bought once. ${upPkOk(u,tu)?'The team can still upgrade the car after buying it.':'After that the team cannot buy another package or upgrade the car.'}</p>
<button class="bt s" onclick="upList('${t.id}')">Check my reports and history</button><div id=ur_${t.id}></div></details>`}
function upLocked(t){const s=[t.name,...t.d.map(upDn)].join(' ').toLowerCase();
 return`<details class=ugt data-s="${esc(s)}" style="border-left:4px solid ${t.col}"><summary class=ugs><b>${tnm(t.name,txT(t),t.col2)}</b><span class=ugn>Locked</span><span class=ugv>Unlock</span></summary><div class=ulk><p class=m>Enter the team password from the admin to see this team's engine, CP wallet, sponsors and actions.</p><label class=k>Team password</label><input id=upl_${t.id} type=password autocomplete=off onkeydown="if(event.key=='Enter')upOpen('${t.id}')"><button class=bt onclick="upOpen('${t.id}')">Unlock</button><div id=ulm_${t.id}></div></div></details>`}
function upTeam(e,t){const D=UPD[t.id];if(!D)return upLocked(t);const e2=Object.assign({},e,{up:D.cfg}),t2=Object.assign({},t,{up:D.tu}),tu=D.tu,set=upSet(e2,tu.et),dids=t.d.slice(0,2).filter(Boolean),ok=set&&dids.length&&dids.every(d=>(tu.d||{})[d]);
 const s=[t.name,...t.d.map(upDn),set?set.n:''].join(' ').toLowerCase();
 return`<details class=ugt data-s="${esc(s)}"${UPOPEN==t.id?' open':''} style="border-left:4px solid ${t.col}"><summary class=ugs><b>${tnm(t.name,txT(t),t.col2)}</b><span class=ugn>${set?esc(set.n):'No engine yet'}</span><span class=ugv>Open</span></summary>${ok?upBody(e2,t2,set,dids):'<p class=m>Upgrades are not set up for this team yet.</p>'+upSpDet(e2,t2)}<button class="bt s" style="margin-top:12px" onclick="upRelock('${t.id}')">Lock this team again</button></details>`}
function upCtx(tid){const t=S.tm.find(x=>x.id==tid),D=UPD[tid],e=t&&S.ev.find(x=>x.id==t.ev);return t&&D&&e?{t,D,e2:Object.assign({},e,{up:D.cfg}),t2:Object.assign({},t,{up:D.tu})}:null}
function upRelock(tid){delete UPD[tid];if(UPOPEN==tid)UPOPEN='';render()}
async function upOpen(tid,silent){const t=S.tm.find(x=>x.id==tid);if(!t)return;const pw=silent?((UPD[tid]||{}).pw||''):(($('#upl_'+tid)||{}).value||''),msg=m=>{const b=$('#ulm_'+tid);if(b)b.innerHTML=`<p class=m style="margin-top:10px;color:#e5252a">${esc(m)}</p>`};
 if(!pw)return msg('Enter the team password first.');if(!silent){const b=$('#ulm_'+tid);if(b)b.innerHTML='<p class=m style="margin-top:10px">Checking...</p>'}
 let j;try{const r=await fetch('/api/upgrade',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind:'info',ev:t.ev,team:tid,pw})});j=await r.json().catch(()=>({}));if(!r.ok){if(silent){delete UPD[tid];render();return}return msg(j.err||'Could not unlock. Try again.')}}catch(x){return msg('No connection. Try again.')}
 UPD[tid]={pw,cfg:j.cfg||{},tu:Object.assign({},j.tu||{},{sum:j.sum}),reps:j.reps||[],led:j.led||[]};UPOPEN=tid;render()}
async function upRefresh(tid,msg){await upOpen(tid,true);setTimeout(()=>{const b=$('#ur_'+tid),d=b&&b.closest('details');if(d)d.open=true;upMsg(tid,msg)},80)}
function upPrices(e){const u=e.up,sets=upSets(e),tbl=(ttl,k)=>`<div class=ucg>${ttl}</div><div class=sc><table class=utb><tr><th>Component</th>${[1,2,3,4,5].map(l=>'<th>Lv.'+l+'</th>').join('')}</tr>`+upTbl(e,k).map((r,i)=>`<tr><td><b>${UP_NM(k)[i]}</b></td>${r.map(v=>`<td>${cpF(v)}</td>`).join('')}</tr>`).join('')+'</table></div>';
 return`<details class=ugf style="margin-bottom:14px"><summary>Price list, packages and sponsors</summary>${sets.map(s=>tbl(esc(s.n)+' &mdash; Engine','e')+(upTb(e)?tbl(esc(s.n)+' &mdash; Turbo'+(s.tn?' ('+esc(s.tn)+')':''),'t'):'')).join('')||'<p class=m>No engine yet.</p>'}
<div class=ucg>Other prices</div><div class=urp>Tyre: ${cpF(u.tireCp||2000)} CP each<br>Sponsor slot: ${cpF(u.slotCp||1000)} CP<br>${(u.pk||[]).map(p=>p.hp+' HP package: '+cpF(p.cp)+' CP').join('<br>')}</div>
${spGrp(u.sp,x=>`<div class=urp><b>${esc(x.n)}</b> <span class=m>${x.k=='m'?'Main':'Supporting'}</span><br><span class=m>${esc(spLine(x))}</span><br><span class=m>First sign: ${x.first?cpF(x.first)+' CP':'-'} &middot; ${x.pn=='race'?'Per race: ':'Per season: '}${cpF(x.per)} CP${x.pen?' &middot; Fail: -'+cpF(x.pen)+' CP and contract ends':''}</span></div>`,'No sponsor yet.')}
<p class=m>Each team has 1 main sponsor and up to ${upSupCfg(u).cap} supporting sponsors: ${upSupCfg(u).free} free slot(s), the rest need a paid sponsor slot (${cpF(u.slotCp||1000)} CP each). A signed contract cannot be cancelled; the sponsor leaves automatically when the team misses its objective. CP from sponsors goes to the team wallet, not to a driver.</p></details>`}
const upSearch=v=>{v=String(v||'').trim().toLowerCase();document.querySelectorAll('.ugt[data-s]').forEach(x=>x.style.display=!v||x.dataset.s.includes(v)?'':'none')};
function pUpg(e){if(!upOn(e))return'<p class=m>The upgrade system is not open for this event.</p>';const ts=evT(e);if(!ts.length)return'<p class=m>No teams yet.</p>';
 setTimeout(()=>Object.keys(UPD).forEach(upTot),60);
 return'<p class=m>Upgrades are locked. Unlock your team with the password from the admin to see its engine, CP wallet, price list and sponsors.</p><input id=ups class=ups placeholder="Search team or driver..." oninput="upSearch(this.value)" autocomplete=off>'+ts.map(t=>upTeam(e,t)).join('')}
const upMsg=(tid,m,bad)=>{const b=$('#ur_'+tid);if(b)b.innerHTML=`<p class=m style="margin-top:10px;color:${bad?'#e5252a':'#18b26b'}">${esc(m)}</p>`};
function upTot(tid){const t=S.tm.find(x=>x.id==tid);if(!t)return;const dids=t.d.slice(0,2).filter(Boolean),dc={};let n=0;
 const bi=$('#ubd_'+tid),ok=(parseInt(bi&&bi.value)||0)>=1;document.querySelectorAll('[id^="uk_'+tid+'_"]').forEach(c=>{c.disabled=!ok});
 dids.forEach(d=>{dc[d]=0;document.querySelectorAll('[id^="uk_'+tid+'_'+d+'_"]').forEach(c=>{dc[d]+=+(c.selectedOptions[0]||{dataset:{}}).dataset.c||0});n+=dc[d]});
 const tb=$('#upt_'+tid);if(tb)tb.textContent=cpF(n);const sel=($('#ums_'+tid)||{}).value||'50',m=sel.indexOf('70')==0?'70':'50',f=m=='70'?sel.split(':')[1]:'';
 const fr={};dids.forEach(d=>fr[d]=dids.length<2?1:(m=='70'?(d==f?.7:.3):.5));let req=n;dids.forEach(d=>{if(dc[d]>0)req=Math.max(req,Math.ceil(dc[d]/fr[d]))});
 const bud=parseInt(bi&&bi.value)||0,sh=upShares(dids,m,f,bud),box=$('#usp_'+tid);
 if(box)box.innerHTML=dids.map(d=>`<div class=urp style="display:flex;justify-content:space-between;gap:8px"><span>${esc(upDn(d))}</span><b style="color:${dc[d]>sh[d]?'#e5252a':'#18b26b'}">${cpF(dc[d])} / ${cpF(sh[d])} CP</b></div>`).join('')+(n?`<p class=m style="margin:6px 0 0">Smallest budget that fits this split: ${cpF(req)} CP.</p>`:'')}
async function upCall(tid,body){const t=S.tm.find(x=>x.id==tid),pw=(UPD[tid]||{}).pw||'';if(!t)return{err:'Team not found.'};if(!pw)return{err:'Unlock this team with its password first.'};
 try{const r=await fetch('/api/upgrade',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({ev:t.ev,team:tid,pw},body))}),j=await r.json().catch(()=>({}));return r.ok?j:{err:j.err||'Could not send. Try again.'}}catch(x){return{err:'No connection. Try again.'}}}
async function upSend(tid){const t=S.tm.find(x=>x.id==tid);if(!t)return;const items={};let pick=false;
 t.d.slice(0,2).filter(Boolean).forEach(d=>{const o={e:[0,0,0,0],t:[0,0,0,0]};['e','t'].forEach(k=>[0,1,2,3].forEach(i=>{const c=$('#uk_'+tid+'_'+d+'_'+k+i),q=c?+c.value:0;if(q>0){o[k][i]=q;pick=true}}));items[d]=o});
 const sel=($('#ums_'+tid)||{}).value||'50',m=sel.indexOf('70')==0?'70':'50',f=m=='70'?sel.split(':')[1]:'',budget=parseInt(($('#ubd_'+tid)||{}).value);
 if(!pick)return upMsg(tid,'Select at least one component to upgrade.',1);if(!(budget>=1))return upMsg(tid,'Enter the CP budget for this report.',1);upMsg(tid,'Sending...');
 const j=await upCall(tid,{kind:'submit',items,m,f,budget,note:($('#un_'+tid)||{}).value||''});if(j.err)return upMsg(tid,j.err,1);
 upRefresh(tid,'Report sent ('+cpF(j.cost)+' CP). The admin will review it.')}
async function upBuy(tid,what,id){upMsg(tid,'Sending...');const j=await upCall(tid,{kind:'buy',what,id,qty:what=='tire'?parseInt(($('#utq_'+tid)||{}).value):1});if(j.err)return upMsg(tid,j.err,1);
 upRefresh(tid,what=='pack'?'Package bought.'+(()=>{const cx=upCtx(tid);return cx&&upPkOk(cx.e2.up,cx.t2.up)?' Your team can keep upgrading the car.':' Car upgrades are now closed for your team.'})():what=='tire'?'Tyres bought.':'Sponsor slot bought.')}
const upK={tire:'Tyres',slot:'Sponsor slot',pack:'HP package',upg:'Upgrade',adj:'Admin adjustment','sp-sign':'Sponsor signing','sp-race':'Sponsor race reward','sp-sn':'Sponsor season reward','sp-pen':'Sponsor penalty'};
async function upList(tid){const t=S.tm.find(x=>x.id==tid);if(!t)return;upMsg(tid,'Loading...');const j=await upCall(tid,{kind:'info'});if(j.err)return upMsg(tid,j.err,1);const cx=upCtx(tid);if(cx){cx.D.tu.sum=j.sum;const wb=$('#uwl_'+tid);if(wb)wb.innerHTML=upWal(cx.t2,cx.e2)}
 const reps=(j.reps||[]).map(x=>`<div class=urp><b class="st-${x.st}">${{p:'Pending',a:'Accepted',r:'Rejected'}[x.st]||x.st}</b> &middot; ${new Date(x.at).toLocaleDateString()} &middot; ${cpF(x.cost)} CP<br>${upItems(t,x.items)}${x.m?`<br><span class=m>Split ${x.m=='70'?'70:30, focus '+esc(upDn(x.f)):'50:50'} &middot; budget ${cpF(x.bud)} CP</span>`:''}${x.why?`<br><span class=m>Reason: ${esc(x.why)}</span>`:''}${x.note?`<br><span class=m>Note: ${esc(x.note)}</span>`:''}</div>`).join('');
 const led=(j.led||[]).map(x=>`<div class=urp style="display:flex;justify-content:space-between;gap:8px"><span>${esc(upK[x.k]||x.k)}${x.q>1?' x'+x.q:''}${x.note?' <span class=m>'+esc(x.note)+'</span>':''}<br><span class=m>${new Date(x.at).toLocaleDateString()}</span></span><b style="color:${x.cp<0?'#e5252a':'#18b26b'}">${x.cp>0?'+':''}${cpF(x.cp)}</b></div>`).join('');
 $('#ur_'+tid).innerHTML=`<div class=ucg>Reports</div>${reps||'<p class=m>No reports yet.</p>'}<div class=ucg>CP history</div>${led||'<p class=m>No CP history yet.</p>'}`}

/* sponsors: the team picks its own. 1 main sponsor, supporting ones up to the free slots, then paid slots up to the maximum */
function upSpDet(e,t){const tu=t.up,w=upW(t),u=e.up,all=u.sp||[],have=tu.sp||[],sps=have.map(id=>all.find(x=>x.id==id)).filter(Boolean),hasM=sps.some(x=>x.k=='m'),sup=sps.filter(x=>x.k!='m').length,{free,cap}=upSupCfg(u),room=Math.min(cap,free+w.slots),needPaid=sup>=room,sc=+u.slotCp||1000,
pay=x=>cpF(x.per)+' CP '+(x.pn=='race'?'per race':'per season'),
terms=x=>`<span class=m>${esc(spLine(x))||'No objective'} &middot; ${pay(x)}${+x.first?' &middot; Sign bonus '+cpF(x.first)+' CP':''}${+x.pen?' &middot; Objective missed: -'+cpF(x.pen)+' CP':''}</span>`,
avail=all.filter(x=>!have.includes(x.id)&&(x.k=='m'?!hasM:sup<cap)),
card=x=>{const paid=x.k!='m'&&needPaid;return`<div class=urp><b>${esc(x.n)}</b><br>${terms(x)}<div style="margin-top:8px"><button class="bt s" onclick="upSign('${t.id}','${x.id}',${paid?1:0})">${paid?'Sign &middot; uses a paid slot ('+cpF(sc)+' CP)':'Sign'}</button></div></div>`};
return`<details class=ugf><summary>Sponsors (${sps.length})</summary>
<p class=m>1 main sponsor and supporting sponsors: ${sup} of ${Math.max(room,sup)} slots used (${free} free${w.slots?', '+w.slots+' bought':''}, maximum ${cap}). A signed contract cannot be cancelled. A sponsor leaves your team automatically when the team misses its objective.</p>
<div class=ucs>Your sponsors</div>${spGrp(sps,x=>`<div class=urp><b>${esc(x.n)}</b><br>${terms(x)}</div>`,'None yet.')}
<div class=ucs>Choose a sponsor</div>${spGrp(avail,card,all.length?'No sponsor available for your team.':'The admin has not added any sponsor yet.')}
<div id=usm_${t.id}></div></details>`}
const upSpMsg=(tid,m,bad)=>{const b=$('#usm_'+tid);if(b){const d=b.closest('details');if(d)d.open=true;b.innerHTML=`<p class=m style="margin-top:10px;color:${bad?'#e5252a':'#18b26b'}">${esc(m)}</p>`}};
async function upSign(tid,sid,paid){const cx=upCtx(tid);if(!cx)return;const sp=((cx.e2.up||{}).sp||[]).find(x=>x.id==sid);if(!sp)return;
if(!confirm('Sign '+sp.n+'?\n\nA signed contract cannot be cancelled. The sponsor leaves your team automatically if the team misses its objective'+(+sp.pen?' and the team loses '+cpF(sp.pen)+' CP':'')+'.'+(paid?'\n\nThis uses a paid sponsor slot: '+cpF(+cx.e2.up.slotCp||1000)+' CP.':'')))return;
const j=await upCall(tid,{kind:'sign',sid});if(j.err)return upSpMsg(tid,j.err,1);
await upOpen(tid,true);setTimeout(()=>upSpMsg(tid,sp.n+' signed.'+(j.slot?' A sponsor slot was paid.':'')),80)}
