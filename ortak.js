// ekran yönü (Efe Mert, 26.12.2026): 27.12.2026: bütün sayfalar telefonla birlikte döner. "Ekran dönmesi" tuşu olduğu yönde sabitler, seçim her sayfada hatırlanır (dk-tel-yon)
const YON=(()=>{const o=screen.orientation,olur=!!(o&&o.lock)&&matchMedia('(pointer:coarse)').matches,app=matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches&&!document.fullscreenElement;
 let is='any';try{is=localStorage.getItem('dk-tel-yon')||'any'}catch(e){}
 const kur=async()=>{if(!olur)return false;try{await o.lock(is);return true}catch(e){return false}};
 // telefon kilidi yalnız tam ekranda kabul ediyorsa ilk dokunuşta tam ekrana geçilir
 const tam=async()=>{const e=document.documentElement;if(!document.fullscreenElement&&e.requestFullscreen)try{await e.requestFullscreen()}catch(x){}return kur()};
 const sec=async y=>{is=y;try{localStorage.setItem('dk-tel-yon',y)}catch(e){}return await kur()||tam()};
 if(olur){kur().then(k=>{if(!k&&app)addEventListener('pointerup',tam,{once:true})});addEventListener('pageshow',e=>{if(e.persisted){try{is=localStorage.getItem('dk-tel-yon')||'any'}catch(x){}kur()}})}
 return{app:olur&&app,kur,sec,doner:()=>is=='any'}})();
// uygulamadan çıkış (Efe Mert, 26.12.2026): Android sayfanın uygulamayı kapatmasına yalnız geri geçmişi boşsa izin verir. Simgeden açılınca sayfalar geçmiş biriktirmeden değişir; telefonun geri tuşu oyundan menüye döndürür, menüde uygulamayı kapatır
window.GIT=u=>{location.href=u};
(()=>{const m=document.querySelector('link[rel=manifest]'),uyg=matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches&&!document.fullscreenElement;if(!m||!uyg||!window.CloseWatcher||!matchMedia('(pointer:coarse)').matches)return;
 const kok=new URL('./',m.href).href;window.GIT=u=>location.replace(u);
 addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||a.target||a.hasAttribute('download')||!a.href.startsWith(kok)||a.getAttribute('href')[0]=='#')return;e.preventDefault();GIT(a.href)});
 if(location.pathname.replace(/index\.html$/,'')!=new URL(kok).pathname)try{new CloseWatcher().onclose=()=>GIT(kok)}catch(x){}})();
// kendiliğinden güncelleme (Efe Mert, 26.12.2026): sayfa açılınca ve uygulama öne gelince surum.json'a bakar, yenisi varsa sayfayı tazeler. Oyunun ortasında tazelemez; menüye dönünce tazeler
(()=>{const SURUM='dekadas-47',m=document.querySelector('link[rel=manifest]');if(!m||!/^http/.test(location.protocol))return;const kok=new URL('./',m.href).href;let dokundu=false,son=0;
 addEventListener('pointerdown',()=>dokundu=true,true);addEventListener('keydown',()=>dokundu=true,true);
 const bak=async()=>{if(Date.now()-son<4000)return;son=Date.now();try{const r=await fetch(kok+'surum.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const y=(await r.json()).s;if(!y||y==SURUM)return;
  const menu=!!document.getElementById('kolay');if(!menu&&dokundu)return;
  // yeni dosyalar henüz gelmediyse sürekli tazelemesin: aynı sürüm için dakikada bir
  const e=(sessionStorage.getItem('dk-taze')||'').split('|');if(e[0]==y&&Date.now()-e[1]<60000)return;sessionStorage.setItem('dk-taze',y+'|'+Date.now());
  await Promise.all([location.href.split('#')[0],kok+'ortak.js',kok+'ortak.css'].map(a=>fetch(a,{cache:'reload'}).catch(()=>0)));try{(await navigator.serviceWorker?.getRegistration())?.update()}catch(x){}
  if(menu||!dokundu)location.reload()}catch(x){}};
 // kurulumun ikinci aşaması: kalan dosyalar arkadan iner (sw-temel.js)
 const sw=navigator.serviceWorker;if(sw){const de=()=>sw.getRegistration(kok).then(r=>r?.active?.postMessage('tamamla')).catch(()=>{});sw.addEventListener('controllerchange',de);addEventListener('load',()=>setTimeout(de,1500))}
 bak();document.addEventListener('visibilitychange',()=>{if(!document.hidden)bak()});addEventListener('pageshow',e=>{if(e.persisted){son=0;bak()}});addEventListener('online',bak)})();
// kolay oyunların ortak parçaları: resim, ses, en iyi skor, başlangıç/bitiş kartı, tuval
const O=(()=>{
 const oku=k=>{try{return localStorage.getItem('dk-'+k)}catch{return null}},yaz=(k,v)=>{try{localStorage.setItem('dk-'+k,v)}catch{}};
 let ac=null,sessiz=oku('sessiz')=='1';
 const cal=(f,s=.12,tip='triangle',g=.16,son=f,gec=0)=>{if(sessiz||!ac)return;const t=ac.currentTime+gec,o=ac.createOscillator(),v=ac.createGain();o.type=tip;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(son,t+s);v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.001,t+s);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+s)};
 const S={al:(n=0)=>cal(520+n*45,.12,'triangle',.16,760+n*45),bonus:()=>[660,880,1180].forEach((f,i)=>cal(f,.16,'triangle',.15,f,i*.07)),aci:()=>cal(240,.35,'sawtooth',.13,80),zipla:()=>cal(300,.16,'sine',.18,620),cevir:()=>cal(420,.06,'sine',.12,520),bitti:()=>[523,659,784,1046].forEach((f,i)=>cal(f,.24,'triangle',.15,f,i*.12))};
 const uyan=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!='running')ac.resume()}catch{}};
 addEventListener('pointerup',uyan);addEventListener('keydown',uyan);
 const SV=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`,HOP='<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/>';
 const ust=document.createElement('div');ust.id='ust';ust.innerHTML=`<a class="dugme" href="../">${SV('<path d="M15 5l-7 7 7 7"/>')}<span class="uz">Ana menü</span><span class="ks">Menü</span></a><div id="bilgi" hidden></div><button type="button" id="dur" aria-label="Duraklat" hidden></button><button type="button" id="ses"></button>`;document.body.append(ust);
 const sb=ust.querySelector('#ses'),sg=()=>{sb.innerHTML=SV(HOP+(sessiz?'<path d="M16 9.500l5 5M21 9.500l-5 5"/>':'<path d="M15.500 9a4 4 0 010 6M18 6.500a8 8 0 010 11"/>'));sb.setAttribute('aria-label',sessiz?'Sesi aç':'Sesi kapat')};sg();sb.onclick=()=>{sessiz=!sessiz;yaz('sessiz',sessiz?1:0);sg();sb.blur()};
 const bilgi=ust.querySelector('#bilgi'),KALP='<path d="M12 20S3.500 14.800 3.500 9A4.600 4.600 0 0112 6.700 4.600 4.600 0 0120.500 9C20.500 14.800 12 20 12 20z"';
 const can=(n,t=3)=>`<span class="can" role="img" aria-label="${n} can">${Array.from({length:t},(_,i)=>`<svg viewBox="0 0 24 24" class="${i<n?'':'yok'}">${KALP} fill="#ff5b7d"/></svg>`).join('')}</span>`;
 // duraklat (Efe Mert, 26.12.2026): oyun sürerken görünür; başka uygulamaya geçince kendiliğinden durur; tuvalli oyun 3-2-1 ile sürer
 let dur=false,basladi=false,ciz0=false;const db=ust.querySelector('#dur'),el=i=>document.getElementById(i);db.innerHTML=SV('<path d="M8.500 5v14M15.500 5v14" stroke-width="4"/>');
 const oynuyor=()=>basladi&&!el('perde')&&!el('say'),dg=()=>{db.hidden=!oynuyor();document.body.classList.toggle('oyn',oynuyor())};
 const durdur=()=>{if(!basladi||el('perde'))return;kart('<h1>Duraklatıldı</h1><p>Hazır olunca kaldığın yerden devam et.</p>',[['Devam et',devam],['Ana menüye dön','../']]);el('perde').className='dur';dur=true};
 const devam=()=>{if(!document.querySelector('canvas')){dur=false;return}dur=true;const s=document.createElement('div');s.id='say';let n=3;s.textContent=n;document.body.append(s);const z=setInterval(()=>{if(!s.isConnected)return clearInterval(z);S.cevir();if(--n)s.textContent=n;else{clearInterval(z);s.remove();dur=false}},600)};
 db.onclick=()=>{db.blur();durdur()};new MutationObserver(dg).observe(document.body,{childList:true});document.addEventListener('visibilitychange',()=>{if(document.hidden)durdur()});
 addEventListener('keydown',e=>{const p=e.key=='Escape'||e.key=='p'||e.key=='P';if(dur){e.stopImmediatePropagation();if(p&&!e.repeat)document.querySelector('#perde.dur .tus button')?.click()}else if(p&&!e.repeat&&oynuyor())durdur()},true);
 const kart=(h,tuslar)=>{basladi=true;dur=false;el('say')?.remove();document.getElementById('perde')?.remove();const p=document.createElement('div');p.id='perde';p.innerHTML=`<div id="kart" role="dialog" aria-modal="true">${h}<div class="tus"></div></div>`;const t=p.querySelector('.tus');tuslar.forEach(([y,f],i)=>{const b=document.createElement(typeof f=='string'?'a':'button');b.textContent=y;b.className='dugme'+(i&&typeof f=='string'?' ikinci':'');if(typeof f=='string')b.href=f;else b.onclick=()=>{uyan();p.remove();f()};t.append(b)});document.body.append(p);t.firstChild.focus({preventScroll:true})};
 return{S,durdu:()=>dur,oku,yaz,can,kart,bilgi:h=>{bilgi.hidden=!h;if(bilgi.son!==h)bilgi.innerHTML=bilgi.son=h},
  // büyük olan iyi (az=false) ya da küçük olan iyi (az=true); yeni rekorsa rekor:true
  enIyi(k,v,az=false){const e=oku(k),n=e===null?null:+e,r=n===null||(az?v<n:v>n);if(r)yaz(k,v);return{rekor:r&&n!==null,ilk:n===null,en:r?v:n}},
  resimler:l=>Promise.all(l.map(a=>new Promise(r=>{const i=new Image;i.onload=()=>r([a,i]);i.onerror=()=>r([a,i]);i.src=`../resim/${a}.webp`}))).then(Object.fromEntries),
  tuval(ciz){const c=document.createElement('canvas'),x=c.getContext('2d'),T={c,x,W:0,H:0};document.body.prepend(c);const b=()=>{const d=Math.min(devicePixelRatio||1,2);T.W=innerWidth;T.H=innerHeight;c.width=T.W*d;c.height=T.H*d;x.setTransform(d,0,0,d,0,0);x.imageSmoothingQuality='high';ciz0=true};b();addEventListener('resize',b);let o=performance.now();const f=t=>{const dt=Math.min(.05,Math.max(0,(t-o)/1000));o=t;if(!dur||ciz0){ciz0=false;ciz(dur?0:dt,t/1000)}requestAnimationFrame(f)};requestAnimationFrame(f);return T},
  // resmi alanı kaplayacak şekilde çiz, alta yaslı
  kapla(x,i,W,H){const k=Math.max(W/i.width,H/i.height),w=i.width*k,h=i.height*k;x.drawImage(i,(W-w)/2,H-h,w,h)},
  bayrak(x,i,W,ust){const w=Math.max(W,620),h=w*i.height/i.width;x.drawImage(i,(W-w)/2,ust,w,h)},
  yazi(x,s,X,Y,b,r='#fff'){x.font=`800 ${b}px 'Baloo 2',Nunito,sans-serif`;x.textAlign='center';x.lineJoin='round';x.lineWidth=b*.22;x.strokeStyle='#3b1645';x.strokeText(s,X,Y);x.fillStyle=r;x.fillText(s,X,Y)}}
})();
// oynanma sayacı (Efe Mert, 26.12.2026): yalnız gün + oyun başına bir sayı artar, kişiyle ilgili hiçbir şey yazılmaz. Sonuç: oyun/sayac/
const SAY=k=>{try{if(location.hostname!='burritosdekadas.github.io'||navigator.webdriver||/Headless/.test(navigator.userAgent))return;const y='projects/game-de-kadas/databases/(default)/documents';fetch(`https://firestore.googleapis.com/v1/${y}:commit?key=AIzaSyAe6c2fjTVy7f4jXItfHIMHcWFE3HY2HlY`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({writes:[{update:{name:`${y}/sayac/${new Date().toLocaleDateString('sv')}_${k}`,fields:{}},updateMask:{fieldPaths:[]},updateTransforms:[{fieldPath:'n',increment:{integerValue:'1'}}]}]}),keepalive:true}).catch(()=>{})}catch{}};
// Büyük De Kadas Ligi: bütün oyuncuların ortak sıralaması (Google Firestore, yalnız fetch). yap.ps1 bunu ortak.js'nin sonuna ekler
// PROJE ve ANAHTAR boşsa lig görünmez; deneme sayfasında DENEME=true olur ve örnek oyuncularla yalnız bu telefonda çalışır
const L=(()=>{
 const PROJE='game-de-kadas',ANAHTAR='AIzaSyAe6c2fjTVy7f4jXItfHIMHcWFE3HY2HlY',DENEME=false;
 const OY=[{k:'ucan',ad:'Uçan Burrito',b:'puan',y:'ucan-burrito',i:'ucan-tek'},{k:'macera',ad:'De Kadas Macerası',b:'puan',y:'telefon',i:'yuz-efe'},{k:'yagmur',ad:'Yakala Sofie',b:'puan',y:'burrito-yagmuru',i:'yuz-sofie'},{k:'dobbie',ad:'Koş Dobbie',b:'puan',y:'kos-dobbie',i:'yuz-dobbie'},{k:'bilgi',ad:'Menü Ustası',b:'puan',y:'menu-ustasi',i:'yuz-marti'},{k:'usta',ad:'Burrito Ustası',b:'puan',y:'burrito-ustasi',i:'burrito'},
  {k:'gizli',ad:'Gizli Eşyalar',az:1,b:'süre',y:'gizli-esyalar',i:'gizli-1',alt:[['gizli0','Pazar'],['gizli1','Mutfak'],['gizli2','Sunak'],['gizli3','Fiesta']]},{k:'esini',ad:'Eşini Bul',az:1,b:'hamle',y:'esini-bul',i:'kurukafa',alt:[['esini12','12 kart'],['esini20','20 kart'],['esini28','28 kart']]}];
 const ALAN=OY.flatMap(o=>o.alt?o.alt.map(a=>a[0]):[o.k]),YON=k=>/^(gizli|esini)/.test(k),
  // indirim yalnız zor bölümlerde (Efe Mert, 27.12.2026): Gizli Eşyalar'da Fiesta, Eşini Bul'da 28 kart; tek bölümlü oyunlar zaten gittikçe zorlaşır
  IND=k=>!/^(gizli[0-2]|esini(12|20))$/.test(k);
 // kabul edilen aralık; firestore.rules ile aynı olmalı
 const SINIR={ucan:[1,2000],yagmur:[1,12000],dobbie:[1,20000],bilgi:[1,20000],usta:[1,50000],macera:[1,20000],gustavo:[1,20000],gizli0:[4,3600],gizli1:[4,3600],gizli2:[4,3600],gizli3:[12,7200],esini12:[6,500],esini20:[10,500],esini28:[14,500]};
 const kay=()=>{const r={};for(const k of ALAN){const v=parseInt(O.oku(k),10),s=SINIR[k];if(v>=s[0]&&v<=s[1])r[k]=v}return r};
 // aylık lig (Efe Mert, 27.12.2026): ay Türkiye saatiyle değişir ('2026-12'); firestore.rules ile aynı hesap
 // indirim yılbaşından sonra başlar (Efe Mert, 27.12.2026): Aralık 2026 ile Ocak 2027 tek dönemdir, birinciler 31 Ocak gecesi açıklanır, kodlar şubatta geçer
 const AR='2027-01',ay=()=>{const h=new Date(Date.now()+108e5).toISOString().slice(0,7);return h<AR?AR:h},onceki=h=>{if(h==AR)return'2026-11';const [y,m]=h.split('-').map(Number);return m>1?y+'-'+String(m-1).padStart(2,'0'):y-1+'-12'},kalan=()=>{const [y,m]=ay().split('-').map(Number);return Date.UTC(y,m,1)-108e5-Date.now()},ayAd=h=>'Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split(' ')[h.slice(5)-1]+' '+h.slice(0,4),son=h=>{const [y,m]=h.split('-').map(Number);return new Date(Date.UTC(y,m,0)).getUTCDate()+' '+ayAd(h).split(' ')[0]};
 // indirim kodu: oyuncunun telefonunda durur, sunucuya yalnız özeti (k) yazılır; kodu başkası sıralamadan çıkaramaz
 const kodlar=()=>{try{const j=JSON.parse(O.oku('lig-kod'))||{};if(!j[AR]&&j['2026-12'])j[AR]=j['2026-12'];return j}catch{return{}}},kodu=h=>{const j=kodlar();if(!j[h]){j[h]=[...crypto.getRandomValues(new Uint8Array(8))].map(b=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b&31]).join('');for(const q of Object.keys(j).sort().slice(0,-3))delete j[q];O.yaz('lig-kod',JSON.stringify(j))}return j[h]};
 const ozet=async(id,kd)=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(id+':'+kd)))].map(b=>b.toString(16).padStart(2,'0')).join('');
 // her oyunun kodu ayrıdır: 8 harf oyuncunun, son harf oyunun
 const HARF={ucan:'A',macera:'B',yagmur:'C',dobbie:'D',bilgi:'E',usta:'F',gizli3:'G',esini28:'H',gustavo:'J'},kodYaz=(kd,a)=>kd.slice(0,4)+'-'+kd.slice(4)+'-'+HARF[a];
 // ilk dönem: o ana kadarki bütün rekorlar da Ocak 2027'ye sayılır
 const ARS=Date.UTC(2027,0,31,21),enk=(r,b)=>{for(const k in b)if(!r[k]||(YON(k)?b[k]<r[k]:b[k]>r[k]))r[k]=b[k];return r};
 const hkay=()=>{let j;try{j=JSON.parse(O.oku('ay')||'0')}catch{}const r={};if(j&&j.h==ay())for(const k of ALAN){const v=j.r[k],s=SINIR[k];if(v>=s[0]&&v<=s[1])r[k]=v}return ay()==AR?enk(r,kay()):r};
 const hyaz=(k,v)=>{const s=SINIR[k];v=Math.round(v);if(!s||!(v>=s[0]&&v<=s[1]))return;const r=hkay();if(!r[k]||(YON(k)?v<r[k]:v>r[k])){r[k]=v;O.yaz('ay',JSON.stringify({h:ay(),r}))}};
 // eski toplam lig puanı: listede gösterilmez, kurallar istediği için kayda yazılır (Efe Mert 26.12.2026: her oyunun ligi ayrı)
 const iyi=(v,o)=>v?Math.floor(1000*v/(v+o)):0,es=(v,c)=>v?Math.min(c,Math.floor(c*1.6*({600:6,800:10,1000:14})[c]/v)):0,gz=v=>v?Math.floor(333*60/(60+v)):0;
 const lp=r=>({ucan:iyi(r.ucan,25),yagmur:iyi(r.yagmur,800),dobbie:iyi(r.dobbie,300),gizli:gz(r.gizli0)+gz(r.gizli1)+gz(r.gizli2),esini:Math.max(es(r.esini12,600),es(r.esini20,800),es(r.esini28,1000))});
 const top=r=>Object.values(lp(r)).reduce((a,b)=>a+b,0);
 const goster=(k,v)=>/^gizli/.test(k)?(v>59?(v/60|0)+' dk '+v%60+' sn':v+' sn'):/^esini/.test(k)?v+' hamle':v+'';
 const tamAd=k=>{for(const o of OY){if(o.k==k)return o.ad;const a=o.alt?.find(q=>q[0]==k);if(a)return o.ad+' '+a[1]}return''};
 // ülke: telefonun kendi bayrak simgeleri; Windows bayrak yerine iki harf gösterir
 const UK='AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI KH CM CA CV CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KP KR XK KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG MK NO OM PK PW PS PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW'.split(' ');
 const dn=(()=>{try{return new Intl.DisplayNames([DIL.d],{type:'region'})}catch{return null}})(),uad=k=>k=='TR'?DIL.en?'Türkiye (Turkey)':'Türkiye':dn?.of(k)||k,ulkeler=()=>['TR',...UK.sort((a,b)=>uad(a).localeCompare(uad(b),DIL.d))].map(k=>[k,uad(k)]);
 const bayrak=k=>/^[A-Z]{2}$/.test(k||'')?String.fromCodePoint(...[...k].map(c=>127397+c.charCodeAt(0))):'';
 const ulke=()=>O.oku('lig-ulke')||'TR';
 // rütbeler: sıraya göre [son sıra, çoğul, tekil, resim]
 const RUT=[[10,'Burrito Kralları','Burrito Kralı','burrito'],[100,'Meksika Âşıkları','Meksika Âşığı','kaktus-1'],[200,'Taco Ustaları','Taco Ustası','taco'],[500,'Acı Biber Çetesi','Acı Biber','biber'],[1000,'Avokado Tayfası','Avokado Tayfası','avokado'],[1e9,'Çaylak Domatesler','Çaylak Domates','domates']];
 const rut=s=>RUT.findIndex(q=>s<=q[0]),rutAra=i=>{const a=i?RUT[i-1][0]+1:1;return RUT[i][0]>1e8?a+' ve sonrası':a+' - '+RUT[i][0]};
 // takma ad
 const duz=a=>a.toLocaleLowerCase('tr').replace(/[çğışöüâî]/g,h=>'cgisouai'['çğışöüâî'.indexOf(h)]),adk=a=>duz(a).replace(/[^a-z0-9]/g,''),
  // aynı kişi tek satır (Efe Mert, 27.12.2026): "Ali", "Ali 2", "Ali3" aynı kişi sayılır; her oyunda yalnız en iyi puanı görünür
  kok=a=>{const q=adk(a),z=q.replace(/\d+$/,'');return z.length>2?z:q},
  // adların ilk harfi büyük (Efe Mert, 27.12.2026)
  guz=(a,u)=>a.replace(/(^|[\s._-])(\p{L})/gu,(m,b,h)=>b+h.toLocaleUpperCase(u=='TR'?'tr':'en')),
  grupla=l=>{const m=new Map;for(const q of [...l].sort((a,b)=>(a.t||0)-(b.t||0))){const g=kok(q.ad),e=m.get(g),b={id:q.id,k:q.k};if(e){enk(e.r,q.r);e.kim.push(b);Object.assign(e,{ad:q.ad,u:q.u,id:q.id,k:q.k})}else m.set(g,{...q,r:{...q.r},kim:[b]})}const y=[...m.values()];for(const e of y){if(e.kim.length>1)e.ad=e.ad.replace(/[\s._-]*\d+$/,'')||e.ad;if(ad()&&e.kim.some(x=>x.id==uid))e.id=uid}return y};
 const KOTU=['amk','amina','aminak','orospu','siktir','sikis','sikerim','sikeyim','yarrak','yarak','gavat','pezevenk','ibne','kahpe','serefsiz','picin','gotver','fuck','shit','bitch','nigger','hitler'],TEK=['sik','am','got','pic','oc','mal','aq'];
 const adHata=a=>{if(a.length<2||a.length>16)return'Takma ad 2 ile 16 harf arasında olsun.';if(!/^[\p{L}\p{N} ._-]+$/u.test(a)||adk(a).length<2)return'Yalnız harf, rakam, boşluk, nokta ve çizgi kullan.';if(/\d{7}/.test(a.replace(/\D/g,'')))return'Telefon numaranı yazma, bu adı herkes görür.';if(KOTU.some(q=>adk(a).includes(q))||duz(a).split(/[^a-z0-9]+/).some(q=>TEK.includes(q)))return'Bu ad olmaz, başka bir ad seç.';return''};
 // --- internet
 const hata=(m,k)=>Object.assign(new Error(m),{kod:k});
 const ist=async(u,s)=>{const c=new AbortController(),z=setTimeout(()=>c.abort(),9000);let r;try{r=await fetch(u,{...s,signal:c.signal})}catch{throw hata('Lige bağlanılamadı. İnternetini kontrol et.','ag')}finally{clearTimeout(z)}const j=await r.json().catch(()=>null);if(!r.ok)throw hata(r.status==429?'Lig bugün çok kalabalık, yarın yeniden dene.':'Lig şu an cevap vermiyor, biraz sonra yeniden dene.',r.status);return j};
 let jt=null,uid=O.oku('lig-uid');
 const jeton=async()=>{if(jt&&jt.b>Date.now())return jt.t;const y=O.oku('lig-yenile');let j=null;
  if(y)try{const q=await ist('https://securetoken.googleapis.com/v1/token?key='+ANAHTAR,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(y)});j={t:q.id_token,y:q.refresh_token,u:q.user_id,s:q.expires_in}}catch(e){if(e.kod!=400)throw e}
  if(!j){const q=await ist('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key='+ANAHTAR,{method:'POST',headers:{'content-type':'application/json'},body:'{"returnSecureToken":true}'});j={t:q.idToken,y:q.refreshToken,u:q.localId,s:q.expiresIn}}
  O.yaz('lig-yenile',j.y);O.yaz('lig-uid',uid=j.u);jt={t:j.t,b:Date.now()+(+j.s-120)*1000};return j.t};
 const KOK=`projects/${PROJE}/databases/(default)/documents`,FS='https://firestore.googleapis.com/v1/'+KOK;
 const yer=h=>h?'/ay/'+h:'',kol=h=>[{collectionId:h?'oyuncu':'lig'}];
 const gon=async(yol,g,kim)=>ist(FS+yol+'?key='+ANAHTAR,{method:'POST',headers:{'content-type':'application/json',...(kim?{authorization:'Bearer '+await jeton()}:{})},body:JSON.stringify(g)});
 const al=f=>({ad:guz(f.ad?.stringValue||'?',f.u?.stringValue),k:f.k?.stringValue,u:f.u?.stringValue,top:+(f.toplam?.integerValue||0),r:Object.fromEntries(Object.entries(f.r?.mapValue?.fields||{}).map(([k,v])=>[k,+v.integerValue]))});
 const aylar=()=>(O.oku('lig-aylar')||'').split(',').filter(Boolean);
 const NET={
  async liste(alan,n=50,o=0,h=0){const q=await gon(yer(h)+':runQuery',{structuredQuery:{from:kol(h),orderBy:[{field:{fieldPath:'r.'+alan},direction:YON(alan)?'ASCENDING':'DESCENDING'}],offset:o,limit:n}});return q.filter(x=>x.document).map(x=>({id:x.document.name.split('/').pop(),...al(x.document.fields)}))},
  // bir üstteki (ust) ya da bir alttaki oyuncu
  async komsu(k,v,ust,h=0){const c=YON(k)?!ust:ust,q=await gon(yer(h)+':runQuery',{structuredQuery:{from:kol(h),where:{fieldFilter:{field:{fieldPath:'r.'+k},op:c?'GREATER_THAN':'LESS_THAN',value:{integerValue:''+v}}},orderBy:[{field:{fieldPath:'r.'+k},direction:c?'ASCENDING':'DESCENDING'}],limit:1}});const x=q.find(x=>x.document);return x&&{id:x.document.name.split('/').pop(),...al(x.document.fields)}},
  async sira(k,v,h=0){const q=await gon(yer(h)+':runAggregationQuery',{structuredAggregationQuery:{structuredQuery:{from:kol(h),where:{fieldFilter:{field:{fieldPath:'r.'+k},op:YON(k)?'LESS_THAN':'GREATER_THAN',value:{integerValue:''+v}}}},aggregations:[{alias:'n',count:{}}]}});return +q[0].result.aggregateFields.n.integerValue+1},
  async bos(a){return!(await arl()).a.some(q=>q.id!=uid&&kok(q.ad)==kok(a))},
  async yaz(ad,r,u){await jeton();const f={ad:{stringValue:ad},u:{stringValue:u},adk:{stringValue:adk(ad)},toplam:{integerValue:''+top(r)},r:{mapValue:{fields:Object.fromEntries(Object.entries(r).map(([k,v])=>[k,{integerValue:''+v}]))}}};await gon(':commit',{writes:[{update:{name:KOK+'/lig/'+uid,fields:f},updateTransforms:[{fieldPath:'t',setToServerValue:'REQUEST_TIME'}]}]},1)},
  async hyaz(ad,r,u,h){await jeton();const k=await ozet(uid,kodu(h));await gon(':commit',{writes:[{update:{name:KOK+yer(h)+'/oyuncu/'+uid,fields:{ad:{stringValue:ad},u:{stringValue:u},k:{stringValue:k},r:{mapValue:{fields:Object.fromEntries(Object.entries(r).map(([k,v])=>[k,{integerValue:''+v}]))}}}},updateTransforms:[{fieldPath:'t',setToServerValue:'REQUEST_TIME'}]}]},1)},
  async kisi(h){try{return al((await ist(FS+yer(h)+'/oyuncu/'+uid+'?key='+ANAHTAR)).fields)}catch(e){if(e.kod==404)return null;throw e}},
  // indirim kullanıldı kaydı: bir kez yazılır, değişmez ve silinmez
  async kul(h,a,id=uid){try{return Date.parse((await ist(FS+`/kullanim/${h}_${a}_${id}?key=`+ANAHTAR)).fields.t.timestampValue)}catch(e){if(e.kod==404)return 0;throw e}},
  async kulYaz(h,a){await jeton();await gon(':commit',{writes:[{update:{name:KOK+`/kullanim/${h}_${a}_`+uid,fields:{}},currentDocument:{exists:false},updateTransforms:[{fieldPath:'t',setToServerValue:'REQUEST_TIME'}]}]},1)},
  async bsil(){const t=await jeton();await ist(FS+'/bildirim/'+uid+'?key='+ANAHTAR,{method:'DELETE',headers:{authorization:'Bearer '+t}})},
  async sil(){if(O.oku('bildirim'))await bild.kapat();const t=await jeton();for(const h of aylar())await ist(FS+yer(h)+'/oyuncu/'+uid+'?key='+ANAHTAR,{method:'DELETE',headers:{authorization:'Bearer '+t}});await ist(FS+'/lig/'+uid+'?key='+ANAHTAR,{method:'DELETE',headers:{authorization:'Bearer '+t}})}};
 // ilk dönemin listesi: genel ligdeki kayıtlar (dönem bitmeden yazılmışsa) + Aralık ve Ocak kayıtları, oyuncu başına en iyisi
 let arc=null;const arl=()=>{if(arc&&arc.z>Date.now())return arc.p;const cek=async(yol,c)=>(await gon(yol+':runQuery',{structuredQuery:{from:[{collectionId:c}],limit:3000}})).filter(x=>x.document).map(x=>({id:x.document.name.split('/').pop(),t:Date.parse(x.document.fields.t?.timestampValue),...al(x.document.fields)}));
  const p=Promise.all([cek('','lig'),cek(yer('2026-12'),'oyuncu'),cek(yer(AR),'oyuncu')]).then(([a,c,d])=>{const b=[...c,...d];return{a,hep:grupla(a),ar:grupla(b0(a,b))}}),b0=(a,b)=>{const m=new Map;for(const q of [...a.filter(q=>q.t<ARS),...b]){const e=m.get(q.id);if(e){e.k=q.k||e.k;e.t=Math.max(e.t||0,q.t||0);enk(e.r,q.r)}else m.set(q.id,{...q,r:{...q.r}})}return[...m.values()]},c=arc={p,z:Date.now()+2e4};p.catch(()=>{if(arc==c)arc=null});return p};
 // ilk dönem ve tüm zamanlar bu listeden, sonraki aylar sunucudan sıralı gelir
 const tam=h=>!h||h==AR,arsira=async(a,h)=>(await arl())[h?'ar':'hep'].filter(q=>q.r[a]).sort((x,y)=>YON(a)?x.r[a]-y.r[a]:y.r[a]-x.r[a]);
 const AY1={...NET,liste:async(a,n=50,o=0,h=0)=>{if(tam(h))return(await arsira(a,h)).slice(o,o+n);const g=new Set;return(await NET.liste(a,n,o,h)).filter(q=>!g.has(kok(q.ad))&&g.add(kok(q.ad)))},
  komsu:async(k,v,ust,h=0)=>{if(!tam(h))return NET.komsu(k,v,ust,h);const l=(await arsira(k,h)).filter(q=>q.r[k]!=v&&(!ad()||q.id!=uid)&&(q.r[k]>v)==(YON(k)?!ust:ust));return ust?l.pop():l[0]},
  sira:async(k,v,h=0)=>tam(h)?(await arsira(k,h)).filter(q=>(!ad()||q.id!=uid)&&(YON(k)?q.r[k]<v:q.r[k]>v)).length+1:NET.sira(k,v,h),
  kisi:async h=>tam(h)?(await arl())[h?'ar':'hep'].find(q=>q.id==uid)||null:NET.kisi(h),
  yaz:async(...a)=>{await NET.yaz(...a);arc=null},hyaz:async(...a)=>{await NET.hyaz(...a);arc=null},sil:async()=>{await NET.sil();arc=null}};
 // --- deneme: örnek oyuncular, yalnız bu telefonda
 const ORN=[['Örnek Taco',{ucan:31,yagmur:1480,dobbie:410,gizli0:41,gizli1:55,gizli2:48,esini28:27}],['Örnek Biber',{ucan:18,yagmur:1910,dobbie:260,esini20:15}],['Örnek Avokado',{ucan:44,dobbie:520,gizli0:62,esini12:8}],['Örnek Mısır',{yagmur:730,dobbie:190,gizli0:88,gizli1:97}],['Örnek Kaktüs',{ucan:9,yagmur:420,esini12:11}],['Örnek Domates',{ucan:4,dobbie:85}]].map(([ad,r],i)=>({id:'o'+i,ad,u:['MX','TR','DE','IT','US','ES'][i],r,top:top(r)}));
 if(DENEME)for(let i=7;i<=260;i++){const z=((i*7919)%997)/997,w=((i*104729)%991)/991;ORN.push({id:'o'+i,ad:'Örnek '+i,u:UK[(i*37)%UK.length],r:{ucan:1+(z*z*60|0),yagmur:40+(w*w*2400|0),bilgi:20+(z*w*900|0),macera:300+(z*w*8000|0),dobbie:20+(z*900|0),gizli0:35+(w*400|0),gizli1:40+(z*400|0),gizli2:38+(w*420|0),esini12:8+(z*30|0),esini20:13+(w*45|0),esini28:20+(z*70|0)},top:0})}
 const dl=h=>{const b=O.oku(h?'lig-deneme-h'+h:'lig-deneme'),o=!h?ORN:h==ay()?ORN.slice(3,40):ORN.slice(0,30);return b?[...o,JSON.parse(b)]:o};
 const YEREL={async bsil(){},async kul(h,a){return +O.oku('kul-'+h+a)||0},async kulYaz(h,a){O.yaz('kul-'+h+a,Date.now())},async liste(a,n=50,o=0,h=0){return dl(h).filter(q=>q.r[a]).sort((x,y)=>YON(a)?x.r[a]-y.r[a]:y.r[a]-x.r[a]).slice(o,o+n)},async komsu(k,v,ust,h=0){const l=(await YEREL.liste(k,1e9,0,h)).filter(q=>(q.r[k]>v)==(YON(k)?!ust:ust)&&q.r[k]!=v);return ust?l.pop():l[0]},async sira(k,v,h=0){return dl(h).filter(q=>q.r[k]&&(YON(k)?q.r[k]<v:q.r[k]>v)).length+1},async bos(a){return!ORN.some(q=>kok(q.ad)==kok(a))},async yaz(ad,r,u){O.yaz('lig-uid',uid='ben');O.yaz('lig-deneme',JSON.stringify({id:'ben',ad,u,r,top:top(r)}))},async kisi(h){return dl(h).find(q=>q.id=='ben')},async hyaz(ad,r,u,h){O.yaz('lig-deneme-h'+h,JSON.stringify({id:'ben',ad,u,r,k:await ozet('ben',kodu(h)),top:0}))},async sil(){O.yaz('lig-deneme','');O.yaz('lig-deneme-h'+ay(),'')}};
 const acik=DENEME||!!(PROJE&&ANAHTAR),N=DENEME?YEREL:AY1,ad=()=>guz(O.oku('lig-ad')||'',ulke());
 const imza=()=>JSON.stringify([ad(),kay(),ulke()]);
 // değişen rekoru gönderir; internet yoksa bir sonraki açılışta yeniden dener
 let yolda=null;const gonder=()=>yolda||=gonder1().finally(()=>{yolda=null}),gonder1=async()=>{if(!acik||!ad())return;const i=imza();if(O.oku('lig-giden')!=i){await N.yaz(ad(),kay(),ulke());O.yaz('lig-giden',i)}await hgonder()};
 // bu ayın kaydı; telefonun saati yanlışsa kural reddeder, asıl lig bundan etkilenmez
 const hgonder=async()=>{const h=ay(),r=hkay(),i=JSON.stringify([ad(),ulke(),h,r]);if(!Object.keys(r).length||O.oku('lig-giden-h')==i)return;try{await N.hyaz(ad(),r,ulke(),h)}catch(e){if(e.kod!=403)throw e;return}O.yaz('lig-giden-h',i);if(!aylar().includes(''+h))O.yaz('lig-aylar',[...aylar(),h].join())};
 // her telefondan tek kişi (Efe Mert, 27.12.2026): ilk yazılan ad telefona bağlanır, ligden ayrılınca da değişmez
 const isim=()=>ad()||O.oku('lig-isim')||'',benim=async h=>{const r=h?hkay():kay();if(ad()){const g=await N.kisi(h).catch(()=>null);if(g){enk(r,g.r);if(g.kim?.length>1&&g.ad!=ad()){O.yaz('lig-ad',g.ad);O.yaz('lig-isim',g.ad)}}}return r};
 const katil=async(a,u)=>{if(!/^[A-Z]{2}$/.test(u))u='TR';a=a.trim().replace(/\s+/g,' ');const e=isim();if(e&&adk(a)!=adk(e))throw hata(`Bu telefon lige ${e} adıyla kayıtlı. Her telefondan tek kişi katılabilir.`);const h=adHata(a);if(h)throw hata(h);if(!e&&!await N.bos(a))throw hata('Bu ad ligde var. Bu sensen oyunu ilk katıldığın yerden aç, değilsen sonuna sayı eklemeden başka bir ad seç.');a=guz(e||a,u);await N.yaz(a,kay(),u);O.yaz('lig-ad',a);O.yaz('lig-isim',a);navigator.storage?.persist?.().catch(()=>{});O.yaz('lig-ulke',u);O.yaz('lig-giden',imza());await hgonder().catch(()=>{})};
 const ayril=async()=>{const a=ad();await N.sil();O.yaz('lig-isim',a);for(const q of ['lig-ad','lig-giden','lig-giden-h','lig-aylar'])O.yaz(q,'')};
 // dönemin birincileri (Efe Mert, 27.12.2026): kazandığı her oyun için ayrı kod, sonraki ay %10 indirim, bir kez geçer
 const odul1=async()=>{const h=onceki(ay()),kd=kodlar()[h];if(!acik||!ad()||!kd||h<AR)return null;const q=await N.kisi(h);if(!q)return null;const s=await Promise.all(Object.keys(q.r).filter(IND).map(async k=>[k,await N.sira(k,q.r[k],h)])),b=s.filter(x=>x[1]==1).map(x=>x[0]);return b.length?{h,l:b.map(a=>({a,kod:kodYaz(kd,a)}))}:null};
 // kasada kontrol: kod kimin, hangi oyunun, kullanıldı mı, süresi bitti mi
 const dogrula=async g=>{const kd=g.toUpperCase().replace(/[^A-Z0-9]/g,''),a=Object.keys(HARF).find(q=>HARF[q]==kd[8]);if(kd.length!=9||!a)return null;let h=onceki(ay());for(let i=0;i<2&&h>=AR;i++,h=onceki(h)){const l=await N.liste(a,20,0,h);for(const q of l)if(q.r[a]==l[0].r[a]){const g=q.kim||[q];for(const x of g)if(x.k&&x.k==await ozet(x.id,kd.slice(0,8)))return{ad:q.ad,h,a,bitti:!!i,kul:Math.max(...await Promise.all(g.map(y=>N.kul(h,a,y.id))))}}}return null};
 // kazanılan kodlar telefonda saklanır, Bildirimler sayfasında her zaman görünür
 const oduller=()=>{try{return(JSON.parse(O.oku('oduller'))||[]).filter(q=>q.l)}catch{return[]}},sonraki=h=>{const [y,m]=h.split('-').map(Number);return m<12?y+'-'+String(m+1).padStart(2,'0'):y+1+'-01'},gecerli=h=>{const a=sonraki(h),[y,m]=a.split('-').map(Number),[ad,yl]=ayAd(a).split(' ');return{ay:a,yazi:`1 ${ad} - ${new Date(Date.UTC(y,m,0)).getUTCDate()} ${ad} ${yl}`}};
 const odul=async()=>{const q=await odul1();if(q)O.yaz('oduller',JSON.stringify([q,...oduller().filter(x=>x.h!=q.h)].slice(0,3)));return q};
 // kullanıldı bilgisi hep sunucudan sorulur; kullanılmışsa telefonda da saklanır
 const kulOku=(h,a)=>+O.oku('kulb-'+h+a)||0,kulSor=async(h,a)=>{const t=kulOku(h,a)||Math.max(...await Promise.all(((await N.kisi(h))?.kim||[{id:uid}]).map(q=>N.kul(h,a,q.id))));if(t)O.yaz('kulb-'+h+a,t);return t},
  kullan=async(h,a)=>{const t=await kulSor(h,a);if(t)return t;await N.kulYaz(h,a);return await kulSor(h,a)||Date.now()}; // telefon bildirimi (Efe Mert, 27.12.2026): ayın son günü 23.58; adres yalnız gönderen sistemin açabileceği şekilde şifrelenir (OYUN/secim/bildirim)
 const BA='BCOhrTYlocvXy_kmmmgbbhdHJ5UODNckaRfhaUptZscWR6nkhZR3wpHgnuk7CeyGK4WwAyN-2e0JUtvM7ki3MLQ',BR='uxmAcHxl9pQAuWs3L35B1NaB1oDjCbMmc7bBIqqht06rPK2084CsgbywI9wsalTdzS83e7EX4ZPrA2VzveIBgm9wEc0K3adrPr9kb2013LMtOGt_2Yc61CFxvwSExxG16_ztEAZtfUa066qyuIj5T6pNloxXwa_mozeSUPbFG8KvJIjeEdb4xYHnn3mTLB1oi8DQbKQ6r3X581ZaHokY7HBI205lTSmHqogebJcKrxgDT0At6_gA9bAZxewz9IY_5D-qgHtzp1ebYQDoBCb5rukVPBi21yd0kNxC52_vOejIOdfFGGuE0Acj1r4YTW1PWK1Ig_1FUnpxvfIW_UaiTQ',u8=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),yb=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
 const abone=async y=>{const r=await navigator.serviceWorker.getRegistration('../')||await navigator.serviceWorker.register('../sw.js',{scope:'../'});if(y)try{await r.update()}catch{}for(let i=0;i<(y?160:40)&&(!r.active||y&&(r.installing||r.waiting));i++)await new Promise(z=>setTimeout(z,250));return await r.pushManager.getSubscription()||(y?r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(BA)}):null)};
 const bkaydet=async s=>{const i=uid+' '+s.endpoint;if(O.oku('bildirim')==i)return;const a=await crypto.subtle.importKey('jwk',{kty:'RSA',e:'AQAB',n:BR,alg:'RSA-OAEP-256',ext:true},{name:'RSA-OAEP',hash:'SHA-256'},false,['encrypt']),v=new TextEncoder().encode(s.endpoint),p=[];for(let j=0;j<v.length;j+=180)p.push(yb(await crypto.subtle.encrypt({name:'RSA-OAEP'},a,v.slice(j,j+180))));await jeton();await gon(':commit',{writes:[{update:{name:KOK+'/bildirim/'+uid,fields:{d:{stringValue:p.join('.')}}},updateTransforms:[{fieldPath:'t',setToServerValue:'REQUEST_TIME'}]}]},1);O.yaz('bildirim',uid+' '+s.endpoint)};
 const bild={async durum(){const ip=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1;if(!('Notification'in window&&'PushManager'in window&&'serviceWorker'in navigator))return ip?'ios':'yok';if(Notification.permission=='denied')return'engelli';return Notification.permission=='granted'&&O.oku('bildirim')?'acik':'kapali'},
  async ac(){if(await Notification.requestPermission()!='granted')throw hata(Notification.permission=='denied'?'Telefon bildirime izin vermedi.':'İzin sorusu cevapsız kaldı. Tuşa yeniden bas, telefon sorunca İzin ver de.');let s;try{s=await abone(true)}catch{throw hata('Bildirim açılamadı. İnternetini kontrol edip yeniden dene.')}await bkaydet(s)},
  async kapat(){try{await(await abone(false))?.unsubscribe()}catch{}if(O.oku('bildirim'))await N.bsil();O.yaz('bildirim','')},
  // internete gitmeden, telefonun bildirimi gösterip göstermediğini dener
  async dene(){const r=await navigator.serviceWorker.getRegistration('../')||await navigator.serviceWorker.register('../sw.js',{scope:'../'});for(let i=0;i<48&&!r.active;i++)await new Promise(z=>setTimeout(z,250));await r.showNotification(DIL.c('Büyük De Kadas Ligi'),{body:DIL.c('Ayın liderlerinin açıklanmasına 2 dakika kaldı! (Deneme: gerçeği dönemin son günü 23.58’de gelecek.)'),icon:'../ikon-192.png',tag:'deneme',renotify:true,data:'liderler/'});await new Promise(z=>setTimeout(z,700));return(await r.getNotifications({tag:'deneme'})).length},
  // sorun ararken ekran görüntüsünde işe yarayan kısa bilgi
  async bilgi(){try{const r=await navigator.serviceWorker.getRegistration('../'),s=await r?.pushManager.getSubscription();return[(await caches.keys()).join('+').replace(/dekadas-/g,'sürüm '),'izin '+(Notification.permission=='granted'?'var':'yok'),'kayıt '+(s?'var':'yok'),matchMedia('(display-mode: browser)').matches?'tarayıcı':'uygulama'].join(', ')}catch{return'bilgi yok'}},
  // adres değişmişse yenisini kaydeder
  async tazele(){if(ad()&&O.oku('bildirim')&&Notification.permission=='granted')await bkaydet(await abone(true))}};
 if(acik&&!DENEME&&O.oku('bildirim'))setTimeout(()=>bild.tazele().catch(()=>{}),4000);
 // --- oyun sonu kartı: o oyunun sıralaması (hep 5 satır), oyuncu kendi yerinde renkli
 const kac=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 const satirlar=(H,n=5)=>Array.from({length:n},(_,i)=>{const q=H[i];return q?`<li class="${q.s<4?'m'+q.s:''}${q.ben?' ben':''}${q.ara?' ara':''}"><i>${q.s}</i><span>${q.u?`<em role="img" aria-label="${kac(uad(q.u))}">${bayrak(q.u)}</em>`:''}${kac(q.ad)}</span><b>${q.d}</b></li>`:'<li class="bos"><i>·</i><span>Burası boş, kapan alır</span></li>'}).join('');
 const sonSira=async(k,v,h=0)=>{if(ad()){await gonder();if(v)v=(await benim(h))[k]||v}const b=ad()?uid:'',ben={id:b,ad:ad()||'Sen',u:ad()?ulke():'',r:{[k]:v}},sat=(q,s)=>({id:q.id,s,ad:q.ad,u:q.u,d:goster(k,q.r[k]),ben:q.id==b});let l=await N.liste(k,10,0,h);
  if(v&&!b){const y=l.findIndex(q=>YON(k)?q.r[k]>v:q.r[k]<v);if(y>=0)l.splice(y,0,ben);else if(l.length<10)l.push(ben)}
  let s=0,e=null;l=l.map((q,i)=>{if(q.r[k]!==e){s=i+1;e=q.r[k]}return sat(q,s)});if(!v)return{l:l.slice(0,5)};
  const y=l.findIndex(q=>q.ben);if(y>=0&&y<5)return{s:l[y].s,l:l.slice(0,5)};
  if(y>=0){const w=l.slice(Math.min(y-1,l.length-3)).slice(0,3);w[0]={...w[0],ara:true};return{s:l[y].s,l:[...l.slice(0,2),...w]}}
  const [n,U,A]=await Promise.all([N.sira(k,v,h),N.komsu(k,v,true,h),N.komsu(k,v,false,h)]),[us,as]=await Promise.all([U&&N.sira(k,U.r[k],h),A&&N.sira(k,A.r[k],h)]),bas=l.slice(0,A?2:3),w=[U&&!bas.some(q=>q.id==U.id)&&sat(U,us),sat(ben,n),A&&sat(A,as)].filter(Boolean);w[0]={...w[0],ara:true};return{s:n,l:[...bas,...w]}};
// WhatsApp'ta paylaş (Efe Mert, 26.12.2026): hazır mesajı açar, kime gideceğini oyuncu seçer
 const PAY='https://burritosdekadas.github.io/oyun/',paylas=(k,v)=>{const a=document.createElement('a');a.className='dugme pay';a.target='_blank';a.rel='noopener';a.href='https://wa.me/?text='+encodeURIComponent(DIL.c(`${tamAd(k)} rekorum: ${goster(k,v)}${/^(gizli|esini)/.test(k)?'':' puan'}!`)+' '+DIL.c('Beni geçebilir misin?')+` 🌮\n${PAY}`);a.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.300-4.200A8 8 0 118.400 18.900z"/><path d="M9 11.500h6M12 8.500v6"/></svg>WhatsApp\'ta paylaş';return a};
 if(acik){let bit='';const e0=O.enIyi,k0=O.kart;O.enIyi=(...a)=>{bit=a[0];hyaz(a[0],a[1]);return e0(...a)};
  O.kart=(...a)=>{k0(...a);if(!bit)return;const al=bit;bit='';const K=document.getElementById('kart'),t=K.querySelector('.tus'),p=document.createElement('p'),o=document.createElement('ol'),b=document.createElement('a'),r=document.createElement('div'),v=kay()[al],hv=hkay()[al];
   K.classList.add('bit');p.className='ligs';p.setAttribute('role','status');p.textContent='Bu ayın sıralaması geliyor…';o.className='ligl';o.innerHTML='<li class="bos"></li>'.repeat(5);t.before(p,o);
   b.className='dugme ikinci';b.href='../lig/'+'#'+al;b.textContent=ad()?'Tüm sıralama':'Lige katıl';r.className='iki';r.append(b,t.lastChild);t.append(r);if(v)r.before(paylas(al,v));
   sonSira(al,hv,ay()).then(async q=>{o.innerHTML=satirlar(q.l);const n=tamAd(al);if(!hv){p.innerHTML=`${n}, bu ayın sıralaması. Sıraya girmek için bir puan daha yap.`;return}const b=DIL.en?ad()?`You are <b>number ${q.s}</b> this month: <b>${DIL.c(RUT[rut(q.s)][2])}</b>`:`You would be <b>number ${q.s}</b> this month. Join the league to get your name on the list!`:ad()?`Bu ay <b>${q.s}.</b> sıradasın: <b>${RUT[rut(q.s)][2]}</b>`:`Bu ay <b>${q.s}.</b> olurdun. Lige katıl, adın yazılsın!`;p.innerHTML=b;if(ad()&&v){const s=await N.sira(al,v).catch(()=>0);if(s)p.innerHTML=b+(DIL.en?`<br>All time: <b>number ${s}</b>`:`<br>Tüm zamanlarda <b>${s}.</b> sıradasın`)}}).catch(()=>{o.innerHTML='';p.textContent='Lige bağlanılamadı. Rekorun saklandı, sonra kendiliğinden gönderilecek.'})}}
 {const o=OY.find(o=>location.pathname.includes('/'+o.y+'/'));if(o)SAY(o.y)}
 return{acik,DENEME,OY,IND,AR,son,kulOku,kulSor,kullan,sonSira,kay,lp,yol:k=>'../'+OY.find(o=>o.k==k).y+'/'+(DENEME?'index.html':''),top,goster,tamAd,ulke,ulkeler,uad,bayrak,ad,isim,benim,adHata,katil,ayril,gonder,RUT,rut,rutAra,ay,onceki,ayAd,kalan,odul,oduller,gecerli,bild,dogrula,hkay,hyaz,liste:(a,n,o,h)=>N.liste(a,n,o,h),sira:(k,v,h)=>N.sira(k,v,h),ben:()=>uid}})();
