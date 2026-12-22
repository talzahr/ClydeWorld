import * as THREE from 'three';
const styles={
 '12218':{brick:'#596775',trim:0xd5c8b2,awning:0x38434a},
 '12219':{brick:'#b6a28c',trim:0xddd0b6,awning:0x544b42},
 '12220':{brick:'#a47758',trim:0xd8b995,awning:0x665347},
 '12222':{brick:'#c4ad89',trim:0xe2d0ae,awning:0x3c5654},
 '12223':{brick:'#b5a18a',trim:0xe1d4bc,awning:0x45494a},
 '12225':{brick:'#d1c6ad',trim:0xe6dcc4,awning:0x444e50},
 '12217':{brick:'#d4c9b2',trim:0xe9ddc5,awning:0x45484b},
 '12215':{brick:'#a75d50',trim:0xe1cbb1,awning:0x333e43},
 '12214':{brick:'#b7a28a',trim:0xe0cdb0,awning:0x39474a}
};
const cache=new Map();
export function brickMaterial(id){const color=styles[id]?.brick||'#b29b83';if(cache.has(color))return cache.get(color);const c=document.createElement('canvas');c.width=512;c.height=512;const ctx=c.getContext('2d');ctx.fillStyle='#b6ab99';ctx.fillRect(0,0,512,512);let seed=19;for(let y=0;y<16;y++)for(let x=-1;x<8;x++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;ctx.fillStyle=color;ctx.fillRect(x*64+(y%2)*32+1,y*32+1,62,30);ctx.fillStyle=`rgba(${seed%2?'255,255,255':'0,0,0'},${(seed%15)/100})`;ctx.fillRect(x*64+(y%2)*32+1,y*32+1,62,30);}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(.5,.5);t.anisotropy=4;const m=new THREE.MeshStandardMaterial({map:t,roughness:.95});cache.set(color,m);return m;}
export function facades(scene,data){const group=new THREE.Group();group.name='Individual downtown facades';scene.add(group);const geo=new THREE.BoxGeometry(1,1,1),mats=new Map();function mat(c){if(!mats.has(c))mats.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.8}));return mats.get(c);}const road=data.roads.find(r=>r.name==='Oak Street');const [ra,rb]=road.points;
 for(const b of data.buildings){if(b.frontEdge===undefined)continue;const p=b.footprint,a=p[b.frontEdge],q=p[(b.frontEdge+1)%p.length],dx=q[0]-a[0],dz=q[1]-a[1],l=Math.hypot(dx,dz),ux=dx/l,uz=dz/l,nx=uz,nz=-ux;const angle=-Math.atan2(dz,dx);const s=styles[b.parcelId]||{trim:0xd6c6ad,awning:0x485452};function block(t,y,out,w,h,d,c){const o=new THREE.Mesh(geo,mat(c));o.position.set(a[0]+ux*t+nx*out,y,a[1]+uz*t+nz*out);o.rotation.y=angle;o.scale.set(w,h,d);o.receiveShadow=true;group.add(o);}
 // Connect the storefront threshold to the existing roadside sidewalk with a trapezoidal apron.
 const rdx=rb[0]-ra[0],rdz=rb[1]-ra[1],rl=Math.hypot(rdx,rdz);const project=v=>{const t=((v[0]-ra[0])*rdx+(v[1]-ra[1])*rdz)/(rl*rl);const x=ra[0]+t*rdx,z=ra[1]+t*rdz;const side=Math.sign((v[0]-x)*(-rdz)+(v[1]-z)*rdx);return [x-rdz/rl*side*(road.width/2+1.9),z+rdx/rl*side*(road.width/2+1.9)];};const v=[a,q,project(q),project(a)];const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v.flatMap(([x,z])=>[x,.205,z]),3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();const apron=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0xc8c2b1,side:THREE.DoubleSide,roughness:1}));apron.receiveShadow=true;group.add(apron);
 const count=Math.max(1,Math.floor(l/2.7)),bay=(l-.6)/count;for(let i=0;i<count;i++){const t=.3+bay*(i+.5),w=bay-.28;block(t,1.55,.065,w,2.7,.13,0x433d35);block(t,1.65,.14,w-.15,2.35,.06,i===Math.floor(count/2)?0x34494d:0x69858a);block(t,.48,.17,w-.12,.38,.09,s.trim);block(t,2.45,.18,w-.12,.065,.08,s.trim);block(t,1.55,.19,.055,2.35,.07,s.trim);}
 block(l/2,3.05,.15,l-.15,.18,.32,s.trim);block(l/2,3.25,.85,l-.1,.14,1.7,s.awning);block(l/2,3.16,1.65,l-.1,.23,.10,s.awning);block(l/2,b.height-.35,.13,l,.18,.28,s.trim);
 if(b.height>6)for(let t=1.3;t<l-.7;t+=2.3){block(t,b.height-1.8,.08,.95,1.65,.15,s.trim);block(t,b.height-1.8,.17,.72,1.42,.08,0x34434b);}
 }
 const b=data.buildings.find(b=>b.muralEdge!==undefined);if(b){const a=b.footprint[b.muralEdge],q=b.footprint[(b.muralEdge+1)%b.footprint.length],dx=q[0]-a[0],dz=q[1]-a[1],l=Math.hypot(dx,dz),nx=dz/l,nz=-dx/l;const tex=new THREE.TextureLoader().load('./assets/textures/bulldog-mural.webp');tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([q[0]+nx*.035,.22,q[1]+nz*.035,a[0]+nx*.035,.22,a[1]+nz*.035,a[0]+nx*.035,b.height-.2,a[1]+nz*.035,q[0]+nx*.035,b.height-.2,q[1]+nz*.035],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();group.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tex,side:THREE.DoubleSide,roughness:1})));}
}
