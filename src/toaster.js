import { sceneLayout as layout } from '../assets/scene/layout.js';
import { $, el, picture, reduced } from './dom.js';
const art = file => 'assets/scene/' + file + '.webp';
const hd = file => art('hd/' + file);
function place(node,[x,y,w,h]){
  const [width,height]=layout.canvas;
  Object.assign(node.style,{left:x/width*100+'%',top:y/height*100+'%',width:w/width*100+'%',height:h/height*100+'%'});
}
const homeHint='拖一片吐司到面包机，烤出一本作品集。';
export function toaster(openBook,title) {
  const stage=$('#stage'),loaded=$('#loaded'),oven=$('#oven'),status=$('#status'),restore=$('#restore');
  const recipes={
    plain:{pos:layout.slice, image:hd, art:'slice', loose:'slice', label:'原味吐司'},
    cat:{pos:layout.catSlice, image:art, art:'cat', loose:'cat-slice',label:'猫形吐司'}
  };
  const pieces={};let active=null,drag=null,timer=0,snapMotion=null;
  $('#sceneBase').src=hd('table');
  const mark=title.image?picture(title.image):el('span','custom-title',title.text);
  mark.classList.add('scene-title');mark.setAttribute('aria-hidden','true');place(mark,layout.title);$('#sceneBase').after(mark);
  for(const [id,pos] of [['basket',layout.basket],['profile',layout.receipt],['butter',layout.butter],['oven',layout.toaster],['loaded',layout.upright],['lever',layout.lever]])place($('#'+id),pos);
  place($('.slot-halo'),layout.slot);
  const [width,height]=layout.canvas;
  const mask=layout.nearSlotLip.map(([x,y])=>x/width*100+'% '+y/height*100+'%');
  $('#front').src=hd('table');
  $('#front').style.clipPath='polygon('+mask.join(',')+')';
  $('#lever').src=art('lever');
  stage.style.setProperty('--lever-drop','255%');
  stage.style.setProperty('--bread-drop','121%');
  const state=()=>stage.dataset.state;
  function update(name,msg) {
    stage.dataset.state=name;status.textContent=msg;restore.hidden=['idle','dragging'].includes(name);
    oven.dataset.tip=name==='popped'?'打开刚烤好的作品':name==='snapped'?'压下拨杆':'把吐司放进这里';
    oven.setAttribute('aria-label',oven.dataset.tip);
  }
  function reset() {
    clearTimeout(timer);snapMotion?.cancel();snapMotion=null;
    drag=null;active=null;delete stage.dataset.near;
    for(const [key,piece] of Object.entries(pieces)){
      piece.hidden=false;piece.classList.remove('is-lifted');place(piece,recipes[key].pos);
    }
    loaded.hidden=true;update('idle',homeHint);
  }
  function bake(){
    if(state()!=='snapped')return;
    clearTimeout(timer);snapMotion?.cancel();snapMotion=null;
    update('baking','吐司和拨杆已下压，正在烘烤……');
    timer=setTimeout(()=>{
      const recipe=recipes[active];
      $('img',loaded).src=recipe.image(recipe.art+'-done');
      update('popped','烤好了！点弹出的吐司，翻开作品本。');
      loaded.setAttribute('aria-label','打开'+recipes[active].label+'作品本');
    },reduced()?260:1250);
  }
  function snap(key,from){
    reset();active=key;pieces[key].hidden=true;loaded.hidden=false;place(loaded,layout.upright);
    const recipe=recipes[key];
    loaded.dataset.recipe=key;
    $('img',loaded).src=recipe.image(recipe.art+'-raw');
    loaded.setAttribute('aria-label','压下拨杆，烘烤吐司');
    update('snapped','吐司已对齐槽口，即将下压烘烤。');
    if(from && !reduced()){
      const to=loaded.getBoundingClientRect();
      const dx=from.left+from.width/2-to.left-to.width/2;
      const dy=from.top+from.height/2-to.top-to.height/2;
      snapMotion=loaded.animate(
        [{transformOrigin:'center',transform:'translate('+dx+'px,'+dy+'px) scale('+from.width/to.width+','+from.height/to.height+')'},
         {transformOrigin:'center',transform:'none'}],
        {duration:210,easing:'cubic-bezier(.2,.75,.25,1)'}
      );
    }
    loaded.focus({preventScroll:true});timer=setTimeout(bake,reduced()?200:680);
  }
  function hearth(){
    if(state()==='snapped')bake();
    else if(state()==='popped')openBook(active,loaded);
    else if(state()==='idle'){status.textContent='先选桌上的原味吐司或猫形吐司，也可以直接点击放入。';pieces.plain.focus({preventScroll:true});}
  }
  loaded.addEventListener('click',hearth);oven.addEventListener('click',hearth);
  restore.addEventListener('click',()=>{const previous=active;reset();pieces[previous]?.focus({preventScroll:true});});
  function coords(e){
    const box=stage.getBoundingClientRect();
    const [width,height]=layout.canvas;
    return [(e.clientX-box.left)/box.width*width,(e.clientY-box.top)/box.height*height];
  }
  function near(x,y){const [sx,sy,w,h]=layout.slot;return x>=sx-13&&x<=sx+w+13&&y>=sy-25&&y<=sy+h+10;}
  for(const [key,recipe] of Object.entries(recipes)){
    const piece=el('button','piece');pieces[key]=piece;piece.id='toast-'+key;piece.dataset.tip=recipe.label+' · 拖入面包机';
    piece.setAttribute('aria-label',recipe.label+'，拖动或点击放入吐司机');piece.append(picture(recipe.image(recipe.loose)));place(piece,recipe.pos);$('#pieces').append(piece);
    let lastDrop=-Infinity;
    piece.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||drag||state()==='baking'||state()==='snapped')return;
      if(state()==='popped')reset();
      const [x,y]=coords(e);drag={key,id:e.pointerId,dx:x-recipe.pos[0],dy:y-recipe.pos[1],x:e.clientX,y:e.clientY,moved:false};
      piece.setPointerCapture(e.pointerId);
    });
    piece.addEventListener('pointermove',e=>{
      if(!drag||drag.key!==key||e.pointerId!==drag.id)return;
      if(!drag.moved && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;
      drag.moved=true;active=key;piece.classList.add('is-lifted');
      const [x,y]=coords(e);place(piece,[x-drag.dx,y-drag.dy,...recipe.pos.slice(2)]);stage.dataset.near=String(near(x,y));
      if(state()!=='dragging')update('dragging','把吐司拖到右侧面包机的前槽。');
    });
    piece.addEventListener('pointerup',e=>{
      if(!drag||drag.key!==key||e.pointerId!==drag.id)return;
      const moved=drag.moved;drag=null;if(!moved)return;
      lastDrop=performance.now();
      if(near(...coords(e)))snap(key,piece.getBoundingClientRect());else reset();
    });
    piece.addEventListener('lostpointercapture',()=>{if(drag?.key===key)reset();});
    piece.addEventListener('pointercancel',()=>{if(drag?.key===key)reset();});
    piece.addEventListener('click',e=>{
      if(e.detail&&performance.now()-lastDrop<500)return;
      if(!['baking','snapped'].includes(state()))snap(key);
    });
  }
  return {snap,reset};
}

