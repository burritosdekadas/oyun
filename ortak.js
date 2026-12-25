// kolay oyunların ortak parçaları: resim, ses, en iyi skor, başlangıç/bitiş kartı, tuval
const O=(()=>{
 const oku=k=>{try{return localStorage.getItem('dk-'+k)}catch{return null}},yaz=(k,v)=>{try{localStorage.setItem('dk-'+k,v)}catch{}};
 let ac=null,sessiz=oku('sessiz')=='1';
 const cal=(f,s=.12,tip='triangle',g=.16,son=f,gec=0)=>{if(sessiz||!ac)return;const t=ac.currentTime+gec,o=ac.createOscillator(),v=ac.createGain();o.type=tip;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(son,t+s);v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.001,t+s);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+s)};
 const S={al:(n=0)=>cal(520+n*45,.12,'triangle',.16,760+n*45),bonus:()=>[660,880,1180].forEach((f,i)=>cal(f,.16,'triangle',.15,f,i*.07)),aci:()=>cal(240,.35,'sawtooth',.13,80),zipla:()=>cal(300,.16,'sine',.18,620),cevir:()=>cal(420,.06,'sine',.12,520),bitti:()=>[523,659,784,1046].forEach((f,i)=>cal(f,.24,'triangle',.15,f,i*.12))};
 const uyan=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!='running')ac.resume()}catch{}};
 addEventListener('pointerup',uyan);addEventListener('keydown',uyan);
 const SV=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`,HOP='<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/>';
 const ust=document.createElement('div');ust.id='ust';ust.innerHTML=`<a class="dugme" href="../">${SV('<path d="M15 5l-7 7 7 7"/>')}Oyunlar</a><div id="bilgi" hidden></div><button type="button" id="ses"></button>`;document.body.append(ust);
 const sb=ust.querySelector('#ses'),sg=()=>{sb.innerHTML=SV(HOP+(sessiz?'<path d="M16 9.500l5 5M21 9.500l-5 5"/>':'<path d="M15.500 9a4 4 0 010 6M18 6.500a8 8 0 010 11"/>'));sb.setAttribute('aria-label',sessiz?'Sesi aç':'Sesi kapat')};sg();sb.onclick=()=>{sessiz=!sessiz;yaz('sessiz',sessiz?1:0);sg();sb.blur()};
 const bilgi=ust.querySelector('#bilgi'),KALP='<path d="M12 20S3.500 14.800 3.500 9A4.600 4.600 0 0112 6.700 4.600 4.600 0 0120.500 9C20.500 14.800 12 20 12 20z"';
 const can=(n,t=3)=>`<span class="can" role="img" aria-label="${n} can">${Array.from({length:t},(_,i)=>`<svg viewBox="0 0 24 24" class="${i<n?'':'yok'}">${KALP} fill="#ff5b7d"/></svg>`).join('')}</span>`;
 const kart=(h,tuslar)=>{document.getElementById('perde')?.remove();const p=document.createElement('div');p.id='perde';p.innerHTML=`<div id="kart" role="dialog" aria-modal="true">${h}<div class="tus"></div></div>`;const t=p.querySelector('.tus');tuslar.forEach(([y,f],i)=>{const b=document.createElement(typeof f=='string'?'a':'button');b.textContent=y;b.className='dugme'+(i&&typeof f=='string'?' ikinci':'');if(typeof f=='string')b.href=f;else b.onclick=()=>{uyan();p.remove();f()};t.append(b)});document.body.append(p);t.firstChild.focus({preventScroll:true})};
 return{S,oku,yaz,can,kart,bilgi:h=>{bilgi.hidden=!h;if(bilgi.innerHTML!=h)bilgi.innerHTML=h},
  // büyük olan iyi (az=false) ya da küçük olan iyi (az=true); yeni rekorsa rekor:true
  enIyi(k,v,az=false){const e=oku(k),n=e===null?null:+e,r=n===null||(az?v<n:v>n);if(r)yaz(k,v);return{rekor:r&&n!==null,en:r?v:n}},
  resimler:l=>Promise.all(l.map(a=>new Promise(r=>{const i=new Image;i.onload=()=>r([a,i]);i.onerror=()=>r([a,i]);i.src=`../resim/${a}.webp`}))).then(Object.fromEntries),
  tuval(ciz){const c=document.createElement('canvas'),x=c.getContext('2d'),T={c,x,W:0,H:0};document.body.prepend(c);const b=()=>{const d=Math.min(devicePixelRatio||1,2);T.W=innerWidth;T.H=innerHeight;c.width=T.W*d;c.height=T.H*d;x.setTransform(d,0,0,d,0,0);x.imageSmoothingQuality='high'};b();addEventListener('resize',b);let o=performance.now();const f=t=>{const dt=Math.min(.05,Math.max(0,(t-o)/1000));o=t;ciz(dt,t/1000);requestAnimationFrame(f)};requestAnimationFrame(f);return T},
  // resmi alanı kaplayacak şekilde çiz, alta yaslı
  kapla(x,i,W,H){const k=Math.max(W/i.width,H/i.height),w=i.width*k,h=i.height*k;x.drawImage(i,(W-w)/2,H-h,w,h)},
  bayrak(x,i,W,ust){const w=Math.max(W,620),h=w*i.height/i.width;x.drawImage(i,(W-w)/2,ust,w,h)},
  yazi(x,s,X,Y,b,r='#fff'){x.font=`800 ${b}px 'Baloo 2',Nunito,sans-serif`;x.textAlign='center';x.lineJoin='round';x.lineWidth=b*.22;x.strokeStyle='#3b1645';x.strokeText(s,X,Y);x.fillStyle=r;x.fillText(s,X,Y)}}
})();
