import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const required = ["game","start","continue","action","ride","camera","switch","resume","save","home","menu","pauseMenu"];
  const missing = required.filter(id => !$(id));
  if (missing.length) {
    document.body.insertAdjacentHTML("beforeend", `<div style="position:fixed;z-index:99999;inset:10px;background:#300;color:white;padding:18px">Game UI error: missing ${missing.join(", ")}</div>`);
    return;
  }

  let scene, camera, renderer, player, activeVehicle = null, vehicleKind = "";
  let started = false, paused = false, cameraMode = 0, activeTeam = 0;
  const keys = Object.create(null);
  const state = { wood:0, fruit:0, vegetables:0, meals:0, build:0, level:1 };
  const resources = [];
  const team = [];
  const vehicles = [];
  let noticeTimeout;

  const say = (message) => {
    const el = $("notice");
    if (!el) return;
    el.textContent = message;
    clearTimeout(noticeTimeout);
    noticeTimeout = setTimeout(() => el.textContent = "", 2200);
  };
  const material = (color, roughness=.9) => new THREE.MeshStandardMaterial({color, roughness});
  const mats = {
    grass: material(0x416b3b), road: material(0x75654b), trunk: material(0x68452c),
    leaves: material(0x1e5a31), leaves2: material(0x347844), wood: material(0x98653a),
    metal: material(0x303a3c), glass: material(0x78b9c8,.25), wall: material(0xb78e5b),
    floor: material(0x87603b), white: material(0xece9dd), stone: material(0x777b75)
  };
  const box = (parent,w,h,d,mat,x=0,y=0,z=0) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
    mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true; parent.add(mesh); return mesh;
  };

  function makePerson(color) {
    const group = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(.32,.75,4,8), material(color));
    body.position.y=1.05; body.castShadow=true; group.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.25,12,10),material(0xc58d69));
    head.position.y=1.78; group.add(head);
    for (const x of [-.14,.14]) box(group,.17,.58,.2,mats.metal,x,.34,0);
    scene.add(group); return group;
  }
  function makeVehicle(kind,color,x,z) {
    const g=new THREE.Group();
    const m=material(color,.48);
    if(kind==="ATV"){
      box(g,1.15,.35,1.55,m,0,.82,0);
      box(g,.45,.18,.5,mats.metal,0,1.08,-.1);
      for(const xw of [-.7,.7]) for(const zw of [-.52,.52]){
        const w=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.26,16),mats.metal);
        w.rotation.z=Math.PI/2; w.position.set(xw,.43,zw); g.add(w);
      }
    } else {
      box(g,2.35,.85,3.8,m,0,.9,0);
      box(g,1.95,1.0,2.05,mats.glass,0,1.8,-.2);
      for(const xw of [-1.2,1.2]) for(const zw of [-1.25,1.25]){
        const w=new THREE.Mesh(new THREE.CylinderGeometry(.46,.46,.28,16),mats.metal);
        w.rotation.z=Math.PI/2; w.position.set(xw,.45,zw); g.add(w);
      }
    }
    g.position.set(x,0,z); scene.add(g); vehicles.push({group:g,kind}); return g;
  }
  function addResource(type,x,z) {
    let obj;
    if(type==="wood"){
      obj=new THREE.Group();
      for(let i=0;i<2;i++){
        const log=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,1.45,8),mats.wood);
        log.rotation.z=Math.PI/2; log.position.y=i*.15; obj.add(log);
      }
    } else {
      obj=new THREE.Mesh(new THREE.SphereGeometry(type==="fruit"?.28:.34,10,8),
        material(type==="fruit"?0xe4482f:0x72a94c));
      obj.scale.set(1,.8,1.1);
    }
    obj.position.set(x,type==="fruit"?1.05:.35,z); scene.add(obj);
    resources.push({type,obj,taken:false});
  }
  function init3D() {
    scene=new THREE.Scene();
    scene.background=new THREE.Color(0x9fc9a5);
    scene.fog=new THREE.Fog(0x9fc9a5,45,190);
    camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,500);
    renderer=new THREE.WebGLRenderer({antialias:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
    renderer.setSize(innerWidth,innerHeight);
    renderer.shadowMap.enabled=true;
    $("game").replaceChildren(renderer.domElement);
    scene.add(new THREE.HemisphereLight(0xe8f5ff,0x344b2d,1.7));
    const sun=new THREE.DirectionalLight(0xffe8c5,2);
    sun.position.set(-30,55,25); sun.castShadow=true; scene.add(sun);
    const ground=new THREE.Mesh(new THREE.PlaneGeometry(600,600),mats.grass);
    ground.rotation.x=-Math.PI/2; ground.position.y=-.12; ground.receiveShadow=true; scene.add(ground);
    for(let z=-12;z>-280;z-=13) for(const side of [-1,1]){
      const x=side*(13+Math.random()*18), tree=new THREE.Group();
      const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.2,.34,4,8),mats.trunk);
      trunk.position.y=2; tree.add(trunk);
      for(let j=0;j<3;j++){
        const crown=new THREE.Mesh(new THREE.SphereGeometry(1.45-j*.12,10,9),j%2?mats.leaves2:mats.leaves);
        crown.position.set((j-1)*.55,4.2+(j%2)*.35,0); tree.add(crown);
      }
      tree.position.set(x,z,0); tree.rotation.y=Math.PI/2; scene.add(tree);
    }
    const road=new THREE.Mesh(new THREE.PlaneGeometry(9,290),mats.road);
    road.rotation.x=-Math.PI/2; road.position.set(0,.01,-135); scene.add(road);
    player=makePerson(0x258bea); player.position.set(0,0,7);
    ["Builder","Gatherer","Woodcutter"].forEach((n,i)=>{
      const p=makePerson([0xe3a12b,0x42b978,0xb16bd0][i]);
      p.position.set(-3+i*2,0,10+i); team.push({name:n,group:p});
    });
    makeVehicle("Thar",0x315b3b,-6,4);
    makeVehicle("Thar",0x9a9b8c,-11,4);
    for(let i=0;i<3;i++) makeVehicle("ATV",[0xd95a25,0x2c86cf,0x39a46a][i],4+i*2,8);
    for(let i=0;i<20;i++) addResource("wood",(Math.random()-.5)*42,-12-Math.random()*240);
    for(let i=0;i<22;i++) addResource("fruit",(Math.random()-.5)*42,-10-Math.random()*235);
    for(let i=0;i<14;i++) addResource("vegetable",(Math.random()-.5)*34,-8-Math.random()*190);
    const site=box(scene,7,.18,6,mats.floor,7,.05,-15);
    const kitchen=box(scene,2,.9,1.2,material(0x755038),-2,.45,2);
    window.__atfSite=site; window.__atfKitchen=kitchen;
    camera.position.set(0,7,14); camera.lookAt(0,0,0);
  }

  function updateHUD(){
    $("wood").textContent=state.wood; $("fruit").textContent=state.fruit;
    $("veg").textContent=state.vegetables; $("meals").textContent=state.meals;
    $("build").textContent=Math.round(state.build/6*100)+"%";
    $("level").textContent=`LEVEL ${state.level} · EXPEDITION`;
    $("missionTitle").textContent=state.build<6?"MISSION · BUILD YOUR CABIN":"MISSION · EXPLORE THE FOREST";
    $("missionText").textContent=state.build<6?`Collect timber and build (${state.build}/6 stages)`:"Cabin ready. Explore the forest trails.";
    $("missionBar").style.width=(state.build/6*100)+"%";
  }
  function save(){
    localStorage.setItem("atf_jungle_save_v2",JSON.stringify({
      state,player:player.position.toArray(),activeTeam,
      taken:resources.map((r,i)=>r.taken?i:-1).filter(i=>i>=0)
    }));
    say("Game saved");
  }
  function load(){
    try{
      const d=JSON.parse(localStorage.getItem("atf_jungle_save_v2")||"null");
      if(!d)return false;
      Object.assign(state,d.state||{});
      if(d.player)player.position.fromArray(d.player);
      activeTeam=d.activeTeam||0;
      (d.taken||[]).forEach(i=>{if(resources[i]){resources[i].taken=true;resources[i].obj.visible=false;}});
      updateHUD(); return true;
    }catch(e){return false;}
  }
  function interact(){
    if(!started||paused)return;
    if(activeVehicle){say("Exit the vehicle before interacting");return;}
    let nearest=null,dist=4.5;
    for(const r of resources){if(r.taken)continue;const d=player.position.distanceTo(r.obj.position);if(d<dist){dist=d;nearest=r;}}
    if(nearest){
      nearest.taken=true; nearest.obj.visible=false;
      if(nearest.type==="wood")state.wood++;
      else if(nearest.type==="fruit")state.fruit++;
      else state.vegetables+=2;
      say(nearest.type==="wood"?"Wood collected":nearest.type==="fruit"?"Fruit collected":"Vegetables collected");
      updateHUD();save();return;
    }
    if(player.position.distanceTo(window.__atfSite.position)<7){
      if(state.wood>=5&&state.build<6){
        state.wood-=5;state.build++;
        if(state.build===6){state.level=2;makeVehicle("Camper",0xc4c3ae,32,-112);makeVehicle("Sports car",0xc8a51e,37,-112);say("LEVEL 2 UNLOCKED!");}
        else say("Cabin construction advanced");
        updateHUD();save();
      }else say("Need 5 wood for the next building stage");
      return;
    }
    if(player.position.distanceTo(window.__atfKitchen.position)<4){
      if(state.vegetables>=2){state.vegetables-=2;state.meals++;say("Meal prepared");updateHUD();save();}
      else say("Collect vegetables first");
      return;
    }
    say("Move closer to wood, food, building site or kitchen");
  }
  function ride(){
    if(activeVehicle){
      player.position.set(activeVehicle.position.x+2,0,activeVehicle.position.z+2);
      player.visible=true;activeVehicle=null;vehicleKind="";
      $("vehiclePanel").classList.add("hidden");say("Exited vehicle");return;
    }
    let best=null,d=5;
    for(const v of vehicles){const n=player.position.distanceTo(v.group.position);if(n<d){d=n;best=v;}}
    if(!best){say("Move closer to an ATV or Thar");return;}
    activeVehicle=best.group;vehicleKind=best.kind;player.position.copy(activeVehicle.position);
    player.visible=false;$("vehiclePanel").classList.remove("hidden");
    $("vehicleName").textContent=vehicleKind;say("Driving "+vehicleKind);
  }
  function switchTeam(){
    if(activeVehicle){say("Exit vehicle first");return;}
    activeTeam=(activeTeam+1)%4;
    const names=["Aleem","Builder","Gatherer","Woodcutter"];
    say("Team selected: "+names[activeTeam]);
  }
  function move(dt){
    let x=(keys.right?1:0)-(keys.left?1:0);
    let z=(keys.back?1:0)-(keys.forward?1:0);
    const len=Math.hypot(x,z)||1;x/=len;z/=len;
    const target=activeVehicle||player;
    const speed=activeVehicle?(vehicleKind==="ATV"?.23:.17):.11;
    target.position.x=THREE.MathUtils.clamp(target.position.x+x*speed*dt,-75,75);
    target.position.z=THREE.MathUtils.clamp(target.position.z+z*speed*dt,-290,25);
    if(x||z)target.rotation.y=Math.atan2(x,z);
    if(activeVehicle)$("vehicleSpeed").textContent=Math.round(Math.hypot(x,z)*(vehicleKind==="ATV"?42:58))+" km/h";
    team.forEach((p,i)=>{
      const a=(i%2?1:-1), dest=new THREE.Vector3(player.position.x+a*(3+i*.2),0,player.position.z+4+i);
      p.group.position.lerp(dest,.035*dt);
    });
  }
  function render(){
    requestAnimationFrame(render);
    if(started&&!paused){
      move(1);
      const t=activeVehicle||player;
      if(cameraMode===0){
        const desired=new THREE.Vector3(t.position.x,t.position.y+5.5,t.position.z+10);
        camera.position.lerp(desired,.12);camera.lookAt(t.position.x,1,t.position.z-3);
      }else{
        camera.position.set(t.position.x,t.position.y+2,t.position.z);
        camera.lookAt(t.position.x,1.8,t.position.z-14);
      }
    }
    renderer.render(scene,camera);
  }
  function setKey(e,on){
    const k=e.key.toLowerCase();
    if(["w","arrowup"].includes(k))keys.forward=on;
    if(["s","arrowdown"].includes(k))keys.back=on;
    if(["a","arrowleft"].includes(k))keys.left=on;
    if(["d","arrowright"].includes(k))keys.right=on;
    if(on&&k==="e")interact();
    if(on&&k==="r")ride();
    if(on&&k==="c")switchTeam();
    if(on&&k==="v")toggleCamera();
    if(on&&k==="escape")pauseGame();
  }
  function toggleCamera(){cameraMode=(cameraMode+1)%2;say(cameraMode?"First-person view":"Third-person view");}
  function pauseGame(){if(!started)return;paused=!paused;$("pauseMenu").classList.toggle("hidden",!paused);}
  function bind(){
    document.addEventListener("keydown",e=>setKey(e,true));
    document.addEventListener("keyup",e=>setKey(e,false));
    document.querySelectorAll("[data-key]").forEach(btn=>{
      const k=btn.dataset.key;
      btn.addEventListener("pointerdown",e=>{e.preventDefault();keys[k]=true;btn.setPointerCapture?.(e.pointerId);});
      ["pointerup","pointercancel","lostpointercapture","pointerleave"].forEach(ev=>btn.addEventListener(ev,()=>keys[k]=false));
    });
    $("action").addEventListener("click",interact);
    $("ride").addEventListener("click",ride);
    $("camera").addEventListener("click",toggleCamera);
    $("switch").addEventListener("click",switchTeam);
    $("start").addEventListener("click",()=>{started=true;$("menu").classList.add("hidden");say("Welcome to the expedition!");});
    $("continue").addEventListener("click",()=>{load();started=true;$("menu").classList.add("hidden");say("Expedition loaded");});
    $("resume").addEventListener("click",()=>{paused=false;$("pauseMenu").classList.add("hidden");});
    $("save").addEventListener("click",save);
    $("home").addEventListener("click",()=>{save();paused=false;started=false;$("pauseMenu").classList.add("hidden");$("menu").classList.remove("hidden");});
    $("continue").style.display=localStorage.getItem("atf_jungle_save_v2")?"block":"none";
    window.addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
  }
  try{
    init3D(); bind(); updateHUD(); $("vehiclePanel").classList.add("hidden"); render();
  }catch(error){
    console.error("ATF game initialization failed:",error);
    document.body.insertAdjacentHTML("beforeend",`<div style="position:fixed;z-index:99999;inset:8px auto auto 8px;max-width:calc(100% - 16px);background:#5b1717;color:#fff;padding:12px;border-radius:10px;font:14px Arial">Game load error: ${String(error.message||error)}. Reload the page and check internet/WebGL support.</div>`);
  }
})();
