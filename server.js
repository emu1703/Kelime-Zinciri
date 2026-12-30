const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const norm=s=>String(s||'').trim().toLocaleLowerCase('tr').replace(/â/g,'a').replace(/î/g,'i').replace(/û/g,'u');
// Büyük harfle başlayan maddeler (özel isimler) alınmaz
const dicFile=process.env.DIC||path.join(__dirname,'node_modules/dictionary-tr/index.dic');
const DICT=new Set();
for(const l of fs.readFileSync(dicFile,'utf8').split('\n')){
  const w=l.split(/[\/\t\r]| \w\w:/)[0].trim();
  if(/^[a-zçğıöşüâîû]{2,}$/.test(w))DICT.add(norm(w));
}
const STARTS=['araba','kalem','deniz','kitap','bahçe','elma','çiçek','masa','orman','güneş'];
const rooms=new Map(),rnd=a=>a[Math.random()*a.length|0];
const last=w=>[...w].reverse().find(c=>c!=='ğ');
function send(r){
  for(const p of r.players) if(p.res) p.res.write('data: '+JSON.stringify({
    code:r.code,state:r.state,sec:r.sec,rounds:r.rounds,host:r.host,me:p.id,word:r.word,letter:r.word&&last(r.word),
    turn:r.players[r.turn]?.id,left:r.end-Date.now(),note:r.note,used:r.used.slice(-30),
    players:r.players.map(({id,name,av,score,res})=>({id,name,av,score,on:!!res}))})+'\n\n');
}
function next(r,first){
  clearTimeout(r.timer);
  if(!first){r.done++;r.turn=(r.turn+1)%r.players.length;}
  for(let i=0;i<r.players.length&&!r.players[r.turn].res;i++){r.done++;r.turn=(r.turn+1)%r.players.length;}
  if(r.done>=r.rounds*r.players.length||r.players.length<2){r.state='end';return send(r);}
  r.end=Date.now()+r.sec*1000;
  r.timer=setTimeout(()=>{r.note=r.players[r.turn].name+' süreyi kaçırdı';next(r);},r.sec*1000);
  send(r);
}
function act(b){
  const name=String(b.name||'').trim().slice(0,12)||'Oyuncu';
  if(b.act==='create'||b.act==='join'){
    let r;
    if(b.act==='create'){
      let code;do code=crypto.randomBytes(4).toString('hex').slice(0,5).toUpperCase();while(rooms.has(code));
      r={code,players:[],state:'lobby',sec:20,rounds:5,used:[],turn:0,seq:0};rooms.set(code,r);
    }else r=rooms.get(String(b.code).toUpperCase());
    if(!r)return{error:'Bu kodla bir oda yok'};
    if(r.state!=='lobby')return{error:'Bu odada oyun başlamış'};
    if(r.players.length>=10)return{error:'Oda dolu (en çok 10 oyuncu)'};
    const p={id:++r.seq,key:crypto.randomUUID(),name,av:(r.seq-1)%10,score:0};
    r.players.push(p);r.host??=p.id;
    return{code:r.code,id:p.id,key:p.key};
  }
  const r=rooms.get(b.code),p=r?.players.find(p=>p.id===b.id&&p.key===b.key);
  if(!p)return{error:'Oda bağlantısı koptu, yeniden katıl'};
  const host=p.id===r.host;
  if(b.act==='set'&&host&&r.state==='lobby'){
    r.sec=Math.min(60,Math.max(10,+b.sec||20));r.rounds=[3,5,10].includes(+b.rounds)?+b.rounds:5;send(r);
  }else if(b.act==='start'&&host&&r.state!=='play'){
    r.players=r.players.filter(p=>p.res);
    if(r.players.length<2){send(r);return{error:'Başlamak için en az 2 oyuncu gerekli'};}
    r.players.forEach(p=>p.score=0);r.state='play';r.turn=0;r.done=0;r.note='';
    r.word=rnd(STARTS);r.used=[{w:r.word,n:'Sistem',p:0}];next(r,true);
  }else if(b.act==='word'){
    if(r.state!=='play'||r.players[r.turn]!==p)return{error:'Sıra sende değil'};
    if(Date.now()>r.end)return{error:'Süre doldu'};
    const w=norm(b.word),L=last(r.word);
    if(w[0]!==L)return{error:`Kelime “${L.toLocaleUpperCase('tr')}” ile başlamalı`};
    if(r.used.some(u=>u.w===w))return{error:'Bu kelime kullanıldı'};
    if(!DICT.has(w))return{error:'Sözlükte yok (özel isimler sayılmaz)'};
    p.score+=w.length;r.word=w;r.used.push({w,n:p.name,p:w.length});r.note=`${p.name} +${w.length} puan`;next(r);
  }
  return{ok:1};
}
http.createServer((q,res)=>{
  const u=new URL(q.url,'http://x');
  if(u.pathname==='/events'){
    const r=rooms.get(u.searchParams.get('code')),p=r?.players.find(p=>p.key===u.searchParams.get('key'));
    if(!p){res.writeHead(204);return res.end();}
    res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache','X-Accel-Buffering':'no'});
    p.res=res;send(r);
    const ping=setInterval(()=>res.write(':\n\n'),20000);
    q.on('close',()=>{
      clearInterval(ping);if(p.res!==res)return;p.res=null;
      setTimeout(()=>{
        if(p.res)return;
        if(r.state==='lobby')r.players=r.players.filter(x=>x!==p);
        if(!r.players.some(x=>x.res)){clearTimeout(r.timer);return rooms.delete(r.code);}
        if(r.host===p.id)r.host=r.players.find(x=>x.res).id;
        send(r);
      },30000);
      send(r);
    });return;
  }
  if(u.pathname==='/api'&&q.method==='POST'){
    let d='';q.on('data',c=>{d+=c;if(d.length>2000)q.destroy();});
    q.on('end',()=>{let o;try{o=act(JSON.parse(d))}catch{o={error:'Geçersiz istek'}}res.end(JSON.stringify(o));});return;
  }
  const f=path.join(__dirname,'public',u.pathname==='/'?'index.html':path.basename(u.pathname));
  fs.readFile(f,(e,d)=>{if(e){res.writeHead(404);return res.end();}
    res.writeHead(200,{'Content-Type':f.endsWith('.jpg')?'image/jpeg':'text/html; charset=utf-8'});res.end(d);});
}).listen(process.env.PORT||3000,()=>console.log('Hazır, sözlük:',DICT.size));
