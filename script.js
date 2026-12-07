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
  dog:{name:'小汪',image:'assets/dog.webp',messages:{
    top:['汪！歡迎來到 Jimmy 的履歷網站！','往下滑，跟我一起認識 Jimmy 吧！'],
    about:['Jimmy 在中央大學攻讀資訊管理碩士喔！','他關心機器學習、AI 公平性與可解釋性！'],
    projects:['這裡有 Jimmy 的專案作品，快來看看！','從 AI Agent 到醫療 AI，每個專案都有故事！'],
    work:['這裡可以看看 Jimmy 的工作經歷！','Jimmy 曾在資策會擔任工程師喔！'],
    skills:['汪！這些是 Jimmy 擅長的技術！','從 Python、AI 到全端開發，都是他的技能！'],
    awards:['來看看 Jimmy 和團隊的努力成果吧！','這裡有競賽獎項和專業證照喔！'],
    contact:['想合作或聊聊嗎？歡迎聯絡 Jimmy！','Email、LinkedIn 和 GitHub 都可以找到他！']
  }},
  penguin:{name:'企鵝',image:'assets/penguin.webp',messages:{
    top:['嗨！我是企鵝，很高興認識你！','往下滑，我帶你看看 Jimmy 的履歷！'],
    about:['Jimmy 在中央大學研究資訊管理！','他的研究涵蓋資料探勘與可解釋 AI。'],
    projects:['這些專案結合了 AI 和實際應用喔！','看看 Zenith、Live2D 和醫療 AI 的故事吧！'],
    work:['來看看 Jimmy 的工作經歷吧！','Jimmy 曾在資策會擔任工程師。'],
    skills:['這裡整理了 Jimmy 的技術工具箱！','AI、後端、資料和基礎設施都有涉獵喔！'],
    awards:['這裡記錄了 Jimmy 和夥伴們的成就！','競賽獎項和證照都在這裡喔！'],
    contact:['歡迎透過下面的方式聯絡 Jimmy！','想交流或合作的話，隨時打個招呼吧！']
  }}
};
let mascotIndex=0;
let mascotSection='top';
const showMascot=()=>{
  const mascot=mascots[mascotSelect.value];
  mascotImage.src=mascot.image;
  mascotImage.alt=mascot.name;
  mascotCharacter.setAttribute('aria-label',`和${mascot.name}說話`);
  mascotMessage.textContent=mascot.messages[mascotSection][mascotIndex];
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
  mascotIndex=(mascotIndex+1)%mascots[mascotSelect.value].messages[mascotSection].length;
  showMascot();
});
const mascotSections=[document.querySelector('#top'),...sections];
const updateMascotSection=()=>{
  const marker=window.innerHeight*.35;
  let current=mascotSections[0].id;
  mascotSections.forEach(section=>{
    if(section.getBoundingClientRect().top<=marker) current=section.id;
  });
  if(window.scrollY>0 && window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-2) current=mascotSections[mascotSections.length-1].id;
  if(current!==mascotSection){
    mascotSection=current;
    mascotIndex=0;
    showMascot();
  }
};
let mascotScrollPending=false;
const scheduleMascotUpdate=()=>{
  if(mascotScrollPending) return;
  mascotScrollPending=true;
  requestAnimationFrame(()=>{
    mascotScrollPending=false;
    updateMascotSection();
  });
};
addEventListener('scroll',scheduleMascotUpdate,{passive:true});
addEventListener('resize',scheduleMascotUpdate);
updateMascotSection();

const avatarCanvas=document.querySelector('#liveAvatar');
if(avatarCanvas && window.PIXI?.live2d?.Live2DModel){
  const app=new PIXI.Application({view:avatarCanvas,autoStart:true,transparent:true,backgroundAlpha:0});
  app.renderer.plugins.interaction.autoPreventDefault=false;
  avatarCanvas.style.touchAction='pan-y pinch-zoom';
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
