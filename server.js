const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const norm=s=>String(s||'').trim().toLocaleLowerCase('tr').replace(/â/g,'a').replace(/î/g,'i').replace(/û/g,'u');
// Büyük harfle başlayan maddeler (özel isimler) alınmaz
const dicFile=process.env.DIC||path.join(__dirname,'node_modules/dictionary-tr/index.dic');
const DICT=new Set();
for(const l of fs.readFileSync(dicFile,'utf8').split('\n')){
  const w=l.split(/[\/\t\r]| \w\w:/)[0].trim();
  if(/^[a-zçğıöşüâîû]{2,}$/.test(w))DICT.add(norm(w));
}
const CATS={"hayvan": "aslan,at,ayı,ahtapot,akbaba,arı,antilop,balina,balık,baykuş,bit,bizon,boğa,bülbül,böcek,ceylan,civciv,çakal,çekirge,çita,deve,domuz,eşek,ejder,fil,fare,flamingo,fok,geyik,goril,güvercin,hamsi,hindi,horoz,hipopotam,iguana,inek,istakoz,ispinoz,jaguar,kedi,köpek,kurt,kuzu,koyun,keçi,kartal,kaplan,kaplumbağa,karınca,kanguru,kirpi,koala,kelebek,kurbağa,leopar,levrek,leylek,lama,maymun,martı,midye,manda,mors,nandu,orangutan,ördek,örümcek,panda,papağan,penguen,pire,porsuk,panter,puma,pelikan,rakun,ren,sincap,sinek,serçe,salyangoz,sırtlan,sansar,solucan,şahin,tavşan,tavuk,timsah,tilki,tavus,turna,tırtıl,uskumru,vaşak,vatoz,yılan,yarasa,yengeç,yunus,zebra,zürafa,akrep,alabalık,anakonda,karga,katır,köstebek,kunduz,keklik,ibis,isketebalığı,emu,ebabil,napolyonbalığı,sazan,somon,sülün,termit,tarantula,lemur,güve,gergedan,engerek,doğan,denizanası,çaylak,bıldırcın,kanarya,kaz,kuğu,ardıç", "sehir": "adana,adıyaman,afyonkarahisar,ağrı,amasya,ankara,antalya,artvin,aydın,balıkesir,bilecik,bingöl,bitlis,bolu,burdur,bursa,çanakkale,çankırı,çorum,denizli,diyarbakır,edirne,elazığ,erzincan,erzurum,eskişehir,gaziantep,giresun,gümüşhane,hakkari,hatay,ısparta,mersin,istanbul,izmir,kars,kastamonu,kayseri,kırklareli,kırşehir,kocaeli,konya,kütahya,malatya,manisa,kahramanmaraş,mardin,muğla,muş,nevşehir,niğde,ordu,rize,sakarya,samsun,siirt,sinop,sivas,tekirdağ,tokat,trabzon,tunceli,şanlıurfa,uşak,van,yozgat,zonguldak,aksaray,bayburt,karaman,kırıkkale,batman,şırnak,bartın,ardahan,ığdır,yalova,karabük,kilis,osmaniye,düzce,antep,urfa,maraş,izmit,adapazarı,antakya,londra,paris,roma,berlin,madrid,atina,tokyo,moskova,kahire,amsterdam,viyana,prag,lizbon,dublin,oslo,sofya,bakü,tahran,bağdat,şam,dubai,astana,kiev,napoli,milano,münih,marsilya,newyork", "yemek": "ayran,aşure,armut,ananas,ayva,bamya,baklava,börek,bulgur,biber,balık,cacık,ciğer,ceviz,çorba,çiğköfte,çilek,dolma,döner,dondurma,domates,elma,erik,enginar,ekmek,fasulye,fındık,fıstık,güveç,gözleme,helva,hurma,hamsi,havuç,hünkarbeğendi,ıspanak,imambayıldı,incir,irmik,kebap,köfte,künefe,kadayıf,karnıyarık,kiraz,kavun,karpuz,kabak,lahmacun,lokum,lahana,limon,makarna,mantı,menemen,muhallebi,mercimek,mısır,muz,nohut,nar,omlet,pide,pilav,pizza,peynir,pırasa,patates,patlıcan,reçel,revani,roka,salata,sarma,simit,sucuk,sütlaç,soğan,şeftali,şakşuka,şehriye,tarhana,tavuk,tost,tulumba,turşu,turp,üzüm,yoğurt,yumurta,yayla,zeytin,zeytinyağı,zerde,marul,maydanoz,nektarin,tahin,pekmez,kaymak,kestane,keşkek,kumpir,midye,sosis,sandviç,hamburger,waffle,kurabiye,poğaça,açma,ezme,iskender,ıslama,lokma,mücver,pastırma,süzme,şöbiyet", "meslek": "aşçı,avukat,akademisyen,aktör,arkeolog,astronot,antrenör,bakkal,berber,bankacı,boyacı,bahçıvan,balıkçı,biyolog,cerrah,camcı,çiftçi,çoban,çevirmen,çilingir,doktor,dişçi,demirci,dalgıç,dedektif,diyetisyen,eczacı,editör,ebe,elektrikçi,emlakçı,fırıncı,fotoğrafçı,fizikçi,futbolcu,garson,gazeteci,güvenlikçi,hakim,hemşire,hostes,heykeltıraş,haberci,itfaiyeci,iktisatçı,işçi,imam,jandarma,jeolog,kasap,kaptan,kuaför,kimyager,kütüphaneci,kuyumcu,lokantacı,lastikçi,mühendis,mimar,müzisyen,marangoz,manav,memur,muhasebeci,noter,nalbant,oyuncu,operatör,öğretmen,overlokçu,postacı,pilot,polis,psikolog,pazarcı,ressam,rehber,reklamcı,savcı,sanatçı,sekreter,şoför,şair,şarkıcı,tamirci,terzi,tesisatçı,temizlikçi,tüccar,uzman,ustabaşı,ütücü,veteriner,vali,yazar,yazılımcı,yönetmen,zabıta,ziraatçı,makinist,madenci,mübaşir,müdür,nakliyeci,optisyen,radyolog,sucu,sunucu,sütçü,tornacı,yorumcu,aşık,arıcı,avcı,astronom,ekonomist,eğitmen,izci,kaynakçı,kameraman,nöbetçi,ayakkabıcı,inşaatçı,illüzyonist"};
for(const k in CATS)CATS[k]=new Set(CATS[k].split(','));
const STARTS=['araba','kalem','deniz','kitap','bahçe','elma','çiçek','masa','orman','güneş'];
const rooms=new Map(),rnd=a=>a[Math.random()*a.length|0];
const last=w=>[...w].reverse().find(c=>c!=='ğ');
const SPIN=3000,ROUNDS=5;
const alive=r=>r.players.filter(p=>!p.out);
function eliminate(r,p){if(!p.out){p.out=true;r.outs.push(p.id);}}
function finish(r){clearTimeout(r.timer);r.state='end';send(r);}
function fresh(r){
  const used=new Set(r.used.map(u=>u.w)),pool=[...(r.mode==='cat'?CATS[r.cat]:STARTS)].filter(w=>!used.has(w));
  r.word=rnd(pool.length?pool:STARTS);r.used.push({w:r.word,n:'Sistem'});
}
// Normal ve kategori modu: sıradaki oyuncuya geç
function next(r,first){
  clearTimeout(r.timer);
  if(alive(r).length<2)return finish(r);
  if(!first)do r.turn=(r.turn+1)%r.players.length;while(r.players[r.turn].out);
  if(r.mode==='cat'&&![...CATS[r.cat]].some(w=>w[0]===last(r.word)&&!r.used.some(u=>u.w===w))){fresh(r);r.note='Sistem yeni kelime verdi';}
  r.end=Date.now()+r.sec*1000;
  r.timer=setTimeout(()=>{const p=r.players[r.turn];eliminate(r,p);r.note=p.name+' elendi';next(r);},r.sec*1000);
  send(r);
}
// En uzun kelime modu
function newRound(r){
  clearTimeout(r.timer);r.round++;r.subs={};r.letter=rnd([...'abcçdefghikmopsştuyz']);
  r.spinEnd=Date.now()+SPIN;r.end=r.spinEnd+r.sec*1000;
  r.timer=setTimeout(()=>endRound(r),SPIN+r.sec*1000);send(r);
}
function endRound(r){
  const found=Object.values(r.subs),best=Math.max(0,...found.map(w=>w.length));
  for(const p of alive(r)){
    const w=r.subs[p.id];
    if(w)p.score+=w.length+(w.length===best?5:0);
    else if(found.length&&r.count>2){eliminate(r,p);}
  }
  if(r.round>=ROUNDS||alive(r).length<2)return finish(r);
  r.note='Yeni tur';newRound(r);
}
const allIn=r=>alive(r).every(p=>r.subs[p.id]);
function ranking(r){
  const by=id=>r.players.find(p=>p.id===id),live=alive(r).sort((a,b)=>b.score-a.score);
  return [...live,...[...r.outs].reverse().map(by).filter(Boolean)].map(p=>p.id);
}
function send(r){
  const end=r.state==='end',rank=end?ranking(r):null;
  for(const p of r.players) if(!p.gone&&p.res) p.res.write('data: '+JSON.stringify({
    code:r.code,state:r.state,sec:r.sec,mode:r.mode,cat:r.cat,host:r.host,me:p.id,note:r.note,rank,
    word:r.word,letter:r.mode==='long'?r.letter:r.word&&last(r.word),turn:r.players[r.turn]?.id,
    left:r.end-Date.now(),spin:r.spinEnd-Date.now(),round:r.round,rounds:ROUNDS,mine:r.subs?.[p.id],
    used:r.mode==='long'?[]:r.used.slice(-30),
    players:r.players.map(x=>({id:x.id,name:x.name,av:x.av,out:x.out,gone:x.gone,on:!!x.res,done:!!r.subs?.[x.id],score:end?x.score:undefined}))})+'\n\n');
}
function leave(r,p){
  const turn=r.players[r.turn]===p;p.gone=true;p.res?.end();p.res=null;
  if(r.state==='play')eliminate(r,p);else r.players=r.players.filter(x=>x!==p);
  const rest=r.players.filter(x=>!x.gone);
  if(!rest.length){clearTimeout(r.timer);return rooms.delete(r.code);}
  if(r.host===p.id)r.host=rest[0].id;
  if(r.state!=='play')return send(r);
  if(alive(r).length<2)return finish(r);
  if(r.mode==='long')return allIn(r)?endRound(r):send(r);
  if(turn){r.note=p.name+' ayrıldı';next(r);}else send(r);
}
function act(b){
  const name=String(b.name||'').trim().slice(0,12)||'Oyuncu';
  if(b.act==='create'||b.act==='join'){
    let r;
    if(b.act==='create'){
      let code;do code=crypto.randomBytes(4).toString('hex').slice(0,5).toUpperCase();while(rooms.has(code));
      r={code,players:[],state:'lobby',sec:20,mode:'normal',cat:'hayvan',used:[],outs:[],turn:0,seq:0};rooms.set(code,r);
    }else r=rooms.get(String(b.code).toUpperCase());
    if(!r)return{error:'Bu kodla bir oda yok'};
    if(r.state!=='lobby')return{error:'Bu odada oyun başlamış'};
    if(r.players.length>=10)return{error:'Oda dolu (en çok 10 oyuncu)'};
    const p={id:++r.seq,key:crypto.randomUUID(),name,av:Math.abs(parseInt(b.av)||0)%12,score:0};
    r.players.push(p);r.host??=p.id;
    return{code:r.code,id:p.id,key:p.key};
  }
  const r=rooms.get(b.code),p=r?.players.find(p=>p.id===b.id&&p.key===b.key);
  if(!p)return{error:'Oda bağlantısı koptu, yeniden katıl'};
  const host=p.id===r.host;
  if(b.act==='leave'){leave(r,p);return{ok:1};}
  if(b.act==='set'&&host&&r.state==='lobby'){
    r.sec=Math.min(60,Math.max(10,+b.sec||20));if(['normal','cat','long'].includes(b.mode))r.mode=b.mode;if(CATS[b.cat])r.cat=b.cat;send(r);
  }else if(b.act==='start'&&host&&r.state!=='play'){
    r.players=r.players.filter(p=>p.res&&!p.gone);
    if(r.players.length<2){send(r);return{error:'Başlamak için en az 2 oyuncu gerekli'};}
    r.players.forEach(p=>{p.score=0;p.out=false;});r.state='play';r.turn=0;r.note='';r.outs=[];
    r.used=[];r.count=r.players.length;
    if(r.mode==='long'){r.round=0;newRound(r);}else{fresh(r);next(r,true);}
  }else if(b.act==='word'&&r.mode==='long'){
    const w=norm(b.word);
    if(r.state!=='play'||p.out)return{error:'Bu turda yazamazsın'};
    if(Date.now()<r.spinEnd)return{error:'Çark henüz dönüyor'};
    if(r.subs[p.id])return{error:'Kelimeni zaten gönderdin'};
    if(w[0]!==r.letter)return{error:`Kelime “${r.letter.toLocaleUpperCase('tr')}” ile başlamalı`};
    if(!DICT.has(w))return{error:'Sözlükte yok'};
    r.subs[p.id]=w;allIn(r)?endRound(r):send(r);
  }else if(b.act==='word'){
    if(r.state!=='play'||r.players[r.turn]!==p)return{error:'Sıra sende değil'};
    if(Date.now()>r.end)return{error:'Süre doldu'};
    const w=norm(b.word),L=last(r.word);
    if(w[0]!==L)return{error:`Kelime “${L.toLocaleUpperCase('tr')}” ile başlamalı`};
    if(r.used.some(u=>u.w===w))return{error:'Bu kelime kullanıldı'};
    if(r.mode==='cat'){if(!CATS[r.cat].has(w))return{error:'Bu kelime kategori listesinde yok'};}
    else if(!DICT.has(w))return{error:'Sözlükte yok (özel isimler sayılmaz)'};
    p.score+=w.length;r.word=w;r.used.push({w,n:p.name});r.note='';next(r);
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
