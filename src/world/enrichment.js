import * as THREE from 'three';
export function enrich(scene,data,obstacles){
 const mats=new Map(), batches=new Map(); const box=new THREE.BoxGeometry(1,1,1), sphere=new THREE.IcosahedronGeometry(1,1), cylinder=new THREE.CylinderGeometry(1,1,1,12);
 const material=c=>{if(!mats.has(c))mats.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.85}));return mats.get(c)};
 function put(g,c,x,y,z,w,h,d,a=0){const key=g.uuid+c;if(!batches.has(key))batches.set(key,{g,c,items:[]});const o=new THREE.Object3D();o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=a;o.updateMatrix();batches.get(key).items.push(o.matrix.clone());}
 const B=(...args)=>put(box,...args), C=(...args)=>put(cylinder,...args), S=(...args)=>put(sphere,...args);
 const segment=(a,b,c,y,w,h)=>B(c,(a[0]+b[0])/2,y,(a[1]+b[1])/2,Math.hypot(b[0]-a[0],b[1]-a[1]),h,w,-Math.atan2(b[1]-a[1],b[0]-a[0]));
 const distance=(x,z,r)=>{const [a,b]=r.points,dx=b[0]-a[0],dz=b[1]-a[1],t=THREE.MathUtils.clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)};
 const blocked=(x,z,p=0)=>obstacles.some(b=>x>b.min.x-p&&x<b.max.x+p&&z>b.min.z-p&&z<b.max.z+p);
 const nearRail=(x,z,p)=>distance(x,z,{points:data.railroad})<p;
 let seed=420;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 function tree(x,z){const h=4+rand()*3;C(0x66503a,x,h*.38,z,.18,h*.76,.18);for(let j=0;j<9;j++){const a=j*2.4;S([0x527340,0x66864a,0x78934e][j%3],x+Math.cos(a)*1.1,h*.8+rand(),z+Math.sin(a)*1.1,1.25,1.35,1.25,a);}}
 scene.userData.streetLamps=[];
 function lamp(x,z){scene.userData.streetLamps.push(new THREE.Vector3(x,3.35,z));C(0x303b39,x,1.65,z,.065,3.3,.065);C(0x303b39,x,.15,z,.18,.3,.18);S(0xffe3a3,x,3.45,z,.19,.29,.19);C(0x303b39,x,3.72,z,.22,.09,.22);}
 for(const r of data.roads){const [a,b]=r.points,dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len,nx=-uz,nz=ux;const oak=r.name==='Oak Street';for(const side of [-1,1]){const offset=r.width/2+1.15;for(let t=1;t<len-1;t+=2){const x=a[0]+ux*t+nx*offset*side,z=a[1]+uz*t+nz*offset*side;if(blocked(x,z,.8)||nearRail(x,z,8)||data.roads.some(q=>q!==r&&distance(x,z,q)<q.width/2+1.4))continue;B(0xc8c2b1,x,.10,z,2.02,.20,2.1,-Math.atan2(dz,dx));if(oak&&Math.floor(t/2)%12===4){lamp(x,z);}if(oak&&Math.floor(t/2)%18===8&&!blocked(x,z,2.2)){tree(x,z);}}
 if(oak){for(let t=8;t<len-8;t+=3.2){const x=a[0]+ux*t+nx*(r.width/2-1.5)*side,z=a[1]+uz*t+nz*(r.width/2-1.5)*side;if(data.roads.some(q=>q!==r&&distance(x,z,q)<q.width/2+5)||nearRail(x,z,9))continue;B(0xd9d5bd,x,.086,z,3.1,.012,.09,-Math.atan2(dz,dx)+Math.PI/3);}}}}
 for(const b of data.buildings){const pts=b.footprint,h=b.height;for(let i=0;i<pts.length;i++){const a=pts[i],q=pts[(i+1)%pts.length];segment(a,q,0xb4a18b,h+.17,.22,.34);segment(a,q,0x897963,h+.36,.29,.09);const dx=q[0]-a[0],dz=q[1]-a[1],len=Math.hypot(dx,dz);if(len<3||b.frontEdge!==undefined)continue;const x=(a[0]+q[0])/2,z=(a[1]+q[1])/2;const road=data.roads.find(r=>r.name==='Oak Street');if(distance(x,z,road)>17||Math.abs(dz)<Math.abs(dx))continue;const angle=-Math.atan2(dz,dx);for(let t=1.5;t<len-1;t+=2.8){const xx=a[0]+dx*t/len,zz=a[1]+dz*t/len;B(0x51483e,xx,1.65,zz,1.9,2.5,.16,angle);B(0x78969b,xx,1.8,zz,1.65,2.05,.19,angle);B(0xd0bba0,xx,1.8,zz,.065,2.05,.22,angle);}if(h>6){for(let t=2;t<len-1;t+=3.4)B(0x475c60,a[0]+dx*t/len,h-1.65,a[1]+dz*t/len,.9,1.5,.18,angle);}}}
 for(let i=0;i<180;i++){const x=-260+rand()*490,z=-245+rand()*310;if(blocked(x,z,3)||nearRail(x,z,10)||data.roads.some(r=>distance(x,z,r)<r.width/2+5))continue;tree(x,z);}
 // Provisional skyline location, east of downtown, outside walkable area.
 const tx=310,tz=72;for(let i=0;i<6;i++){const a=i*Math.PI/3;C(0xb3b7b3,tx+Math.cos(a)*4,15,tz+Math.sin(a)*4,.15,30,.15);for(const y of [10,20]){const q=a+Math.PI/3;segment([tx+Math.cos(a)*4,tz+Math.sin(a)*4],[tx+Math.cos(q)*4,tz+Math.sin(q)*4],0xa0a5a3,y,.13,.13);}}C(0xb8bcb8,tx,15,tz,.65,30,.65);C(0xd5d7ce,tx,32,tz,5.4,6,5.4);S(0xd5d7ce,tx,35,tz,5.4,1.5,5.4);S(0xd5d7ce,tx,29,tz,5.4,1.7,5.4);
 for(const {g,c,items} of batches.values()){const m=material(c);if(c===0xffe3a3){m.emissive.set(0xffb65b);scene.userData.streetLampMaterial=m;}const mesh=new THREE.InstancedMesh(g,m,items.length);items.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.castShadow=g!==box||items.length<500;mesh.receiveShadow=true;scene.add(mesh);}
}
