import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { dotHead, portraitFrame } from "./dotHead";
import { animateExpressions } from "./expressions";
import { FiMaximize2, FiMinimize2, FiPause, FiPlay, FiRotateCcw, FiZoomIn, FiZoomOut } from "react-icons/fi";
import "./PortraitCanvas.css";

type ReadyProps={onReady:(ready:boolean)=>void};
function Head({angle,reaction,scale,onReady}:ReadyProps & {angle:number;reaction:{current:()=>void};scale:number}) {
  const {size,camera,invalidate,gl}=useThree();
  const [head,setHead]=useState<ReturnType<typeof dotHead>>();
  const [ready,setReady]=useState(false);
  const target=useRef({x:0,y:0,active:false,dragging:false});
  const reduced=useReducedMotion();
  useEffect(()=>{
    const portrait=dotHead(()=>{setReady(true);invalidate();},portraitFrame,()=>onReady(false));
    setHead(portrait);
    return portrait.dispose;
  },[invalidate,onReady]);
  useEffect(()=>{
    if(!ready)return;
    const frame=requestAnimationFrame(()=>onReady(true));
    return ()=>cancelAnimationFrame(frame);
  },[ready,onReady]);
  useEffect(()=>{
    if(!ready || !head || reduced)return;
    return animateExpressions(gl.domElement,head.uniforms,invalidate,reaction);
  },[gl,head,ready,reduced,invalidate,reaction]);
  useEffect(()=>{
    camera.zoom=scale*Math.min(size.height,size.width)/portraitFrame.span;
    camera.position.y=portraitFrame.centerY;
    camera.updateProjectionMatrix();
    const canvas=gl.domElement;
    function move(event:PointerEvent){
      const rect=canvas.getBoundingClientRect();
      const x=(event.clientX-rect.left-rect.width/2)/camera.zoom;
      const y=(rect.height/2-event.clientY+rect.top)/camera.zoom;
      target.current={x,y,active:!reduced && event.pointerType!=="touch",dragging:event.buttons!==0};
      invalidate();
    }
    function release(event:PointerEvent){
      if(event.pointerType==="mouse")move(event);
      else leave();
    }
    function leave(){target.current.active=false;invalidate();}
    canvas.addEventListener("pointermove",move);
    canvas.addEventListener("pointerdown",move);
    canvas.addEventListener("pointerleave",leave);
    canvas.addEventListener("pointerup",release);
    canvas.addEventListener("pointercancel",leave);
    invalidate();
    return ()=>{
      canvas.removeEventListener("pointermove",move);
      canvas.removeEventListener("pointerdown",move);
      canvas.removeEventListener("pointerleave",leave);
      canvas.removeEventListener("pointerup",release);
      canvas.removeEventListener("pointercancel",leave);
    };
  },[camera,size,gl,invalidate,reduced,scale]);
  useFrame((_,dt)=>{
    if(!head)return;
    const {x,y,active,dragging}=target.current;
    const {shell,uniforms}=head;
    const step=Math.min(dt,.05);
    const k=reduced?1:1-Math.exp(-step*12);
    shell.rotation.y+=(angle-shell.rotation.y)*k;
    uniforms.diameter.value=camera.zoom*gl.getPixelRatio()*.009;
    const force=active && !dragging && !reduced ? .35 : 0;
    const pointer=uniforms.pointer.value;
    if(force){
      if(uniforms.strength.value<.002)pointer.set(x,y);
      pointer.x+=(x-pointer.x)*(1-Math.exp(-step*24));
      pointer.y+=(y-pointer.y)*(1-Math.exp(-step*24));
    }
    const response=force || reduced ? k : 1-Math.exp(-step*7);
    uniforms.strength.value+=(force-uniforms.strength.value)*response;
    const gaze=uniforms.gaze.value;
    const focus=force ? Math.max(0,Math.cos(shell.rotation.y))**3 : 0;
    const gx=focus*2.8*Math.tanh(2*x);
    const gy=focus*1.4*Math.tanh(2*(.22-y));
    gaze.x+=(gx-gaze.x)*k;
    gaze.y+=(gy-gaze.y)*k;
    if(Math.abs(gx-gaze.x)+Math.abs(gy-gaze.y)>.01)invalidate();
    const wind=uniforms.wind.value;
    const hover=force>0 && Math.hypot(x/.72,(y-.56)/.53)<1;
    if(hover){
      if(!wind.z){wind.x=x;wind.y=y;}
      wind.x+=(x-wind.x)*k;
      wind.y+=(y-wind.y)*k;
    }
    const sweep=hover ? Math.tanh((x-wind.x)*9) : 0;
    uniforms.sweep.value+=(sweep-uniforms.sweep.value)*k;
    wind.w+=step;
    wind.z+=((hover?1:0)-wind.z)*(reduced?1:1-Math.exp(-step*(hover?8:5)));
    if(!hover && wind.z<.005)wind.z=0;
    const overBody=force && y<.25 && Math.abs(x)<1.35;
    if(overBody || wind.z || Math.abs(force-uniforms.strength.value)+Math.abs(angle-shell.rotation.y)>.001)invalidate();
  });
  return head?<primitive object={head.shell}/>:null;
}

export default function PortraitCanvas({onReady}:ReadyProps) {
  const reduced=useReducedMotion();
  const [angle,turn]=useState(0);
  const [playing,setPlaying]=useState(false);
  const [expanded,setExpanded]=useState(false);
  const [compact,setCompact]=useState(()=>{
    try { return localStorage.getItem("portrait-size")==="compact"; }
    catch { return false; }
  });
  const sizeLabel=compact?"Restore portrait size":"Make portrait smaller";
  function toggleSize(){
    setCompact(!compact);
    try { localStorage.setItem("portrait-size",compact?"normal":"compact"); }
    catch { /* Size still works when browser storage is disabled. */ }
  }
  const stage=useRef<HTMLDivElement>(null);
  const degrees=Math.round((angle*180/Math.PI%360+360)%360)%360;
  const reset=()=>{
    setPlaying(false);
    turn(value=>Math.round(value/(2*Math.PI))*2*Math.PI);
  };
  useEffect(()=>{
    if(!playing)return;
    let last=performance.now();
    let frame:number;
    function tick(now:number){
      const dt=Math.min(64,now-last);
      if(dt>=1000/36){
        last=now;
        const change=dt*Math.PI/9000;
        turn(value=>value+change);
      }
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[playing]);
  useEffect(()=>{
    const sync=()=>setExpanded(document.fullscreenElement===stage.current);
    document.addEventListener("fullscreenchange",sync);
    return ()=>document.removeEventListener("fullscreenchange",sync);
  },[]);
  const reaction=useRef<()=>void>(()=>{});
  const drag=useRef<{id:number;x:number;y:number;start:number;moved:boolean}|null>(null);
  return <div ref={stage} className="hologram-stage">
    <div className="portrait-orbit" tabIndex={0} role="slider"
    aria-label="Rotate hologram" aria-valuemin={0} aria-valuemax={360}
    aria-valuenow={degrees} aria-valuetext={degrees+" degrees"}
    onKeyDown={event=>{
      if(event.key==="Enter" || event.key===" "){
        if(!event.repeat)reaction.current();
      }else if(event.key==="Home")reset();
      else if(event.key==="ArrowRight"||event.key==="ArrowLeft"){
        setPlaying(false);
        turn(value=>value+(event.key==="ArrowRight"?1:-1)*Math.PI/12);
      }else return;
      event.preventDefault();
    }}
    onPointerDown={event=>{
      if(!event.isPrimary||event.button!==0)return;
      setPlaying(false);
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current={id:event.pointerId,x:event.clientX,y:event.clientY,start:angle,moved:false};
    }}
    onPointerMove={event=>{
      const start=drag.current;
      if(!start||start.id!==event.pointerId)return;
      if(!start.moved && Math.hypot(event.clientX-start.x,event.clientY-start.y)<5)return;
      start.moved=true;
      const span=Math.min(event.currentTarget.clientWidth,event.currentTarget.clientHeight);
      turn(start.start+(event.clientX-start.x)*Math.PI*1.5/span);
    }}
    onPointerUp={event=>{
      const start=drag.current;
      if(start?.id===event.pointerId && !start.moved)reaction.current();
    }}
    onLostPointerCapture={()=>{
      drag.current=null;
    }}>
    {/* Ignore the temporary perspective transform during tab entry. */}
    <Canvas resize={{offsetSize:true}} frameloop="demand" dpr={[1,1.5]} orthographic camera={{position:[0,0,8]}}
      style={{touchAction:"pan-y"}}>
      <Head angle={angle} reaction={reaction} scale={compact ? .72 : 1} onReady={onReady}/>
    </Canvas>
    </div>
    <div className="hologram-actions">
      {!playing && degrees === 0 ? <span>Drag to rotate{!reduced && " · Tap to wink"}</span> :
        <button type="button" aria-label="Reset portrait" onClick={reset}>
          <FiRotateCcw /> {String(degrees).padStart(3,"0")}°
        </button>}
      <button type="button" aria-label={sizeLabel} title={sizeLabel} onClick={toggleSize}>
        {compact?<FiZoomIn/>:<FiZoomOut/>}
      </button>
      <button type="button" aria-label={playing?"Pause rotation":"Play 360° rotation"}
        title={playing?"Pause rotation":"Play 360° rotation"}
        onClick={()=>setPlaying(!playing)}>
        {playing?<FiPause/>:<FiPlay/>}
      </button>
      {document.fullscreenEnabled && <button type="button"
        aria-label={expanded?"Exit fullscreen":"View portrait fullscreen"}
        onClick={()=>expanded?document.exitFullscreen():stage.current?.requestFullscreen()}>
        {expanded?<FiMinimize2/>:<FiMaximize2/>}
      </button>}
    </div>
  </div>;
}
