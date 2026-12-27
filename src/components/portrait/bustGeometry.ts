import * as T from "three";

// Pixel landmarks from the frontal and right-facing references. Y increases
// down the photograph. Z is measured forward from the ear canal.
const skull = [
  // y, half-width, back, front (excluding nose), centre shift in depth
  [49, .1, 24, 24, 24], [57, 43, -20, 76, 24], [77, 85, -67, 117, 21],
  [111, 113, -106, 139, 17], [138, 122, -121, 148, 13], [164, 129, -131, 156, 8],
  [183, 130, -136, 156, 5], [202, 127, -138, 151, 2], [218, 117, -139, 148, 1],
  [236, 101, -137, 151, 0], [254, 102, -137, 146, 0], [273, 99, -126, 147, 0],
  [293, 98, -119, 150, 0], [316, 94, -112, 151, 2], [334, 89, -109, 153, 6],
  [350, 84, -104, 151, 13], [363, 78, -90, 149, 25], [378, 66, -32, 146, 49],
  [392, 52, 7, 149, 73], [403, 40, 34, 146, 91],
  [411, 30, 57, 138, 101], [416, 20, 76, 129, 105], [419, .1, 106, 106, 106],
];

const torso = [
  // y, half-width, half-depth, centre
  [285, 60, 79, -18], [313, 68, 79, -12], [348, 73, 80, -8],
  [380, 72, 84, -5], [404, 71, 86, -5], [423, 79, 89, -6],
  [441, 101, 93, -7], [459, 142, 101, -6],
  [487, 213, 118, -3], [520, 257, 129, 0], [566, 278, 137, 2],
  [642, 292, 146, 4], [768, 302, 150, 5],
];

// Scaled landmarks of the open shirt in the particle portrait. The edge
// rolls out at the neck, then curves in again above the first button.
const opening = [
  [285,74], [402,74], [426,79], [443,80], [461,70], [486,49],
  [513,28], [544,12], [571,0], [768,-100],
];

// One half of the folded collar, from the front point to centre back.
// Each station gives height and angle on the shirt for the roll and hem.
const collar = [
  [0,   446,.745, 501,.553],
  [.045,441,.86,486,.63],
  [.16, 427,1.15,468,.89],
  [.32, 409,1.45,451,1.23],
  [.50, 395,1.84,438,1.63],
  [.72, 388,2.35,435,2.29],
  [1,   386,Math.PI,434,Math.PI],
];

const { smoothstep: smooth, lerp } = T.MathUtils;
const tau = 2 * Math.PI;
const bell = (x:number, y:number) => Math.exp(-x*x-y*y);

// Cubic Hermite interpolation keeps the neck and silhouette smooth between
// measured rows. Zero tangents at extrema prevent overshooting the outlines.
function section(table:number[][], y:number) {
  let i = 1;
  while (i < table.length-1 && table[i][0] < y) i++;
  const a = table[i-1], b = table[i];
  const prev = table[Math.max(0,i-2)], next = table[Math.min(i+1,table.length-1)];
  const length = b[0]-a[0], t = (y-a[0])/length;
  return a.slice(1).map((v,j) => {
    const k = j+1, delta = b[k]-v;
    const m = (v-prev[k])*delta <= 0 ? 0 : (b[k]-prev[k])*length/(b[0]-prev[0]);
    const n = (next[k]-b[k])*delta <= 0 ? 0 : (next[k]-v)*length/(next[0]-a[0]);
    return v + delta*t*t*(3-2*t) + t*(1-t)*((1-t)*m-t*n);
  });
}

// Keep the anatomical midline on the shirt placket. The whole bust
// turns around this axis, so zero degrees is straight ahead in every view.
export function projectHead(x:number,y:number,z:number) {
  return new T.Vector3(x/260,(402-y)/260,z/260);
}

type Vertex = [x:number, y:number, z:number, u:number, v:number, feature:number];
type Row = (v:number) => (u:number) => Vertex;

// Parametric patches share a material and depth buffer. The position, UVs,
// and surface normals stay fixed for the whole rotation.
export function bustGeometry(shirtEnd=768) {
  const positions:number[] = [], detail:number[] = [], triangles:number[] = [];
  const headSpace:number[] = [];
  function patch(kind:number, columns:number, rows:number, makeRow:Row, closed=true, reverse=false) {
    const stride = closed ? columns : columns+1;
    for (let j=0; j<=rows; j++) {
      const sample = makeRow(j/rows);
      for (let i=0; i<stride; i++) {
        const [x,y,z,u,v,feature] = sample(i/columns);
        const k = positions.length/3;
        headSpace.push(x,y,z);
        if (kind<2) {
          // Keep the reference photo's tilt out of the anatomical midline.
          projectHead(x,y,z).toArray(positions,positions.length);
          if(kind===0) {
            // Unroll the original eye line around the nose, not around the
            // bounding box of the hair. The two eyes share one depth plane.
            const top=1-smooth(y,185,247);
            const tx=lerp(285+.115*(y-254)+x*.965-6*bell(x/25,(y-298)/27),304+x*1.07,top);
            const ty=lerp(287+.947*(y-254)-.128*x,68+.97*(y-49)-.05*x,top);
            detail.push(tx/640,1-ty/795,feature,kind);
          } else detail.push(u,v,feature,kind);
        } else {
          positions.push(x/260,(402-y)/260,z/260);
          detail.push(u,v,feature,kind);
        }
        if (j===0 || i===columns) continue;
        const next = i===stride-1 ? k-i : k+1;
        if (reverse) triangles.push(k,k-stride,next,next,k-stride,next-stride);
        else triangles.push(k,next,k-stride,next,next-stride,k-stride);
      }
    }
  }

  patch(0,256,230, v => {
    // Smaller rings near the chin pole keep its underside rounded in profile.
    const y = v<.88 ? lerp(49,394,v/.88) : 419-25*((1-v)/.12)**2;
    const [w,back,front,mid] = section(skull,y);
    return u => {
      const t=tau*u, s=Math.sin(t), c=Math.cos(t);
      const x=w*s, ax=Math.abs(x);
      const face = smooth(c,0,.64)*smooth(y,174,221)*(1-smooth(y,382,416));
      const hairline = 193 - 12*s + 30*Math.pow(Math.abs(s),4)
        + 19*(1-smooth(c,.08,.49)) + 123*smooth(-c,.02,.65);
      const hair = 1-smooth(y,hairline-5,hairline+6);
      const curl = y*.031 + .58*Math.sin(3*t+y*.045);
      const locks = hair*smooth(y,49,79)*(3.1*Math.sin(t*6+curl)
        + 2.8*Math.cos(t*11+curl*2.3) + 1.8*Math.sin(t*21-curl*3.2)
        + 1.9*Math.sin(t*32+curl*3.2) + 1.4*Math.sin(t*49-1.6*curl) + 1.1*Math.cos(71*t+curl*5));
      const depth = c<0 ? (mid-back)*c : (front-mid)*Math.pow(c,.72);
      const brow = 5*bell((ax-43)/31,(y-232)/11);
      const socket = -8*bell((ax-43)/28,(y-253)/14)
        + 6*bell((ax-43)/16,(y-254)/7);
      const cheek = 9*bell((ax-57)/28,(y-287)/23);
      const bridge = 20*bell(x/16,(y-280)/30);
      const tip = 20*bell(x/18,(y-296)/15);
      const nostril = 15*bell((ax-17)/10,(y-302)/9)-4*bell((ax-13)/7,(y-307)/3);
      const lips = y-343+1.6*bell((ax-11)/7,0);
      const mouth = 16*bell(x/42,(y-329)/17)+6*bell(x/29,(lips+5)/5)
        + 12*bell(x/27,(lips-8)/8)-3*bell(x/24,lips/2.7)
        - 3*bell(x/28,(y-366)/6);
      const z = mid+depth+face*(brow+socket+cheek+bridge+tip+nostril+mouth);
      // Taper under the cheek and round into the chin without a raised
      // edge running all the way from the ear to the front of the jaw.
      const hollow = 3.2*bell((y-331)/30,(z-55)/38);
      const lift = smooth(y,316,370)*(1-smooth(y,370,419))*(1-smooth(c,-.26,.72));
      const sweep = hair*(8*Math.sin(2*t+.7)+4*Math.cos(5*t)+3*Math.sin(11*t+curl))*smooth(y,49,79);
      const crown = (1-smooth(y,49,219))*(8 + 7*Math.sin(3*t)*smooth(y,49,90));
      const throat = smooth(y,384,419)*(8-18*smooth(z,77,131));
      return [x+s*(locks-hollow),y-8*lift+sweep+crown+throat,(z+c*locks)*.95,
        0,0,c];
    };
  });

  // One contoured pinna on each side. The outer helix flares from the
  // temple, the bowl is recessed and the lobule returns to the jaw.
  for (const sign of [-1,1]) {
    patch(1,64,42,v => {
      const a = tau*v;
      return u => {
        // Fold the underside back into the head instead of extruding
        // a flat wall from the outer rim.
        const h = Math.cos(a), p = Math.sin(a);
        const r=Math.sin(u*2.55), inner=smooth(u,.55,1);
        const dy = 38*r*h;
        const dz = 22*r*p*(1-.26*r*h) + dy*.30 + 4*inner;
        const rim = 5*bell((r-.85)/.15,0)*(1-smooth(dz,2,18))*(1-inner);
        const bowl = -5*bell((dz-3)/10,dy/13);
        const fold = 3*bell((dz+6-.27*dy)/5,(dy+9)/16);
        const lobe = 4*bell((dz-10)/9,(dy-25)/10);
        const x = 103 + rim + bowl + fold + lobe - 2*r*h - 25*inner - dz*.18
          - 8*r*r*h*h;
        return [sign*x,294+dy,6+dz*.94,(790+dz)/1600,1-(281+dy*.94)/667,u];
      };
    },false,sign<0);
  }

  patch(2,320,Math.ceil((shirtEnd-285)/2.69),v => {
    const y=lerp(285,shirtEnd,v);
    const [width,d,center] = section(torso,y);
    const [gap] = section(opening,y);
    return u => {
      const t = u*tau, s = Math.sin(t), c = Math.cos(t);
      const x = Math.abs(s)*width;
      // Hide the shirt's top seam inside the collar all around the neck.
      const stand=y-396-34*smooth(c,-.58,.42);
      const border=lerp(stand,Math.min(stand,x-gap),smooth(c,-.24,.06));
      const cloth = smooth(border,-1,1);
      const edge=x-Math.max(0,gap);
      const facing=smooth(c,.15,.72)*smooth(y,414,458)*(1-smooth(y,487,553));
      // Soft diagonal folds radiate from the collar and the sleeve seam.
      // Keep the shoulder silhouette smooth by displacing only the front.
      const sleeve=x-197-.16*(y-510);
      const diagonal=x-150+.81*(y-487)+5*s;
      const drape=cloth*smooth(c,.04,.52)*(
        6*bell((diagonal-12)/17,(y-489)/42)-5*bell(diagonal/9,(y-507)/54)
        +4*bell((sleeve+17)/15,(y-516)/46)-6*bell(sleeve/6,(y-535)/54)
        +5*bell((sleeve-22+.38*(y-522))/10,(y-529)/39)
        -4*bell((x-56+.60*(y-528))/9,(y-521)/40));
      const folds=cloth*(1.4*Math.sin(17*t+.018*y)+1.9*Math.sin(11*t-.014*y));
      const facingWidth=15+14*facing;
      const placket=smooth(c,.22,.55)*cloth*(4+6*facing+2*bell((edge-4)/4,0))
        *(1-smooth(edge,facingWidth-5,facingWidth+3));
      const pocketX=s*width-112;
      const pocketY=y-608-.075*pocketX;
      const pocket=c>0 ? 3*smooth(pocketY,-2,3)*(1-smooth(Math.abs(pocketX),53,57)) : 0;
      // The two neck tendons run towards the notch between the clavicles.
      const skin=(1-cloth)*smooth(c,.02,.55);
      const tendon=5*bell((x-54+.43*(y-399))/13,(y-427)/64);
      const throat=5*bell(x/17,(y-431)/17);
      const clavicle=4*bell((y-500+.32*x)/8,(x-36)/29)-5*bell(x/11,(y-497)/12);
      const z=center+c*(d+folds+placket)+skin*(tendon+throat+clavicle)+pocket+drape;
      return [s*(width+folds),y,z,edge,c,border];
    };
  });

  // Follow the shoulder surface under each point. Roll all three free
  // edges into the shirt so the collar has thickness in side views too.
  patch(3,192,44,v => u => {
    const station=2*Math.min(u,1-u);
    const [top,inner,bottom,outer]=section(collar,station);
    const y=lerp(top,bottom,v);
    const [width,d,center] = section(torso,y);
    const front=1-smooth(station,0,.45);
    const bow=Math.sin(v*Math.PI);
    const a=lerp(inner,outer,v)-.072*front*bow;
    const hem=Math.min((1-v)*58,station*285);
    const inset=Math.min(v*58,hem);
    const flare=lerp(-5,6+7*bow+front*7,smooth(inset,0,4.5-2.1*front));
    const side=u<.5?1:-1;
    const x=side*(width+flare*(1-front*.87))*Math.sin(a);
    const z=center+(d+flare)*Math.cos(a)+front*flare*.68;
    return [x,y,z,front,v,hem];
  },false);

  const mesh = new T.BufferGeometry();
  mesh.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  mesh.setAttribute("detail",new T.Float32BufferAttribute(detail,4));
  mesh.setAttribute("headSpace",new T.Float32BufferAttribute(headSpace,3));
  mesh.setIndex(triangles);
  mesh.computeVertexNormals();
  return mesh;
}
