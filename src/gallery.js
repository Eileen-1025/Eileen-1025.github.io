import { photos } from '../data/photos.js';
import { $, el, picture, button, reduced } from './dom.js';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
const defaults = { radius: 1, pitch: 1, size: 1, sensitivity: 1, damping: 5.2 };
const settingsKey = 'breakfast.gallery.v1';
function readSettings() {
  const result = { ...defaults };
  try {
    const saved = JSON.parse(localStorage.getItem(settingsKey));
    for (const key in result) if (Number.isFinite(saved?.[key])) result[key] = clamp(saved[key], .1, 10);
  } catch {}
  return result;
}
export function gallery(view) {
  const events = new AbortController();
  const on = (node, type, fn, options = {}) => node.addEventListener(type, fn, { ...options, signal: events.signal });
  if (!photos.length) { view.append(el('p','paper','相册暂时为空。')); return {}; }
  const settings = readSettings();
  const stage = el('div', 'gallery-stage');
  stage.tabIndex = 0;
  stage.setAttribute('aria-label', '螺旋相册，可用方向键、滚轮或单指拖动浏览');
  const world = el('div', 'gallery-world');
  const core = picture('assets/objects/bagel-grain.webp');
  core.className = 'gallery-core';
  world.append(core);
  stage.append(world);
  const bar = el('div','gallery-bar');
  const tools = el('details','gallery-settings');
  tools.append(el('summary','','画廊设置'));
  const controls = el('div');
  tools.append(controls);
  view.append(stage,bar,tools);
  let progress = 0, speed = 0, start = performance.now(), previous = 0, raf = 0;
  let ready = false, dragging = null, lastDragEnd = -Infinity, selected = null;
  const box = $('#lightbox');
  const count = photos.length * Math.ceil(22 / photos.length);
  const spacing = .51;
  const span = count * spacing;
  const cards = Array.from({length:count}, (_,i) => {
    const photo = photos[i % photos.length];
    const card = button('',() => { if (ready && performance.now()-lastDragEnd>260) showDetail(card,photo); },'photo-card');
    card.setAttribute('aria-label', '查看大图：' + photo.title);
    loadPhoto(card,photo);
    world.append(card);
    return card;
  });
  function loadPhoto(card,photo,retry=false) {
    const src = new URL(photo.src,document.baseURI);
    if (retry && src.origin===location.origin) src.searchParams.set('retry',Date.now());
    const img = picture(src.href);
    img.style.objectPosition = photo.focus || 'center';
    on(img,'load',()=>card.classList.remove('failed'));
    on(img,'error',()=>{
      card.classList.add('failed');
      card.textContent=photo.title+' · 点击重试';
    });
    card.replaceChildren(img);
  }
  function showDetail(card,photo) {
    if (card.classList.contains('failed')) {
      loadPhoto(card,photo,true);
      return;
    }
    selected=card; speed=0;
    $('#fullPhoto').src=photo.src; $('#fullPhoto').alt=photo.title;
    $('#light-title').textContent=photo.title;
    box.showModal();
  }
  on(box,'close',()=>{ if(selected?.isConnected) selected.focus({preventScroll:true}); selected=null; });
  function step(dir) { if(ready && !box.open) { progress+=dir*spacing; speed=0; draw(performance.now()); } }
  const prev=button('‹',()=>step(-1),'round'),next=button('›',()=>step(1),'round');
  prev.setAttribute('aria-label','向前浏览'); next.setAttribute('aria-label','向后浏览');
  bar.append(prev,next,el('span','','滚动或拖动浏览 · 点照片放大'),el('span','touch-hint','滑动 · 点按放大'));
  const sliders=[];
  for(const [key,title,min,max] of [['radius','半径',.55,1.45],['pitch','螺距',.6,1.5],['size','照片大小',.65,1.4],['sensitivity','灵敏度',.3,2],['damping','阻尼',2,9]]) {
    const label=el('label','',title), input=el('input');
    Object.assign(input,{type:'range',min,max,step:.05,value:settings[key]});
    on(input,'input',()=>{settings[key]=+input.value; save(); draw(performance.now());});
    label.append(input);controls.append(label);sliders.push([input,key]);
  }
  function save(){try {localStorage.setItem(settingsKey,JSON.stringify(settings));}catch{}}
  controls.append(button('恢复默认',()=>{Object.assign(settings,defaults);for(const [input,key] of sliders)input.value=settings[key];save();draw(performance.now());}),
    button('重播入场',()=>{ready=false;progress=0;speed=0;start=performance.now();schedule();}));
  let w=1,h=1;
  function measure() {w=stage.clientWidth;h=stage.clientHeight;draw(performance.now());}
  const observer=new ResizeObserver(measure);observer.observe(stage);
  function draw(now) {
    const reveal = reduced() ? 1 : clamp((now-start)/2200,0,1);
    ready = reveal===1;
    const eased=1-(1-reveal)**3;
    const radius=Math.min(w*.285,h*.36)*settings.radius;
    const heightPerRad=Math.min(w*.097,h*.158)*settings.pitch;
    const width=Math.min(w*.19,h*.176)*settings.size;
    stage.style.perspective=Math.max(600,radius*4)+'px';
    for(let i=0;i<count;i++){
      const t=((i*spacing+progress+(eased-1)*3.8+span*.5)%span+span)%span-span*.5;
      const angle=t-1.82;
      const x=radius*Math.sin(angle),y=heightPerRad*t,z=radius*Math.cos(angle);
      const depth=(1+Math.cos(angle))*.5;
      const edge=clamp((span*.5-Math.abs(t))/.6,0,1);
      const entrance=clamp((reveal*1.35-(t/span+.5)*.35)*3,0,1);
      const card=cards[i];
      card.style.width=width+'px';
      card.style.transform='translate(-50%,-50%) translate3d('+x+'px,'+y+'px,'+z+'px) rotateY('+Math.sin(angle)*48+'deg)';
      card.style.opacity=(.32+.68*depth)*edge*entrance;
      card.style.filter='saturate('+(.55+.45*depth)+') contrast('+(.82+.18*depth)+')';
      card.tabIndex=ready && Math.abs(y)<h*.36 && edge>.8 && depth>.1 ? 0:-1;
      card.style.pointerEvents=ready && edge>.15 ? 'auto':'none';
    }
    prev.disabled=next.disabled=!ready;
  }
  function tick(now){
    raf=0; const dt=clamp((now-previous)/1000,0,.05); previous=now;
    if(!dragging && !box.open){progress+=speed*dt;speed*=Math.exp(-settings.damping*dt);}
    draw(now);
    if(!ready||Math.abs(speed)>.012)schedule(); else speed=0;
  }
  function schedule(){if(!raf){previous=performance.now();raf=requestAnimationFrame(tick);}}
  on(stage,'wheel',e=>{e.preventDefault();if(!ready||box.open)return;
    const delta=(Math.abs(e.deltaY)>=Math.abs(e.deltaX)?e.deltaY:e.deltaX)*(e.deltaMode===1?16:e.deltaMode===2?h:1);
    progress+=clamp(delta,-220,220)*.0035*settings.sensitivity;speed=reduced()?0:clamp(delta*.012,-4,4);
    draw(performance.now());schedule();
  },{passive:false});
  on(stage,'pointerdown',e=>{if(!ready||!e.isPrimary||e.button!==0)return;speed=0;
    dragging={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,last:performance.now(),moved:false};
  });
  on(stage,'pointermove',e=>{if(!dragging||e.pointerId!==dragging.id)return;
    if(!dragging.moved && Math.hypot(e.clientX-dragging.x,e.clientY-dragging.y)<6)return;
    stage.setPointerCapture(e.pointerId);dragging.moved=true;
    const now=performance.now(),dx=e.clientX-dragging.lastX,dy=e.clientY-dragging.lastY;
    const delta=(dx+dy)*.009*settings.sensitivity;
    progress+=delta;speed=clamp(delta*1000/Math.max(8,now-dragging.last),-10,10);
    Object.assign(dragging,{lastX:e.clientX,lastY:e.clientY,last:now});draw(now);
  });
  function release(e){
    if(!dragging||e.pointerId!==dragging.id)return;
    if(dragging.moved)lastDragEnd=performance.now();
    if(!dragging.moved||performance.now()-dragging.last>100||reduced()||e.type==='pointercancel')speed=0;
    dragging=null;schedule();
  }
  on(window,'pointerup',release);on(window,'pointercancel',release);
  on(view,'keydown',e=>{if(e.target.closest('details')||box.open)return;
    if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(e.key)){e.preventDefault();step(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1);}
  });
  measure();schedule();stage.focus({preventScroll:true});
  return { dispose(){events.abort();observer.disconnect();cancelAnimationFrame(raf);if(box.open)box.close();} };
}

