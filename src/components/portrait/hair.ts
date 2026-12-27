import * as T from "three";
import { projectHead } from "./bustGeometry";

type Point=[number,number,number];

// Comb the short curls just behind each ear in towards the nape.
// Their core and the surrounding particles must follow the same contour.
function projectCurl({x,y,z}:T.Vector3) {
  const {smoothstep}=T.MathUtils;
  const rear=smoothstep(-z,8,42)*smoothstep(y,240,320);
  const side=smoothstep(Math.abs(x),57,103);
  const ends=smoothstep(y,318,380);
  return projectHead(x*(1-.095*rear*side),y-rear*ends*(6+9*side),z+4*rear*side);
}

// Guide curves follow the sweep of the original portrait. Each lock has
// its own centre line, with finer strands winding around it and tapering
// into loose ends. All positions are in the same space as the skull.
export function hairGeometry() {
  const positions:number[]=[], energy:number[]=[], flex:number[]=[];
  const surface:number[]=[], detail:number[]=[], indices:number[]=[];
  let seed=814;
  function random() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }

  // Give the large sweeps a tapered core. Threads on the far side are
  // hidden by the core, leaving a dark part between adjacent waves.
  function wave(radius:number, strands:number, ...path:Point[]) {
    const arc=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
    const count=Math.ceil(arc.getLength()/3);
    const frames=arc.computeFrenetFrames(count,false);
    const samples=arc.getSpacedPoints(count);
    const sides=24;
    const phase=random()*6.28;
    for(let i=0;i<=count;i++){
      const t=i/count;
      const width=radius*Math.pow(Math.sin(Math.PI*t),.76)*(.98-.29*t);
      for(let j=0;j<=sides;j++){
        const angle=j*Math.PI*2/sides+phase+1.4*t;
        const r=width*(1+.18*Math.cos(5*angle-3*t)+.18*Math.sin(3*angle+6*t)+.11*Math.cos(9*angle+4*t));
        const p=samples[i].clone()
          .addScaledVector(frames.normals[i],r*Math.cos(angle))
          .addScaledVector(frames.binormals[i],r*Math.sin(angle)*.87);
        const k=surface.length/3;
        projectCurl(p).toArray(surface,surface.length);
        detail.push(j/sides,i*3+phase*12,t,4);
        if(i && j)indices.push(k-sides-2,k,k-sides-1,k-sides-2,k-1,k);
      }
    }
    lock(radius*1.22,strands,...path);
  }

  function lock(radius:number, strands:number, ...path:Point[]) {
    const arc=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
    const steps=Math.ceil(arc.getLength()/1.75);
    const frames=arc.computeFrenetFrames(steps,false);
    const samples=arc.getSpacedPoints(steps);
    for(let strand=0;strand<strands;strand++){
      const start=random()*Math.PI*2;
      const twist=(random()-.5)*4.5;
      const distance=radius*Math.sqrt(random())*(strand===0?1.55:1);
      const intensity=.25+.75*random();
      for(let k=1;k<steps;k++){
        if(random()<.22)continue;
        const t=k/steps;
        const a=start+twist*t+.24*Math.sin(t*11+start);
        const r=distance*(.41+.59*Math.sin(t*Math.PI)**.65)+random()*.75;
        const p=samples[k].clone()
          .addScaledVector(frames.normals[k],r*Math.sin(a))
          .addScaledVector(frames.binormals[k],r*Math.cos(a))
          .addScaledVector(frames.tangents[k],random()*1.6);
        projectCurl(p).toArray(positions,positions.length);
        flex.push(t*(strand===0 ? 1.6 : 1.15));
        energy.push(intensity*(.18+random()**2)*Math.sin(Math.PI*t)**.38);
      }
    }
  }

  // The pink portrait has a high rolled part on the right, a long wave
  // crossing the forehead and a short hook just above the left brow.
  wave(24,34,[-103,142,66],[-66,103,114],[-16,85,119],[24,68,83],[54,78,57],[69,108,29]);
  wave(19,27,[87,115,93],[67,88,111],[38,88,131],[33,109,152],[56,132,155],[82,113,133],[76,103,117]);
  wave(23,32,[94,119,87],[66,128,138],[27,152,171],[-13,150,171],[-39,125,155],[-73,120,132],[-90,145,97]);
  wave(20,31,[-100,151,91],[-64,145,138],[-29,178,166],[4,188,175],[51,155,165],[83,151,134],[104,127,96]);
  wave(10,20,[-58,167,126],[-28,193,163],[4,195,172],[19,186,167],[11,213,164],[-9,220,158],[-21,207,151]);
  wave(18,26,[104,132,98],[95,170,122],[73,192,151],[39,191,166],[15,212,154],[-6,209,148]);
  wave(13,18,[82,157,120],[103,189,114],[87,207,139],[61,210,146],[49,201,142]);
  wave(20,29,[-39,129,116],[-78,134,132],[-100,161,122],[-107,202,97],[-129,217,72],[-151,209,46]);
  wave(12,20,[-62,129,108],[-81,154,140],[-74,190,132],[-85,214,118],[-104,219,89]);
  wave(17,23,[75,110,111],[109,131,104],[117,164,91],[111,193,95],[123,216,78],[148,196,42]);
  wave(12,19,[72,184,134],[93,214,114],[120,226,77],[137,214,58],[136,207,50]);

  for(const s of [-1,1]){
    // Swept waves from the front over the ear, then shorter locks at
    // the nape. Stagger the two sides so the ends do not line up.
    for(let row=0;row<7;row++){
      const y=102+row*15+random()*9;
      const w=135-Math.max(0,146-y)*.59-Math.max(0,y-184)*.64;
      lock(7+random()*6,13,[s*63,y+10,96],[s*(w-35),y-6,104],
        [s*(w-9),y+random()*18,70],[s*w,y+9+random()*14,19],
        [s*(w-6),y+5,-31],[s*(w-25),y+random()*23,-64],[s*(w-48),y+23,-73]);
    }
    for(let row=0;row<5;row++){
      const y=172+row*26+random()*12;
      const w=122-(y-172)*.34;
      const d=141-Math.abs(y-209)*.40;
      lock(10,10,[s*(w-6),y-25,-29],[s*w,y,-52],
        [s*(w-22),y+17,-d*.71],[s*(w*.46),y+15+random()*14,-d+12],
        [s*6,y+11,-d],[s*-21,y-8,-d+18]);
    }
    for(let col=0;col<6;col++){
      const x=s*(col*16+random()*9);
      const y=62+col*col*1.45+random()*8;
      lock(10,14,[x*.86,y+52,102],[x-9,y+17,93-col*4],
        [x+6,y,49],[x+9,y+13,6],[x,y+35,-43],[x*.87,y+69,-81]);
    }
    lock(4,9,[s*99,185,97],[s*109,210,69],[s*102,238,53],
      [s*99,261,43],[s*97,282,39]);
  }

  // Small loose curls cross the main sweep and break up the silhouette.
  lock(5,9,[-69,98,72],[-46,78,81],[-26,65,72],[-6,61,53],[6,72,45],[-7,80,50]);
  lock(5,9,[0,95,93],[9,78,84],[28,70,75],[49,78,54],[56,100,52]);
  lock(6,9,[-84,126,81],[-86,102,74],[-67,87,77],[-50,95,89],[-55,113,103]);
  lock(6,9,[59,110,75],[83,98,69],[97,120,88],[86,139,125],[71,130,126]);
  lock(5,10,[24,143,151],[2,141,163],[-20,149,168],[-31,177,184],[-10,194,185],[5,180,179]);
  lock(5,8,[-80,131,102],[-114,139,97],[-121,170,98],[-107,185,127],[-94,167,131]);
  lock(5,8,[-66,158,146],[-48,184,178],[-57,200,174],[-82,204,155],[-90,188,149]);
  for(const s of [-1,1]){
    lock(6,8,[s*108,138,80],[s*128,141,79],[s*142,161,53],[s*141,188,27],[s*129,197,21]);
    lock(6,8,[s*125,178,-34],[s*132,155,-18],[s*113,135,-36],[s*105,155,-76]);
    lock(4,6,[s*65,278,-78],[s*49,295,-92],[s*25,309,-100],[s*12,315,-97],[s*16,309,-90]);
    lock(5,6,[s*79,218,104],[s*98,223,86],[s*106,239,60],[s*103,266,50],[s*100,274,43]);
  }

  for(const s of [-1,1]){
    lock(17,18,[s*24,108,38],[s*36,75,55],[s*72,78,62],[s*99,120,82],[s*94,150,101]);
    lock(16,15,[s*69,126,53],[s*107,120,64],[s*125,141,30],[s*129,159,-12],[s*111,163,-64],[s*78,144,-79]);
    lock(15,18,[s*85,193,-27],[s*119,207,-60],[s*110,228,-78],[s*85,231,-104],[s*61,217,-105]);
    wave(16,17,[s*78,122,84],[s*121,150,65],[s*129,192,45],[s*112,218,22],[s*104,251,48]);
    lock(14,19,[s*122,170,37],[s*135,202,16],[s*124,225,-24],[s*106,219,-58],[s*95,231,-74]);
    wave(10,14,[s*92,242,-32],[s*103,264,-48],[s*91,289,-66],[s*81,300,-76],[s*63,291,-99]);
    wave(13,14,[s*74,268,-46],[s*92,292,-45],[s*94,315,-60],[s*75,337,-73],[s*57,340,-87],[s*32,323,-92]);
    wave(9,14,[s*92,265,-28],[s*96,296,-28],[s*89,322,-33],[s*82,340,-48],[s*66,350,-65]);
    wave(15,19,[s*77,285,-63],[s*67,313,-85],[s*38,331,-103],[s*6,326,-110],[-s*28,309,-103]);
    wave(12,18,[s*60,317,-73],[s*55,338,-84],[s*33,351,-98],[s*9,349,-104],[-s*17,336,-100]);
    lock(6,12,[s*28,319,-101],[s*19,343,-103],[s*4,358,-100],[-s*15,357,-98],[-s*26,345,-92]);
    lock(5,9,[s*87,263,-51],[s*100,281,-28],[s*101,298,-32],[s*92,310,-48],[s*86,304,-60]);
    lock(6,8,[s*78,306,-52],[s*94,317,-51],[s*94,333,-56],[s*74,353,-63],[s*61,351,-67]);
    // Break up the nape with overlapping, turned ends at varying heights.
    for(let i=0;i<5;i++){
      const a=.12+.275*i;
      const x=s*78*Math.sin(a), z=-9-101*Math.cos(a);
      const end=348+random()*22-10*Math.sin(a);
      lock(5+random()*3,10,[x*.88,304,z*.84],[x,323,z],
        [x+s*6,end-11,z-2],[x-s*4,end,z+4],[x-s*14,end-6,z+13]);
    }
    lock(4,8,[s*98,159,80],[s*138,168,46],[s*147,189,38],[s*146,209,47],[s*126,222,56]);
    lock(4,7,[s*107,174,83],[s*129,196,78],[s*146,208,60],[s*154,199,31]);
    lock(5,8,[s*91,158,83],[s*120,173,89],[s*118,198,104],[s*102,218,110],[s*87,209,107]);
    lock(3,7,[s*102,223,65],[s*106,239,55],[s*103,255,51],[s*98,274,44]);
    lock(3,6,[s*103,229,42],[s*105,242,37],[s*102,256,35],[s*99,267,37]);
    lock(2,5,[s*97,230,76],[s*103,242,65],[s*101,254,58],[s*96,266,54]);
  }
  // Carry the rear layers past the bend of the skull. The tips follow
  // the neck rather than widening the head or intersecting the collar.
  for(const s of [-1,1]){
    wave(16,22,[s*76,291,-56],[s*78,316,-77],[s*66,344,-96],
      [s*44,356,-101],[s*16,351,-105],[s*3,330,-97]);
    wave(13,18,[s*53,313,-88],[s*31,340,-105],[s*15,362,-102],
      [-s*7,369,-98],[-s*33,353,-94],[-s*40,337,-81]);
    wave(11,17,[s*76,315,-44],[s*84,339,-55],[s*71,359,-65],
      [s*52,367,-81],[s*42,359,-89],[s*29,350,-92]);
    for(let i=0;i<6;i++){
      const a=.22*i;
      const x=s*77*Math.sin(a), z=-8-97*Math.cos(a);
      const end=365+random()*13-8*Math.sin(a);
      lock(5+random()*4,10,[x*.8,316,z*.91],[x+s*12,337,z-4],
        [x+s*7,end-8,z-1],[x-s*4,end,z+4],[x-s*12,end-10,z+13]);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute("energy",new T.Float32BufferAttribute(energy,1));
  geometry.setAttribute("flex",new T.Float32BufferAttribute(flex,1));
  const waves=new T.BufferGeometry();
  waves.setAttribute("position",new T.Float32BufferAttribute(surface,3));
  waves.setAttribute("detail",new T.Float32BufferAttribute(detail,4));
  waves.setIndex(indices);
  waves.computeVertexNormals();
  return {strands:geometry,waves};
}

// Shared view-space bend keeps the tapered cores and fine strands together
// at every rotation. Roots stay anchored while loose ends flutter farther.
export const hairBreeze = `
  uniform vec4 wind;
  uniform float sweep;
  vec2 bend(vec3 p,float flex){
    if(wind.z<=0.)return vec2(0.);
    float reach=1.-smoothstep(.04,.49,length(p.xy-wind.xy));
    float wave=sin(5.*wind.w-7.*p.x+3.*p.y-2.*flex);
    float ripple=sin(9.*wind.w+12.*p.y+5.*p.z-4.*flex);
    return wind.z*reach*flex*vec2(.062*sweep+.036*wave+.012*ripple,
                                  .044+.016*wave+.019*ripple);
  }
`;

export function hairMaterial({diameter,wind,sweep}:{
  diameter:T.IUniform<number>,wind:T.IUniform<T.Vector4>,sweep:T.IUniform<number>
}) {
  return new T.ShaderMaterial({
    uniforms:{diameter,wind,sweep},transparent:true,depthWrite:false,
    vertexShader:`
      ${hairBreeze}
      attribute float flex;
      uniform float diameter;
      attribute float energy;
      varying vec3 tint;
      varying float amount;
      void main(){
        vec3 n=normalize(normalMatrix*vec3(position.x,position.y-.85,position.z));
        float edge=pow(1.-clamp(n.z,0.,1.),1.6);
        tint=mix(vec3(.35,.51,.75),vec3(1.,.055,.41),smoothstep(.38,.94,abs(n.x)+max(0.,-n.y)*.33));
        tint=mix(tint,vec3(.93,.80,.97),.28*energy);
        amount=energy*(.49+.68*edge);
        gl_PointSize=clamp(diameter*(.57+.55*energy),1.1,4.5);
        vec4 p=modelViewMatrix*vec4(position,1.);
        p.xy+=bend(p.xyz,flex);
        gl_Position=projectionMatrix*p;
      }
    `,
    fragmentShader:`
      varying vec3 tint;
      varying float amount;
      void main(){
        float coverage=1.-smoothstep(.09,.5,length(gl_PointCoord-.5));
        gl_FragColor=vec4(tint,coverage*amount);
      }
    `,
  });
}
