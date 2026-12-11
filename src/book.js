import { photos } from '../data/photos.js';
import { el, picture, button, reduced } from './dom.js';

export function book(view, collection, origin, done) {
  const projects=collection.projects;
  if (!projects.length) { view.append(el('p','paper','作品本正在准备中。')); return {}; }
  const heading=el('h3','book-title',collection.label);
  const cradle=el('div','book-cradle'), volume=el('div','volume'), rings=el('div','rings');
  rings.setAttribute('aria-hidden','true');
  rings.append(el('i'),el('i'),el('i')); cradle.append(volume);
  const nav=el('div','book-nav'), count=el('span');
  count.setAttribute('aria-live','polite');
  const prev=button('上一页',()=>turn(-1)),next=button('下一页',()=>turn(1));
  nav.append(prev,count,next);
  const projectNav=el('div','project-picker');
  view.append(heading,cradle,nav,projectNav);
  let spread=0,index=0,leaves=[],timer=0,busy=false,closing=false;
  const delay=()=>reduced()?15:600;
  function face(data,side,isCover){
    const node=el('div','face '+side+(isCover?' cover':''));
    const copy=el('div','page-copy');
    if(data.subtitle) copy.append(el('small','',data.subtitle));
    if(data.title)copy.append(el('h4','',data.title));
    const photo=data.image?{src:data.image,title:data.alt||data.title||''}:photos[data.photo];
    if(photo)copy.append(picture(photo.src,photo.title));
    if(data.text)copy.append(el('p','',data.text));
    node.append(copy); return node;
  }
  function build(i) {
    index=i;spread=0;const project=projects[i];
    const pages=[{title:project.title,subtitle:project.subtitle},...project.pages];
    if(pages.length%2===0)pages.push({});
    pages.push({title:'Fin',subtitle:project.title});
    volume.replaceChildren();leaves=[];
    for(let n=0;n<pages.length;n+=2){
      const sheet=el('div','leaf');
      sheet.append(face(pages[n],'recto',n===0),face(pages[n+1],'verso',n+2===pages.length));
      volume.append(sheet);leaves.push(sheet);
    }
    volume.append(rings);refresh(); 
  }
  function refresh(){
    volume.dataset.closed=spread===0?'front':spread===leaves.length?'back':'';
    leaves.forEach((leaf,i)=>{
      leaf.style.transform='rotateY('+(i<spread?-180:0)+'deg)';
      leaf.style.zIndex=i<spread?i+1:leaves.length-i;
      for(const [side,node] of [...leaf.children].entries()){
        const visible=side===0?i===spread:i===spread-1;
        node.inert=!visible;node.setAttribute('aria-hidden',String(!visible));
      }
    });
    prev.disabled=spread===0;next.textContent=spread===leaves.length?'收起本子':spread===0?'打开本子':'下一页';
    count.textContent=spread===0?'封面':spread===leaves.length?'封底':spread+' / '+(leaves.length-1);
  }
  function turn(dir) {
    if(busy||closing)return;
    if(dir>0&&spread===leaves.length){close();return;}
    const target=Math.max(0,Math.min(leaves.length,spread+dir));
    if(target===spread)return;
    const leaf=leaves[Math.min(spread,target)];
    busy=true;spread=target;refresh();leaf.style.zIndex=leaves.length+3;
    clearTimeout(timer);timer=setTimeout(()=>{busy=false;refresh();},delay());
  }
  function travel(reverse) {
    const box=cradle.getBoundingClientRect(),now=origin?.getBoundingClientRect();
    const dx=now?now.left+now.width/2-box.left-box.width/2:0;
    const dy=now?now.top+now.height/2-box.top-box.height/2:box.height*.3;
    const frames=[{transform:'translate('+dx+'px,'+dy+'px) scale(.13)',opacity:.2},{transform:'none',opacity:1}];
    return cradle.animate(reverse?frames.reverse():frames,{duration:reduced()?1:470,easing:'cubic-bezier(.2,.72,.25,1)',fill:'both'});
  }
  async function close(){
    if(closing)return;closing=true;clearTimeout(timer);
    if(spread>0&&spread<leaves.length){spread=spread>leaves.length/2?leaves.length:0;refresh();await new Promise(r=>setTimeout(r,delay()));}
    await travel(true).finished.catch(()=>{});done();
  }
  function onKey(e){
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1);}
  }
  view.addEventListener('keydown',onKey);
  volume.addEventListener('click',e=>{
    const r=volume.getBoundingClientRect();turn(spread===0||spread===leaves.length||e.clientX>r.left+r.width/2?1:-1);
  });
  for(let i=0;i<projects.length;i++) if(projects.length>1)
    projectNav.append(button(projects[i].title,()=>{if(!busy&&!closing){build(i);turn(1);}}));
  build(index);busy=true;
  travel(false).finished.then(()=>{if(!closing){busy=false;turn(1);}}).catch(()=>{});
  next.focus({preventScroll:true});
  return {close,dispose(){closing=true;clearTimeout(timer);view.removeEventListener('keydown',onKey);}};
}

