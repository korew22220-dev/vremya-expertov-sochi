const menu=document.querySelector('.burger'),nav=document.querySelector('.head .nav');
function closeMenu(restore=false){
  if(!nav.classList.contains('open'))return;
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded','false');
  menu.setAttribute('aria-label','Открыть меню');
  if(restore)menu.focus({preventScroll:true});
}
menu.addEventListener('click',()=>{
  if(nav.classList.contains('open'))return closeMenu(true);
  nav.classList.add('open');
  menu.setAttribute('aria-expanded','true');
  menu.setAttribute('aria-label','Закрыть меню');
  nav.scrollTop=0;
  nav.querySelector('a').focus({preventScroll:true});
});
nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
nav.addEventListener('keydown',e=>{
  if(e.shiftKey&&e.key==='Tab'&&e.target===nav.querySelector('a')&&nav.classList.contains('open')){
    e.preventDefault();closeMenu(true);
  }
});
for(const event of ['pointerdown','focusin'])document.addEventListener(event,e=>{
  if(!menu.contains(e.target)&&!nav.contains(e.target))closeMenu();
});
matchMedia('(max-width:760px)').addEventListener('change',()=>closeMenu());
const lightbox=document.querySelector('#lightbox');let activePhoto=0,visiblePhotos=[];
function updatePhoto(){const b=visiblePhotos[activePhoto];if(!b)return;const im=lightbox.querySelector('img');im.src=b.dataset.photo;im.alt=b.querySelector('img').alt;document.querySelector('#photo-count').textContent=`${activePhoto+1} / ${visiblePhotos.length}`}
document.querySelectorAll('[data-photo]').forEach(b=>b.addEventListener('click',()=>{visiblePhotos=[...document.querySelectorAll('[data-photo]')].filter(x=>!x.closest('[hidden]'));activePhoto=visiblePhotos.indexOf(b);updatePhoto();lightbox.showModal()}));
function stepPhoto(n){if(visiblePhotos.length){activePhoto=(activePhoto+n+visiblePhotos.length)%visiblePhotos.length;updatePhoto()}}
document.querySelectorAll('[data-lightbox-step]').forEach(b=>b.addEventListener('click',()=>stepPhoto(Number(b.dataset.lightboxStep))));document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu(true);if(lightbox?.open){if(e.key==='ArrowRight')stepPhoto(1);if(e.key==='ArrowLeft')stepPhoto(-1)}});document.querySelectorAll('dialog').forEach(d=>{d.querySelector('.close')?.addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})});
document.querySelectorAll('.review-controls').forEach(controls=>{
  const track=controls.parentElement.querySelector('.reviews');
  if(!track)return;
  const [prev,next]=controls.querySelectorAll('[data-scroll]');
  function refresh(){
    const end=track.scrollWidth-track.clientWidth;
    controls.hidden=end<=1;
    prev.disabled=track.scrollLeft<=1;
    next.disabled=track.scrollLeft>=end-1;
  }
  for(const button of [prev,next])button.addEventListener('click',()=>{
    const [first,second]=track.children;
    if(second)track.scrollBy({left:Number(button.dataset.scroll)*(second.offsetLeft-first.offsetLeft),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  });
  track.addEventListener('scroll',refresh,{passive:true});
  new ResizeObserver(refresh).observe(track);
  refresh();
});
const search=document.querySelector('#price-search');let category='all';const normal=s=>s.toLocaleLowerCase('ru').replaceAll('ё','е').trim();
function filterPrices(){const q=normal(search?.value||'');let count=0;document.querySelectorAll('#price-results .price-group').forEach(g=>{let shown=0;g.querySelectorAll('.price-row').forEach(r=>{const matches=(category==='all'||g.dataset.category===category)&&normal(r.dataset.search).includes(q);r.hidden=!matches;if(matches)shown++});g.hidden=shown===0;count+=shown});const label=document.querySelector('#results-count');if(label)label.textContent=`Найдено услуг: ${count}`;const empty=document.querySelector('#empty-search');if(empty)empty.hidden=count>0}
search?.addEventListener('input',filterPrices);document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{category=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});filterPrices()}));document.querySelector('#clear-search')?.addEventListener('click',()=>{search.value='';category='all';document.querySelectorAll('[data-filter]').forEach(x=>{const on=x.dataset.filter==='all';x.classList.toggle('active',on);x.setAttribute('aria-pressed',String(on))});filterPrices();search.focus()});
document.querySelectorAll('[data-gallery-filter]').forEach(b=>b.addEventListener('click',()=>{const type=b.dataset.galleryFilter;document.querySelectorAll('[data-gallery-filter]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});document.querySelectorAll('[data-gallery-category]').forEach(x=>x.hidden=type!=='all'&&type!==x.dataset.galleryCategory)}));
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('pending');obs.unobserve(e.target)}}),{threshold:.06});document.querySelectorAll('.reveal').forEach(e=>{e.classList.add('pending');obs.observe(e)})}

;(function(){
const motion=!matchMedia('(prefers-reduced-motion:reduce)').matches,head=document.querySelector('.header'),portrait=document.querySelector('.home-hero-photo img')
let busy=false
function update(){
 head.classList.toggle('scrolled',scrollY>30)
 head.style.setProperty('--read',Math.min(100,100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+'%')
 if(motion&&portrait&&innerWidth>760)portrait.style.setProperty('--shift',Math.min(105,scrollY*.15)+'px')
 busy=false
}
addEventListener('scroll',()=>{if(!busy){busy=true;requestAnimationFrame(update)}},{passive:true});update()
if(!motion||!window.IntersectionObserver)return
const io=new IntersectionObserver(entries=>entries.forEach(({target:t,isIntersecting:on})=>{
 if(!on)return
 io.unobserve(t)
 if(t.matches('strong')){
 const raw=t.textContent.trim(),begin=performance.now()
 function tick(now){let k=Math.min(1,(now-begin)/1400);t.textContent=k===1?raw:(Number(raw)*(1-(1-k)**3)).toFixed(1);if(k<1)requestAnimationFrame(tick)}
 requestAnimationFrame(tick)
 }else{t.classList.remove('waiting');t.classList.add('entered')}
}),{threshold:.04})
document.querySelectorAll('.service,.reason,.review').forEach((el,i)=>{
 el.style.setProperty('--delay',(i%3)*.095+'s');el.classList.add('waiting');io.observe(el)
 if(matchMedia('(hover:hover)').matches)el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.setProperty('--x',e.clientX-r.left+'px');el.style.setProperty('--y',e.clientY-r.top+'px')})
})
document.querySelectorAll('.score strong,.facts strong,.rating strong').forEach(el=>{if(/^\d\.\d$/.test(el.textContent.trim()))io.observe(el)})
})();

;(()=>{let a=document.querySelector('.home-hero .actions'),bar=document.querySelector('.mobile-bar');if(a&&bar&&'IntersectionObserver' in window)new IntersectionObserver(([entry])=>bar.classList.toggle('visible',entry.boundingClientRect.bottom<75),{rootMargin:'-75px 0px 0px 0px'}).observe(a)})()
