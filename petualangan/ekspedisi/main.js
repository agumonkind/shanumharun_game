'use strict'
let data=null,page=0,form=0,selected=25,view='friends',fight,action='',current,anim='',since=0
const key=()=> 'pijar-expedition-2-'+age
const valid=id=>Number.isInteger(id)&&id>0&&id<dex.length
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function fresh(){
 let old
 try{old=JSON.parse(localStorage.getItem('pulau-pijar-1-'+age))}catch{}
 let ids=[25,...new Set((old?.got||[]).map(i=>first[i]).filter(valid))]
 return {v:2,age,ids,team:ids.includes(old?.partner)?old.partner:25,x:old?.x??11,y:old?.y??12,energy:0,wave:1,area:first.slice(),order:shuffle(Array.from({length:1000},(_,i)=>i)),score:0,sound:true}
}
function verify(o,expected=age){
 const list=(x,fn)=>Array.isArray(x)&&x.every(fn)&&new Set(x).size===x.length
 const count=n=>Number.isSafeInteger(n)&&n>=0
 if(o?.v!==2||o.age!==expected||!list(o.ids,valid)||!o.ids.includes(25)||!o.ids.includes(o.team)||!list(o.area,valid)||o.area.length!==12||!list(o.order,i=>count(i)&&i<1000)||o.order.length!==1000||![o.score,o.energy,o.wave,o.x,o.y].every(count)||blocked(o.x,o.y)||typeof o.sound!=='boolean')throw Error('Cadangan tidak cocok. Pilih berkas Pulau Pijar untuk usia '+age+' tahun.')
 if(o.fight!=null){
  const f=o.fight
  if(!o.area.includes(f.id)||![f.hp,f.max,f.turn,f.me].every(n=>count(n)&&n>=1)||f.max>12||f.hp>f.max||f.me>6)throw Error('Data giliran tidak valid.')
  o.fight={id:f.id,hp:f.hp,max:f.max,turn:f.turn,me:f.me}
 }
 return o
}
function save(){
 if(!data)return
 Object.assign(data,{x:px,y:py,team:partner,sound:!muted})
 const raw=JSON.stringify(data)
 try{localStorage.setItem(key(),raw);saveOK=true}catch{saveOK=false}
 Cloud.changed(age,raw)
}
function populate(){
 wild=spots.map((p,i)=>[data.area[i],dex[data.area[i]][0],...p])
 got=wild.flatMap(([id],i)=>data.ids.includes(id)&&data.ids.length<1025?[i]:[])
 if(got.length===12)nextWave()
}
function nextWave(){
 data.wave++
 let pool=shuffle(dex.map((_,id)=>id).filter(id=>id&&!data.ids.includes(id)))
 let rest=shuffle(data.ids.slice())
 data.area=pool.concat(rest).slice(0,12);populate();save()
}
function resume(){
 partner=data.team;muted=!data.sound;resetPos();px=data.x;py=data.y
 hero={x:at(px),y:at(py)};fx=blocked(px-1,py)?px:px-1;fy=py;pal={x:at(fx),y:at(fy)}
 populate();save()
 if(data.fight){fight=data.fight;focus=data.area.indexOf(fight.id);turn(fight.hp<=2?'Lempar Poké Ball!':'Lanjutkan pertarunganmu.')}else play()
}
function start(a){return Cloud.startProfile(a)}
function beginGame(a){
 age=a;let raw
 try{raw=localStorage.getItem(key())}catch{}
 try{data=raw?verify(JSON.parse(raw)):fresh();resume()}catch(e){alert(e.message);home();return}
 if(mode==='map')speak('Jelajahi pulau bersama '+dex[partner][0]+'. Tekan cari untuk menemukan lawan.')
}
function backup(){
 save()
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
 a.download='Pulau-Pijar-'+age+'-tahun-'+data.score+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
async function restore(file){
 if(!file)return
 try{
 if(file.size>100000)throw Error('Berkas terlalu besar.')
 let v=verify(JSON.parse(await file.text()))
 if(confirm('Ganti progres usia '+age+' tahun dengan cadangan berisi '+v.ids.length+' Pokémon dan '+v.score+' jawaban benar?')){data=v;resume()}
 }catch(e){alert('Gagal membaca cadangan. Periksa berkas dan usia pemain.')}
}
function gameCloud(){
 save();Cloud.flush();home();Cloud.panel()
}
function menu(){
 card('menu','<div class=row><h2>Ekspedisi '+data.wave+'</h2><button onclick="play()">×</button></div><p>Usia '+age+' tahun • '+data.ids.length+' teman • '+data.energy+' ⚡</p><p>'+data.score+' jawaban benar · Putaran '+(1+Math.floor(data.score/1000))+'</p><progress max=1000 value="'+(data.score%1000)+'"></progress><p class=small>Tekan Cari untuk mendekati Pokémon. Kurangi tenaganya, lalu lempar bola. Tiga jawaban benar memberi energi untuk satu evolusi.</p><div class=pair><button onclick="muted=!muted;save();menu()">Suara '+(muted?'aktif':'mati')+'</button><button onclick="save();home()">Ganti profil</button><button id=cloudMenu onclick="gameCloud()">☁ '+Cloud.status(age)+'</button><button onclick="salinDrive()">Salin ke Drive</button><button onclick="backup()">Unduh progres</button><button onclick="$(\'file\').click()">Pulihkan</button><button onclick="nextWave();play()">Ganti kawanan</button><button class=gold onclick="play()">Lanjut</button></div><input id=file hidden type=file accept=".json,application/json" onchange="restore(this.files[0])"><p class=small>'+(saveOK?'Buka menu cloud untuk memeriksa progres kedua profil.':'Penyimpanan gagal. Unduh progres sebelum keluar.')+'</p>')
}
const atlas={}
function imageAsset(k){if(!atlas[k]){let im=atlas[k]=new Image();im.src=k+'.png'}return atlas[k]}
function portrait(c,id,n,x,y,size){
 let variants=dex[id][2],j=(variants[n]||variants.find(v=>v[1]==='Utama')||variants[0])[0],im=imageAsset('p'+(j>>8))
 c.imageSmoothingEnabled=false
 if(im.naturalWidth)c.drawImage(im,j%16*40,Math.floor(j/16)%16*40,40,40,x,y,size,size)
}
function mini(c,id,n,x,y,d,s){
 let a=id-1,im=imageAsset('s'+(a>>4)),size=Math.round(30*s)
 if(!dex[id][3]||!im.naturalWidth)return portrait(c,id,-1,x-size/2,y-size/2,size)
 let f=(n==='Walk'?4:n==='Attack'?8:0)+Math.floor(time/(n==='Idle'?190:110))%4
 c.save();c.translate(Math.round(x),Math.round(y));if(d>=5)c.scale(-1,1)
 c.drawImage(im,f*32,a%16*32,32,32,-size/2,-size/2,size,size);c.restore()
}
function album(){page=0;view='friends';book()}
function book(){
 let ids=view==='friends'?data.ids.slice().reverse():dex.map((_,i)=>i).slice(1)
 let total=Math.ceil(ids.length/12);page=Math.min(page,total-1)
 let items=ids.slice(page*12,page*12+12)
 card('book','<div class=row><button onclick="play()">‹</button><h2>'+data.ids.length+' / 1.025</h2><button onclick="view=view===\'friends\'?\'all\':\'friends\';page=0;book()">'+(view==='friends'?'Semua':'Teman')+'</button></div><p class=small>'+(view==='friends'?'Pilih pendamping atau evolusi':'Katalog • Ketuk yang belum tertangkap untuk mencarinya')+'</p><div class=grid>'+items.map(id=>'<button class="'+(data.ids.includes(id)?'aqua':'')+'" onclick="details('+id+')"><canvas data-id="'+id+'" width=50 height=40></canvas>'+dex[id][0]+'</button>').join('')+'</div><div class="row pager"><button onclick="page=(page+'+total+'-1)%'+total+';book()">‹</button><span>'+(page+1)+' / '+total+'</span><button onclick="page=(page+1)%'+total+';book()">›</button></div><form id=find><input aria-label="Nomor atau nama" placeholder="Nama atau nomor" maxlength=28><button>Cari</button></form><div id=note></div>')
 $('find').onsubmit=e=>{e.preventDefault();let q=e.target.querySelector('input').value.trim().toLowerCase()
 let id=valid(+q)?+q:q&&dex.findIndex(d=>d&&d[0].toLowerCase().startsWith(q))
 if(valid(id))details(id);else $('note').textContent='Coba nama atau nomor lain.'}
}
function drawBook(){
 document.querySelectorAll('canvas[data-id]').forEach(el=>{let c=el.getContext('2d'),id=+el.dataset.id;c.clearRect(0,0,el.width,el.height)
 if(el.id==='face')portrait(c,id,form,0,0,40)
 else portrait(c,id,-1,5,0,40)})
}
function details(id,idx=-1){
 selected=id;let [name,next,variants]=dex[id],caught=data.ids.includes(id)
 form=idx<0?Math.max(0,variants.findIndex(v=>v[1]==='Utama')):idx
 let evo=next.map(n=>'<button '+(data.energy<3||data.ids.includes(n)?'disabled':'')+' onclick="evolve('+n+')">'+dex[n][0]+(data.ids.includes(n)?' ✓':'')+'</button>').join('')
 card('book','<div class=row><button onclick="book()">‹</button><h2>'+name+'</h2><button onclick="play()">×</button></div><p>№ '+id+' • '+(caught?'Sudah berteman':'Belum tertangkap')+'</p><div class=row><button onclick="variant(-1)">‹</button><canvas id=face data-id="'+id+'" width=40 height=40></canvas><button onclick="variant(1)">›</button></div><p>'+variants[form][1]+' · '+(form+1)+'/'+variants.length+'</p>'+(caught?'<button class=aqua onclick="follow('+id+')">Ajak berjalan</button>'+(evo?'<p>Evolusi • '+data.energy+' / 3 ⚡</p><div class=pair>'+evo+'</div><p class=small>Bentuk awal tetap di album.</p>':'<p>Bentuk akhir</p>'):'<button class=gold onclick="track('+id+')">Cari di pulau</button>'))
}
function variant(step){let n=dex[selected][2].length;details(selected,(form+n+step)%n)}
function track(id){
 let i=data.area.indexOf(id)
 if(i<0){i=spots.map(p=>Math.hypot(px-p[0],py-p[1])).reduce((a,v,i,ds)=>v<ds[a]?i:a,0);data.area[i]=id;populate();save()}
 play();if(distance(wild[i])<=1.5)meet(i);else path(...spots[i])
}
function follow(id){partner=id;save();play()}
function evolve(id){
 if(data.energy<3||!dex[selected][1].includes(id)||data.ids.includes(id))return
 data.energy-=3;if(!data.ids.includes(id))data.ids.push(id)
 partner=id;populate();save()
 let msg=dex[selected][0]+' berevolusi menjadi '+dex[id][0]+'!'
 card('book','<h2>Evolusi!</h2><canvas class=shine data-id="'+id+'" width=50 height=40></canvas><p>'+msg+'</p><button class=gold onclick="play()">Ayo jalan</button>');speak(msg)
}
function meet(i){
 focus=i
 let target=wild[i][0],hp=(age===5?5:7)+Math.min(age===5?2:4,Math.floor(data.wave/3))
 fight=data.fight={id:target,hp,max:hp,me:6,turn:1};save()
 turn('Serang sampai tenaga lawan tinggal 2 atau kurang.')
 speak(dex[target][0]+' muncul. Pilih jurus dan jawab pertanyaan.')
}
function bar(id,h,max){
 return '<div class=status><b>'+dex[id][0]+'</b><span>'+h+'/'+max+'</span><div><i style="width:'+100*h/max+'%;background:'+(h<=2?'#ffb744':'#45c989')+'"></i></div></div>'
}
function arena(){
 return '<div class=duo>'+bar(partner,fight.me,6)+bar(fight.id,fight.hp,fight.max)+'</div><canvas id=battle width=216 height=80></canvas>'
}
function damage(){return age===5?1:1+((fight.turn*2+fight.id)%3)}
function turn(note){
 anim=''
 let ready=fight.hp<=2; if(!ready&&fight.me<=damage())note="Serangan kuat datang! Pilih Pulih untuk menangkis."
 card('turn','<div class=row><button onclick="play()">Mundur</button><b>Giliran '+fight.turn+'</b><strong>⚡ '+data.energy+'</strong></div>'+arena()+'<p>'+note+'</p><div class=pair><button class=gold onclick="ask(1)">⚔ Serang −2</button><button class=aqua onclick="ask(2)">✚ Pulih +4</button></div><button class="catch '+(ready?'gold':'')+'" '+(ready?'':'disabled')+' onclick="toss()"><i class=ball></i> Lempar Poké Ball</button>')
}
function ask(kind,ready=false){
 action=kind
 current=bank[age][data.order[data.score%1000]]
 let [cat,q,a,b,c]=current,opts=shuffle(age===5?[a,b]:[a,b,c])
 if(age===5&&!ready&&cat!=='Matematika'){
  const msg=current[5].replace(' • ','. ').replace(' — ','. ')
  card('learn','<div class=row><b>'+cat+'</b><button onclick="play()">×</button></div>'+arena()+'<h2>Ingat yuk!</h2><p>'+current[5]+'</p><div class=pair><button id=read>🔊 Ulangi</button><button class=gold onclick="ask('+kind+',true)">Siap ▶</button></div>')
  $('read').onclick=()=>{muted=false;speak(msg)}
  speak(msg);return
 }
 answer=opts.indexOf(a)
 card('quiz','<div class=row><b>'+cat+'</b><button id=read aria-label="Dengarkan">🔊</button><button onclick="play()">×</button></div>'+arena()+'<div class=small>'+(kind===1?'Serang':'Pulihkan tenaga')+' • '+(data.score%1000+1)+' / 1.000</div><p class=question>'+q+'</p><div class=options>'+opts.map((v,j)=>'<button onclick="judge('+j+',this)"><b>'+(j+1)+'</b> '+v+'</button>').join('')+'</div><div id=feedback aria-live=polite></div>')
 let words=q.replace(/−/g,'dikurangi').replace(/×/g,'kali').replace(/\+/g,'ditambah')+' '+opts.map((v,i)=>'Pilihan '+(i+1)+'. '+v).join('. ')+'.'
 $('read').onclick=()=>{muted=false;speak(words)}
 speak(words)
}
function judge(j,el){
 if(mode!=='quiz')return
 if(j!==answer){
  el.disabled=true;el.style.background='#ffd8be'
  let text='Coba lagi. '+current[5]
  $('feedback').textContent=text;speak(text);return
 }
 el.className='aqua';mode='moving';data.energy++;data.score++
 if(data.score%1000===0)shuffle(data.order)
 if(action===1)fight.hp=Math.max(1,fight.hp-2)
 else fight.me=Math.min(6,fight.me+4)
 let hit=action===2?0:damage()
 fight.me=Math.max(0,fight.me-hit);fight.turn++
 let low=fight.me===0
 if(low){fight.me=6;fight.hp=Math.min(fight.max,fight.hp+(data.wave>1?2:1))}
 save()
 anim='hit';since=time
 let text='Benar! '+current[5]
 card('moving',arena()+'<p>'+text+'</p><div id=reply>Giliranmu • '+(action===1?'Serangan berhasil':'Tenaga pulih')+'</div>')
 const token=fight
 setTimeout(()=>{
 if(fight!==token||mode!=='moving')return
 anim='back';since=time

 $('reply').textContent=hit?dex[fight.id][0]+' membalas! −'+hit+' tenaga.':'Serangan lawan tertahan!'
 setTimeout(()=>{
 if(fight!==token||mode!=='moving')return

 anim=''
 card('result',arena()+'<p>'+text+'</p><p class=small>'+(low?'Istirahat sebentar. Tenagamu penuh lagi dan lawan ikut pulih.':hit?'Lawan membalas. Tenagamu berkurang '+hit+'.':'Kamu berhasil bertahan.')+'</p><button class=gold onclick="afterTurn()">Lanjut ▶</button>');speak(text)
 },730)
 },740)
}
function afterTurn(){turn(fight.hp<=2?'Sekarang lempar Poké Ball!':'Giliranmu! Pilih serangan atau pulihkan tenaga.')}
function toss(){
 if(mode!=='turn'||fight.hp>2)return
 anim='ball';since=time
 card('throwing',arena()+'<h2>Ayo, tangkap!</h2>')
 let token=fight
 setTimeout(()=>{
 if(token!==fight||mode!=='throwing')return
 let id=fight.id
 if(!data.ids.includes(id))data.ids.push(id)
 let before=data.wave
 data.fight=null;populate();save();anim=''
 let msg=dex[id][0]+' tertangkap!'
 card('book','<h2>'+msg+'</h2><canvas class=shine data-id="'+id+'" width=50 height=40></canvas><p>'+data.ids.length+' / 1.025 teman • '+data.energy+' ⚡</p><p>'+(data.ids.length===1025?'Album lengkap! Kamu tetap bisa bertarung.':before!==data.wave?'Kawanan baru datang!':'Teman baru masuk album.')+'</p><div class=pair><button onclick="details('+id+')">Lihat teman</button><button class=gold onclick="play()">Lanjut jalan</button></div>');speak(msg)
 },1450)
}
function battle(){
 let c=$('battle').getContext('2d'),t=Math.min(1,(time-since)/640),lift=Math.sin(Math.PI*t)
 c.imageSmoothingEnabled=false
 box(c,'#8bdeff',0,0,216,80);oval(c,'#fffced',30,16,20,5);oval(c,'#fffced',39,12,9,6);oval(c,'#fff690',182,12,8,8)
 for(let x=0;x<250;x+=22)oval(c,'#53ba84',x,54,19,16+Math.sin(x)*6)
 box(c,'#b3e36e',0,49,216,32);oval(c,'#75bf63',158,49,39,9);oval(c,'#75bf63',54,69,40,9)
 let a=anim==='hit',b=anim==='back',ball=anim==='ball'
 if(!ball||t<.9)sprite(c,fight.id,b?'Attack':'Idle',156-(b?lift*39:0),33,1,1.55)
 sprite(c,partner,a?'Attack':'Idle',54+(a?lift*39:0),51,5,1.65)
 if(a||b){let x=a?80+t*70:140-t*80;oval(c,'#fff8b3',x,45,8,8);oval(c,'#ffba32',x,45,5,5)}
 if(ball){
 let x=65+91*t+Math.sin((time-since)/38)*2,y=45-lift*32
 oval(c,'#192940',x,y,12,12);oval(c,'white',x,y,10,10)
 c.fillStyle='#fa5049';c.beginPath();c.arc(x,y,10,Math.PI,2*Math.PI);c.fill()
 box(c,'#192940',x-11,y-1,22,3);oval(c,'#192940',x,y,5,5);oval(c,'white',x,y,3,3)
 }}
home();requestAnimationFrame(draw)

async function salinDrive(){
 const token='PIJAR:'+btoa(JSON.stringify(data))
 try{await navigator.clipboard.writeText(token);alert('Kode progres disalin. Di game Google Drive, buka Google Drive → Pindahkan progres lama. Tempel kode hanya di game pribadi Anda.')}
 catch{prompt('Salin kode ini hanya ke game Google Drive pribadi Anda.',token)}
}
