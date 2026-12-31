// One family, two independent slots. Only opaque encrypted snapshots cross the network.
const Cloud=(()=>{
 const profiles=[5,8], names={}, label=a=>names[a]||a+' tahun'
 async function readNames(){
   if(!code)return
   try{const {profil}=await (await fetch('../../data/pengaturan.json')).json();for(const a of profiles){let p=profil.find(p=>p.level.includes(a===5?1:2));if(p)names[a]=p.nama}refresh()}catch{}
 }
 const storeKey=a=>'pijar-expedition-2-'+a, metaKey=a=>'pijar-cloud-v1-'+a
 const get=k=>{try{return localStorage.getItem(k)}catch{return null}}
 const put=(k,v)=>localStorage.setItem(k,v)
 const enc=new TextEncoder(), bytes=s=>enc.encode(s)
 const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('')
 let cfg=null,code=get('pijar-family-v1'),loading=false
 const slots={}
 for(const a of profiles){
   let state={}
   try{state=JSON.parse(get(metaKey(a)))||{}}catch{}
   slots[a]={rev:state.rev||0,base:state.base||'',dirty:state.dirty||false,timer:0,busy:null,conflict:null,error:'',pending:''}
 }
 const local=a=>slots[a].pending||get(storeKey(a))||''
 const dirty=a=>!!local(a)&&(slots[a].dirty||slots[a].base!==local(a))
 function persist(a){
   let {rev,base,dirty}=slots[a]
   try{put(metaKey(a),JSON.stringify({rev,base,dirty}))}catch{slots[a].error='Ruang HP penuh'}
 }
 const ready=fetch('cloud.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(c=>{
   if(c&&/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(c.url)&&/^sb_publishable_[a-zA-Z0-9_-]+$/.test(c.key))cfg=c
   refresh()
 }).catch(()=>{})
 async function keys(a,secret){
   const raw=await crypto.subtle.importKey('raw',bytes(secret),'HKDF',false,['deriveBits'])
   const bits=await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt:bytes('pulau-pijar-v1'),info:bytes('slot-'+a)},raw,512)
   return {auth:hex(bits.slice(0,32)),aes:await crypto.subtle.importKey('raw',bits.slice(32),'AES-GCM',false,['encrypt','decrypt'])}
 }
 async function seal(k,s){
   let iv=crypto.getRandomValues(new Uint8Array(12))
   let body=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,bytes(s))
   return btoa(String.fromCharCode(...iv,...new Uint8Array(body)))
 }
 async function open(k,v){
   const b=Uint8Array.from(atob(v),c=>c.charCodeAt(0))
   return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12)))
 }
 async function rpc(a,secret,rev=null,body=''){
   let k=await keys(a,secret), c=new AbortController(),id=setTimeout(()=>c.abort(),7000)
   try{
    let res=await fetch(cfg.url+'/rest/v1/rpc/pijar_sync',{method:'POST',signal:c.signal,keepalive:true,
     headers:{apikey:cfg.key,'Content-Type':'application/json'},
     body:JSON.stringify({p_slot:a===5?1:2,p_auth:k.auth,p_rev:rev,p_body:body?await seal(k.aes,body):null})})
    if(!res.ok)throw Error(res.status===401||res.status===403?'Kode atau akses ditolak':'Cloud belum tersedia')
    const r=await res.json()
    if(!Number.isInteger(r.rev)||r.rev<0||!!r.body!==(r.rev>0))throw Error('Data tidak valid')
    if(r.body){r.raw=await open(k.aes,r.body);verify(JSON.parse(r.raw),a)}
    return r
   }finally{clearTimeout(id)}
 }
 function status(a){
   const s=slots[a]
   if(!code)return 'HP ini saja'
   if(s.conflict)return 'Pilih progres'
   if(!navigator.onLine)return 'Offline • di HP'
   if(s.error)return s.error
   if(s.busy)return 'Menyinkronkan…'
   if(!cfg)return 'Cloud belum terhubung'
   return dirty(a)?'Menunggu sinkronisasi':s.rev?'Tersimpan di cloud':'Belum bermain'
 }
 function refresh(){
   for(const a of profiles)for(const el of document.querySelectorAll('[data-sync="'+a+'"]'))el.textContent=status(a)
   for(const el of document.querySelectorAll('[data-profile]'))el.textContent=label(+el.dataset.profile)
   const b=$('pairCloud')
   if(b)b.textContent=code?'☁ Kelola cloud':'☁ Hubungkan HP'
   const btn=$('cloudMenu')
   if(btn)btn.textContent='☁ '+status(age)
 }
 function accept(a,r){
   const s=slots[a]
   if(r.raw!==get(storeKey(a)))put(storeKey(a),r.raw)
   Object.assign(s,{base:r.raw,rev:r.rev,pending:'',conflict:null,dirty:false,error:''})
   persist(a)
 }
 function scheduleRead(a){if(!slots[a].timer)slots[a].timer=setTimeout(()=>{slots[a].timer=0;sync(a,true)},12000)}
 function schedule(a,ms){
   if(!code)return
   let s=slots[a]
   if(!s.timer)s.timer=setTimeout(()=>{s.timer=0;sync(a)},ms)
 }
 function changed(a,raw){
   const s=slots[a]
   s.pending=raw
   if(s.base!==raw){s.dirty=true;schedule(a,1200)}
   refresh()
 }
 async function transfer(a,read){
   const s=slots[a]
   if(!cfg||!code||!navigator.onLine||s.conflict)return
   const raw=local(a)
   if(!read&&!dirty(a)){if(s.error)scheduleRead(a);return}
   const send=dirty(a)&&!read
   const r=await rpc(a,code,send?s.rev:null,send?raw:'')
   s.error=''
   if(r.rev<s.rev)throw Error('Versi cloud berbeda')
   if(r.raw&&r.raw===local(a)){accept(a,r);return}
   if(send&&!r.conflict){
     if(raw!==r.raw)throw Error('Versi cloud berbeda')
     s.rev=r.rev;s.base=raw;s.dirty=true;persist(a);schedule(a,450);return
   }
   if(r.rev!==s.rev||r.conflict){
     if(dirty(a)||(data&&age===a&&mode!=='loading'&&mode!=='home')){
       s.conflict=r;return
     }
     accept(a,r);return
   }
   if(dirty(a))schedule(a,100)
 }
 async function sync(a,read=false){
   await ready
   const s=slots[a]
   if(s.busy){await s.busy;if(!read)return}
   if(s.busy)return s.busy
   s.busy=transfer(a,read).catch(e=>{
    s.error=e.message==='Kode atau akses ditolak'?e.message:'Belum tersinkron'
    if(cfg&&code&&navigator.onLine&&e.message!=='Kode atau akses ditolak')scheduleRead(a)
   }).finally(()=>{s.busy=null;refresh()})
   refresh();return s.busy
 }
 async function startProfile(a){
   if(loading)return
   if(!code)return beginGame(a)
   loading=true
   screen('loading','<div class=veil><div class=card>Membuka progres '+label(a)+'…</div></div>')
   try{
    await sync(a,true)
    let s=slots[a]
    if(s.conflict)return resolve(a)
    if((s.error||!navigator.onLine||!cfg)&&!local(a))return card('cloud','<h2>Belum bisa memuat</h2><p>Periksa internet untuk membuka profil ini pertama kali di HP baru.</p><button onclick="home()">Kembali</button>')
    beginGame(a)
   }finally{loading=false}
 }
 function resolve(a){
   const s=slots[a],r=s.conflict
   const describe=raw=>{const v=JSON.parse(raw);return v.ids.length+' teman · '+v.score+' benar · Ekspedisi '+v.wave}
   card('cloud','<h2>Dua progres '+label(a)+'</h2><p>Kedua HP punya perubahan. Pilih satu versi untuk dilanjutkan. Salinan versi lain disimpan di HP ini.</p><p>HP ini · '+describe(local(a))+'</p><button onclick="Cloud.pick('+a+',false)">Pakai dari HP</button><p>Cloud · '+describe(r.raw)+'</p><button class=gold onclick="Cloud.pick('+a+',true)">Pakai dari cloud</button><p></p><button onclick="home()">Nanti</button>')
 }
 async function pick(a,remote){
   const s=slots[a], r=s.conflict
   if(!r)return
   try{
    put('pijar-safety-'+a,remote?local(a):r.raw)
    if(remote)accept(a,r)
    else{Object.assign(s,{conflict:null,rev:r.rev,base:r.raw,dirty:true});persist(a);await sync(a)}
    data=null;startProfile(a)
   }catch{alert('Ruang penyimpanan tidak cukup.')}
 }
 function panel(){
   const summary=profiles.map(a=>'<p><span data-profile="'+a+'"></span> · <span data-sync="'+a+'"></span></p>').join('')
   card('cloud','<h2>Cloud keluarga</h2>'+(!cfg?'<p>Layanan cloud belum tersedia. Progres tetap tersimpan di HP ini.</p><button onclick="location.reload()">Coba lagi</button>':code?summary+'<p class=small>Tunggu sampai tertulis “Tersimpan di cloud” sebelum berpindah HP. Gunakan kode keluarga yang sama di HP lain.</p><button class=aqua onclick="Cloud.all()">Sinkronkan sekarang</button>':'<p>Masukkan kode keluarga sekali di HP tepercaya. Kedua profil akan tersinkron otomatis.</p><form id=pair><input type=password id=family autocomplete=off maxlength=64 placeholder="Kode keluarga" required aria-label="Kode keluarga"><button class=gold>Hubungkan</button></form><p id=report role=status></p>')+'<p></p><button onclick="home()">Kembali</button>')
   refresh()
   if($('pair'))$('pair').onsubmit=async e=>{
     e.preventDefault()
     const input=$('family'),report=$('report'),secret=input.value.toLowerCase().replace(/[-\s]/g,'')
     if(!/^[a-f0-9]{40}$/.test(secret)){report.textContent='Periksa 40 karakter kode keluarga.';return}
     const btn=e.target.querySelector('button');btn.disabled=true;report.textContent='Memeriksa kode…'
     try{
      await Promise.all(profiles.map(a=>rpc(a,secret)))
      if(!input.isConnected)return
      put('pijar-family-v1',secret);code=secret;readNames();all();panel()
     }catch(err){btn.disabled=false;report.textContent=err.message==='Kode atau akses ditolak'?err.message:'Koneksi gagal. Coba lagi.'}
   }
 }
 function all(){for(const a of profiles)sync(a,true)}
 function flush(){for(const a of profiles)if(dirty(a))sync(a)}
 window.addEventListener('online',all)
 window.addEventListener('offline',refresh)
 window.addEventListener('pagehide',flush)
 document.addEventListener('visibilitychange',()=>document.hidden?flush():all())
 ready.then(()=>{if(code){readNames();all()}})
 return {changed,startProfile,refresh,flush,panel,pick,all,label,status}
})()
