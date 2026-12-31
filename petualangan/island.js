const $=id=>document.getElementById(id), ui=$('ui'), land=$('land'), g=land.getContext('2d')
const zones=['Desa Mentari','Hutan Embun','Teluk Biru']
// Nomor, nama, koordinat, tantangan 5 dan 8 tahun, penjelasan.
const wild=[
[1,'Bulbasaur',8,10,'Tanah kering. Siram dengan apa?|💧 Air|🪨 Batu|🧂 Garam','Bagian mana yang menyerap air dari tanah?|🌱 Akar|🌸 Bunga|🍎 Buah','Akar menyerap air dari tanah dan menyalurkannya ke batang.'],
[4,'Charmander',15,13,'Mana yang membuat es mencair lebih cepat?|☀️ Sinar matahari|🧊 Es batu|❄️ Salju','Apa yang terjadi jika es dipanaskan?|💧 Mencair|🧊 Membeku|🪨 Mengeras','Es menyerap panas lalu berubah menjadi air.'],
[7,'Squirtle',5,18,'Mana tempat untuk berenang?|🏊 Kolam|🏜️ Gurun|🌳 Pohon','Air di baju basah yang dijemur berubah menjadi apa?|♨️ Uap air|🧊 Es|🧂 Garam','Panas membantu air menguap. Itu sebabnya jemuran bisa kering.'],
[133,'Eevee',19,5,'Dua apel ditambah satu apel. Ada berapa?|🍎 Tiga|🍎 Dua|🍎 Empat','Empat teman masing-masing perlu tiga apel. Berapa semuanya?|🍎 12|🍎 7|🍎 10','Kamu bisa menghitung benda dengan menggabungkan kelompoknya.'],
[10,'Caterpie',26,13,'Apa makanan ulat daun?|🍃 Daun|🧱 Bata|🪙 Koin','Setelah menjadi ulat, apa tahap berikutnya pada kupu-kupu?|🟤 Kepompong|🥚 Telur|🐝 Lebah','Ulat makan daun, lalu menjadi kepompong sebelum berubah menjadi kupu-kupu.'],
[43,'Oddish',32,6,'Mana yang membantu daun membuat makanan?|☀️ Cahaya|🧸 Boneka|👟 Sepatu','Apa gas yang diambil daun saat fotosintesis?|🌫️ Karbon dioksida|🎈 Helium|🫧 Oksigen','Dengan cahaya, daun mengolah air dan karbon dioksida menjadi makanan.'],
[12,'Butterfree',39,17,'Di mana kupu-kupu mencari nektar?|🌸 Bunga|🧱 Tembok|🪨 Batu','Apa yang bisa terbawa kupu-kupu dari bunga ke bunga?|🌼 Serbuk sari|🌱 Akar|🪵 Batang','Saat minum nektar, kupu-kupu bisa membawa serbuk sari dan membantu penyerbukan.'],
[16,'Pidgey',43,9,'Apa yang dipakai burung untuk terbang?|🪽 Sayap|👃 Hidung|🐾 Kaki','Apa yang menarik burung ke arah bumi?|🌏 Gravitasi|🧲 Magnet|🔋 Listrik','Saat terbang, sayap menghasilkan gaya angkat untuk melawan tarikan gravitasi.'],
[54,'Psyduck',51,13,'Bagian tubuh mana untuk mendengar?|👂 Telinga|👁️ Mata|👃 Hidung','Bagaimana bebek mendorong air saat berenang?|🦆 Kaki berselaput|👁️ Mata|🪶 Bulu kepala','Bebek mendengar dengan telinga dan berenang dengan kaki berselaput.'],
[60,'Poliwag',57,6,'Berudu hidup di mana?|💧 Air|🏜️ Pasir kering|☁️ Awan','Berudu bernapas terutama dengan apa sebelum tumbuh kaki?|🐟 Insang|🌿 Daun|🪶 Bulu','Berudu hidup di air dan memakai insang. Saat tumbuh menjadi katak, paru-parunya berkembang.'],
[129,'Magikarp',62,18,'Mana yang membantu ikan berenang?|🐟 Sirip|🪽 Sayap|👟 Sepatu','Apa yang diambil insang ikan dari air?|🫧 Oksigen|🧂 Gula|☀️ Cahaya','Ikan memakai sirip untuk berenang dan insang untuk mengambil oksigen dari air.'],
[147,'Dratini',67,11,'Pilih pola selanjutnya. Biru, kuning, biru, kuning…|🔵 Biru|🔴 Merah|🟡 Kuning','Lengkapi pola 3, 6, 9, 12…|🔵 15|🟡 13|🟢 18','Cari aturan yang berulang. Pola bisa berganti warna atau bertambah dengan jumlah yang sama.']]
const pics={}
function load(k){let im=pics[k]=new Image();im.src='img/'+k+'.png'}
load('player')
for(let id in frames)for(let n in frames[id])load(id+n)
let time=0
function sprite(c,id,n,x,y,d=0,s=1){
 const [w,h,ds,rows]=frames[id][n],im=pics[id+n];if(!im.naturalWidth)return
 let t=Math.floor(time/21)%ds.reduce((a,b)=>a+b),f=0
 while(t>=ds[f])t-=ds[f++]
 c.imageSmoothingEnabled=false
 c.drawImage(im,f*w,d%rows*h,w,h,Math.round(x-w*s/2),Math.round(y-h*s/2),w*s,h*s)
}
const T=24,W=72,H=24,at=x=>x*T+12,zone=x=>Math.max(0,Math.min(2,Math.floor(x/24)))
const cells=Array.from({length:H},()=>Array(W).fill('.'))
const tile=(x,y)=>cells[y]?.[x]||'#',blocked=(x,y)=>'#~H'.includes(tile(x,y))
const houses=[[6,6],[14,6],[29,8],[54,8]]
let seed=129
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 let k=y===12||x%24===11?':':rand()<.19?'g':'.'
 if((x===23||x===24||x===47||x===48)||((x-60)**2+(y-9)**2<14)||((x-8)**2+(y-18)**2<7))k=y===12?'=':'~'
 if(k==='.'&&rand()<(zone(x)===1?.26:.09))k='#'
 if(!x||!y||x===W-1||y===H-1)k='#'
 cells[y][x]=k
}
for(let [,n,x,y] of wild)for(let j=y-1;j<=y+1;j++)for(let i=x-1;i<=x+1;i++)if(tile(i,j)!==':')cells[j][i]='g'
for(let [x,y] of houses)for(let j=y-2;j<=y;j++)for(let i=x-1;i<=x+1;i++)cells[j][i]='H'
const map=document.createElement('canvas');map.width=W*T;map.height=H*T
const m=map.getContext('2d')
function box(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
function oval(c,col,x,y,w,h){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
function patch(col,x,y,w,h){box(m,col,x,y,w,h)}
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 const k=tile(i,j),x=i*T,y=j*T,z=zone(i),water='~='.includes(k),road=k===':'
 patch(water?'#44bada':road?'#f4d490':['#a4df70','#7bce79','#bedd83'][z],x,y,T,T)
 for(let q=0;q<8;q++)patch(water?'#94eaff':road?'#e7b973':'#469a5444',x+Math.floor(rand()*21),y+Math.floor(rand()*22),water?5:2,1)
 if(k==='='){for(let a=0;a<24;a+=6){patch('#7f4f45',x+a,y,6,24);patch('#e9a55f',x+a,y,5,23);patch('#ffe08f',x+a,y,1,22)}for(let v of [0,21])patch('#955333',x,y+v,24,3)}
 if(k==='g')for(let b=0;b<3;b++)for(let a=0;a<3;a++){
 let l=x+a*8,r=y+7+b*8;patch('#359754',l,r-3,7,4);patch('#50b653',l+2,r-6,3,6);patch('#d2ed73',l+1,r-6,2,3);patch('#329358',l+6,r-5,1,4)}
 if(k==='.'&&rand()<.35)for(let a=0;a<3;a++){
 let l=x+3+Math.floor(rand()*17),r=y+4+Math.floor(rand()*15)
 patch('#368552',l,r,2,5);patch(['#fffdf2','#ff92a0','#ffcf59'][a],l-2,r-2,6,4);patch('#ff9235',l,r-1,2,2)}
}
for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(tile(i,j)==='#'){
 let x=at(i),y=at(j)+6
 oval(m,'#418854',x,y,13,5);patch('#764632',x-4,y-14,8,15);patch('#bc7740',x-2,y-14,3,14)
 for(let [a,b,r,c] of [[0,-15,15,'#175949'],[0,-19,15,'#228357'],[-4,-23,11,'#41ae54'],[3,-26,10,'#55c959'],[-1,-31,7,'#afe861']])oval(m,c,x+a,y+b,r,r*.84)
 patch('#dcf87d',x-7,y-31,5,3)
}
for(let [i,j] of houses){
 let x=i*T-24,y=j*T-48
 patch('#653e3f',x,y+21,72,51);patch('#ffe5a5',x+3,y+24,66,44)
 for(let a of [8,49]){patch('#94583c',x+a,y+40,15,17);patch('#74daec',x+a+2,y+42,11,12);patch('#fff9df',x+a+6,y+42,2,12);patch('#fff9df',x+a,y+48,15,2)}
 patch('#884430',x+27,y+43,18,29);patch('#ca7840',x+30,y+46,12,24);patch('#ffd652',x+38,y+56,3,3)
 for(let a=0;a<6;a++){let dx=8-a*3;patch('#713646',x+dx,y+a*6-6,72-2*dx,9);patch(i===14?'#3978ae':'#cf4e42',x+dx+2,y+a*6-5,68-2*dx,6);patch(i===14?'#69b5dc':'#ff9060',x+dx+2,y+a*6-5,68-2*dx,2)}
}
let partner=25,age=5,got=[],mode='home',px=11,py=12,fx=10,fy=12,dir=0,route=[],dx=0,dy=0,prev=0,moveTime=0,near=-1,focus=0,muted=false,saveOK=true,answer=0
let hero={x:at(px),y:at(py)},pal={x:at(fx),y:at(fy)},ox=0,oy=0
const distance=([,,x,y])=>Math.hypot(px-x,py-y)
function closest(){return wild.map((_,i)=>i).filter(i=>!got.includes(i)).sort((a,b)=>distance(wild[a])-distance(wild[b]))[0]}
function resize(){let s=Math.max(innerHeight/(H*T),innerWidth/820,1.45,Math.min(3.5,innerWidth/242,innerHeight/350));land.width=Math.min(820,Math.ceil(innerWidth/s));land.height=Math.min(H*T,Math.ceil(innerHeight/s));g.imageSmoothingEnabled=false}
window.addEventListener('resize',resize);resize()
function speak(t){if(!window.speechSynthesis)return;speechSynthesis.cancel();if(muted)return;let u=new SpeechSynthesisUtterance(t);u.lang='id-ID';u.rate=.9;speechSynthesis.speak(u)}
function screen(name,html){mode=name;route=[];dx=dy=0;ui.innerHTML=html;window.speechSynthesis?.cancel()}
function resetPos(){px=11;py=12;fx=10;fy=12;dir=0;hero={x:at(px),y:at(py)};pal={x:at(fx),y:at(fy)}}
function home(){partner=25;resetPos();got=[];screen('home','<div class=cover><div><div class=label>✦ Petualangan sains ✦</div><h1>Pulau <b>Pijar</b></h1></div><div><p class=light>Pilih usia penjelajah</p><div class=row><button class=gold onclick="start(5)">5 tahun ▶</button><button class=aqua onclick="start(8)">8 tahun ▶</button></div><a href="ekspedisi/" style="background:#19354a;padding:10px 15px;border-radius:16px;font-size:17px">Main Ekspedisi · 1.025 Pokémon →</a><br><a href="kredit.html">Kredit gambar</a></div></div>')}
function start(a){age=a;try{let d=JSON.parse(localStorage.getItem('pulau-pijar-1-'+age));if(d){got=d.got;partner=d.partner||25;px=d.x;py=d.y;fx=px;fy=py;hero={x:at(px),y:at(py)};fx=blocked(px-1,py)?px:px-1;pal={x:at(fx),y:at(py)}}}catch{saveOK=false}
play();speak('Ayo jalan bersama Pikachu! Geser tuas atau ketuk Pokémon. Tekan cari untuk mendekati teman baru.')}
function save(){try{localStorage.setItem('pulau-pijar-1-'+age,JSON.stringify({got,x:px,y:py,partner}))}catch{saveOK=false}}
function play(){
screen('map','<header><button aria-label="Menu" onclick="menu()">☰</button><button class=gold onclick="album()">Album '+got.length+'/12</button></header><div id=hint></div><footer><div id=stick><i></i></div><button class=gold id=go onclick="seek()">Cari</button></footer>')
let joy=$('stick')
function steer(e){let r=joy.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,k=Math.max(1,Math.hypot(x,y)/32)
joy.firstChild.style.translate=x/k+'px '+y/k+'px';route=[];dx=dy=0
if(Math.max(Math.abs(x),Math.abs(y))>7){if(Math.abs(x)>Math.abs(y))dx=Math.sign(x);else dy=Math.sign(y)}}
joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId);steer(e)}
joy.onpointermove=e=>{if(joy.hasPointerCapture(e.pointerId))steer(e)}
joy.onlostpointercapture=()=>{dx=dy=0;joy.firstChild.style.translate='0 0'}
hint()}
function hint(){if(mode!=='map')return
near=closest();let close=near!=null&&distance(wild[near])<=1.5
$('hint').textContent=zones[zone(px)]+' • '+(!saveOK?'Gagal menyimpan':near==null?'Koleksi lengkap!':close?wild[near][1]+' di dekatmu':route.length?'Ikuti jejak kuning':'Ketuk Pokémon')
$('go').textContent=near==null?'Album':close?'Sapa':route.length?'Stop':'Cari'}
function path(x,y){
if(blocked(x,y))return
let q=[[px,py,[]]],seen=new Set([px+py*W])
for(let [a,b,p] of q){
 if(a===x&&b===y){route=p;hint();return}
 for(let [u,v] of [[a+1,b],[a,b+1],[a-1,b],[a,b-1]])if(!blocked(u,v)&&!seen.has(u+v*W)){seen.add(u+v*W);q.push([u,v,p.concat([[u,v]])])}
}}
function seek(){if(route.length){route=[];hint();return}if(near==null)return album();if(distance(wild[near])<=1.5)return meet(near);path(...wild[near].slice(2,4))}
land.onpointerdown=e=>{if(mode!=='map')return
let x=(e.clientX*land.width/innerWidth+ox-12)/T,y=(e.clientY*land.height/innerHeight+oy-12)/T
let i=wild.findIndex((w,j)=>!got.includes(j)&&Math.hypot(w[2]-x,w[3]-y)<1.05)
if(i>=0){if(distance(wild[i])<1.6)meet(i);else path(...wild[i].slice(2,4))}else path(Math.round(x),Math.round(y))}
const keys={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}
window.onkeydown=e=>{if(mode==='map'&&keys[e.key]){route=[];[dx,dy]=keys[e.key];e.preventDefault()}}
window.onkeyup=window.onblur=()=>{dx=dy=0}
function update(){
if(time<moveTime||mode!=='map'||(!route.length&&!dx&&!dy))return
const [x,y]=route.shift()||[px+dx,py+dy];if(blocked(x,y))return
dir=x>px?6:x<px?2:y>py?0:4;fx=px;fy=py;px=x;py=y;moveTime=time+185;hint()
if(!route.length&&near!=null&&distance(wild[near])===0)meet(near)
else if(!route.length&&tile(px,py)==='g'&&near!=null&&distance(wild[near])<=1.5&&Math.random()<.23)meet(near)
}
function draw(t){
let dt=Math.min(60,t-prev);prev=time=t;update()
let walking=time<moveTime
for(let [obj,x,y] of [[hero,px,py],[pal,fx,fy]])for(let [axis,n] of [['x',x],['y',y]])obj[axis]+=Math.sign(at(n)-obj[axis])*Math.min(Math.abs(at(n)-obj[axis]),dt*.14)
let w=land.width,h=land.height
ox=Math.round(Math.max(0,Math.min(map.width-w,hero.x-w/2)));oy=Math.round(Math.max(0,Math.min(map.height-h,hero.y-h*.51)))
g.drawImage(map,-ox,-oy)
for(let [x,y] of route)oval(g,'#ffef5a',at(x)-ox,at(y)-oy,3,3)
wild.forEach(([id,n,x,y],i)=>{
if(got.includes(i))return
let a=at(x)-ox,b=at(y)-oy;if(a< -32||b< -32||a>w+32||b>h+32)return
oval(g,'#23574355',a,b+8,11,4);sprite(g,id,'Idle',a,b-2,0,1.18)
if(mode==='map'){let v=b-26+Math.round(Math.sin(time/290+i)*2);oval(g,'#203749',a,v,7,7);oval(g,'#ffdf49',a,v,6,6);box(g,'#173449',a-1,v-4,2,5);box(g,'#173449',a-1,v+2,2,2)}
})
let a=Math.round(hero.x)-ox,b=Math.round(hero.y)-oy
oval(g,'#23574366',a,b+8,10,4)
sprite(g,partner,walking?'Walk':'Idle',pal.x-ox,pal.y-oy-3,walking?dir:0)
if(pics.player.naturalWidth){g.save();g.translate(a,b);if(dir===6)g.scale(-1,1);g.drawImage(pics.player,walking?32*(Math.floor(t/90)%4):0,dir===0?0:dir===4?144:48,32,48,-16,-30,32,48);g.restore()}
if($('battle'))battle()
if(mode==='album')document.querySelectorAll('.grid canvas').forEach((el,i)=>{let c=el.getContext('2d');c.clearRect(0,0,50,36);sprite(c,wild[i][0],'Idle',25,18)})
requestAnimationFrame(draw)}
function card(name,html){screen(name,'<div class=veil><section class=card>'+html+'</section></div>')}
function follow(id){partner=id;save();play()}
function menu(){card('menu','<h2>Pulau Pijar</h2><p>Geser tuas atau ketuk jalan. Tekan <b>Cari</b> untuk berjalan otomatis. Dekati tanda seru dan bantu Pokémon agar masuk album.</p><p>Temukan 4 teman di setiap wilayah. Seberangi jembatan ke timur untuk menjelajah lebih jauh.</p><button onclick="muted=!muted;menu()">Suara '+(muted?'mati':'aktif')+'</button> <button onclick="save();home()">Ganti usia</button><p><button onclick="follow(25)">Ajak Pikachu</button></p><button class=gold onclick="play()">Lanjutkan</button>')}
function album(){card('album','<h2>Album • '+got.length+'/12</h2><p>'+(got.length===12?'🏆 Penjelajah Pulau Pijar':'Ketuk teman atau cari yang belum ditemukan.')+'</p><div class=grid>'+wild.map(([id,n],i)=>'<button class="'+(got.includes(i)?'aqua':'dim')+'" onclick="inspectFriend('+i+')"><canvas width=50 height=36></canvas>'+(got.includes(i)?n:zones[Math.floor(i/4)].split(' ')[0])+'</button>').join('')+'</div><br><button class=gold onclick="play()">Kembali</button>')}
function inspectFriend(i){if(got.includes(i))return fact(i,true);play();if(distance(wild[i])<1.6)meet(i);else path(...wild[i].slice(2,4))}
function stage(){return '<canvas width=216 height=72 id=battle></canvas>'}
function battle(){let c=$('battle').getContext('2d'),id=wild[focus][0]
box(c,'#88ddff',0,0,216,72);oval(c,'#fffced',30,16,20,5);oval(c,'#fffced',39,12,9,6);oval(c,'#fff690',182,12,8,8)
for(let x=0;x<250;x+=22)oval(c,'#53ba84',x,48,19,16+Math.sin(x)*6)
box(c,'#b3e36e',0,43,216,30);oval(c,'#75bf63',158,45,39,9);oval(c,'#75bf63',54,63,40,9)
sprite(c,id,mode==='fact'?'Hop':'Idle',156,32,1,1.55)
sprite(c,partner===id?25:partner,mode==='success'?'Attack':'Idle',54,47,5,1.65)}
function explain(i){return i===3?(age===5?'Dua apel ditambah satu apel menjadi tiga apel.':'Empat kelompok berisi tiga apel. Tiga tambah tiga tambah tiga tambah tiga sama dengan dua belas.'):wild[i][6]}
function meet(i){
focus=i;let [id,n,,,q5,q8,f]=wild[i], [q,...opts]=(age===5?q5:q8).split('|')
answer=Math.floor(Math.random()*opts.length);[opts[0],opts[answer]]=[opts[answer],opts[0]]
card('quiz','<div class=row><button onclick="play()">‹</button><h2>'+n+'</h2><button aria-label="Dengarkan" id=read>🔊</button></div>'+stage()+'<p>'+q+'</p><div class=answers>'+opts.map((o,j)=>'<button onclick="check('+j+',this)"><span>'+o.split(' ')[0]+'</span>'+o.slice(o.indexOf(' ')+1)+'</button>').join('')+'</div><div id=feedback aria-live=polite></div>')
let words=n+'. '+q+' '+opts.map(o=>o.slice(o.indexOf(' ')+1)).join('. ')
$('read').onclick=()=>{muted=false;speak(words)};speak(words)}
function check(j,el){
if(mode!=='quiz')return
if(j!==answer){el.disabled=true;el.style.background='#ffdbb9';let msg='Coba lagi. '+explain(focus);$('feedback').innerHTML='<p>'+msg+'</p>';speak(msg);return}
mode='success';el.className='aqua';if(!got.includes(focus))got.push(focus);save()
setTimeout(()=>{if(mode==='success')fact(focus,false)},600)}
function fact(i,book){focus=i;let w=wild[i],msg=book?w[1]:w[1]+' jadi temanmu!'
card('fact','<h2>'+msg+'</h2>'+stage()+'<p>'+explain(i)+'</p><p>'+(got.length===12?'🏆 Semua teman ditemukan!':'⭐ '+got.length+' / 12 teman')+'</p><p><button class=aqua onclick="follow('+w[0]+')">Ajak '+w[1]+' berjalan</button></p><div class=row><button onclick="meet('+i+')">Ulangi</button><button class=gold onclick="'+(book?'album()':'play()')+'">'+(book?'Album':'Jelajahi lagi')+'</button></div>');speak(msg+'. '+explain(i))}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode!=='home')save()})
home();requestAnimationFrame(draw)
