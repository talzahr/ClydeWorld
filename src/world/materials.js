import * as THREE from 'three';
export const solid=(color,metalness=0,roughness=.75)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
export function masonry(color,stone=false){
 const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');let seed=42;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 g.fillStyle=stone?'#625c50':'#b4a28a';g.fillRect(0,0,512,512);const base=new THREE.Color(color);const w=stone?128:128,h=stone?64:48; // use integral tile rows for seamless repeat
 const rh=stone?64:512/12;
 for(let row=0;row<512/rh;row++)for(let col=-1;col<4;col++){const x=col*w+(row%2)*w/2,y=row*rh;const tint=base.clone().multiplyScalar(.78+rand()*.38);g.fillStyle='#'+tint.getHexString();g.fillRect(x+2,y+2,w-4,rh-4);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x+3,y+3,w-6,2);g.fillStyle='rgba(0,0,0,.15)';g.fillRect(x+3,y+rh-5,w-6,2);}
 for(let i=0;i<18000;i++){g.fillStyle=rand()>.5?'rgba(255,255,255,.06)':'rgba(0,0,0,.07)';g.fillRect(rand()*512,rand()*512,1+rand()*3,1+rand()*2);}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}
export function tiled(texture,x,y){const t=texture.clone();t.repeat.set(x,y);t.needsUpdate=true;return new THREE.MeshStandardMaterial({map:t,roughness:.92});}
