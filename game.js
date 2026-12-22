(() => {
  const $ = s => document.querySelector(s);
  const world = $('#world'), ctx = world.getContext('2d');
  const preview = $('#avatarPreview'), pctx = preview.getContext('2d');
  const mini = $('#miniMap'), mctx = mini.getContext('2d');
  const TILE = 32, MAP_W = 34, MAP_H = 26;
  const state = {name:'눈송이',hair:'bob',outfit:'red',hairColor:'#493044',x:16.5,y:15.2,target:null, gifts:[], treeItems:[], treeTool:'gold', camera:{x:0,y:0}, modal:null, toastTimer:null};
  const gifts = [
    {id:'bell',name:'황금 방울',desc:'맑은 종소리가 들릴 것 같은 작은 방울',color:'#e6b94f'},
    {id:'candy',name:'눈꽃 사탕',desc:'달콤한 겨울밤을 닮은 사탕 지팡이',color:'#d85b60'},
    {id:'snow',name:'눈송이 브로치',desc:'손바닥 위에서 반짝이는 눈 결정',color:'#b8e1e8'},
    {id:'sock',name:'포근한 양말',desc:'따뜻한 마음이 가득 담긴 선물 양말',color:'#c95d58'},
    {id:'star',name:'별빛 오너먼트',desc:'마을의 밤을 밝혀주는 작은 별',color:'#f0ce77'}
  ];
  const giftSpots = [{x:5.5,y:5.5},{x:27.5,y:6.5},{x:8.5,y:20.5},{x:27.5,y:19.5},{x:17.5,y:3.5}];
  const villageImage = new Image();
  villageImage.src = 'assets/village.png';
  const letters = [
    '오늘 하루도 여기까지 오느라 정말 수고했어요.\\n작은 행복이 눈처럼 소복소복 쌓이길 바라요.\\n\\n당신은 생각보다 훨씬 반짝이는 사람이에요.',
    '혹시 오늘 조금 지쳤나요?\\n따뜻한 코코아 한 모금처럼 마음이 포근해졌으면 좋겠어요.\\n\\n메리 크리스마스! 당신의 내일을 응원해요.',
    '누군가에게는 당신의 미소가 크리스마스 선물일지도 몰라요.\\n그러니 오늘도 자신에게 다정하기로 해요.\\n\\n작은 마을에서, 큰 응원을 보냅니다.'
  ];
  const rand = n => Math.floor(Math.random()*n);
  function resize(){const dpr=Math.min(devicePixelRatio||1,2);world.width=Math.floor(innerWidth*dpr);world.height=Math.floor(innerHeight*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}
  addEventListener('resize',resize); resize();

  function pixel(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
  function drawAvatar(c,x,y,scale=1){
    c.save();c.translate(x,y);c.scale(scale,scale);
    pixel(c,8,27,16,4,'#52675d');pixel(c,10,29,12,2,'#344d49');
    // boots and legs
    pixel(c,10,23,5,7,'#57443e');pixel(c,19,23,5,7,'#57443e');pixel(c,9,28,7,3,'#8d5546');pixel(c,18,28,7,3,'#8d5546');
    const coat=state.outfit==='red'?'#b94f55':state.outfit==='green'?'#477e69':'#648da5';
    const shade=state.outfit==='red'?'#803e4a':state.outfit==='green'?'#315d53':'#496b87';
    pixel(c,7,15,18,11,coat);pixel(c,9,15,14,3,'#f5e9d3');pixel(c,14,16,4,9,shade);pixel(c,12,20,2,2,'#f5d27e');pixel(c,19,20,2,2,'#f5d27e');
    // arms
    pixel(c,4,16,4,9,coat);pixel(c,24,16,4,9,coat);pixel(c,4,23,4,4,'#e9b994');pixel(c,24,23,4,4,'#e9b994');
    // face
    pixel(c,9,5,14,12,'#efc39f');pixel(c,7,8,2,7,'#d99e80');pixel(c,23,8,2,7,'#d99e80');
    pixel(c,11,10,2,2,'#3b3b42');pixel(c,19,10,2,2,'#3b3b42');pixel(c,13,14,6,1,'#bd7772');
    // hair styles
    if(state.hair==='bob'){pixel(c,7,4,18,5,state.hairColor);pixel(c,7,7,3,8,state.hairColor);pixel(c,22,7,3,8,state.hairColor);pixel(c,11,5,9,2,state.hairColor);}
    if(state.hair==='long'){pixel(c,7,3,18,6,state.hairColor);pixel(c,7,7,4,17,state.hairColor);pixel(c,21,7,4,17,state.hairColor);pixel(c,11,5,10,2,state.hairColor);}
    if(state.hair==='curl'){pixel(c,8,3,16,5,state.hairColor);pixel(c,6,6,5,6,state.hairColor);pixel(c,21,6,5,6,state.hairColor);pixel(c,7,11,3,5,state.hairColor);pixel(c,22,11,3,5,state.hairColor);pixel(c,11,5,10,2,state.hairColor);}
    if(state.hair==='hat'){pixel(c,7,3,18,5,'#b64d53');pixel(c,9,1,14,4,'#d66b69');pixel(c,12,0,8,3,'#f4ead6');pixel(c,7,7,3,5,state.hairColor);pixel(c,22,7,3,5,state.hairColor);}
    // scarf and highlight
    pixel(c,9,16,14,2,'#f2e7d1');pixel(c,9,17,3,3,'#e6c879');pixel(c,19,17,3,3,'#e6c879');
    c.restore();
  }
  function previewAvatar(){pctx.clearRect(0,0,144,160);pctx.imageSmoothingEnabled=false;drawAvatar(pctx,48,49,1.5)}
  function bindChoices(id,key){$(id).querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{$(id).querySelectorAll('button').forEach(x=>x.classList.remove('active'));b.classList.add('active');state[key]=b.dataset[key];previewAvatar()}))}
  bindChoices('#hairChoices','hair');bindChoices('#outfitChoices','outfit');
  $('#hairColors').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{$('#hairColors').querySelectorAll('button').forEach(x=>x.classList.remove('active'));b.classList.add('active');state.hairColor=b.dataset.color;previewAvatar()}));
  previewAvatar();

  // Procedural pixel-art environment: layered snow, paths, roofs, trees, lights and tiny details.
  function tileType(x,y){
    if(x<0||y<0||x>=MAP_W||y>=MAP_H)return 'water';
    if((x>=14&&x<=19&&y>=10&&y<=17)||(x>=5&&x<=28&&y>=12&&y<=14)||(x>=15&&x<=18&&y>=3&&y<=22))return 'path';
    if((x>=12&&x<=21&&y>=10&&y<=18))return 'plaza';
    return 'snow';
  }
  function drawGround(x,y,sx,sy){
    let t=tileType(x,y),v=(x*17+y*29)%7;
    if(t==='water'){pixel(ctx,sx,sy,TILE,TILE,'#315c63');pixel(ctx,sx+3,sy+7,12,2,'#497982');return}
    pixel(ctx,sx,sy,TILE,TILE,t==='snow'?'#d8e8dc':t==='path'?'#c9c5a9':'#d8c9a7');
    if(t==='snow'){pixel(ctx,sx+v*3%24,sy+5+(v%3)*7,3,2,'#f3f5e8');pixel(ctx,sx+20,sy+23,2,2,'#b8d0c6');}
    if(t==='path'){pixel(ctx,sx,sy+5,32,2,'#b9b79f');pixel(ctx,sx+5+(v%4)*5,sy+18,3,2,'#e4dcc4');}
    if(t==='plaza'){pixel(ctx,sx,sy,TILE,TILE,'#e3d7b8');pixel(ctx,sx+3,sy+3,26,26,'#e9dfc6');pixel(ctx,sx+7,sy+7,18,18,'#d8ceb3');}
    if((x+y)%4===0){pixel(ctx,sx+4,sy+4,2,2,'#fff');}
  }
  function drawTree(x,y,size=1,decorated=false){
    const s=TILE*size, px=x,py=y;
    pixel(ctx,px+s*.38,py+s*.66,s*.24,s*.34,'#79513d');
    for(let i=0;i<3;i++){let yy=py+i*s*.2;pixel(ctx,px+s*(.5-.22*(i+1)/3),yy,s*(.44*(i+1)/3),s*.28,['#2d6557','#34745e','#3c8066'][i]);}
    pixel(ctx,px+s*.43,py+s*.1,s*.14,s*.12,'#f4d47d');
    for(let i=0;i<5;i++){let ax=px+s*(.27+(i%2)*.2),ay=py+s*(.34+Math.floor(i/2)*.13);pixel(ctx,ax,ay,3*size,3*size,i%2?'#d75c60':'#f0d17b');}
    pixel(ctx,px+s*.15,py+s*.78,s*.7,2*size,'#f4eee0');
  }
  function drawHouse(x,y,w=3,h=3,roof='#a94d50'){
    const sx=x*TILE,sy=y*TILE,ww=w*TILE,hh=h*TILE;
    pixel(ctx,sx+5,sy+24,ww-10,hh-20,'#e9dfc9');pixel(ctx,sx+2,sy+18,ww-4,10,roof);pixel(ctx,sx+8,sy+8,ww-16,14,roof);
    pixel(ctx,sx+12,sy+10,ww-24,4,'#f5eee0');pixel(ctx,sx+ww/2-5,sy+hh-25,10,25,'#765447');
    pixel(ctx,sx+12,sy+hh-42,10,10,'#f4d78c');pixel(ctx,sx+ww-22,sy+hh-42,10,10,'#f4d78c');
    pixel(ctx,sx+12,sy+hh-43,10,2,'#fff2c7');pixel(ctx,sx+ww-22,sy+hh-43,10,2,'#fff2c7');
    pixel(ctx,sx+ww*.2,sy+hh-5,ww*.6,5,'#fff');pixel(ctx,sx+ww*.35,sy+3,ww*.3,4,'#f4eee0');
    // garland
    for(let i=0;i<5;i++)pixel(ctx,sx+12+i*(ww-24)/4,sy+25+(i%2)*3,3,3,['#eac86e','#d96a66','#7ba58a'][i%3]);
  }
  function drawMailbox(x,y){
    const sx=x*TILE,sy=y*TILE;
    pixel(ctx,sx+10,sy+12,13,19,'#a94750');pixel(ctx,sx+8,sy+8,17,7,'#c65b5b');
    pixel(ctx,sx+11,sy+10,11,3,'#f1d9b0');pixel(ctx,sx+15,sy+16,4,5,'#f6e5c4');
    pixel(ctx,sx+13,sy+4,7,5,'#e9d3a6');pixel(ctx,sx+15,sy+1,3,4,'#f6e5c4');
    pixel(ctx,sx+7,sy+29,19,3,'#7c5147');
  }
  function drawLamp(x,y){
    const sx=x*TILE,sy=y*TILE;pixel(ctx,sx+13,sy+10,6,22,'#4b5a51');pixel(ctx,sx+8,sy+5,16,13,'#465b53');pixel(ctx,sx+11,sy+8,10,7,'#f8d98b');pixel(ctx,sx+6,sy+3,20,3,'#e8dfc6');pixel(ctx,sx+12,sy+25,8,3,'#a6b9a5');pixel(ctx,sx+9,sy+7,2,2,'#fff5d5');
  }
  function drawWorld(){
    const W=innerWidth,H=innerHeight,scale=Math.max(1,Math.min(W/(MAP_W*TILE),H/(MAP_H*TILE)));
    const viewW=W/scale,viewH=H/scale;
    state.camera.x=Math.max(0,Math.min(MAP_W*TILE-viewW,state.x*TILE-viewW/2));
    state.camera.y=Math.max(0,Math.min(MAP_H*TILE-viewH,state.y*TILE-viewH/2));
    ctx.save();ctx.scale(scale,scale);ctx.translate(-state.camera.x,-state.camera.y);
    // High-detail hand-painted pixel-art PNG village background.
    ctx.imageSmoothingEnabled = false;
    if(villageImage.complete && villageImage.naturalWidth){
      ctx.drawImage(villageImage,0,0,MAP_W*TILE,MAP_H*TILE);
    } else {
      for(let y=0;y<MAP_H;y++)for(let x=0;x<MAP_W;x++)drawGround(x,y,x*TILE,y*TILE);
    }
    // Collectible gifts remain interactive and are drawn over the background.
    giftSpots.forEach((g,i)=>{if(state.gifts.includes(i))return;drawGift(ctx,g.x*TILE-9,g.y*TILE-8,0.8,i);});
    // decorative snow patches and pine garlands
    for(let i=0;i<18;i++){let x=((i*47)%MAP_W)*TILE+8,y=((i*31+9)%MAP_H)*TILE+9;pixel(ctx,x,y,3,3,'#f7fbf0');}
    // avatar and nameplate
    drawAvatar(ctx,state.x*TILE-16,state.y*TILE-30,1);
    ctx.fillStyle='#36564e';ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.fillText(state.name,state.x*TILE,state.y*TILE+12);
    // soft vignette
    ctx.restore();
  }
  function drawGift(c,x,y,s=1,i=0){
    c.save();c.translate(x,y);c.scale(s,s);
    const colors=['#d95c5b','#4d8b78','#d5a94f','#7596ad','#b4779b'];let col=colors[i%5];
    pixel(c,2,9,24,18,col);pixel(c,0,7,28,5,'#f3dfb8');pixel(c,11,7,5,20,'#f3dfb8');pixel(c,9,2,5,6,'#e7c46e');pixel(c,14,2,5,6,'#e7c46e');pixel(c,12,0,4,4,'#f8e3a5');pixel(c,5,13,4,4,'#fff8dc');
    c.restore();
  }
  function drawMini(){mctx.clearRect(0,0,112,78);mctx.fillStyle='#cbded1';mctx.fillRect(0,0,112,78);mctx.fillStyle='#d8c9a7';mctx.fillRect(37,28,40,25);mctx.fillRect(0,35,112,9);mctx.fillRect(51,0,10,78);mctx.fillStyle='#a94d50';mctx.fillRect(6,5,18,14);mctx.fillStyle='#4e776b';mctx.fillRect(85,5,19,14);mctx.fillStyle='#b77b4d';mctx.fillRect(6,57,18,14);mctx.fillStyle='#547b8c';mctx.fillRect(87,57,17,14);mctx.fillStyle='#2f765c';mctx.fillRect(52,29,9,12);mctx.fillStyle='#f2d77e';mctx.fillRect(state.x/MAP_W*112-2,state.y/MAP_H*78-2,5,5);}
  function loop(){drawWorld();drawMini();requestAnimationFrame(loop)}loop();

  function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(state.toastTimer);state.toastTimer=setTimeout(()=>t.classList.remove('show'),2200)}
  function showModal(html){$('#modalContent').innerHTML=html;$('#modalLayer').classList.remove('hidden');state.modal=true}
  function closeModal(){$('#modalLayer').classList.add('hidden');state.modal=false}
  $('#modalClose').onclick=closeModal;$('#modalLayer').addEventListener('click',e=>{if(e.target.id==='modalLayer')closeModal()});
  function giftArt(i){return `<canvas width="64" height="64" data-gift-art="${i}"></canvas>`}
  function paintGiftArts(){document.querySelectorAll('[data-gift-art]').forEach(c=>{let g=c.getContext('2d');drawGift(g,17,16,1.05,Number(c.dataset.giftArt))})}
  function openCollection(){
    let html=`<div class="modal-kicker">YOUR WINTER TREASURES</div><h2 class="modal-title">크리스마스 선물 도감</h2><p style="text-align:center;font-size:11px;color:#879187">마을에 숨겨진 선물 다섯 개를 찾아보세요.</p><div class="gift-grid">${gifts.map((g,i)=>`<div class="gift-item"><div class="gift-art">${state.gifts.includes(i)?giftArt(i):'<span style="font-size:27px;color:#b9b6a9">?</span>'}</div><strong>${state.gifts.includes(i)?g.name:'아직 발견하지 못했어요'}</strong><small>${state.gifts.includes(i)?g.desc:'마을 어딘가에 숨어 있어요'}</small></div>`).join('')}</div>`;
    showModal(html);paintGiftArts();
  }
  $('#collectionBtn').onclick=openCollection;
  function openLetter(){let l=letters[rand(letters.length)].replaceAll('\\n','<br>');showModal(`<div class="modal-kicker">A LETTER FROM THE VILLAGE</div><h2 class="modal-title">크리스마스 우체통</h2><div class="letter-paper">${l}<div class="letter-sign">언제나 당신의 편, 마을지기</div></div><div style="text-align:center;margin-top:15px"><button class="soft-btn" id="anotherLetter">다른 편지 읽기</button></div>`);$('#anotherLetter').onclick=openLetter}
  function openTree(){
    const items=state.treeItems;
    showModal(`<div class="modal-kicker">MAKE YOUR OWN MAGIC</div><h2 class="modal-title">나만의 크리스마스 트리</h2><p style="text-align:center;font-size:11px;color:#849087">장식 종류를 고른 뒤 트리 위 원하는 곳을 톡 눌러주세요.</p><div class="tree-stage"><canvas id="treeCanvas" width="190" height="220"></canvas></div><div class="tree-tools"><button class="tree-tool active" data-tool="gold">금빛 오너먼트</button><button class="tree-tool" data-tool="red">빨간 오너먼트</button><button class="tree-tool" data-tool="light">전구</button><button class="tree-tool" data-tool="star">별 장식</button></div><div class="tree-actions"><button class="soft-btn" id="clearTree">장식 모두 지우기</button><button class="soft-btn" id="finishTree">꾸미기 완료</button></div>`);
    const c=$('#treeCanvas'),g=c.getContext('2d');let tool=state.treeTool;
    function paint(){g.clearRect(0,0,190,220);g.fillStyle='#b5d0c1';g.fillRect(0,0,190,220);g.fillStyle='#8a6546';g.fillRect(85,181,20,25);for(let i=0;i<4;i++){g.fillStyle=['#2b6856','#34775f','#3c8468','#468e70'][i];g.fillRect(95-(i+1)*20,45+i*36,(i+1)*40,47)}g.fillStyle='#f1d17b';g.fillRect(90,28,10,10);g.fillRect(94,21,3,23);g.fillRect(84,31,22,3);items.forEach(o=>{g.fillStyle=o.t==='red'?'#d95b60':o.t==='light'?'#f9e28c':o.t==='star'?'#f4d174':'#e5b94d';if(o.t==='star'){g.fillRect(o.x-5,o.y-2,10,4);g.fillRect(o.x-2,o.y-5,4,10)}else g.fillRect(o.x-3,o.y-3,7,7)});}
    paint();c.onclick=e=>{let r=c.getBoundingClientRect(),x=(e.clientX-r.left)*190/r.width,y=(e.clientY-r.top)*220/r.height;if(y<35||y>190||x<35||x>155)return;items.push({x,y,t:tool});paint()};
    document.querySelectorAll('.tree-tool').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tree-tool').forEach(x=>x.classList.remove('active'));b.classList.add('active');tool=b.dataset.tool;state.treeTool=tool});
    $('#clearTree').onclick=()=>{state.treeItems=[];paint()};$('#finishTree').onclick=()=>{closeModal();toast('나만의 트리가 반짝반짝 빛나요!')};
  }
  $('#treeShortcut').onclick=openTree;
  function nearestInteraction(){
    const candidates=[{x:17,y:11,type:'tree'},{x:12.1,y:15.5,type:'mailbox'}];
    giftSpots.forEach((g,i)=>{if(!state.gifts.includes(i))candidates.push({...g,type:'gift',i})});
    let best=null,dist=99;candidates.forEach(o=>{let d=Math.hypot(state.x-o.x,state.y-o.y);if(d<1.35&&d<dist){best=o;dist=d}});return best;
  }
  function interact(){
    let o=nearestInteraction();if(!o)return;
    if(o.type==='gift'){state.gifts.push(o.i);$('#giftCount').textContent=`${state.gifts.length}/5`;let g=gifts[o.i];showModal(`<div class="modal-kicker">A LITTLE PRESENT FOR YOU</div><h2 class="modal-title">선물을 발견했어요!</h2><div style="display:grid;place-items:center;margin:8px">${giftArt(o.i)}</div><p style="text-align:center;color:#526b61;font-size:14px;font-weight:bold">${g.name}</p><p style="text-align:center;color:#8b9588;font-size:11px">${g.desc}</p><div style="text-align:center;margin-top:13px"><button class="soft-btn" id="giftOk">도감에 담기</button></div>`);paintGiftArts();$('#giftOk').onclick=()=>{closeModal();toast(`${g.name}을(를) 도감에 추가했어요!`)}}
    else if(o.type==='mailbox')openLetter();else openTree();
  }
  function walkTo(wx,wy){
    const x=Math.max(1.2,Math.min(MAP_W-1.2,wx)),y=Math.max(1.2,Math.min(MAP_H-1.2,wy));
    // Keep the avatar on walkable ground; trees/buildings are solid obstacles.
    const obstacles=[[2,2,6,6],[25,2,30,6],[2,17,6,21],[26,17,31,21],[1,7,2,9],[7,2,8,3],[10,5,11,6],[22,3,23,4],[31,8,32,9],[4,14,5,15],[9,22,10,23],[23,22,24,23],[31,14,32,15]];
    if(obstacles.some(a=>x>a[0]-.35&&x<a[2]+.35&&y>a[1]-.35&&y<a[3]+.35)){toast('그곳에는 갈 수 없어요!');return}
    state.target={x,y};
  }
  function movement(){if(!state.target)return;let dx=state.target.x-state.x,dy=state.target.y-state.y,d=Math.hypot(dx,dy);if(d<.08){state.x=state.target.x;state.y=state.target.y;state.target=null;interact();return}let step=.075;state.x+=dx/d*step;state.y+=dy/d*step}
  setInterval(movement,16);
  function screenToWorld(e){const r=world.getBoundingClientRect(),scale=Math.max(1,Math.min(innerWidth/(MAP_W*TILE),innerHeight/(MAP_H*TILE)));return {x:(e.clientX-r.left)/scale+state.camera.x,y:(e.clientY-r.top)/scale+state.camera.y}}
  world.addEventListener('pointerdown',e=>{if(state.modal)return;let p=screenToWorld(e);let wx=p.x/TILE,wy=p.y/TILE;
    // Tapping near a landmark walks to its edge, then opens it.
    const targets=[{x:12.1,y:15.5},{x:17,y:11},...giftSpots.filter((g,i)=>!state.gifts.includes(i))];
    let nearest=targets.sort((a,b)=>Math.hypot(a.x-wx,a.y-wy)-Math.hypot(b.x-wx,b.y-wy))[0];
    if(nearest&&Math.hypot(nearest.x-wx,nearest.y-wy)<1.15){let dx=state.x-nearest.x,dy=state.y-nearest.y,d=Math.hypot(dx,dy)||1;walkTo(nearest.x+dx/d*.85,nearest.y+dy/d*.85)}
    else walkTo(wx,wy);
  });
  // Mini-map taps move the player to the selected region.
  $('#mapToggle').addEventListener('click',e=>{let r=mini.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*MAP_W,y=(e.clientY-r.top)/r.height*MAP_H;walkTo(x,y)});
  $('#startBtn').onclick=()=>{state.name=$('#nickname').value.trim()||'눈송이';$('#playerName').textContent=state.name;$('#intro').classList.add('hidden');$('#village').classList.remove('hidden');resize();toast(`${state.name}님, 눈 내리는 마을에 오신 걸 환영해요!`)};
  function updateClock(){let d=new Date();$('#dateTime').textContent=`${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}  ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};updateClock();setInterval(updateClock,10000);
})();