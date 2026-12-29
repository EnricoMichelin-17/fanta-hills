// Collega il gioco a Firebase Realtime Database.
// Il codice del gruppo sta solo nel link (dopo #) e nelle regole del database, mai in questo repository.
const FOTO=(()=>{const vuota='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3" width="800" height="600"><path fill="#0c4550" d="M0 0h4v3H0z"/></svg>'),url={},corso={};let leggi=null;
 const cassa=()=>('caches'in window?caches.open('fanta-hills-foto'):Promise.reject()).catch(()=>null);
 const carica=id=>url[id]?Promise.resolve(url[id]):corso[id]||(corso[id]=(async()=>{const c=await cassa(),k='foto-'+id;let b=await c?.match(k).then(r=>r?.blob()).catch(()=>null);if(!b){const d=await leggi(id);if(!d)throw Error('foto');b=dati(d);c?.put(k,new Response(b)).catch(()=>{})}return url[id]=URL.createObjectURL(b)})().finally(()=>delete corso[id]));
 const dati=d=>{const[h,t]=d.split(','),s=atob(t),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new Blob([u],{type:/^data:(image\/(?:jpeg|png|webp))/.exec(h)?.[1]||'image/jpeg'})};
 const occhio=new IntersectionObserver(l=>l.forEach(e=>{if(!e.isIntersecting)return;occhio.unobserve(e.target);carica(e.target.src.split('#')[1]).then(u=>e.target.src=u).catch(()=>{})}),{rootMargin:'300px'});
 new MutationObserver(()=>document.querySelectorAll('img[src^="data:image/svg"]:not([data-v])').forEach(i=>{i.dataset.v=1;occhio.observe(i)})).observe(document,{childList:true,subtree:true});
 return{src:id=>url[id]||vuota+'#'+id,carica,usa:f=>leggi=f}})();
window.claude=(()=>{let codice=location.hash.slice(1);const K='fanta-hills-codice';try{if(codice.length>=20)localStorage.setItem(K,codice);else codice=localStorage.getItem(K)||''}catch{}
 if(!/^[A-Za-z0-9_-]{20,}$/.test(codice)||!window.CONFIG?.databaseURL)return{use:async()=>null};
 firebase.initializeApp(CONFIG);const R=firebase.database().ref('ville/'+codice),copia={};
 let visto=false;firebase.database().ref('.info/connected').on('value',s=>{const ok=s.val();if(ok)visto=true;clearTimeout(window._rt);if(ok)document.getElementById('rete').hidden=true;else window._rt=setTimeout(()=>document.getElementById('rete').hidden=false,visto?2500:8000)});
 const pulito=d=>JSON.parse(JSON.stringify(d)),err=e=>{throw{code:/permission/i.test(e?.code+' '+e?.message)?'invalid_argument':'unavailable',message:String(e?.message||e)}};
 // senza rete la scrittura resta in coda e parte appena torna: non blocchiamo il telefono
 const attesa=p=>Promise.race([p.catch(err),new Promise(r=>setTimeout(r,7000))]);
 const piatto=(o,b='',r={})=>{for(const k in o){const v=o[k];if(v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length)piatto(v,b+k+'/',r);else r[b+k]=v}return r};
 const doc=p=>{const[c,id]=p.split('/');return{id,set:d=>attesa(R.child(p).set(pulito(d))),update:async d=>{if(copia[c]&&!copia[c][id])throw{code:'unavailable',message:'non esiste'};return attesa(R.child(p).update(piatto(pulito(d))))},delete:()=>attesa(R.child(p).remove())}};
 const db={doc,collection:c=>({doc:id=>doc(c+'/'+id),add:async d=>{const id=R.child(c).push().key;await doc(c+'/'+id).set(d);return doc(c+'/'+id)},onSnapshot:(ok,no)=>{const f=s=>{const v=copia[c]=s.val()||{};ok({docs:Object.keys(v).map(id=>({id,exists:true,data:()=>v[id]})),metadata:{fromCache:false,hasPendingWrites:false}})};R.child(c).on('value',f,e=>no?.(e));return()=>R.child(c).off('value',f)}})};
 FOTO.usa(id=>R.child('foto/'+id).once('value').then(s=>s.val()));
 const assets={upload:async b=>{const d=await new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=no;f.readAsDataURL(b)}),id=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');await Promise.race([R.child('foto/'+id).set(d).catch(err),new Promise((_,no)=>setTimeout(()=>no({code:'unavailable'}),60000))]);return{id}},delete:id=>R.child('foto/'+id).remove()};
 return{use:async n=>n==='db'?db:n==='assets'?assets:null}})();
