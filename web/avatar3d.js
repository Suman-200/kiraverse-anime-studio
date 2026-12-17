import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export function createAnimeAvatar(host, data){
 const scene=new THREE.Scene();scene.background=null;
 const camera=new THREE.PerspectiveCamera(32,1,.1,100);camera.position.set(0,1.7,7.5);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.appendChild(renderer.domElement);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.target.set(0,1.45,0);controls.minDistance=4.5;controls.maxDistance=9;controls.maxPolarAngle=Math.PI*.86;
 scene.add(new THREE.HemisphereLight(0xdedbff,0x41334f,2));
 const key=new THREE.DirectionalLight(0xffe5ee,3.1);key.position.set(-3,6,5);key.castShadow=true;scene.add(key);
 const rim=new THREE.DirectionalLight(0x9b9dff,2);rim.position.set(4,3,-4);scene.add(rim);
 const group=new THREE.Group();scene.add(group);const rig=new THREE.Group();group.add(rig);
 const mat=(color,rough=.72)=>new THREE.MeshStandardMaterial({color,roughness:rough});
 const skin=mat("#f5d6c9"), hair=mat(data.hair), eye=mat(data.eyes,.3), outfit=mat(data.outfit), accent=mat(data.accent), dark=mat("#292432");
 const sphere=(parent,x,y,z,sx,sy,sz,m)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(1,32,24),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o};
 // Feet and legs
 const legs=new THREE.Group();rig.add(legs);
 for(const x of [-.19,.19]){sphere(legs,x,.47,0,.115,.48,.13,outfit);sphere(legs,x,.12,.06,.14,.12,.24,dark)}
 // torso and neck
 const torso=sphere(rig,0,1.15,0,.43,.55,.25,outfit);sphere(rig,0,1.72,0,.12,.16,.12,skin);
 // collar detail
 sphere(rig,0,1.61,.22,.19,.12,.045,accent);
 // arms, shoulder and hands
 const arms=[];
 for(const side of [-1,1]){const pivot=new THREE.Group();pivot.position.set(side*.39,1.48,0);rig.add(pivot);sphere(pivot,0,-.25,0,.13,.34,.14,outfit);sphere(pivot,0,-.53,.04,.105,.12,.11,skin);arms.push(pivot)}
 // head
 const head=new THREE.Group();head.position.set(0,2.13,0);rig.add(head);
 sphere(head,0,0,0,.39,.49,.34,skin);
 // ears
 for(const x of [-.39,.39])sphere(head,x,-.04,0,.075,.12,.07,skin);
 // hair cap and fringe
 sphere(head,0,.25,-.035,.42,.32,.36,hair);
 for(let i=-2;i<=2;i++)sphere(head,i*.13,.18,.28,.095,.19,.095,hair);
 const style=data.style||"long";
 if(style==="long"){sphere(head,-.34,-.28,-.08,.13,.48,.18,hair);sphere(head,.34,-.28,-.08,.13,.48,.18,hair)}
 else if(style==="twin"){for(const x of [-.42,.42])sphere(head,x,-.22,-.04,.15,.3,.15,hair)}
 else if(style==="medium"){sphere(head,-.32,-.22,-.08,.12,.29,.16,hair);sphere(head,.32,-.22,-.08,.12,.29,.16,hair)}
 // eyes, highlights, brows
 const eyes=[];
 for(const x of [-.145,.145]){sphere(head,x,.015,.302,.075,.105,.035,mat("#fff"));const e=sphere(head,x,.012,.333,.049,.076,.022,eye);eyes.push(e);sphere(head,x-.012,.042,.353,.017,.025,.012,mat("#fff",.1));sphere(head,x,.13,.315,.09,.022,.025,hair)}
 // small nose and smile
 sphere(head,0,-.07,.338,.025,.035,.025,skin);
 const smile=sphere(head,0,-.19,.319,.075,.018,.012,mat("#a85d67"));
 // hair accessory for visual variety
 if(data.id==="nezuko"){sphere(head,.31,.29,.06,.13,.07,.06,accent)}
 if(data.id==="alya"){sphere(head,-.28,.34,.02,.08,.07,.07,accent)}
 if(data.id==="anya"){for(const x of [-.27,.27])sphere(head,x,.4,-.01,.09,.12,.08,dark)}
 // floor shadow disc
 const floor=new THREE.Mesh(new THREE.CircleGeometry(1.25,64),new THREE.MeshBasicMaterial({color:0x9b82bb,transparent:true,opacity:.1}));floor.rotation.x=-Math.PI/2;floor.position.y=.015;group.add(floor);
 const scale=data.scale||1;group.scale.setScalar(scale);group.position.y=0;
 let currentMotion="idle",speed=1,auto=true,view="front",clock=new THREE.Clock(),raf=0;
 function resize(){const w=host.clientWidth||600,h=host.clientHeight||450;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
 const observer=new ResizeObserver(resize);observer.observe(host);resize();
 function animate(){raf=requestAnimationFrame(animate);const t=clock.getElapsedTime()*speed;rig.position.y=0;rig.rotation.set(0,0,0);head.rotation.set(0,0,0);arms.forEach(a=>a.rotation.z=0);
  if(currentMotion==="idle"){rig.position.y=Math.sin(t*1.6)*.035;head.rotation.y=Math.sin(t*.8)*.045}
  if(currentMotion==="wave"){rig.position.y=Math.sin(t*2)*.035;arms[1].rotation.z=-.2-Math.sin(t*5)*.65;head.rotation.z=Math.sin(t*2)*.04}
  if(currentMotion==="happy"){rig.position.y=Math.abs(Math.sin(t*3))*.13;head.rotation.z=Math.sin(t*4)*.1;arms.forEach((a,i)=>a.rotation.z=(i===0?1:-1)*(.4+Math.sin(t*4)*.2))}
  if(currentMotion==="walk"){rig.position.y=Math.abs(Math.sin(t*5))*.07;legs.children[0].rotation.x=Math.sin(t*5)*.45;legs.children[1].rotation.x=-Math.sin(t*5)*.45;arms[0].rotation.z=Math.sin(t*5)*.25;arms[1].rotation.z=-Math.sin(t*5)*.25}
  if(auto)group.rotation.y+=.0025;controls.update();renderer.render(scene,camera)}
 animate();
 function setView(v){view=v;controls.reset();if(v==="front")camera.position.set(0,1.7,7.5);if(v==="side")camera.position.set(7.5,1.7,0);if(v==="back")camera.position.set(0,1.7,-7.5);controls.target.set(0,1.45,0)}
 return {setMotion(v){currentMotion=v},setSpeed(v){speed=v},setAutoRotate(v){auto=v},setView,resetView(){setView("front")},dispose(){cancelAnimationFrame(raf);observer.disconnect();controls.dispose();renderer.dispose();host.removeChild(renderer.domElement)}};
}
