import { content } from '../data/content.js';
import { photos } from '../data/photos.js';
import { $, el, picture, button } from './dom.js';
import { toaster } from './toaster.js';
import { book } from './book.js';
import { gallery } from './gallery.js';

const panel=$('#panel'),view=$('#view'),closeButton=$('#panelClose'),back=$('#panelBack');
const entries=[['plain','原味吐司',content.books.plain.label],['cat','猫形吐司',content.books.cat.label],['basket','贝果篮','摄影与创作'],['profile','早餐小票','关于我'],['butter','黄油','联系与主页']];
let experience={},opener=null;
$('#brand').textContent=content.site.brand; document.title=content.site.title;$('#site-title').textContent=content.site.title;
const oven=toaster((key,origin)=>show('book',content.books[key].label,()=>book(view,content.books[key],origin,hide)),content.site.tableTitle);
function hide(){
  experience.dispose?.();experience={};panel.close();view.replaceChildren();
  if(opener?.isConnected&&!opener.hidden)opener.focus({preventScroll:true});
}
function leave(){if(experience.close)experience.close();else hide();}
panel.addEventListener('cancel',e=>{e.preventDefault();leave();});closeButton.addEventListener('click',leave);
back.addEventListener('click',()=>openBasket());
const lightbox=$('#lightbox');
$('.close',lightbox).addEventListener('click',()=>lightbox.close());
lightbox.addEventListener('click',e=>{if(e.target===lightbox||e.target.tagName==='FIGURE')lightbox.close();});
function show(kind,title,render,parent=false){
  if(!panel.open){opener=document.activeElement;panel.showModal();}
  experience.dispose?.();experience={};view.replaceChildren();view.className='view-'+kind;
  $('#panel-title').textContent=title;back.hidden=!parent;
  closeButton.focus({preventScroll:true});
  experience=render()||{};
}
function list(parent){
  for(const [id,label,description] of entries){
    const row=button('',()=>{
      if(panel.open)hide();
      if(id==='plain'||id==='cat'){oven.snap(id);}else $('#'+id).click();
    });row.append(el('span','',label),el('small','',description));parent.append(row);
  }
}
list($('.mobile-menu'));
$('#guideOpen').addEventListener('click',()=>show('guide','桌面指南',()=>{
  const center=el('div','center-view'),paper=el('article','paper'),nav=el('nav','menu-list');
  paper.append(el('h3','','桌面指南'),nav);list(nav);center.append(paper);view.append(center);
}));
function openBasket(){
  show('basket','贝果篮',()=>{
    const menu=el('nav','basket-menu');view.append(menu);
    for(const collection of content.collections){
      const item=button('',()=>openCollection(collection),'bagel');item.append(picture('assets/objects/bagel-'+collection.bagel+'.webp'),el('span','',collection.en),el('small','',collection.title));menu.append(item);
    }
  });
}
function openCollection(collection){
  show(collection.id,collection.title,()=>{
    if(collection.id==='photos')return gallery(view);
    const scroll=el('div','scroll-view'),paper=el('article','paper collection-entries');
    paper.append(el('h3','',collection.title));
    for(const item of collection.entries||[]){
      const section=el('section');section.append(el('h4','',item.title));
      if(item.video){const video=el('video');video.controls=true;video.playsInline=true;video.src=item.video;section.append(video);}
      else if(photos[item.photo])section.append(picture(photos[item.photo].src,photos[item.photo].title));
      section.append(el('p','',item.text));paper.append(section);
    }
    scroll.append(paper);view.append(scroll);
  },true);
}
$('#basket').addEventListener('click',openBasket);
function emailLink(){const node=el('a','',content.profile.email);node.href='mailto:'+content.profile.email;return node;}
$('#profile').addEventListener('click',()=>show('profile','早餐小票 · 关于我',()=>{
  const data=content.profile,scroll=el('div','scroll-view'),paper=el('article','receipt'),intro=el('section');
  paper.append(el('h3','','PORTFOLIO'));
  if(data.avatar)intro.append(picture(data.avatar,data.name));
  intro.append(el('small','','NAME'),el('h4','',data.name),el('p','',data.role),el('small','','EMAIL'),el('div'));
  intro.lastChild.append(emailLink());intro.append(el('p','',data.intro));paper.append(intro);
  for(const part of data.sections){
    const section=el('section');section.append(el('small','',part.label),el('h4','',part.title));
    for(const line of part.lines)section.append(el('p','',line));paper.append(section);
  }
  const foot=el('footer');foot.append(el('div','barcode'),el('span','','THANK YOU!'));paper.append(foot);scroll.append(paper);view.append(scroll);
}));
$('#butter').addEventListener('click',()=>show('butter',content.contact.title,()=>{
  const center=el('div','center-view'),card=el('article','butter-card'),copy=el('div','butter-copy');
  copy.append(el('h3','',content.contact.title),el('p','',content.contact.note),emailLink());
  for(const link of content.contact.links){
    if(link.url){const a=el('a','',link.label);a.href=link.url;copy.append(a);}
    else copy.append(el('span','',link.label+' · 待填写'));
  }
  card.append(copy);center.append(card);view.append(center);
}));

