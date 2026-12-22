import * as THREE from 'three';
import {facades,brickMaterial} from './facades.js';
import {enrich} from './enrichment.js';
const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.9});
export async function geographic(scene){
 const response=await fetch('./data/geography/downtown.json');if(!response.ok)throw Error('Geographic data unavailable');const data=await response.json();
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(850,850),mat(0x999b77));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
 const box=new THREE.BoxGeometry(1,1,1);function block(x,y,z,w,h,d,m,angle=0){const o=new THREE.Mesh(box,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=angle;o.receiveShadow=true;scene.add(o);return o;}
 function strip(a,b,w,y,m,h=.04){const dx=b[0]-a[0],dz=b[1]-a[1];return block((a[0]+b[0])/2,y,(a[1]+b[1])/2,Math.hypot(dx,dz),h,w,m,-Math.atan2(dz,dx));}
 const asphalt=mat(0x777773), shoulder=mat(0xc4bca8),railbed=mat(0x8a8274),steel=mat(0x55595c),wood=mat(0x665345);
 for(const r of data.roads){strip(...r.points,r.width+3,.025,shoulder);strip(...r.points,r.width,.06,asphalt);const [a,b]=r.points;const c=document.createElement('canvas');c.width=512;c.height=64;const ctx=c.getContext('2d');ctx.fillStyle='#f1e9d3';ctx.font='bold 36px sans-serif';ctx.textAlign='center';ctx.fillText(r.name,256,44);const tex=new THREE.CanvasTexture(c);const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthTest:true}));sprite.scale.set(12,1.5,1);sprite.position.set((a[0]+b[0])/2,3,(a[1]+b[1])/2);scene.add(sprite);}
 const [a,b]=data.railroad;strip(a,b,12,.03,railbed);const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len;
 for(const offset of [-2,2]){for(const rail of [-.72,.72]){const t=offset+rail;strip([a[0]+nx*t,a[1]+nz*t],[b[0]+nx*t,b[1]+nz*t],.09,.19,steel,.13);}const count=Math.floor(len/.75);const sleepers=new THREE.InstancedMesh(box,wood,count);const dummy=new THREE.Object3D();for(let i=0;i<count;i++){const t=i*.75/len;dummy.position.set(a[0]+dx*t+nx*offset,.10,a[1]+dz*t+nz*offset);dummy.rotation.y=-Math.atan2(dz,dx);dummy.scale.set(.22,.13,2.5);dummy.updateMatrix();sleepers.setMatrixAt(i,dummy.matrix);}scene.add(sleepers);}
 const walls=[mat(0xa17d66),mat(0xb8ad98),mat(0x999a92),mat(0xc4b7a3)],roof=mat(0x777a79),obstacles=[];
 for(const [i,b] of data.buildings.entries()){const shape=new THREE.Shape();b.footprint.forEach(([x,z],j)=>j?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();const geo=new THREE.ExtrudeGeometry(shape,{depth:b.height,bevelEnabled:false});geo.rotateX(-Math.PI/2);const mesh=new THREE.Mesh(geo,[roof,b.frontEdge!==undefined?brickMaterial(b.parcelId):walls[i%walls.length]]);mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData={buildingId:b.id,parcelId:b.parcelId};scene.add(mesh);geo.computeBoundingBox();obstacles.push(geo.boundingBox);}
 const parcelGroup=new THREE.Group();for(const p of data.parcels){const pts=p.outline.map(([x,z])=>new THREE.Vector3(x,.13,z));pts.push(pts[0]);const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0xc59443}));parcelGroup.add(line);}scene.add(parcelGroup);parcelGroup.visible=false;
 const toggle=document.createElement('button');toggle.textContent='Toggle parcel outlines (P)';toggle.onclick=()=>parcelGroup.visible=!parcelGroup.visible;document.querySelector('#hud').append(toggle);addEventListener('keydown',e=>{if(e.code==='KeyP'&&!e.repeat)parcelGroup.visible=!parcelGroup.visible;});
 enrich(scene,data,obstacles);
 facades(scene,data);
 return obstacles;
}
