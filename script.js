const menu=document.querySelector('.menu-btn');
const nav=document.querySelector('#navLinks');
const links=[...document.querySelectorAll('.nav-links a')];
const sections=links.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);

menu.addEventListener('click',()=>{
  const open=nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});
links.forEach(a=>a.addEventListener('click',()=>{
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded','false');
}));

const navObserver=new IntersectionObserver(entries=>{
  const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
  if(!visible) return;
  links.forEach(a=>a.classList.toggle('active', a.getAttribute('href')==='#'+visible.target.id));
},{rootMargin:'-20% 0px -65% 0px',threshold:[0,.25,.5,.75,1]});
sections.forEach(s=>navObserver.observe(s));

const revealObserver=new IntersectionObserver(entries=>{
  entries.forEach((entry)=>{
    if(entry.isIntersecting){
      entry.target.classList.add('in');
      revealObserver.unobserve(entry.target);
    }
  });
},{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>revealObserver.observe(el));

const mascotSelect=document.querySelector('#mascotSelect');
const mascotImage=document.querySelector('#mascotImage');
const mascotMessage=document.querySelector('#mascotMessage');
const mascotCharacter=document.querySelector('.mascot-character');
const mascots={
  dog:{name:'小汪',image:'assets/dog.webp',messages:['汪！歡迎來到 Jimmy 的履歷網站！','想認識 Jimmy 的作品嗎？往下看看專案經歷吧！','有興趣合作的話，歡迎透過 Email 聯絡 Jimmy！']},
  penguin:{name:'企鵝',image:'assets/penguin.webp',messages:['嗨！我是企鵝，很高興認識你！','Jimmy 對 AI、機器學習和全端開發很有興趣喔！','看看獎項與專案，了解 Jimmy 的故事吧！']}
};
let mascotIndex=0;
const showMascot=()=>{
  const mascot=mascots[mascotSelect.value];
  mascotImage.src=mascot.image;
  mascotImage.alt=mascot.name;
  mascotCharacter.setAttribute('aria-label',`和${mascot.name}說話`);
  mascotMessage.textContent=mascot.messages[mascotIndex];
};
try{
  const saved=localStorage.getItem('resume-mascot');
  if(Object.hasOwn(mascots,saved)) mascotSelect.value=saved;
}catch{}
showMascot();
mascotSelect.addEventListener('change',()=>{
  mascotIndex=0;
  showMascot();
  try{localStorage.setItem('resume-mascot',mascotSelect.value)}catch{}
});
mascotCharacter.addEventListener('click',()=>{
  mascotIndex=(mascotIndex+1)%mascots[mascotSelect.value].messages.length;
  showMascot();
});

const avatarCanvas=document.querySelector('#liveAvatar');
if(avatarCanvas && window.PIXI?.live2d?.Live2DModel){
  const app=new PIXI.Application({view:avatarCanvas,autoStart:true,transparent:true,backgroundAlpha:0});
  PIXI.live2d.Live2DModel.from('assets/live2d/mao/Mao.model3.json').then(model=>{
    window.__live2dReady=true;
    window.__live2dModel=model;
    model.anchor.set(.5,.5);
    const modelWidth=model.width;
    const modelHeight=model.height;
    const layoutModel=()=>{
      const width=avatarCanvas.clientWidth;
      const height=avatarCanvas.clientHeight;
      if(!width || !height) return;
      app.renderer.resize(width,height);
      model.scale.set(Math.min(width*.95/modelWidth,height*.95/modelHeight));
      model.position.set(width/2,height/2);
    };
    layoutModel();
    new ResizeObserver(layoutModel).observe(avatarCanvas);
    app.stage.addChild(model);
    model.motion('Idle');
    const setParam=(id,value)=>model.internalModel.coreModel.setParameterValueById(id,value);
    document.addEventListener('pointermove',e=>{
      const r=avatarCanvas.getBoundingClientRect();
      const x=(e.clientX-(r.left+r.width/2))/(r.width/2);
      const y=(e.clientY-(r.top+r.height/2))/(r.height/2);
      setParam('ParamAngleX', Math.max(-30,Math.min(30,x*30)));
      setParam('ParamAngleY', Math.max(-30,Math.min(30,-y*30)));
      setParam('ParamEyeBallX', Math.max(-1,Math.min(1,x)));
      setParam('ParamEyeBallY', Math.max(-1,Math.min(1,-y)));
    });
    avatarCanvas.addEventListener('click',()=>{
      model.motion('TapBody');
    });
  }).catch(err=>{
    window.__live2dError=String(err);
    console.error(err);
  });
}
