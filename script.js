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

const avatarCanvas=document.querySelector('#liveAvatar');
if(avatarCanvas && window.PIXI?.live2d?.Live2DModel){
  const app=new PIXI.Application({view:avatarCanvas,autoStart:true,transparent:true,resizeTo:avatarCanvas,backgroundAlpha:0});
  PIXI.live2d.Live2DModel.from('assets/live2d/mao/Mao.model3.json').then(model=>{
    window.__live2dReady=true;
    window.__live2dModel=model;
    model.anchor.set(.5,.5);
    const layoutModel=()=>{
      const mobile=matchMedia('(max-width:760px)').matches;
      model.scale.set(mobile?.07:.08);
      model.position.set(avatarCanvas.clientWidth/2, avatarCanvas.clientHeight*(mobile?.48:.42));
    };
    layoutModel();
    addEventListener('resize',layoutModel);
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
