import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type Point = [number,number,number];

export function portraitGeometry() {
  const parts:T.BufferGeometry[]=[];
  const skin=0xb96f48, hair=0x171221;
  function add(g:T.BufferGeometry,color:number){
    const c=new T.Color(color);
    const rgb=new Float32Array(g.attributes.position.count*3);
    for(let i=0;i<rgb.length;i+=3)c.toArray(rgb,i);
    g.setAttribute("color",new T.BufferAttribute(rgb,3));
    g.deleteAttribute("uv");
    parts.push(g);
  }
  function oval(c:number,x:number,y:number,z:number,w:number,h:number,d:number,r=0){
    add(new T.SphereGeometry(1,24,16).scale(w,h,d).rotateZ(r).translate(x,y,z),c);
  }
  function stroke(c:number,r:number,...points:Point[]){
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    const g=new T.TubeGeometry(path,24,r,9,false);
    const a=g.attributes.position;
    for(let i=0;i<=24;i++){
      const p=path.getPointAt(i/24);
      const size=.035+.965*Math.pow(Math.sin(i*Math.PI/24),.48);
      for(let j=i*10;j<i*10+10;j++){
        const v=new T.Vector3().fromBufferAttribute(a,j).lerp(p,1-size);
        a.setXYZ(j,v.x,v.y,v.z);
      }
    }
    g.computeVertexNormals();
    add(g,c);
  }

  // Cross sections from chin to crown: height, half-width, front, back.
  const sections=[
    [-.99,.03,.48,.42],[-.94,.32,.74,.12],[-.82,.52,.83,-.25],
    [-.63,.69,.85,-.55],[-.29,.84,.9,-.81],[.08,.91,.89,-.99],
    [.48,.94,.88,-1.04],[.93,.94,.89,-.97],[1.29,.78,.73,-.77],[1.57,.1,.1,-.12]
  ];
  const rows=sections.map(([,w,f,b])=>new T.Vector3(w,f,b));
  const profile=new T.CatmullRomCurve3(rows);
  const heights=new T.CatmullRomCurve3(sections.map(([y],i)=>new T.Vector3(i,y,0)));
  const face=new T.SphereGeometry(1,96,80);
  const pos=face.attributes.position;
  for(let j=0;j<=80;j++){
    const t=1-j/80;
    const {x:w,y:f,z:b}=profile.getPoint(t);
    const y=heights.getPoint(t).y;
    for(let i=0;i<=96;i++){
      const a=i*Math.PI/48;
      const x=-w*Math.cos(a);
      const front=Math.sin(a);
      const bump=(cx:number,cy:number,sx:number,sy:number)=>Math.exp(-(((Math.abs(x)-cx)/sx)**2+((y-cy)/sy)**2));
      const detail=.29*bump(0,-.03,.17,.19)+.15*bump(0,.21,.135,.38)
        -.095*bump(.39,.42,.25,.15)+.07*bump(.38,.62,.32,.13)
        +.055*bump(.53,.08,.28,.24)+.055*bump(0,-.38,.43,.19);
      const z=front>0?b+(f-b)*(.5+.5*front**.72)+detail*front:(f+b+(f-b)*front)/2;
      pos.setXYZ(j*97+i,x,y,z);
    }
  }
  face.computeVertexNormals();
  add(face,skin);



  oval(hair,0,-.222,1.005,.196,.083,.075);
  oval(0x904635,0,-.445,.919,.31,.071,.07);
  stroke(0x4e241f,.021,[-.34,-.38,.88],[0,-.415,1],[.34,-.38,.88]);
  for(const s of [-1,1]){
    oval(skin,s*.91,.025,-.035,.17,.33,.16,-s*.21);
    oval(0x914932,s*.986,.055,.085,.075,.185,.044,-s*.22);
    oval(skin,s*.135,-.072,1.008,.122,.092,.119);
    oval(0x50281f,s*.122,-.122,1.093,.052,.024,.034);
    oval(0xffe6cd,s*.39,.371,.786,.222,.105,.095,s*.04);
    oval(0x472417,s*.38,.374,.866,.09,.091,.03);
    oval(0x100c13,s*.38,.374,.889,.057,.062,.015);
    oval(0xffffff,s*.38-.025,.409,.904,.019,.019,.008);
    stroke(0x371b1b,.024,[s*.15,.36,.87],[s*.35,.476,.866],[s*.51,.467,.821],[s*.63,.39,.744]);
    stroke(hair,.059,[s*.115,.603,.949],[s*.35,.666,.917],[s*.54,.678,.84],[s*.74,.589,.685]);
    stroke(hair,.102,[-s*.06,-.192,1.04],[s*.19,-.238,.977],[s*.36,-.305,.918],[s*.433,-.464,.838]);

    oval(hair,s*.86,.88,-.14,.207,.642,.683);
  }
  oval(hair,0,.28,-.64,.89,1.02,.58);
  oval(hair,0,.83,-.49,1.055,1.005,.74);
  oval(hair,0,1.34,.1,1.12,.605,1.04);
  for(let i=0;i<24;i++){
    const u=i/23*2-1, x=u*1.09;
    const h=1.93-.42*u*u+.08*Math.sin(i*4);
    const z=1.07-.54*u*u;
    const sweep=.21*Math.sin(i*1.87);
    const end=.88+.14*Math.cos(7*u)+.068*Math.sin(i*3);
    const path:Point[]=[[x*.68,1.24,-.82],[x*.87,h-.16,-.24],[x-.16+sweep,h,.47],[x+.065+sweep,h-.24,z-.05],[x+.13-sweep,end+.18,z+.08*Math.sin(i)],[x-.04-sweep,end,z+.032],[x-.08-sweep,end+.095,z+.015]];
    stroke([0x161321,0x211c2b,0x12111c,0x252032][i%4],.146,...path);
    stroke(0x393044,.012,...path.map(([a,b,c])=>[a,b+.06,c+.117] as Point));
  }
  for(const s of [-1,1]) for(let i=0;i<7;i++){
    const y=.2+i*.13;
    stroke(hair,.148,[s*.78,y+.37,.55],[s*1.01,y+.21,.19],[s*.97,y,-.48],[s*.7,y-.39,-.83],[s*.77,y-.54,-.68]);
  }
  return mergeGeometries(parts);
}
