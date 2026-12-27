import { MathUtils, type IUniform, type Vector3 } from "three";

// Times are seconds of visible portrait time.
export function animateExpressions(canvas:HTMLCanvasElement, uniforms:{
  expression:IUniform<Vector3>, breath:IUniform<number>, wink:IUniform<number>
}, draw:()=>void, react:{current:()=>void}) {
  const pose=uniforms.expression.value;
  let tapped=-Infinity;
  const time=()=>elapsed+(performance.now()-start)/1000;
  let elapsed=0, start=0, visible=false, running=false;
  let timer=0, frame=0;
  let nextBlink=1.65, nextFrown=12;
  const smooth=MathUtils.smoothstep;

  function update(){
    const t=time(), sinceTap=t-tapped;
    if(t>nextBlink+.29) nextBlink=t+2.7+Math.random()*3;
    if(t>nextFrown+3.8) nextFrown=t+26+Math.random()*14;
    const b=t-nextBlink, f=t-nextFrown;
    const blink=smooth(b,0,.095)*(1-smooth(b,.125,.29));
    const greeting=smooth(t,.25,1.05)*(1-smooth(t,2.55,3.7));
    const grin=smooth(sinceTap,0,.36)*(1-smooth(sinceTap,.85,1.7));
    const smile=Math.max(greeting,grin);
    const frown=smooth(f,0,1.05)*(1-smooth(f,2.35,3.8));
    pose.set(blink,smile,frown*(1-grin));
    uniforms.wink.value=smooth(sinceTap,.08,.21)*(1-smooth(sinceTap,.34,.56));
    uniforms.breath.value=.5-.5*Math.cos(t*1.44+.18*Math.sin(t*1.44));
    draw();
    // Only the slow breathing needs frames between expressions.
    const wake=Math.min(t < 3.7 || sinceTap < 1.7 ? t : t+.1,nextBlink,nextFrown);
    if(wake>t) timer=window.setTimeout(update,(wake-t)*1000);
    else frame=requestAnimationFrame(update);
  }

  react.current=()=>{
    if(!running || time()-tapped<1.7)return;
    tapped=time();
    if(nextBlink<tapped+.8)nextBlink=tapped+2.2;
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    update();
  };

  function sync(){
    const active=visible && !document.hidden;
    if(active===running) return;
    running=active;
    if(running){
      start=performance.now();
      update();
    }else{
      elapsed+=(performance.now()-start)/1000;
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    }
  }
  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=.35;
    sync();
  },{threshold:.35});
  observer.observe(canvas);
  document.addEventListener("visibilitychange",sync);
  return ()=>{
    react.current=()=>{};
    uniforms.breath.value=uniforms.wink.value=0;
    observer.disconnect();
    document.removeEventListener("visibilitychange",sync);
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    pose.set(0,0,0);
    draw();
  };
}
