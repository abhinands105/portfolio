import * as T from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import original from "../../assets/face-map.webp";
import turn from "../../assets/turn-map.webp";
import frontal from "../../assets/portrait-frontal.jpg";
import profile from "../../assets/portrait-profile.jpg";
import { hairBreeze, hairGeometry, hairMaterial } from "./hair";
import { bustGeometry } from "./bustGeometry";

// Head-and-shoulders crop in the same coordinates as the shirt landmarks.
// Keep a little space above the hair and below the open collar.
export const portraitFrame = {
  centerY:(402-310)/260,
  span:600/260,
  fadeStart:509,
  fadeEnd:590,
  shoulderLift:18,
};

const vertexShader = `
  ${hairBreeze}
  attribute vec4 detail;
  attribute vec3 headSpace;
  varying vec3 head;
  varying vec3 crown, surfaceNormal, neckNormal;
  uniform vec2 pointer;
  uniform vec3 expression;
  uniform float breath;
  uniform float strength, diameter;
  varying vec4 region;
  varying vec3 local, facing;
  varying float glow, seed;
  void main(){
    region=detail;
    head=headSpace;
    surfaceNormal=normal;
    crown=normalMatrix*vec3(position.x,position.y-.83,position.z);
    neckNormal=normalMatrix*vec3(position.x*1.7,.015,position.z);
    local=position;
    facing=normalMatrix*normal;
    vec3 posed=position;
    // Let the shoulders and chest rise together, fading out below the jaw.
    float inhale=breath*smoothstep(350.,475.,402.-260.*position.y);
    posed+=inhale*vec3(position.x*.008,.012,position.z*.026);
    #ifndef DUST
      // Move the skin with its photographed features and particle coordinates.
      if(detail.w<.5 && detail.z>.35 && head.y>194. && head.y<390.){
        float x=abs(head.x), y=head.y;
        float smile=expression.y, frown=expression.z;
        float side=sign(head.x);
        float corner=(.16+.84*smoothstep(3.,39.,x))*
          exp(-pow(max(0.,x-38.)/23.,2.)-pow(abs(y-344.)/24.,2.));
        float cheek=exp(-pow(abs(x-51.)/29.,2.)-pow(abs(y-293.)/29.,2.));
        float brow=exp(-pow(abs(x-30.)/27.,2.)-pow(abs(y-231.)/13.,2.));
        float lid=exp(-pow(abs(x-43.)/19.,2.)-pow(abs(y-253.)/9.,2.));
        float lift=smile*(1.+.055*side);
        vec3 offset=vec3(
          side*(smoothstep(0.,23.,x)*corner*(7.*lift-1.5*frown)-3.5*brow*frown),
          (10.*lift-5.*frown)*corner+5.*lift*cheek+
            (1.8*smile-(8.-.19*(x-24.))*frown)*brow,
          4.*smile*cheek-3.5*smile*corner+2.*frown*brow+1.3*expression.x*lid);
        posed+=offset*smoothstep(.35,.71,detail.z)/260.;
      }
    #endif
    vec4 p=modelViewMatrix*vec4(posed,1.);
    if(detail.w>3.5)p.xy+=bend(p.xyz,detail.z);
    vec2 delta=p.xy-pointer;
    glow=strength*(1.-smoothstep(.02,.43,length(delta)));
    seed=fract(sin(dot(position,vec3(381.7,829.3,198.7)))*43758.545);
    #ifdef DUST
      float phase=seed*387.63;
      float spread=pow(seed,10.)*.165+.009;
      p.xyz+=facing*spread;
      p.xy+=vec2(cos(phase),sin(phase))*(spread*.4+glow*.125);
      p.xy+=glow*delta*.42;
      // Lift nearby surface particles into a rolling current. The face
      // keeps its gentler response so the eyes and lips stay legible.
      float flow=glow*2.85*(1.-smoothstep(-.02,.18,position.y));
      if(flow>0.){
        float angle=phase+wind.w*(2.4+seed*2.)-length(delta)*9.;
        vec2 radial=delta/max(length(delta),.045);
        vec2 tangent=vec2(-radial.y,radial.x);
        float lift=flow*(.3+.7*seed);
        p.xy+=lift*(radial*(.065+.04*cos(angle))+tangent*(.08+.055*sin(angle)));
        p.y+=lift*.075*(.5+.5*sin(angle));
        p.z+=lift*.105;
        glow+=lift*.42;
      }
      gl_PointSize=clamp(diameter,1.35,3.6)*(.65+seed*.62+glow*.85);
    #endif
    gl_Position=projectionMatrix*p;
  }
`;

const fragmentShader = `
  uniform sampler2D faceMap,turnMap,frontalMap,profileMap,grainMap;
  uniform vec3 shirtFade;
  uniform vec3 expression;
  uniform vec2 gaze;
  uniform float wink;
  varying vec3 head;
  varying vec3 crown, surfaceNormal, neckNormal;
  varying vec4 region;
  varying vec3 local, facing;
  varying float glow, seed;
  float hash(vec3 point){
    vec3 p=fract(point*.1031);
    p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
  }
  // A single ink-blue base and pink grazing light for the roots, loose
  // waves and nape. The broad light follows the head, not each tiny strand.
  vec3 hairColor(vec3 axis,float light,float streak,float speck){
    float rim=pow(1.-clamp(axis.z,0.,1.),2.2);
    float side=smoothstep(.50,.96,abs(axis.x)+max(0.,-axis.y)*.33);
    vec3 accent=mix(vec3(.28,.43,.68),vec3(1.,.025,.38),side);
    vec3 ink=vec3(.009,.014,.036)+vec3(.08,.12,.19)*light*(.24+streak);
    return ink+accent*(.18+.39*light+.56*rim)*(.015+.04*streak+1.22*speck);
  }
  void main(){
    vec3 n=normalize(facing);
    vec3 neon=mix(vec3(1.,.06,.68),vec3(.08,.58,1.),smoothstep(-.5,.5,n.x));
    // Fade the fabric and its loose particles together, in model space.
    float shoulder=shirtFade.z*smoothstep(105.,270.,abs(local.x)*260.);
    float fade=1.-smoothstep(shirtFade.x,shirtFade.y,402.-local.y*260.+shoulder);
    #ifdef DUST
      float alpha=1.-smoothstep(.07,.5,length(gl_PointCoord-.5));
      float bright=(.08+.47*pow(seed,5.))*(.12+.88*abs(n.x));
      gl_FragColor=vec4(mix(neon,vec3(.88,.83,1.),seed*.42),alpha*fade*(bright+glow*.76));
    #else
      vec3 xyz=local*260.;
      float y=402.-xyz.y;
      float rim=pow(1.-clamp(n.z,0.,1.),2.);
      float edge=.78*pow(abs(n.x),3.)+.47*rim;
      float grain=hash(floor(xyz*.92));
      float noise=mix(grain,.44,clamp(length(fwidth(xyz))*.13-.25,0.,.36));
      float dotLight=smoothstep(.73,.99,noise);

      if(region.w>3.5){
        vec3 sweep=normalize(crown);
        float band=region.x*6.2831853;
        float streak=.57+.22*sin(23.*band)+.21*sin(37.*band+.054*region.y);
        float fleck=texture2D(grainMap,vec2(region.x,region.y/128.),-.62).r;
        float highlight=pow(max(0.,dot(n,normalize(vec3(.26,.78,.63)))),2.);
        // Let the underlying fine strands show through the soft tips.
        if(grain<.15+.34*rim+.29*pow(abs(2.*region.z-1.),3.)) discard;
        vec3 wave=hairColor(sweep,.11+.61*highlight,streak,.55*fleck+.65*dotLight);
        gl_FragColor=vec4(wave+glow*.16*neon,1.);
        return;
      }
      float crease=0.;
      float fabric=0.;
      float seam=0.;
      // Both parts of the bust use one continuous light field and one
      // cylindrical particle map where the jaw curves into the throat.
      vec3 radial=normalize(neckNormal);
      float throat=smoothstep(-22.,85.,xyz.z);
      float shadeNeck=mix(.62,1.,smoothstep(342.+58.*throat,429.+52.*throat,y));
      float muscle=(xyz.z-.36*(y-330.))/18.;
      shadeNeck+=.12*exp(-muscle*muscle)*smoothstep(337.,395.,y);
      // Cool reflected light along the neck tendons, falling away in
      // the shadow of the jaw. The clavicles meet at the sternal notch.
      float chest=throat*smoothstep(375.,438.,y);
      float tendon=(abs(xyz.x)-54.+.43*(y-399.))/13.;
      float clavicle=(y-500.+.32*abs(xyz.x))/8.;
      float ridge=exp(-tendon*tendon)*(1.-smoothstep(454.,499.,y));
      float bone=exp(-clavicle*clavicle)*smoothstep(3.,26.,abs(xyz.x));
      float hollow=exp(-xyz.x*xyz.x/250.-(y-497.)*(y-497.)/180.);
      shadeNeck+=chest*(.23*ridge+.24*bone-.14*hollow-.06*exp(-xyz.x*xyz.x/630.));
      float keyNeck=.80+.20*max(0.,dot(radial,normalize(vec3(-.4,.3,.9))));
      float arc=atan(xyz.x,xyz.z)*78.;
      // Fill the space between the larger dots with a finer layer anchored
      // to the same neck surface so both layers turn and breathe together.
      vec2 neckUV=vec2(arc,y-.32*xyz.z)/128.;
      float neckDots=texture2D(grainMap,neckUV,-.67).r;
      float fineDots=texture2D(grainMap,neckUV*1.27+vec2(.37,.63),-.67).r;
      neckDots=max(neckDots,.76*fineDots);
      vec3 neckTint=mix(vec3(1.,.06,.68),vec3(.08,.58,1.),smoothstep(-.5,.5,radial.x));
      float neckBand=smoothstep(360.,425.,y);
      vec3 neck=vec3(.53,.318,.267)*keyNeck*mix(.52+.93*neckDots,.46+1.02*neckDots,neckBand);
      neck+=neckTint*pow(abs(radial.x),5.)*(.17+.78*neckDots);
      vec3 reflected=mix(vec3(1.,.10,.65),vec3(.30,.46,1.),smoothstep(-.65,.65,radial.x));
      neck+=reflected*neckBand*(.19+chest*(.23*ridge+.18*bone))*neckDots;
      neck+=vec3(.92,.77,1.)*neckBand*.20*neckDots*neckDots;
      neck*=shadeNeck;
      if(region.w<1.5){
        // Texture coordinates are fixed in head space, even on the occluded
        // cheek. Only the light direction changes as the person turns.
        float c=region.z;
        float ax=abs(head.x);
        float h=head.y;
        // Sample the curls along the skull rather than projecting the
        // back onto its silhouette, where texels would smear sideways.
        float scalp=smoothstep(60.,159.,h)*(1.-smoothstep(196.,272.,h));
        float longitude=asin(clamp(c,-1.,1.));
        float sideX=mix(head.z*.89,longitude*135.,scalp);
        float rearX=mix(head.x*.9,sign(head.x)*(1.571+longitude)*131.,scalp);
        vec2 sideUV=vec2((785.+sideX)/1600.,1.-(281.+(h-294.)*.91)/667.);
        vec2 rearUV=vec2((1332.-rearX)/1600.,1.-(54.+(h-49.)*.92)/667.);
        vec3 side=texture2D(turnMap,sideUV).rgb;
        vec3 back=texture2D(turnMap,rearUV).rgb;
        vec3 face=texture2D(faceMap,region.xy).rgb;
        float faceWeight=smoothstep(.52,.80,c);
        float backWeight=smoothstep(.34,.84,-c);
        float fringe=6.*sin(head.x*.061)+3.*sin(head.x*.21)+2.*cos(head.x*.45);
        float fringeEnd=198.+fringe+.08*head.x+6.*sin(.082*head.x);
        float templeLine=233.+14.*(1.-smoothstep(.0,.42,c));
        float nape=104.+9.*sin(head.x*.088)+5.*cos(head.z*.29)+6.*sin(head.x*.23);
        // Follow the back of the ear into the shorter curls without
        // leaving a stripe of bare scalp between the two layers.
        float sweep=.80*smoothstep(.035,.27,-c)+.20*smoothstep(.22,.57,-c);
        float hairline=mix(templeLine,fringeEnd,smoothstep(.4,.78,c))+nape*sweep;
        float hair=1.-smoothstep(hairline-9.,hairline+9.,h);
        // Light the overall volume of the curls. Per-strand normals alone
        // produce bright vertical bands as the tips pass the rim light.
        if(region.w<.5){
          n=normalize(mix(n,normalize(crown),.78*hair));
          neon=mix(vec3(1.,.06,.68),vec3(.08,.58,1.),smoothstep(-.52,.52,n.x));
          rim=pow(1.-clamp(n.z,0.,1.),2.);
          edge=.78*pow(abs(n.x),3.)+.47*rim;
        }
        vec3 art=mix(side,back,backWeight);
        float curlLight=mix(max(art.r,art.b),max(face.r,face.b),faceWeight);
        curlLight*=.74+.26*smoothstep(57.,110.,h);
        vec3 curls=hairColor(normalize(crown),.11+.58*curlLight,noise,.6*dotLight+.43*curlLight);

        // Register the eyes, moustache and lower lip once on the model.
        // The right half of the frontal reference was in deeper shade.
        // Level the two photographed pupils on the neutral head.
        float eyeBand=(1.-smoothstep(11.,25.,abs(h-253.)))*(1.-smoothstep(17.,31.,abs(ax-43.)));
        vec2 source=vec2(627.,230.)+head.xy-vec2(1.3,.65)*eyeBand;
        vec2 iris=vec2(head.x-sign(head.x)*43.,h-253.);
        float pupil=1.-smoothstep(.47,1.,length(iris/vec2(19.,8.)));
        source-=gaze*pupil;
        vec2 uv=vec2(source.x/960.,1.-source.y/1280.);
        vec3 photo=texture2D(frontalMap,uv).rgb;
        // Only the isolated hairs beside the left tip in the original photo.
        // Anchor the tiny patch to the skin so it turns with the face.
        vec2 tuft=(source-vec2(572.,569.))/vec2(6.,5.5);
        float stray=1.-smoothstep(.58,1.,length(tuft));
        vec3 cheek=texture2D(frontalMap,uv+vec2(-3.,11.)/vec2(960.,1280.)).rgb;
        photo=mix(photo,cheek,stray);
        // Let the upper eyelid travel over the iris. The lower
        // lid rises a little with the cheek and meets the lash line last.
        float blink=max(expression.x,head.x<0. ? wink : 0.);
        float squint=.19*expression.y+.27*expression.z;
        float dx=(ax-43.)/20.;
        float arcEye=min(1.,dx*dx);
        float closed=256.5-3.1*arcEye;
        float upper=mix(244.8+8.*arcEye,closed,blink+(1.-blink)*squint*.65);
        float bottom=mix(262.-8.*arcEye,closed,blink+(1.-blink)*squint);
        float eyelid=(1.-smoothstep(.86,1.19,abs(dx)))*(1.-smoothstep(8.,13.,abs(h-253.)))
          *smoothstep(.0,.16,blink+squint);
        float cover=eyelid*(1.-smoothstep(-.8,.8,min(h-upper,bottom-h)));
        vec3 lidSkin=texture2D(frontalMap,vec2(uv.x,1.-(501.+.24*(h-253.))/1280.)).rgb;
        float lash=exp(-pow(abs(h-upper)/1.28,2.))*eyelid;
        float creaseLid=exp(-pow(abs(h-upper+5.)/1.7,2.))*eyelid;
        photo=mix(photo,lidSkin*(.86-.16*creaseLid),cover);
        photo*=1.-.78*lash;
        float luminance=dot(photo,vec3(.32,.52,.16));
        float exposure=luminance*(1.+.40*smoothstep(-40.,52.,head.x));
        float front=smoothstep(.27,.67,c);
        float tone=smoothstep(.115,1.03,exposure);
        float eye=front*(1.-smoothstep(.68,1.24,length(vec2((ax-43.)/25.,(h-253.)/11.))))*(1.-cover)*(1.-blink);
        float lower=smoothstep(306.,388.,h);
        float underside=smoothstep(361.,422.,h)*(1.-smoothstep(.08,.98,c));
        float temple=1.-smoothstep(247.,303.,h);
        float value=mix(.57-.27*temple,tone,front)*(1.-.16*underside);
        // Let the brow shade the eye socket. Preserve a small catchlight.
        float socket=front*(1.-smoothstep(.64,1.44,length(vec2((ax-43.)/28.,(h-249.)/20.))));
        value*=1.-(.17+.23*expression.z)*socket;
        value*=1.-.19*expression.z*front*exp(-pow(abs(ax-8.)/3.,2.)-pow(abs(h-232.)/12.,2.));
        float lip=front*(1.-smoothstep(.48,1.18,length(vec2(head.x/29.,(h-347.)/11.))));
        value*=1.+.24*lip;
        float taper=smoothstep(228.,288.,h);
        float strand=head.z-46.+(h-265.)*.23;
        float ends=5.*sin(strand*1.7)+3.*sin(strand*.63);
        float sideburn=(1.-smoothstep(2.,11.,abs(strand)-16.*(1.-taper)))
          *(1.-smoothstep(260.,288.+ends,h))*(1.-front);
        curls*=1.-.69*sideburn;
        hair=max(hair,sideburn);
        // The original particle portrait supplies fine highlights, but
        // avoid its baked-in rim light beside the nose and on the far cheek.
        float sparkle=dot(face,vec3(.34,.5,.16))*smoothstep(.64,.89,c);

        // Equal-sized pinpoints around the temples and cheeks. Use the
        // arc around the skull to keep the texture anchored as it turns.
        vec2 grainUV=vec2(atan(head.x,head.z)*128.,h);
        if(region.w>.5){
          vec2 earUV=vec2((500.+(head.z-6.)/.94)/960.,1.-(367.+h-294.)/1280.);
          vec3 ear=texture2D(profileMap,earUV).rgb;
          float fold=dot(ear,vec3(.32,.52,.16));
          float earBack=smoothstep(.50,.69,region.z);
          value=mix(smoothstep(.09,.95,fold),.39,earBack);
          hair=0.;
          eye=0.;
          sparkle=0.;
          grainUV=vec2(head.z,h);
          // The helix turns inward. Keep its rim on the same light
          // source as the temple when viewed from behind.
          neon=mix(neon,mix(vec3(1.,.06,.68),vec3(.08,.58,1.),
            smoothstep(-.52,.52,normalize(crown).x)),.85);
          edge=mix(edge*.44,.15+.19*abs(n.x),earBack);
        }
        // A radial projection stretches on the nose and under the chin.
        // Sample the side and underside there using object-space normals
        // so the individual particles stay in place during a turn.
        float points=texture2D(grainMap,grainUV/128.,-.67).r;
        vec3 slope=abs(normalize(surfaceNormal));
        float steep=front*(1.-smoothstep(32.,57.,ax));
        float along=texture2D(grainMap,head.zy/128.,-.67).r;
        float below=texture2D(grainMap,head.xz/128.,-.67).r;
        points=mix(points,along,steep*smoothstep(.36,.77,slope.x));
        points=mix(points,below,steep*smoothstep(.32,.77,slope.y));
        float key=max(0.,dot(n,normalize(vec3(-.37,.52,.88))));
        float shade=1.-.53*(1.-smoothstep(203.,235.,h))*front;
        // Preserve the cheekbone gradient between the brightest dots.
        float sculpt=(.48+.54*key)*shade;
        float detail=max(socket,lip);
        float density=mix(.50+1.10*points,.84+.46*points,detail);
        vec3 tint=mix(vec3(.88,.38,.40),vec3(1.03,.82,.75),value);
        tint=mix(tint,vec3(.83,.79,.94),eye);
        tint=mix(tint,vec3(1.05,.53,.60),lip);
        // Restore the photographed colour differences between skin, iris
        // and lips without baking the original room lighting into the mesh.
        vec3 pigment=clamp(photo/max(.12,luminance),.48,1.45);
        float facial=front*(1.-step(.5,region.w));
        tint=mix(tint,pigment*vec3(.96,.91,.94),facial*(.46+.23*detail));
        vec3 flesh=tint*value*sculpt*density;
        flesh+=vec3(1.,.76,.8)*value*(.10*sparkle+.12*dotLight)*(1.-detail);
        // A pinpoint reflection in each iris keeps the eyes visible
        // beneath the fringe, including in the small homepage portrait.
        vec2 reflection=iris-gaze+vec2(2.4,2.1)+1.8*n.xy;
        float glint=1.-smoothstep(.45,1.85,length(reflection));
        flesh+=eye*glint*vec3(.81,.85,.98)*smoothstep(.08,.58,n.z);
        float distanceToNeck=length(vec2(xyz.x,xyz.z+6.)/vec2(73.,87.));
        float join=lower*(1.-smoothstep(1.06,1.58,distanceToNeck));
        edge*=1.-.92*lower*(1.-hair);
        vec3 portrait=mix(flesh,curls,hair);
        vec3 skinRim=mix(neon,vec3(1.,.09,.37),.38);
        portrait+=skinRim*edge*(.22+1.50*points+.19*dotLight)*(1.-.85*eye)*(1.-hair);
        portrait+=mix(neon,vec3(.84,.76,1.),.48)*dotLight*.046*(1.-hair);
        portrait=mix(portrait,neck,join*(1.-hair));
        portrait*=1.-.18*underside;
        gl_FragColor=vec4(portrait+neon*glow*.16,fade);
        return;
      }else if(region.w<2.5){
        fabric=smoothstep(-1.,1.,region.z);
        // The folded placket follows the sloping opening, then runs down
        // the centre. Recess the stitches just inside its rolled edge.
        if(region.y>.6){
          // Use the same curved edge as the mesh, including at the V.
          float fold=region.x;
          float roll=1.-smoothstep(490.,556.,y);
          seam=.30*(1.-smoothstep(.4,2.4,abs(fold)));
          crease=.32*(1.-smoothstep(.8,3.6,abs(fold-15.-roll*14.)));
          float facingShade=(fold-32.)/11.;
          crease+=.27*exp(-facingShade*facingShade)*roll;
          // A soft contact shadow immediately below the two collar points.
          float underPoint=(y-457.-1.12*(abs(xyz.x)-76.))/12.;
          crease+=.38*exp(-underPoint*underPoint)*smoothstep(68.,82.,abs(xyz.x))
            *(1.-smoothstep(109.,124.,abs(xyz.x)));
          float button=length(vec2(xyz.x,y-620.));
          seam+=.7*(1.-smoothstep(4.,6.,button));
          crease+=.66*(1.-smoothstep(.3,1.6,abs(button-6.)));
          crease+=.62*(1.-smoothstep(.5,1.55,length(vec2(abs(xyz.x)-1.8,y-620.))));
          vec2 pocket=vec2(xyz.x-112.,y-608.-(xyz.x-112.)*.075);
          if(abs(pocket.x)<56. && pocket.y>-2.){
            seam+=.26*(1.-smoothstep(0.,2.,abs(pocket.y-2.)));
            crease+=.38*(1.-smoothstep(.5,2.5,min(abs(pocket.y),abs(abs(pocket.x)-54.))));
            crease+=.20*(1.-smoothstep(.5,2.,abs(pocket.y-15.)));
          }
        }
        float sleeve=abs(xyz.x)-197.-.16*(y-510.);
        float armhole=smoothstep(.12,.42,region.y)*smoothstep(474.,505.,y);
        crease+=.24*armhole*(1.-smoothstep(.4,2.4,abs(sleeve)));
        seam+=.16*armhole*(1.-smoothstep(.2,1.4,abs(sleeve-4.)));
      }else{
        fabric=1.;
        seam=.35*(1.-smoothstep(.5,3.,region.z));
        crease=.20*(1.-smoothstep(.5,2.,abs(region.z-5.)));
      }
      // Warm, pale shirt with reflected pink along the shoulder and fold.
      // The cloth and skin share the particle size, but have separate dyes.
      float light=.42+.58*max(0.,dot(n,normalize(vec3(.51,.74,.66))));
      float sheen=pow(max(0.,n.y),3.);
      float threads=texture2D(grainMap,vec2(atan(xyz.x,xyz.z)*166.,y)/128.,-.58).r;
      // Broad ivory midtones show the drape between particle highlights.
      // A pink light catches the left shoulder and the turned collar edges.
      vec3 linen=mix(vec3(.53,.45,.49),vec3(1.,.94,.88),light);
      vec3 color=linen*light*(.69+.38*threads+.07*noise);
      float pink=pow(max(0.,dot(n,normalize(vec3(-.89,.43,-.22)))),2.);
      color+=vec3(1.,.018,.32)*(.70*pink+.10*sheen)*(.75+.55*threads);
      color+=vec3(1.,.28,.53)*edge*(.14+.36*threads+.17*dotLight);
      color+=vec3(1.,.84,.83)*seam*(.48+.52*noise);
      color+=vec3(.83,.77,1.)*dotLight*.09;
      color*=1.-min(.82,crease);
      color*=.90+.10*smoothstep(395.,535.,y);
      float collar=region.w>2.5 ? .68+.32*region.x :
        smoothstep(.4,.75,region.y)*(1.-smoothstep(5.,28.,abs(region.x)));
      float rollLight=collar*(1.-smoothstep(490.,573.,y));
      color+=vec3(1.,.24,.45)*rollLight*(.046+.18*threads+.16*seam);
      color=mix(neck,color,fabric);
      color*=1.-.52*glow;
      color+=neon*glow*.22;
      gl_FragColor=vec4(color,fade);
    #endif
  }
`;

// Scatter by triangle area instead of by vertex index. The eyelids and
// earlobes have small triangles and would otherwise light up in solid bands.
function sparkGeometry(surface:T.Mesh){
  const sample=new MeshSurfaceSampler(surface).build();
  const count=46000;
  const position=new Float32Array(count*3), normal=new Float32Array(count*3);
  const p=new T.Vector3(), n=new T.Vector3();
  for(let i=0;i<count;i++){
    sample.sample(p,n);
    p.toArray(position,i*3);
    n.toArray(normal,i*3);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute("position",new T.BufferAttribute(position,3));
  geometry.setAttribute("normal",new T.BufferAttribute(normal,3));
  return geometry;
}

// Mipmaps integrate small dots at phone sizes instead of flickering when
// the face moves by a fraction of a pixel. The tile wraps across each edge.
function particleTile() {
  const size=512;
  const pixels=new Uint8Array(size*size);
  let seed=39;
  const random=()=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  };
  for(let i=0;i<5600;i++){
    const x=random()*size, y=random()*size;
    const width=1.45+random()*3.15, energy=170+random()*157;
    for(let j=Math.floor(y)-6;j<=y+6;j++){
      for(let k=Math.floor(x)-6;k<=x+6;k++){
        const index=(j&(size-1))*size+(k&(size-1));
        const falloff=Math.exp(-((j-y)**2+(k-x)**2)/width);
        pixels[index]=Math.min(255,Math.max(pixels[index],energy*falloff));
      }
    }
  }
  const tile=new T.DataTexture(pixels,size,size,T.RedFormat);
  tile.wrapS=tile.wrapT=T.RepeatWrapping;
  tile.generateMipmaps=true;
  tile.minFilter=T.LinearMipmapLinearFilter;
  tile.magFilter=T.LinearFilter;
  tile.needsUpdate=true;
  return tile;
}

export function dotHead(onReady:()=>void, crop?:typeof portraitFrame, onFailure?:()=>void) {
  const shell=new T.Group();
  // A partially loaded face would show black patches between photographs.
  shell.visible=false;
  let failed=false;
  const manager=new T.LoadingManager(()=>{
    if(failed)return;
    shell.visible=true;
    onReady();
  });
  manager.onError=()=>{
    if(!failed)onFailure?.();
    failed=true;
  };
  const loader=new T.TextureLoader(manager);
  const uniforms={
    pointer:{value:new T.Vector2()}, strength:{value:0}, diameter:{value:1.5},
    expression:{value:new T.Vector3()},
    breath:{value:0}, wink:{value:0}, gaze:{value:new T.Vector2()},
    wind:{value:new T.Vector4(0,0,0,0)}, sweep:{value:0},
    shirtFade:{value:crop
      ? new T.Vector3(crop.fadeStart,crop.fadeEnd,crop.shoulderLift)
      : new T.Vector3(623,763.4,0)},
    frontalMap:{value:loader.load(frontal)},
    profileMap:{value:loader.load(profile)},
    grainMap:{value:particleTile()},
    faceMap:{value:loader.load(original)},
    turnMap:{value:loader.load(turn)},
  };
  const shared={uniforms,vertexShader,fragmentShader,transparent:true};
  const skin=new T.ShaderMaterial({...shared,side:T.DoubleSide,forceSinglePass:true});
  const sparks=new T.ShaderMaterial({
    ...shared,defines:{DUST:1},depthWrite:false,blending:T.AdditiveBlending,
  });
  const surface=new T.Mesh(bustGeometry(crop?.fadeEnd),skin);
  const dust=new T.Points(sparkGeometry(surface),sparks);
  dust.renderOrder=1;
  const hair=hairGeometry();
  const waves=new T.Mesh(hair.waves,skin);
  const curls=new T.Points(hair.strands,hairMaterial(uniforms));
  curls.renderOrder=2;
  shell.add(surface,waves,dust,curls);
  return {shell,uniforms,dispose(){
    manager.onLoad=()=>{};
    manager.onError=()=>{};
    surface.geometry.dispose();
    dust.geometry.dispose();
    curls.geometry.dispose();
    waves.geometry.dispose();
    curls.material.dispose();
    skin.dispose();
    sparks.dispose();
    uniforms.grainMap.value.dispose();
    uniforms.frontalMap.value.dispose();
    uniforms.profileMap.value.dispose();
    uniforms.faceMap.value.dispose();
    uniforms.turnMap.value.dispose();
  }};
}
