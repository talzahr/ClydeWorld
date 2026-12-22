import * as THREE from 'three';
export function createRenderer(){
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xbac5c7);scene.fog=new THREE.FogExp2(0xbac5c7,.009);
 const camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.1,250);camera.position.set(0,1.7,22);
 const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;document.body.append(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xffe7c0,0x655447,2));const sun=new THREE.DirectionalLight(0xffe0ac,2.5);sun.position.set(-25,35,15);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,far:120});scene.add(sun);
 addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});return {scene,camera,renderer};
}
