/* fRacing Legends - shared data & helpers */
let S;try{S=JSON.parse(localStorage.getItem('f1c-mm'))}catch(e){}
S=S||{ev:[],dr:[],tm:[],rc:[]};['ev','dr','tm','rc'].forEach(k=>S[k]=S[k]||[]);
let TSP='',TSL='',TEV=null;const ADMIN=location.pathname.indexOf('/owner')==0;let SYNC='local',BASE=0,pushT;
const THKEY='frl-theme',getTheme=()=>{try{return localStorage.getItem(THKEY)==='light'?'light':'dark'}catch(e){return'dark'}};
function setTheme(t,sv){if(ADMIN)return;document.documentElement.dataset.theme=t;if(sv){try{localStorage.setItem(THKEY,t)}catch(e){}}const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t=='light'?'#f3f4f7':'#0c0d12';document.querySelectorAll('.thb button').forEach(b=>b.classList.toggle('on',b.dataset.t==t))}
setTheme(getTheme());
const loc=()=>{try{localStorage.setItem('f1c-mm',JSON.stringify(S));localStorage.setItem('f1c-hub',JSON.stringify(hub()))}catch(e){}};
const save=()=>{if(ADMIN){linkPd();nolGuests()}loc();if(ADMIN&&SYNC=='cloud'){clearTimeout(pushT);pushT=setTimeout(doPush,300)}};
async function doPush(){try{const r=await fetch('/api/state',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({s:S,base:BASE})});
if(r.status==401)return say('Session expired. Open the owner menu again and enter the code.');if(!r.ok)return say('Could not save to the shared database. Try again.');
const j=await r.json();BASE=j.ts;if(j.merged){S=j.s;loc();if(typeof render=='function')render()}}catch(e){say('No connection. Changes are saved only in this browser for now.')}}
async function load(){try{const r=await fetch('/api/state',{cache:'no-store',credentials:'same-origin'});if(!r.ok)return;const j=await r.json();SYNC='cloud';BASE=j.ts;
if(j.s){S=j.s;['ev','dr','tm','rc'].forEach(k=>S[k]=S[k]||[]);loc()}else if(ADMIN&&(S.ev.length||S.dr.length||S.tm.length||S.rc.length))await doPush()}catch(e){}}
const READY=load();READY.then(()=>{if(!ADMIN&&!TEV)evFont(S.cfg)});
const $=s=>document.querySelector(s),say=t=>{const m=$('#msg');if(m){m.textContent=t;m.classList.remove('pop');void m.offsetWidth;m.classList.add('pop')}};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CL=['ROOKIE TIER','CONTENDER TIER','PREMIER TIER','ELITE TIER','MASTERS TIER','LEGENDS TIER'],CLOLD={'ROOKIE CLASS':'ROOKIE TIER','CLASS D':'CONTENDER TIER','CLASS C':'PREMIER TIER','CLASS B':'ELITE TIER','CLASS A':'MASTERS TIER','CLASS PRO':'LEGENDS TIER'},clsOf=e=>CL.includes(e&&e.cls)?e.cls:(CLOLD[e&&e.cls]||CL[0]),TY=['Soft','Medium','Hard','Inter','Wet'];
const NM={q0:'Qualifying 1',q1:'Qualifying 2',q2:'Qualifying 3',sp:'Sprint Race',fe:'Race'};
const PF=[25,18,15,12,10,8,6,4,2,1],PS=[8,7,6,5,4,3,2,1],SL=[['d1','Driver 1'],['d2','Driver 2'],['r1','Reserve 1'],['r2','Reserve 2']];
const SC=[['r','Races','RACES'],['po','Pole','POLE'],['w','Wins','WINS'],['pd','Podium','PODIUM'],['dr','Driver of the Race','DOTR'],['gp','Gained Position','GAINED'],['sp','Sprint','SPRINT'],['sw','Sprint Wins','S.WINS'],['dnf','DNF','DNF'],['dsq','DSQ','DSQ'],['dns','DNS','DNS'],['fl','Fastest Lap','FL'],['p','Points','PTS'],['t','Title','TITLE']];
const uid=()=>Math.random().toString(36).slice(2,8);
const contrast=h=>{const n=parseInt((h||'#000').slice(1),16);return((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)>150?'#111':'#fff'};
const dn=d=>(S.dr.find(x=>x.did==d)||{}).name||'';
/* Non Official League (NOL): an event flagged e.nol is a casual league. Its results never count toward the Legends Board.
   Driver numbers can be switched off per event (e.nonum). A guest driver (g:1) is a driver a team of an NOL event entered by name only: no license, usable in results at once. */
const isNol=e=>!!(e&&e.nol),numOn=e=>!e||e.nonum!==true,isGuest=d=>!!(S.dr.find(x=>x.did==d)||{}).g,didTag=d=>isGuest(d)?'':' ('+d+')';
const NOLC='#d08a3c',evTier=e=>isNol(e)?'NON OFFICIAL':clsOf(e),evTierCol=e=>isNol(e)?NOLC:tierCol(clsOf(e));
const newGid=()=>{let g;do{g='g'+uid()}while(S.dr.some(x=>x.did==g));return g};
const nmLabel=d=>d.g?d.name:S.dr.filter(x=>!x.g&&x.name.toLowerCase()==d.name.toLowerCase()).length>1?d.name+' ('+d.did+')':d.name;
const sn=n=>{const p=(n||'').split(' ');return p.length>1?p[0]+' '+p[p.length-1][0]+'.':n};
const fcode=c=>{c=String(c||'').trim();const m=[...c].map(ch=>ch.codePointAt(0)).filter(x=>x>=127462&&x<=127487);return m.length==2?m.map(x=>String.fromCharCode(x-127397)).join('').toLowerCase():c.toLowerCase()};
/* flat flag image, scaled to the country's own width:height ratio and fitted inside a mw x mh box */
const flagImg=(c,mw,mh)=>{mw=mw||64;mh=mh||44;const k=fcode(c),f=typeof FLAGS!=='undefined'&&FLAGS[k];if(!f)return`<span class=fb0>${esc(c||'')}</span>`;let h=mh,w=h*f[0];if(w>mw){w=mw;h=w/f[0]}return`<img class=flag src="/flags/${k}.svg" width="${Math.round(w)}" height="${Math.round(h)}" alt="${esc(f[1])}">`};
const fl=c=>flagImg(c,32,22);
const evT=e=>S.tm.filter(t=>t.ev==e.id),evD=e=>[...new Set(evT(e).flatMap(t=>t.d.filter(Boolean)))];
const isOpen=e=>e.reg!==false,isFull=e=>evT(e).length>=e.quota;
const regTxt=e=>!isOpen(e)?'Registration Closed':isFull(e)?'Registration Full':'Registration Open';
/* team-name plate (see style.css): returns a span coloured c; when c would vanish into the page it also gets a livery plate */
const relL=h=>{const m=/^#?([0-9a-f]{6})$/i.exec(h||'');if(!m)return .2;const n=parseInt(m[1],16);return[n>>16,n>>8&255,n&255].map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0)};
const crat=(a,b)=>{const x=relL(a),y=relL(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
function tnm(n,c,c2,cls){c=hx(c)||'#8b93a7';c2=hx(c2);return`<span class="tn${cls?' '+cls:''}" style="color:${c};--c2:${c2||'transparent'}">${esc(n)}</span>`}
const tmO=(e,d)=>evT(e).find(t=>t.d.slice(0,2).includes(d))||evT(e).find(t=>t.d.includes(d))||{},txT=t=>(t&&(t.tx||t.col))||'#8b93a7',txD=(t,d)=>txT(t),tc=(e,d)=>txD(tmO(e,d),d),noOf=(e,d)=>(tmO(e,d).num||{})[d]||'-';
const get=(r,s)=>s[0]=='q'?r.q[+s[1]]:r[s];
const lastQi=r=>{for(let i=2;i>=0;i--)if(r.q[i]&&r.q[i].length)return i;return -1};/* lap time format: m.ss,hh (example 1.23,45). Older saved times like 1:23.456 are converted on display. */
const fmtLT=v=>{v=String(v||'').trim();if(/^(\d{1,2}\.)?\d{2},\d{2}$/.test(v))return v;const m=v.match(/^(?:(\d{1,2}):)?(\d{1,2})\.(\d{1,3})$/);if(!m)return v;let t=Math.round((+m[1]||0)*6000+(+m[2])*100+Math.round(+('0.'+m[3])*100));const mi=Math.floor(t/6000),se=Math.floor(t%6000/100),hh=t%100,p2=n=>String(n).padStart(2,'0');return(m[1]!=null?mi+'.':'')+(m[1]!=null?p2(se):se<10?p2(se):se)+','+p2(hh)};
const okLT=v=>/^(\d{1,2}\.)?\d{2},\d{2}$/.test(v);
const poleLT=r=>{const i=lastQi(r);return i<0?'':fmtLT((r.lt||{})['q'+i]||'')};
/* starting grid: last qualifying session first, then drivers who dropped out in earlier sessions, in the order of the session they last took part in */
const gridQ=r=>{const seen=new Set(),o=[];for(let i=2;i>=0;i--)(r.q[i]||[]).forEach(x=>{if(!seen.has(x.did)){seen.add(x.did);o.push(x)}});return o};
const lastQ=r=>{const q=r.q.filter(a=>a.length);return q.length?q[q.length-1]:[]};
const opt=(a,sel)=>a.map(([v,t])=>`<option value="${esc(v)}" ${v==sel?'selected':''}>${esc(t)}</option>`).join('');
const chips=a=>`<div class=ch>${a.map(([t,h,on])=>`<a href="${h}" class="${on?'on':''}">${t}</a>`).join('')}</div>`;
const tbl=(h,rows,fit,vis)=>`<div class="sc${vis&&rows.length>vis?' sv':''}"${fit?` data-fit="${fit}"`:''}${vis&&rows.length>vis?` data-vis="${vis}"`:''}><table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>`;
const hx=v=>{v=(v||'').trim().replace(/^#/,'');if(/^[0-9a-f]{3}$/i.test(v))v=v.split('').map(c=>c+c).join('');return /^[0-9a-f]{6}$/i.test(v)?'#'+v.toLowerCase():''};
const colorField=(id,label,val)=>`<label>${label}</label><div class=cp><input id=${id} type=color value="${val}" oninput="$('#${id}_h').value=this.value"><input id=${id}_h value="${val}" placeholder="#E10600" maxlength=7 oninput="const c=hx(this.value);if(c)$('#${id}').value=c"></div>`;
const colorVal=id=>hx(($('#'+id+'_h')||{value:''}).value);
const normWA=v=>{let s=(v||'').trim();const pl=s.startsWith('+');s=s.replace(/\D/g,'');if(!s)return'';if(pl)s='+'+s;else if(s.startsWith('00'))s='+'+s.slice(2);else if(s.startsWith('0'))s='+62'+s.slice(1);else if(s.startsWith('62'))s='+'+s;else if(s[0]=='8')s='+62'+s;else s='+'+s;const n=s.replace(/\D/g,'').length;return n>=8&&n<=15?s:''};
const waLink=n=>n?`<a href="https://wa.me/${n.replace(/\D/g,'')}" target=_blank rel=noopener style="text-decoration:underline">${esc(n)}</a>`:'-';
const sUrl=u=>{u=String(u||'').trim();return /^https?:\/\//i.test(u)?u:(/^[a-z][a-z0-9+.-]*:/i.test(u)?'#':'https://'+u)};
const szv=(z,k,d)=>{const v=+(z||{})[k];return v>=20&&v<=120?v:d};
function hdrBar(o){const z=o.sz,hl=szv(z,'league',44),hf=szv(z,'fed',44),hs=szv(z,'sp',44),sep=o.sep=='x'?'<span class=hsx>&times;</span>':'<span class=hdv></span>';
if(o.home)o={logo:o.logo,sz:z,home:1};
return`<div class=hd><div class=hlf><a class=hlo href="#/">${o.logo?`<img class=hlg style="height:${hl}px" src="${esc(o.logo)}" alt="">`:'<div class=br>fRacing <b>LEGENDS</b></div>'}</a>${o.sp?`${sep}<img class=hsp2 style="height:${hs}px" src="${esc(o.sp)}" alt="">`:''}</div><div class=hrt>${o.fed?`<img class=hfd style="height:${hf}px" src="${esc(o.fed)}" alt=""><span class=hdv></span>`:''}<button type=button id=hmb class=hmb aria-label="Menu" onclick="toggleMenu()"><i></i><i></i><i></i></button></div></div>`}
let LASTK='';const pgKey=()=>location.hash+'|'+(typeof at!=='undefined'?at:'');
function pgAnim(force){const a=$('#app');if(!a)return;const k=pgKey(),n=force||k!==LASTK;LASTK=k;a.classList.remove('pg','pf');if(!n)return;void a.offsetWidth;a.classList.add(n?'pg':'pf')}
function hdrHtml(T,bk,sp,sl){const c=S.cfg||{},L=(TEV&&TEV.pt&&TEV.pt.length?TEV.pt:(c.pt||[])),HB=/\/daftar-(tim|driver)\.html$/.test(location.pathname)?'index.html':'',ln=(i,t,h)=>`<div class=mi style="--i:${i}"><a class=mh href="${HB}${h}" onclick="toggleMenu()"><span>${t}</span><b class=ar>&rsaquo;</b></a></div>`,thm=i=>`<div class=mi style="--i:${i}"><div class="mh thr"><span>Display mode</span><div class=thb><button type=button data-t=dark onclick="setTheme('dark',1)">Dark</button><button type=button data-t=light onclick="setTheme('light',1)">Light</button></div></div></div>`,mi=(i,t,b)=>`<div class=mi style="--i:${i}"><button type=button class=mh onclick="mnAcc(this)"><span>${t}</span><i class=cv></i></button><div class=mb><div><div class=mc>${b}</div></div></div></div>`,
lk=a=>a&&a.length?`<div class=lks>${a.map(x=>`<a href="${esc(sUrl(x.u))}" target=_blank rel=noopener><span>${esc(x.n)}</span><b>&#8599;</b></a>`).join('')}</div>`:'<p class=m>Coming soon.</p>',
pgr=a=>a&&a.length?`<div class=pgr>${a.map(x=>x.u?`<a href="${esc(sUrl(x.u))}" target=_blank rel=noopener title="${esc(x.n||'')}"><img src="${esc(x.l)}" alt="${esc(x.n||'')}"></a>`:`<span title="${esc(x.n||'')}"><img src="${esc(x.l)}" alt="${esc(x.n||'')}"></span>`).join('')}</div>`:'<p class=m>No sponsors yet.</p>',
sb=(t,b)=>`<div class=sb><button type=button class=mh2 onclick="mnAcc(this)"><span>${t}</span><i class=cv></i></button><div class=mb><div><div class=mc2>${b}</div></div></div></div>`,
pg=(S.ev||[]).length?(S.ev||[]).map(e=>sb(esc(e.name),pgr(e.pt&&e.pt.length?e.pt:c.pt))).join(''):pgr(c.pt);
const ev=TEV,zz=c.sz||{},hb=ev?hdrBar({logo:ev.elogo||c.logo,fed:c.fed,sp:ev.slogo||sl,sz:{league:+ev.esz||zz.league,fed:zz.fed,sp:+ev.ssz||zz.sp},sep:c.sep}):hdrBar({home:1,logo:c.logo,sz:{league:zz.league}});
return hb+(T?`<div class=hsb>${bk?`<a class=bk href="${bk}">&larr;</a>`:''}<div class=hst>${sp?`<small class=hsp>${esc(sp)}</small>`:''}<h1>${esc(T)}</h1></div></div>`:'')+`<div class=mn id=mn onclick="if(event.target===this)toggleMenu()"><div class=mw>${ln(1,'About Us','#/about')}${ln(2,'Tier System','#/tiers')}${ln(3,'Register','#/daftar')}${mi(4,'Our Partners',pg)}${mi(5,'Visit Our Social Media',lk(c.social))}${mi(6,'Join Our Community',lk(c.comm))}${thm(7)}</div></div>`}
function toggleMenu(){const m=$('#mn'),b=$('#hmb');if(!m)return;const o=!m.classList.contains('open');m.classList.toggle('open',o);if(b)b.classList.toggle('open',o);document.body.style.overflow=o?'hidden':''}
function mnAcc(b){const i=b.parentNode,o=i.classList.contains('open');[...i.parentNode.children].forEach(x=>x.classList.remove('open'));if(!o)i.classList.add('open')}
const TIERC={rookie:'#8995A5',contender:'#46988A',premier:'#477EAD',elite:'#9474B8',masters:'#C49A4A',legends:'#B83A46'},tierCol=n=>TIERC[String(n||'').toLowerCase().replace(/\s*(tier|class)$/,'').trim()]||'';
/* upgrade system v2: one engine set (engine + turbo) per team, a team CP wallet, sponsors and HP packages */
const UP_ENG=['Piston','ECU','Transmission','Camshaft'],UP_TRB=['Turbo','Intercooler','Air Filter','Pipe'],UP_NM=k=>k=='e'?UP_ENG:UP_TRB;
const UP_BASE=[250,300,450,700,900],UP_MUL=[1.5,1.25,1,.8],UP_KD=k=>k=='e'?'d':'td';
const upOn=e=>!!(e&&e.up&&e.up.on),upTb=e=>!((e&&e.up)||{}).noTurbo,upPkOk=(u,tu)=>{tu=tu||{};return tu.pkUp=='y'?true:tu.pkUp=='n'?false:!!(u&&u.pkUpg)},spGrp=(list,fn,none)=>[['m','Main sponsors'],['s','Supporting sponsors']].map(([g,t])=>{const L=(list||[]).filter(x=>(x.k=='m')==(g=='m'));return`<div class=ucg>${t} (${L.length})</div>`+(L.map(fn).join('')||`<p class=m>${none||'None.'}</p>`)}).join(''),upSupCfg=u=>{u=u||{};const f=u.freeSup!=null?+u.freeSup:(u.maxSup!=null?+u.maxSup:2),c=u.capSup!=null?+u.capSup:Math.max(f,4);return{free:f,cap:Math.max(c,f)}},upSets=e=>((e&&e.up)||{}).en||[],upSet=(e,id)=>upSets(e).find(x=>x.id==id);
const upMax=(set,k,i)=>{const m=+((((set||{})[UP_KD(k)]||[])[i])||{}).m;return m>=1&&m<=8?m:5};
const upLv=(set,k,i)=>Math.max(0,Math.min(upMax(set,k,i),+((((set||{})[UP_KD(k)]||[])[i])||{}).l||0));
const upDef=(set,k)=>[0,1,2,3].map(i=>upLv(set,k,i));
/* price to reach level lv (1-based) of a component: Piston > ECU > Transmission > Camshaft, Turbo > Intercooler > Air Filter > Pipe; the admin can overwrite every price */
const upCost=(e,k,i,lv)=>{const x=Math.min(Math.max(lv,1),5)-1,row=((((e.up||{}).cc||{})[k])||[])[i],v=row&&row.length?+row[x]:NaN;return v>=0?v:Math.round(UP_BASE[x]*UP_MUL[i]/10)*10};
const upTbl=(e,k)=>[0,1,2,3].map(i=>[1,2,3,4,5].map(l=>upCost(e,k,i,l)));
const cpF=n=>(Math.round(+n||0)).toLocaleString('en-US');
/* team wallet: admin sees the full ledger; visitors get a summary computed by the server */
const upW=t=>{const u=(t&&t.up)||{};if(!Array.isArray(u.led))return Object.assign({cp:0,tires:0,slots:0,pk:''},u.sum||{});const o={cp:0,tires:0,slots:0,pk:''};u.led.forEach(x=>{o.cp+=+x.cp||0;if(x.k=='tire')o.tires+=+x.q||0;if(x.k=='slot')o.slots+=+x.q||0;if(x.k=='pack')o.pk=x.ref||''});return o};
const upBoxes=(l,m,pl)=>Array.from({length:m},(_,i)=>`<i class="ub${i<l?' on':(i==l&&pl?' pl':'')}"></i>`).join('');
const upComp=(name,l,m,pl,cost)=>`<div class="uc${pl?' sel':''}"><div class=un>${esc(name)}</div><div class=ubx>${upBoxes(l,m,pl)}</div><div class=ul>${l<m?'Lv.'+l+'&gt;Lv.'+(l+1)+(cost!=null?' &middot; '+cpF(cost)+' CP':''):'Lv.'+l+' MAX'}</div></div>`;
const SP_DEF=[{n:'Oracle',k:'m',pn:'season',first:5000,per:20000,pen:40000,wcc:1,wdc:2},{n:'Petronas',k:'m',pn:'season',first:4000,per:15000,pen:30000,wcc:2,wdc:3},{n:'Mobil 1',k:'s',pn:'race',first:250,per:150,q:2,r:2,mode:'all'},{n:'Motul',k:'s',pn:'race',first:0,per:200,q:3,r:5,mode:'all'}];
const PK_DEF=[{hp:400,cp:4500},{hp:450,cp:5000}];
const spLine=x=>{const o=[];if(x.wcc)o.push(x.wcc==1?'WCC win':'WCC top '+x.wcc);if(x.wdc)o.push('WDC top '+x.wdc);if(x.q)o.push('Qualifying top '+x.q);if(x.r)o.push('Race finish top '+x.r);return o.join(' · ')+((x.q&&x.r)?(x.mode=='any'?' (either one)':' (both)'):'')};
const upShares=(dids,m,f,total)=>{const o={};if(dids.length<2){dids.forEach(d=>o[d]=total);return o}if(m==='70'&&dids.includes(f)){const a=Math.round(total*.7);dids.forEach(d=>o[d]=d==f?a:total-a)}else{const h=Math.floor(total/2);o[dids[0]]=total-h;o[dids[1]]=h}return o};
const FONTS={disp:['MotoGP Display','"MotoGP Display",Impact,"Arial Black",sans-serif'],frl:['fRacing Font','"fRacing Font",Impact,"Arial Black",sans-serif'],text:['MotoGP Text','"MotoGP Text",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'],sans:['System sans-serif','system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif'],serif:['Serif','Georgia,"Times New Roman",serif'],mono:['Monospace','ui-monospace,SFMono-Regular,Menlo,Consolas,monospace'],cond:['Condensed','"Arial Narrow","Roboto Condensed",Impact,sans-serif']};
function fontStack(k,e){const p=e[k=='h'?'fh':'fb'],c=e[k=='h'?'fhc':'fbc'];if(p=='custom'&&c&&c.d)return '"EvF'+k+'",sans-serif';return FONTS[p]?FONTS[p][1]:''}
function fontCss(e){if(!e)return'';let o='';['h','b'].forEach(k=>{const p=e[k=='h'?'fh':'fb'],c=e[k=='h'?'fhc':'fbc'];if(p=='custom'&&c&&c.d)o+='@font-face{font-family:"EvF'+k+'";src:url('+c.d+') format("'+(c.f||'truetype')+'");font-display:swap}'});const h=fontStack('h',e),b=e.fb=='same'?h:fontStack('b',e);let v='';if(+e.fsh&&+e.fsh!=100)v+='--fsh:'+(e.fsh/100)+';';if(+e.fsb&&+e.fsb!=100)v+='--fsb:'+(e.fsb/100)+';';if(h)v+='--f-title:'+h+';';if(b)v+='--f-ui:'+b+';--f-body:'+b+';';return o+(v?':root{'+v+'}':'')}
function evFont(e){let st=document.getElementById('evf');if(!st){st=document.createElement('style');st.id='evf';document.head.appendChild(st)}const c=fontCss(e);if(st.textContent!==c)st.textContent=c}
function mount(T,bk,tabs,body,A){if(!ADMIN)evFont(TEV||S.cfg);const sp=TSP,sl=TSL;TSP='';TSL='';document.body.style.overflow='';try{EXP.sp=sp}catch(_){}A=A||'#e10600';const r=document.documentElement.style;r.setProperty('--a',A);r.setProperty('--ac',contrast(A));
if(ADMIN){$('#tb').className='tb';$('#tb').innerHTML=(bk?`<a class=bk href="${bk}">&larr;</a>`:'')+(T?`<h1>${sp?`<small class=hsp>${esc(sp)}</small>`:''}${esc(T)}</h1>`:'<div class=br>fRacing <b>LEGENDS</b></div>')}else{$('#tb').className='tb2';$('#tb').innerHTML=hdrHtml(T,bk,sp,sl);TEV=null;setTheme(getTheme())}
$('#bar').innerHTML=tabs?tabs.map(([n,h,on])=>`<a href="${h}" class="${on?'on':''}">${n}</a>`).join(''):'';$('#bar').style.display=tabs?'flex':'none';$('#app').innerHTML=body;pgAnim();requestAnimationFrame(fitTables)}
/* zoom wide tables out so everything fits on screen (data-fit = smallest allowed zoom) */
function fitTables(){document.querySelectorAll('.sc[data-fit]').forEach(sc=>{const t=sc.querySelector('table');if(!t)return;t.style.zoom='';t.style.width='';sc.classList.add('fit');t.style.width='max-content';const nat=t.offsetWidth,av=sc.clientWidth,mn=parseFloat(sc.dataset.fit)||.3;let z=av>0&&nat>0?Math.min(1,av/nat):1;if(z<mn)z=mn;if(z<1){t.style.zoom=z}else{t.style.zoom='';t.style.width=''}
const vis=parseInt(sc.dataset.vis)||0;sc.style.maxHeight='';if(vis&&t.rows.length>vis+1){const st=sc.scrollTop;sc.scrollTop=0;const nx=t.rows[vis+1];sc.style.maxHeight=Math.ceil(nx.getBoundingClientRect().top-sc.getBoundingClientRect().top)+'px';sc.scrollTop=st}})}
addEventListener('resize',fitTables);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitTables);
/* tyre colours: Soft red, Medium yellow, Hard white, Inter green, Wet blue */
const TYC0={'Super Soft':'#d4249a',Soft:'#e10600',Medium:'#ffd100',Hard:'#f2f2f2',Inter:'#1fb84a',Wet:'#1f78ff'},TYC=Object.assign({},TYC0);
const TY_PRE=['Super Soft','Soft','Medium','Hard','Inter','Wet'],TC_DEF=['Soft','Medium','Hard'],TY_AUTO=['#ff7a1a','#a05cff','#00c2c7','#ff4fa3','#8bc34a','#ffb300'];
/* tyre compounds are chosen per event: e.tc = active compounds (default Soft/Medium/Hard), e.tcu = custom compounds [{n,c}] */
const tcOf=e=>{const a=e&&Array.isArray(e.tc)&&e.tc.length?e.tc:TC_DEF;return a};
const tyId=c=>String(c).replace(/[^A-Za-z0-9]/g,'_');
const tyAuto=n=>{let h=0;for(const ch of String(n))h=(h*31+ch.charCodeAt(0))>>>0;return TY_AUTO[h%TY_AUTO.length]};
const tyLum=c=>{const m=/^#?([0-9a-f]{6})$/i.exec(c||'');if(!m)return 0;const n=parseInt(m[1],16);return(.299*(n>>16)+.587*((n>>8)&255)+.114*(n&255))/255};
const tyAbbr=t=>{const w=String(t).trim().split(/\s+/);return(w.length>1?w.map(x=>x[0]).join('').slice(0,2):String(t)[0]||'?').toUpperCase()};
/* call whenever an event is shown, so custom compound colours of that event are known */
function tyReg(e){Object.keys(TYC).forEach(k=>{if(!(k in TYC0))delete TYC[k]});Object.assign(TYC,TYC0);((e&&e.tcu)||[]).forEach(x=>{if(x&&x.n)TYC[x.n]=/^#[0-9a-f]{6}$/i.test(x.c||'')?x.c:tyAuto(x.n)})}
const tyDot=(t,sz)=>{if(!t)return'';sz=sz||22;return`<span class=td style="--tc:${TYC[t]||'#888'};width:${sz}px;height:${sz}px;font-size:${Math.round(sz*.56)}px;color:${t=='Hard'||(!(t in TYC0)&&tyLum(TYC[t])>.65)?'#111':'#fff'}">${esc(tyAbbr(t))}</span>`};
const tyLogo=(t,sz)=>{sz=sz||16;const c=TYC[t]||'#888';return`<svg class=tl width="${sz}" height="${sz}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#0e0f14" stroke="#3a3f4f" stroke-width="1"/><circle cx="12" cy="12" r="7.6" fill="none" stroke="${c}" stroke-width="3.4"/><circle cx="12" cy="12" r="3.6" fill="#2b2e3a"/></svg>`};
const tyFull=t=>`<span class=tf>${tyLogo(t)}${esc(t)}</span>`;
/* in-page tab links replace history so Back never "undoes" a tab tap */
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="#"]');if(a){e.preventDefault();location.replace(a.getAttribute('href'))}});
const Z=()=>({r:0,po:0,w:0,pd:0,dr:0,gp:0,sp:0,sw:0,dnf:0,dsq:0,dns:0,fl:0,p:0,t:0});
const addAll=(a,b,noT)=>{Object.keys(a).forEach(k=>{if(!(noT&&k=='t'))a[k]+=b[k]||0})};
/* points system per event (Manager > Events > Points system); default = F1 style */
const ptsE=e=>{const o=e.pts||{},ok=a=>Array.isArray(a)&&a.length;return{fe:ok(o.fe)?o.fe:PF,sp:ok(o.sp)?o.sp:PS,pole:+o.pole||0,fl:+o.fl||0,flTop:+o.flTop||0,dr:+o.dr||0}};
const ptsTxt=e=>{const t=ptsE(e),b=[];if(t.pole)b.push('Pole +'+t.pole);if(t.fl)b.push('Fastest Lap +'+t.fl+(t.flTop?' (top '+t.flTop+')':''));if(t.dr)b.push('Driver of the Race +'+t.dr);return'Race: '+t.fe.join('-')+' | Sprint: '+t.sp.join('-')+(b.length?' | Bonus: '+b.join(', '):'')};
function stats(e,only,sf){const PT=ptsE(e);const m={},g=d=>m[d]=m[d]||Z();evD(e).forEach(g);
(only||S.rc.filter(r=>r.ev==e.id)).forEach(r=>{const q=gridQ(r),seen=new Set(),inFe=new Set(r.fe.map(x=>x.did));if(q[0]&&(!sf||sf=='q'+lastQi(r))){g(q[0].did).po++;g(q[0].did).p+=PT.pole}
[['sp',PT.sp],['fe',PT.fe]].forEach(([k,P])=>{if(sf&&sf!=k)return;r[k].forEach((x,i)=>{const s=g(x.did);if(!(sf&&k=='sp'&&inFe.has(x.did)))seen.add(x.did);if(k=='sp')s.sp++;
if(x.st){const f=x.st.toLowerCase();if(f in s)s[f]++}else{s.p+=P[i]||0;if(k=='fe'){if(!i)s.w++;if(i<3)s.pd++}else if(!i)s.sw++;const gi=q.findIndex(y=>y.did==x.did)+1;if(gi)s.gp+=gi-(i+1)}});
if(r.fl[k]){const d=r.fl[k],f=g(d);f.fl++;const fi=r[k].findIndex(x=>x.did==d);if(PT.fl&&fi>=0&&!r[k][fi].st&&(!PT.flTop||fi<PT.flTop))f.p+=PT.fl}if(r.dr[k]){g(r.dr[k]).dr++;g(r.dr[k]).p+=PT.dr}});seen.forEach(d=>g(d).r++)});
if(e.done&&!only){const t=Object.keys(m).sort((a,b)=>m[b].p-m[a].p||m[b].w-m[a].w)[0];if(t&&m[t].p>0)m[t].t=1}return m}
/* team of a driver in one round (set per round in Manager), else the registered team */
/* team of a driver in one session of one round: session setting, else round setting, else the registered team */
const tmR=(e,d,r,ses)=>{const id=(r&&ses&&r.ts&&r.ts[ses]&&r.ts[ses][d])||(r&&r.tm&&r.tm[d]),t=id&&evT(e).find(x=>x.id==id);return t||tmO(e,d)};
const tcR=(e,d,r,ses)=>txD(tmR(e,d,r,ses),d),noR=(e,d,r,ses)=>(tmR(e,d,r,ses).num||{})[d]||noOf(e,d);
/* a driver's points stay with the team he raced for: the team is stamped on every session result when the driver leaves a team */
function freezeTm(e,tid,dids){S.rc.filter(r=>r.ev==e.id).forEach(r=>['q0','q1','q2','sp','fe'].forEach(ses=>dids.forEach(d=>{if((r.ts&&r.ts[ses]&&r.ts[ses][d])||(r.tm&&r.tm[d]))return;if(tmR(e,d,r,ses).id==tid){r.ts=r.ts||{};r.ts[ses]=r.ts[ses]||{};r.ts[ses][d]=tid}})))}
/* team points split by driver: {teamId:{did:{p,w,pd,po}}} (same attribution as the team standings) */
function tmBreak(e){const o={};S.rc.filter(r=>r.ev==e.id).forEach(r=>['q'+lastQi(r),'sp','fe'].forEach(k=>{const mr=stats(e,[r],k);Object.keys(mr).forEach(d=>{const t=tmR(e,d,r,k);if(!t.id)return;const v=mr[d];if(!v.p&&!v.w&&!v.pd&&!v.po)return;const a=((o[t.id]=o[t.id]||{})[d]=o[t.id][d]||{p:0,w:0,pd:0,po:0});a.p+=v.p;a.w+=v.w;a.pd+=v.pd;a.po+=v.po})}));return o}
/* latest team a driver raced for (shown in driver standings) */
const drvTm=(e,d)=>{const rs=S.rc.filter(r=>r.ev==e.id);for(let i=rs.length-1;i>=0;i--){const r=rs[i];for(const k of ['fe','sp','q2','q1','q0']){if((k[0]=='q'?r.q[+k[1]]:r[k]).some(x=>x.did==d))return tmR(e,d,r,k)}}return tmO(e,d)};
function dItems(e,only){const m=stats(e,only);return Object.keys(m).map(d=>{const t=drvTm(e,d);return{k:d,n:dn(d),t:t.name||'-',c:t.col||'#8b93a7',c2:t.col2||'',tx:txD(t,d),tt:txT(t),v:m[d]}})}
function tItems(e,only){const m=stats(e,only),o={};evT(e).forEach(t=>o[t.id]={n:t.name,t:'',c:t.col||'#8b93a7',c2:t.col2||'',tx:txT(t),v:Z()});
(only||S.rc.filter(r=>r.ev==e.id)).forEach(r=>{['q'+lastQi(r),'sp','fe'].forEach(k=>{const mr=stats(e,[r],k);Object.keys(mr).forEach(d=>{const t=tmR(e,d,r,k);if(t.id&&o[t.id])addAll(o[t.id].v,mr[d],1)})})});
if(e.done){const top=Object.values(o).sort((a,b)=>b.v.p-a.v.p||b.v.w-a.v.w)[0];if(top&&top.v.p>0)top.v.t=1}return Object.values(o)}
/* Legends Point (LP) system */
const CAT=['Open Wheel','GT Racing','Prototype Racing','Touring Car Racing','Cup Racing','Production Car Racing','Stock Car Racing','Rally','Rally-Raid','Rallycross','Off-Road Racing','Drag Racing','Drifting','Karting','Electric Racing','Endurance Racing','Hill Climb','Time Attack','Autocross','Truck Racing','Historic Racing'];
const CATOLD={F1:'Open Wheel',F3:'Open Wheel',GT3:'GT Racing',GT4:'GT Racing','MX-5':'Cup Racing',GR86:'Cup Racing'},catOf=e=>CAT.includes(e.cat)?e.cat:(CATOLD[e.cat]||CAT[0]);
const catM=e=>{const c=clsOf(e),o=Object.keys(CLOLD).find(k=>CLOLD[k]==c),m=S.cm||{};let v=parseFloat(m[c]);if(!(v>=0))v=parseFloat(m[o]);return v>=0?v:1};
const LCL=[['Rookie'],['Contender'],['Premier'],['Elite'],['Masters'],['Legends']],LCD={Contender:100,Premier:200,Elite:250,Masters:300,Legends:450},LCO={Contender:'D',Premier:'C',Elite:'B',Masters:'A',Legends:'Pro'},ltOf=n=>{const l=S.lt||{};let v=parseFloat(l[n]);if(!(v>0))v=parseFloat(l[LCO[n]]);return v>0?v:LCD[n]},lcOf=lp=>{let c='Rookie';LCL.slice(1).forEach(([n])=>{if(lp>=ltOf(n))c=n});return c};
function lpBoard(){const d={};S.ev.forEach(e=>{if(isNol(e))return;const m=catM(e);dItems(e).forEach(x=>{const a=d[x.k]=d[x.k]||{k:x.k,n:x.n,t:'-',c:x.c,c2:x.c2,tx:x.tx,tt:x.tt,v:Z(),lpm:0};addAll(a.v,x.v);a.lpm+=(x.v.pd*10+x.v.w*20)*m;if(x.t!='-'){a.t=x.t;a.c=x.c;a.c2=x.c2;a.tx=x.tx;a.tt=x.tt}})});
return Object.values(d).map(a=>(a.lp=Math.round(a.lpm*10)/10,a.cls=lcOf(a.lp),a.wr=a.v.r>0?Math.round(a.v.w/a.v.r*10000)/100:0,a)).sort((a,b)=>b.lp-a.lp||b.v.w-a.v.w||b.v.pd-a.v.pd||a.n.localeCompare(b.n))}
function board(){const d={},t={};S.ev.forEach(e=>{if(isNol(e))return;dItems(e).forEach(x=>{const a=d[x.k]=d[x.k]||{n:x.n,t:'-',c:x.c,c2:x.c2,tx:x.tx,tt:x.tt,v:Z(),ev:0};addAll(a.v,x.v);a.ev++;if(x.t!='-'){a.t=x.t;a.c=x.c;a.c2=x.c2;a.tx=x.tx;a.tt=x.tt}});
tItems(e).forEach(x=>{const k=x.n.toLowerCase(),a=t[k]=t[k]||{n:x.n,t:'',c:x.c,c2:x.c2,tx:x.tx,v:Z()};addAll(a.v,x.v);a.c=x.c;a.c2=x.c2;a.tx=x.tx})});return{d:Object.values(d),t:Object.values(t)}}
function hub(){const B=board(),by=(a,b)=>b.v.p-a.v.p;return{t:Date.now(),teams:B.t.sort(by).map(x=>({name:x.n,col:x.c,col2:x.c2,pts:x.v.p})),drivers:B.d.sort(by).map(x=>({name:x.n,team:x.t,col:x.c,col2:x.c2,pts:x.v.p}))}}
function chkLic(n,d,w){n=n.trim().replace(/\s+/g,' ');d=d.trim();const k=n.split(' ').length,wa=normWA(w);
if(!n||k<2||k>3)return{err:'Name must be 2 to 3 words.'};if(!/^\d{4}$/.test(d))return{err:'DID must be exactly 4 digits.'};if(S.dr.some(x=>x.did==d))return{err:'This DID is already taken.'};
if(!wa)return{err:'Enter a valid WhatsApp number (e.g. 0812-3456-7890 or +62 812 3456 7890).'};return{item:{did:d,name:n,wa}}}
function addLic(n,d,w){const c=chkLic(n,d,w);if(c.err)return c.err;S.dr.push(c.item);save();return''}
async function sendReg(kind,item){try{const r=await fetch('/api/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,item})});const j=await r.json().catch(()=>({}));if(r.ok)return'';return j.err||'Could not send. Try again.'}catch(e){return'No connection. Try again.'}}
async function addLicP(n,d,w){await READY;const c=chkLic(n,d,w);if(c.err)return c.err;
if(SYNC!='cloud'){S.dr.push(c.item);save();return''}const e=await sendReg('driver',c.item);await load();return e}
let TF=null;
const rsvOn=e=>!e||e.rsv!==false,SLX=e=>rsvOn(e)?SL:SL.slice(0,2);
const normNm=n=>String(n||'').replace(/\s+/g,' ').trim().toLowerCase();
/* a driver a team entered by name (not licensed yet) is linked to the license as soon as one with the same name exists */
function linkPd(){let c=0;S.tm.forEach(t=>{if(!t.pd)return;t.pd.forEach((p,i)=>{if(!p)return;const m=S.dr.filter(x=>!x.g&&normNm(x.name)==normNm(p.n));if(m.length!=1)return;const did=m[0].did;if(t.d.includes(did))return;if(i<2&&S.tm.some(o=>o!==t&&o.ev==t.ev&&o.d.slice(0,2).includes(did)))return;t.d[i]=did;t.num=t.num||{};if(p.num)t.num[did]=p.num;t.pd[i]=null;c++});if(!t.pd.some(Boolean))delete t.pd});return c}
/* Non Official League: a driver a team entered by name before the event was an NOL event (still "license pending") becomes a guest driver, so every registered driver can be used in the results */
function nolGuests(){let c=0;S.tm.forEach(t=>{const e=S.ev.find(x=>x.id==t.ev);if(!isNol(e)||!t.pd)return;
t.pd.forEach((p,i)=>{if(!p||t.d[i])return;if(S.dr.some(x=>!x.g&&normNm(x.name)==normNm(p.n)))return;/* a licensed driver with this name exists: linkPd links it when possible */
const g={did:newGid(),name:p.n,wa:p.wa||'',g:1,ev:t.ev};S.dr.push(g);t.d[i]=g.did;t.num=t.num||{};if(p.num)t.num[g.did]=p.num;t.pd[i]=null;c++});
if(!t.pd.some(Boolean))delete t.pd});return c}
function setPm(id,on){if(!!TF.pm[id]==on)return;TF.pm[id]=on;if(on){$('#'+id).value='';$('#q_'+id).value=''}else{$('#pn_'+id).value='';$('#pw_'+id).value='';$('#pb_'+id).innerHTML=''}pfAll()}
const GST_HINT='Guest driver: no license needed. The driver can be used in race results and standings right away.';
function pdIn(id){const m=S.dr.filter(d=>!d.g&&normNm(d.name)==normNm($('#pn_'+id).value)),b=$('#pb_'+id);b.innerHTML=m.length==1?'&#10003; This driver is already licensed (DID '+m[0].did+'). It will be used automatically.':m.length>1?'Several licensed drivers share this name. Pick the driver from the list.':(isNol(TF.e)?GST_HINT:'')}
function pdAuto(id){const m=S.dr.filter(d=>!d.g&&normNm(d.name)==normNm($('#pn_'+id).value));if(m.length!=1)return;const did=m[0].did;if(![...$('#'+id).options].some(o=>o.value==did)){$('#pb_'+id).innerHTML='This licensed driver is not available here (already used in this form or as a regular driver in another team).';return}TF.pm[id]=false;$('#pn_'+id).value='';$('#pw_'+id).value='';pickD(id,did)}
function teamForm(e,t){TF={e,t:t||null,prev:{},dflt:{},pm:{},gd:{},sl:SLX(e)};const x=t||{},V=k=>esc(x[k]||'');
return`<div class=f><label>Team name</label><input id=tn value="${V('name')}">${e.soc?`<label>Team social account</label><input id=ts value="${V('soc')}">`:''}<label>Team Principal name</label><input id=tp value="${V('tp')}"><label>Team Principal WhatsApp</label><input id=tpw inputmode=tel placeholder="0812-3456-7890" value="${V('tpw')}"><label>Team Owner name</label><input id=ow value="${V('ow')}"><label>Team Owner WhatsApp</label><input id=oww inputmode=tel placeholder="0812-3456-7890" value="${V('oww')}">${colorField('tcl','Main Color',x.col||'#e10600')}${colorField('tcl2','Second Color',x.col2||'#ffffff')}${ADMIN?colorField('ttx','Team & driver text color',x.tx||x.col||'#e10600'):''}${TF.sl.map(([id,l])=>`<label>${l}${id[0]=='r'?' (optional)':''}</label><div class=pk id=sl_${id}><div class=seg><button type=button data-m=lic onclick="setPm('${id}',false)">Registered Driver</button><button type=button data-m=new onclick="setPm('${id}',true)">${isNol(e)?'Guest Driver':'Not Registered Driver'}</button></div><div id=ls_${id} class=pk><input id=q_${id} placeholder="Search Name or DID" oninput=pfAll()><div class=sg id=sg_${id}></div><select id=${id} onchange=pfAll()></select><div class="m dlb" id=lb_${id}></div></div><div id=pdw_${id} class=pk hidden><input id=pn_${id} placeholder="Driver Name (2 to 3 words)" autocomplete=off oninput="pdIn('${id}')" onchange="pdAuto('${id}')"><input id=pw_${id} inputmode=tel placeholder="${isNol(e)?'WhatsApp Number (optional)':'WhatsApp Number, e.g. 0812-3456-7890'}"><div class="m dlb" id=pb_${id}>${isNol(e)?GST_HINT:'Not registered yet. The driver is linked automatically when a license with this exact name is registered.'}</div></div><input id=n_${id} inputmode=numeric maxlength=2 placeholder="Car Number (1-99)"${numOn(e)?'':' hidden'}></div>`).join('')}</div>`}
function pickD(id,did){$('#'+id).value=did;$('#q_'+id).value='';pfAll()}
function pfAll(init){const e=TF.e,cur={};TF.sl.forEach(([id],i)=>{const s=$('#'+id);cur[id]=init?((TF.t&&TF.t.d[i])||''):(s?s.value:'');if(init&&TF.t&&TF.t.pd&&TF.t.pd[i]){const p=TF.t.pd[i];TF.pm[id]=true;$('#pn_'+id).value=p.n||'';$('#pw_'+id).value=p.wa||''}
if(init&&cur[id]&&isGuest(cur[id])){const g=S.dr.find(x=>x.did==cur[id]);TF.pm[id]=true;TF.gd[id]=g.did;$('#pn_'+id).value=g.name||'';$('#pw_'+id).value=g.wa||'';cur[id]=''}});
const taken=new Set(S.tm.filter(t=>t.ev==e.id&&(!TF.t||t.id!=TF.t.id)).flatMap(t=>t.d.slice(0,2)));
TF.sl.forEach(([id],ix)=>{const q=($('#q_'+id).value||'').trim().toLowerCase(),used=new Set(TF.sl.filter(([k])=>k!=id).map(([k])=>cur[k]).filter(Boolean));
const L=S.dr.filter(d=>d.did==cur[id]||(!d.g&&!taken.has(d.did)&&!used.has(d.did)&&(!q||d.name.toLowerCase().includes(q)||d.did.includes(q))));
if(!cur[id]&&/^\d{4}$/.test(q)&&L.length==1)cur[id]=L[0].did;
$('#'+id).innerHTML=opt([['','Select driver']].concat(L.map(d=>[d.did,nmLabel(d)])),cur[id]);
const sg=$('#sg_'+id);if(sg)sg.innerHTML=(q&&!cur[id])?(L.length?L.slice(0,6).map(d=>`<button type=button class=sgb onclick="pickD('${id}','${d.did}')">${esc(nmLabel(d))}${ADMIN?' <span class=m>'+d.did+'</span>':''}</button>`).join(''):'<span class=m>No driver found</span>'):'';
const n=$('#n_'+id),pm=!!TF.pm[id];if(TF.prev[id]!==cur[id]){if(init)n.value=(cur[id]&&TF.t&&TF.t.num&&TF.t.num[cur[id]])||'';TF.prev[id]=cur[id]}if(init&&pm&&TF.t&&TF.t.pd&&TF.t.pd[ix])n.value=TF.t.pd[ix].num||'';if(init&&pm&&TF.gd[id]&&TF.t&&TF.t.num)n.value=TF.t.num[TF.gd[id]]||'';$('#ls_'+id).hidden=pm;$('#pdw_'+id).hidden=!pm;document.querySelectorAll('#sl_'+id+' .seg button').forEach(b=>b.classList.toggle('on',(b.dataset.m=='new')==pm));$('#lb_'+id).innerHTML=cur[id]&&!pm?'&#10003; Licensed driver &middot; DID '+cur[id]:''})}
function saveTeam(admin){const e=TF.e,old=TF.t,v=i=>($('#'+i)||{value:''}).value.trim(),d=SL.map(([id],i)=>$('#'+id)?$('#'+id).value:((old&&old.d[i])||'')),num={},er=m=>{say(m);return false};
if(!v('tn')||!v('tp')||!v('ow'))return er('Fill in team name, Team Principal and Team Owner.');
const w1=normWA(v('tpw')),w2=normWA(v('oww'));if(!w1||!w2)return er('Enter valid WhatsApp numbers for Team Principal and Team Owner.');
const c1=colorVal('tcl'),c2=colorVal('tcl2');if(!c1||!c2)return er('Enter valid hex colors, e.g. #E10600.');
let tx='';if(admin){tx=colorVal('ttx');if(!tx)return er('Enter a valid team text color, e.g. #FFFFFF.');if(tx===c1)tx=''}
const others=S.tm.filter(t=>t.ev==e.id&&(!old||t.id!=old.id)),pd=SL.map(([id],i)=>(!$('#'+id)&&old&&old.pd&&old.pd[i])||null);
const gNew=[],gUp=[],gNames=[],mkG=isNol(e)&&(admin||SYNC!='cloud');
for(const [id,l] of TF.sl){const i=SL.findIndex(z=>z[0]==id);if(!TF.pm[id])continue;const n=$('#pn_'+id).value.trim().replace(/\s+/g,' ');if(!n)continue;
const rw=$('#pw_'+id).value.trim(),w=normWA(rw),k=n.split(' ').length,nl=isNol(e);if(k<2||k>3)return er(l+': driver name must be 2 to 3 words.');if(!w&&(!nl||rw))return er(l+': enter a valid WhatsApp number for the driver'+(nl?' or leave it empty.':'.'));
const m=S.dr.filter(x=>!x.g&&normNm(x.name)==normNm(n));if(m.length>1)return er(l+': several licensed drivers share this name. Pick the driver from the list instead.');
const gOld=nl&&old?S.dr.find(x=>x.g&&x.did==old.d[i]):null;
if(gOld){d[i]=gOld.did;gUp.push([gOld,n,w]);gNames.push([i,normNm(n)])}
else if(m.length==1)d[i]=m[0].did;
else if(nl){gNames.push([i,normNm(n)]);if(mkG){const g={did:newGid(),name:n,wa:w,g:1,ev:e.id};while(gNew.some(z=>z.did==g.did))g.did=newGid();gNew.push(g);d[i]=g.did}else pd[i]={n,wa:w}}
else pd[i]={n,wa:w}}
if(!(d[0]||pd[0])||!(d[1]||pd[1]))return er('Driver 1 and Driver 2 are required.');
const f=d.filter(Boolean);if(new Set(f).size<f.length)return er('A driver cannot be selected twice.');
const pn=pd.filter(Boolean).map(p=>normNm(p.n)).concat(gNames.map(x=>x[1]));if(new Set(pn).size<pn.length)return er('A driver cannot be entered twice.');
if(f.some(x=>others.some(t=>t.d.slice(0,2).includes(x))))return er('Some drivers are already a regular driver in another team.');
if(pd.slice(0,2).some(p=>p&&others.some(t=>(t.pd||[]).slice(0,2).some(q=>q&&normNm(q.n)==normNm(p.n)))))return er('A driver you entered is already a regular driver in another team.');
if(gNames.some(([i,gn])=>i<2&&others.some(t=>t.d.slice(0,2).some(x=>isGuest(x)&&normNm(dn(x))==gn))))return er('A driver you entered is already a regular driver in another team.');
if(others.some(t=>t.name.toLowerCase()==v('tn').toLowerCase()))return er('Team name is already taken.');
const usedBy=(dd)=>new Set(others.flatMap(t=>[...Object.entries(t.num||{}).filter(([k])=>k!=dd).map(([k,v])=>v),...(t.pd||[]).filter(Boolean).map(p=>p.num).filter(Boolean)]));const mine=new Set();
if(numOn(e))for(const [id,l] of TF.sl){const i=SL.findIndex(z=>z[0]==id),dd=d[i],val=$('#n_'+id).value.trim();if(!dd&&!pd[i])continue;
if(!/^\d{1,2}$/.test(val)||+val<1)return er('Car Number (1-99) is required for '+l+'.');if(usedBy(dd).has(String(+val))||mine.has(String(+val)))return er('Car Number '+(+val)+' is already taken.');mine.add(String(+val));if(dd)num[dd]=String(+val);else pd[i].num=String(+val)}
else if(old&&old.num)d.forEach(x=>{if(x&&old.num[x])num[x]=old.num[x]});
SL.forEach(([id],i)=>{if(!$('#'+id)&&d[i]&&old&&old.num&&old.num[d[i]])num[d[i]]=old.num[d[i]]});
if(!admin){if(!isOpen(e))return er('Registration is closed.');if(!old&&isFull(e))return er('Team slots are full.')}
const o={id:old?old.id:uid(),ev:e.id,name:v('tn'),soc:v('ts'),tp:v('tp'),tpw:w1,ow:v('ow'),oww:w2,col:c1,col2:c2,d,num,pd:pd.some(Boolean)?pd:undefined};if(admin){o.tx=tx;delete o.dtx;if(old)delete old.dtx}
if(!admin&&!old&&SYNC=='cloud')return sendReg('team',o).then(async m=>{await load();if(m){say(m);return false}return true});
gNew.forEach(g=>S.dr.push(g));gUp.forEach(([g,n,w])=>{g.name=n;g.wa=w});
if(old){if(admin){const lv=old.d.filter(x=>x&&!d.includes(x));if(lv.length)freezeTm(e,old.id,lv)}Object.assign(old,o)}else S.tm.push(o);save();return true}

/* tyre stock: 1 tyre per calendar race, set separately for Qualifying (q) and Race (r) */
const calN=e=>+e.cal||10;
const defAl=(n,cs)=>{cs=cs&&cs.length?cs:TC_DEF;const dry=cs.filter(c=>c!='Inter'&&c!='Wet'),use=dry.length?dry:cs,h=Math.floor(n/use.length),o={};cs.forEach(c=>o[c]=0);use.forEach((c,i)=>o[c]=i?h:n-(use.length-1)*h);return o};
const alloc=e=>({q:e.tq||defAl(calN(e),tcOf(e)),r:e.tr||defAl(calN(e),tcOf(e))});
const extra=(e,d,k,c)=>((((e.ty||{})[d]||{})[k]||{})[c])||0;
const tyHid=(e,d)=>!!((e.th||{})[d]);
const tyLim=(e,k,c)=>alloc(e)[k][c]||0;
const tyTot=(e,d,k,c)=>tyLim(e,k,c)+extra(e,d,k,c);
const qMode=(e,r)=>r.qm||e.qm||'one';
function tyUsed(e,d){const u={q:{},r:{}};tcOf(e).forEach(c=>{u.q[c]=0;u.r[c]=0});
S.rc.filter(r=>r.ev==e.id).forEach(r=>{const f=r.fe.find(x=>x.did==d);if(f&&f.tyre in u.r)u.r[f.tyre]++;
const ts=r.q.map(s=>s.find(x=>x.did==d)).filter(Boolean).map(x=>x.tyre).filter(t=>t in u.q);
if(qMode(e,r)=='each')ts.forEach(t=>u.q[t]++);else if(ts.length)u.q[ts[ts.length-1]]++});return u}
const RSL=4,rsSlot=(e,x,r,s)=>{const tid=x.rt||tmR(e,x.did,r,s).id||'',t=evT(e).find(z=>z.id==tid)||{},d=t.d||[],n=+x.rn||(d[2]==x.did?1:d[3]==x.did?2:0);return tid+'|'+(n||'u'+x.did)},
rsKeys=(e,r,skip)=>{const k=new Set();['sp','fe'].forEach(s=>{if(skip&&skip==s)return;(r[s]||[]).forEach(x=>{if(x.rs&&x.did)k.add(rsSlot(e,x,r,s))})});return k},
rsCount=(e,skipRid)=>{const c={};S.rc.filter(r=>r.ev==e.id&&r.id!=skipRid).forEach(r=>rsKeys(e,r).forEach(k=>c[k]=(c[k]||0)+1));return c};
function tyCheck(e,dids,k){for(const d of dids){const u=tyUsed(e,d);for(const c of tcOf(e))if(u[k][c]>tyTot(e,d,k,c))return dn(d)+' has no '+c+' tyres left for '+(k=='q'?'Qualifying':'Race')+'. Add supply in the Tyres tab.'}return''}

/* FLIP move animation, driven frame by frame: items slide from the old spot to the new one,
   the moved item is lifted and highlighted, and the screen follows the moved item.
   o.map(newIndex)->oldIndex (optional), o.key (data-fk of the moved item) or o.idx (its new index) */
function flipMove(sel,fn,o){o=o||{};const de=document.documentElement,app=document.getElementById('app'),y0=scrollY,h0=app?app.offsetHeight:0;
const els=[...document.querySelectorAll(sel)],tops=els.map(e=>e.getBoundingClientRect().top+y0),ks=els.map(e=>e.dataset.fk);
de.style.scrollBehavior='auto';if(app)app.style.minHeight=h0+'px';
fn();
scrollTo(0,y0);
const nw=[...document.querySelectorAll(sel)];let mv=null,mdy=0;const mov=[];
nw.forEach((e,i)=>{const oi=o.map?o.map(i):ks.indexOf(e.dataset.fk);if(oi==null||oi<0||oi>=tops.length)return;const isM=o.key!=null?e.dataset.fk===o.key:i===o.idx;const dy=tops[oi]-(e.getBoundingClientRect().top+y0);if(isM){mv=e;mdy=dy}if(Math.abs(dy)>=1)mov.push([e,dy,isM])});
const fin=()=>{de.style.scrollBehavior='';if(app)app.style.minHeight='';mov.forEach(([e])=>{e.style.transform='';e.style.position='';e.style.zIndex='';e.style.willChange=''})};
if(!mv){fin();return}
mv.classList.remove('mvd');void mv.offsetWidth;mv.classList.add('mvd');
const vis=mv.getBoundingClientRect(),want=mdy!==0&&vis.top+mdy>=60&&vis.top+mdy<innerHeight-vis.height-20;
/* the moved item starts where it was; the page scrolls by the same distance it travels so it stays put on screen */
const maxS=Math.max(0,de.scrollHeight-innerHeight),target=Math.min(maxS,Math.max(0,y0-mdy)),
sd=(want||true)?target-y0:0;
if(!mov.length){fin();return}
mov.forEach(([e,dy,isM])=>{e.style.position='relative';e.style.zIndex=isM?3:1;e.style.willChange='transform';e.style.transform='translateY('+dy+'px)'});
const D=Math.min(900,420+Math.abs(mdy)*.35),t0=performance.now(),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
(function step(now){const t=Math.min(1,(now-t0)/D),k=ease(t);mov.forEach(([e,dy])=>{e.style.transform='translateY('+(dy*(1-k)).toFixed(2)+'px)'});scrollTo(0,y0+sd*k);if(t<1)requestAnimationFrame(step);else fin()})(t0);
}
