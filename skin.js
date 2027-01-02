// Soldier.glb wali khaal - sirf ek enemy par test
(function(){
let done=false;
function loadScript(src,cb){
  let s=document.createElement('script');
  s.src=src;s.onload=cb;
  s.onerror=function(){console.log('skin: loader nahi aaya')};
  document.head.appendChild(s);
}
function bone(root,name){
  let found=null;
  root.traverse(function(o){
    if(!found&&o.isBone&&o.name.indexOf(name)>=0)found=o;
  });
  return found;
}
function aim(b,child,targetWorld){
  if(!b||!child)return;
  b.updateWorldMatrix(true,true);
  let bp=new THREE.Vector3(),cp=new THREE.Vector3();
  b.getWorldPosition(bp);child.getWorldPosition(cp);
  let cur=cp.sub(bp).normalize();
  let want=targetWorld.clone().sub(bp).normalize();
  let q=new THREE.Quaternion().setFromUnitVectors(cur,want);
  let wq=new THREE.Quaternion();b.getWorldQuaternion(wq);
  q.multiply(wq);
  let pq=new THREE.Quaternion();b.parent.getWorldQuaternion(pq);
  b.quaternion.copy(pq.invert().multiply(q));
  b.updateWorldMatrix(false,true);
}
function apply(){
  if(done||!window.__enemy||!window.THREE||!THREE.GLTFLoader)return;
  done=true;
  new THREE.GLTFLoader().load('Soldier.glb',function(g){
    let m=g.scene;
    m.rotation.y=Math.PI;
    m.scale.set(1.58,1.58,1.58);
    m.traverse(function(o){
      if(o.isMesh){o.castShadow=true;o.frustumCulled=false;}
    });
    window.__enemy.children.slice().forEach(function(c){
      if(c!==window.__enemyParts.gun)c.visible=false;
    });
    window.__enemy.add(m);
    let gun=window.__enemyParts.gun;
    gun.position.set(-.24,1.95,.42);
    gun.scale.set(.85,.85,.85);
    let bRA=bone(m,'RightArm'),bRF=bone(m,'RightForeArm'),bRH=bone(m,'RightHand');
    let bLA=bone(m,'LeftArm'),bLF=bone(m,'LeftForeArm'),bLH=bone(m,'LeftHand');
    console.log('skin haddi',!!bRA,!!bRF,!!bLA,!!bLF);
    let mixer=new THREE.AnimationMixer(m);
    let idle=g.animations.find(function(a){return a.name==='Idle'});
    if(idle)mixer.clipAction(idle).play();
    function local(x,y,z){
      return window.__enemy.localToWorld(new THREE.Vector3(x,y,z));
    }
    let last=performance.now();
    (function loop(now){
      requestAnimationFrame(loop);
      mixer.update(Math.min(.05,(now-last)/1000));
      last=now;
      window.__enemy.updateMatrixWorld(true);
      aim(bRA,bRF,local(-.62,1.55,.05));
      aim(bRF,bRH,local(-.24,1.88,.55));
      aim(bLA,bLF,local(.55,1.5,.3));
      aim(bLF,bLH,local(-.18,1.82,1.05));
    })(last);
    console.log('skin: khaal chadh gayi');
  },undefined,function(e){console.log('skin: file nahi mili',e)});
}
let wait=setInterval(function(){
  if(window.__enemy&&window.THREE){
    clearInterval(wait);
    if(THREE.GLTFLoader)apply();
    else loadScript('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js',apply);
  }
},300);
})();