import { dotHead } from "../../components/portrait/dotHead";
import * as T from "three";
export function createScene(canvas:HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1,1,1,-1,.1,50);
  const portrait=dotHead(()=>renderer.render(scene,camera));
  scene.add(portrait.shell);
  return {
    resize(){
      const {clientWidth:w,clientHeight:h}=canvas;
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
      renderer.setSize(w,h,false);
      camera.left=-w/h; camera.right=w/h;
      camera.updateProjectionMatrix();
    },
    draw(t:number){
      const narrow=window.innerWidth/window.innerHeight<=1.15;
      const d=narrow?Math.max(11,5/camera.right):Math.max(7,9/camera.right);
      camera.position.z=d;
      portrait.shell.position.set(narrow?0:d*camera.right*.14,narrow?d*.115:0,0);
      const phase=t*2*Math.PI;
      portrait.shell.rotation.y=phase;
      portrait.shell.scale.setScalar((1-.08*(1-Math.cos(phase))));
      portrait.uniforms.diameter.value=canvas.height*.009/(d*.65);
      camera.zoom=2/(d*.65);
      camera.updateProjectionMatrix();
      renderer.render(scene,camera);
    },
    dispose(){
      portrait.dispose();
      renderer.dispose();
    }
  };
}
