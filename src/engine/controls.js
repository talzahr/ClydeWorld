import * as THREE from 'three';
import {PointerLockControls} from 'three/addons/controls/PointerLockControls.js';
export function createControls(camera,canvas,obstacles,bounds={minX:-29,maxX:29,minZ:-39,maxZ:39}){
 const controls=new PointerLockControls(camera,canvas);const keys=new Set();const start=document.querySelector('#start');start.onclick=()=>controls.lock();controls.addEventListener('lock',()=>document.body.classList.add('playing'));controls.addEventListener('unlock',()=>{document.body.classList.remove('playing');keys.clear()});addEventListener('keydown',e=>keys.add(e.code));addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
 const valid=(x,z)=>x>bounds.minX&&x<bounds.maxX&&z>bounds.minZ&&z<bounds.maxZ&&!obstacles.some(b=>x>b.min.x-.35&&x<b.max.x+.35&&z>b.min.z-.35&&z<b.max.z+.35);
 return dt=>{if(!controls.isLocked)return;const forward=new THREE.Vector3();camera.getWorldDirection(forward);forward.y=0;forward.normalize();const right=new THREE.Vector3().crossVectors(forward,new THREE.Vector3(0,1,0));const move=forward.multiplyScalar(Number(keys.has('KeyW'))-Number(keys.has('KeyS'))).addScaledVector(right,Number(keys.has('KeyD'))-Number(keys.has('KeyA')));if(move.lengthSq())move.normalize().multiplyScalar(5*dt);const p=camera.position;if(valid(p.x+move.x,p.z))p.x+=move.x;if(valid(p.x,p.z+move.z))p.z+=move.z;};
}
