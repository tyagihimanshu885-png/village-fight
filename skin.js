// Soldier.glb wali khaal - sirf Training enemy par test
(function(){
let done=false;
function loadScript(src,cb){
  let s=document.createElement('script');
  s.src=src;s.onload=cb;
  s.onerror=function(){console.log('skin: loader nahi aaya')};
  document.head.appendChild(s);
}
function apply(){
  if(done||!window.__enemy||!window.THREE||!THREE.GLTFLoader)return;
  done=true;
  new THREE.GLTFLoader().load('Soldier.glb',function(g){
    let m=g.scene;
    m.rotation.y=Math.PI;
    m.scale.set(1.42,1.42,1.42);
    m.traverse(function(o){
      if(o.isMesh){o.castShadow=true;o.frustumCulled=false;}
    });
    // purana dabbe wala chhupao, banduk rehne do
    window.__enemy.children.slice().forEach(function(c){
      if(c!==window.__enemyParts.gun)c.visible=false;
    });
    window.__enemy.add(m);
    let mixer=new THREE.AnimationMixer(m);
    let idle=g.animations.find(function(a){return a.name==='Idle'});
    if(idle)mixer.clipAction(idle).play();
    let last=performance.now();
    (function loop(now){
      requestAnimationFrame(loop);
      mixer.update(Math.min(.05,(now-last)/1000));
      last=now;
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