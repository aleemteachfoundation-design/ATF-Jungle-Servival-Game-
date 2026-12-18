import * as THREE from './three.module.js';

// ATF Jungle Survival — playable procedural 3D prototype.
// All models in this starter are generated from geometry; replace them with licensed GLB assets for production visuals.
const $=id=>document.getElementById(id);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9fc9a5);scene.fog=new THREE.Fog(0x9fc9a5,38,180);
const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,500);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;$('game').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xe8f5ff,0x344b2d,1.8));const sun=new THREE.DirectionalLight(0xffe8c5,2.2);sun.position.set(-35,55,30);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);scene.add(sun);
const mat=(c,r=.85)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const M={grass:mat(0x426e3d),road:mat(0x756b55),trunk:mat(0x70462c),leaf:mat(0x1c5a32),leaf2:mat(0x2e7540),wood:mat(0x986338),stone:mat(0x777b75),metal:mat(0x303b3c),glass:mat(0x8bc4d1,.25),skin:mat(0xc58d69),floor:mat(0x87603b),wall:mat(0xb58a56),white:mat(0xe9e6d9)};
const ground=new THREE.Mesh(new THREE.PlaneGeometry(600,600),M.grass);ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;scene.add(ground);
// Four connected forest regions joined by a winding dirt trail.
function roadSegment(x,z,w,d,rot=0){const o=new THREE.Mesh(new THREE.PlaneGeometry(w,d),M.road);o.rotation.x=-Math.PI/2;o.rotation.z=rot;o.position.set(x,.015,z);scene.add(o)}
roadSegment(0,-95,9,250);roadSegment(32,-115,9,95,.55);roadSegment(-31,-175,9,100,-.45);
function box(parent,w,h,d,material,x=0,y=0,z=0){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function makeTree(x,z,fruit=false){const g=new THREE.Group();const t=new THREE.Mesh(new THREE.CylinderGeometry(.22,.38,4,8),M.trunk);t.position.y=2;t.castShadow=true;g.add(t);for(let i=0;i<3;i++){const crown=new THREE.Mesh(new THREE.SphereGeometry(1.55-i*.12,10,9),i%2?M.leaf2:M.leaf);crown.position.set((i-1)*.65,4.3+(i%2)*.5,0);crown.castShadow=true;g.add(crown)}g.position.set(x,0,z);scene.add(g);if(fruit){for(let i=0;i<3;i++)makeResource('fruit',x+(Math.random()-.5)*2,4.3+Math.random(),z+(Math.random()-.5)*2)}return g}
for(let z=-15;z>-280;z-=13){for(const side of [-1,1]){const x=side*(13+Math.random()*12);makeTree(x,z-Math.random()*7,Math.random()<.35)}}
// Campsite and two Thar-style expedition SUVs.
function makeSUV(color){const g=new THREE.Group();box(g,2.45,.85,4,mat(color,.45),0,.95,0);box(g,2.05,1.05,2.15,M.glass,0,1.85,-.25);box(g,2.12,.12,2.2,mat(color),0,2.42,-.25);for(const x of [-1.27,1.27])for(const z of [-1.3,1.3]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.28,16),M.metal);w.rotation.z=Math.PI/2;w.position.set(x,.48,z);g.add(w)}box(g,.65,.5,.18,M.metal,0,1.25,2.02);return g}
const homeSUV=makeSUV(0x315b3b);homeSUV.position.set(-6,0,5);scene.add(homeSUV);const storeSUV=makeSUV(0x9a9b8c);storeSUV.position.set(-11,0,5);scene.add(storeSUV);
// Camper found later along the main trail.
const camper=makeSUV(0xc4c3ae);camper.scale.set(1.15,1.15,1.5);camper.position.set(32,0,-112);scene.add(camper);camper.visible=false;
// Lamborghini display reward in level 2.
const lambo=makeSUV(0xc8a51e);lambo.scale.set(.9,.75,.95);lambo.position.set(37,0,-112);scene.add(lambo);lambo.visible=false;
// Character models.
const names=['Aleem','Builder','Gatherer','Woodcutter'];const colors=[0x258bea,0xe3a12b,0x42b978,0xb16bd0];
function makePerson(color){const g=new THREE.Group();const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.36,.85,4,8),mat(color));torso.position.y=1.05;torso.castShadow=true;g.add(torso);const head=new THREE.Mesh(new THREE.SphereGeometry(.27,12,10),M.skin);head.position.y=1.85;g.add(head);const legs=[];for(const x of [-.16,.16]){const l=box(g,.19,.65,.22,M.metal,x,.34,0);legs.push(l)}return {group:g,legs}}
const crew=names.map((n,i)=>{const p=makePerson(colors[i]);p.group.position.set(-2+i*1.4,0,9+i);scene.add(p.group);return {name:n,group:p.group,legs:p.legs,task:['Team leader','Build the cabin','Collect fruit and vegetables','Gather timber'][i]}});let active=0,player=crew[0];
// Resource nodes.
const resources=[];function makeResource(type,x,y,z){let o;if(type==='wood'){o=new THREE.Group();for(let i=0;i<3;i++){const log=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,1.8,8),M.wood);log.rotation.z=Math.PI/2;log.position.set(0,i*.16,i*.18);o.add(log)}}else{const color=type==='fruit'?0xe4482f:0x69a849;o=new THREE.Mesh(new THREE.SphereGeometry(type==='fruit'?.28:.38,10,8),mat(color));o.scale.set(1,.75,1.2)}o.position.set(x,y,z);scene.add(o);resources.push({type,obj:o,taken:false});return o}
for(let i=0;i<18;i++)makeResource('wood',(Math.random()-.5)*38,.35,-12-Math.random()*240);
for(let i=0;i<22;i++)makeResource('fruit',(Math.random()-.5)*38,1.2,-10-Math.random()*235);
for(let i=0;i<12;i++)makeResource('vegetable',(Math.random()-.5)*25,.45,-5-Math.random()*180);
// Build site and modular cabin construction.
const site=new THREE.Mesh(new THREE.BoxGeometry(7,.18,6),M.floor);site.position.set(7,.05,-15);scene.add(site);const built=[];let buildStage=0;
function rebuild(){built.forEach(o=>scene.remove(o));built.length=0;const add=(w,h,d,x,y,z,m=M.wall)=>{const o=box(scene,w,h,d,m,x,y,z);built.push(o)};if(buildStage>=1)add(6,.2,5,7,.25,-15,M.floor);if(buildStage>=2)add(6,2.5,.2,7,1.5,-17.4);if(buildStage>=3)add(.2,2.5,5,4,1.5,-15);if(buildStage>=4)add(.2,2.5,5,10,1.5,-15);if(buildStage>=5)add(6,.2,5,7,2.85,-15,M.wood);if(buildStage>=6){add(6,.2,5,7,3.1,-15,M.floor);add(6,2,.2,7,4.1,-17.4)}$('build').textContent=Math.round(buildStage/6*100)+'%'}
// Simple kitchen station and furniture props.
const kitchen=box(scene,2,.9,1.2,mat(0x755038),-2,.45,2);const sofa=box(scene,2,.7,.8,mat(0x477b65),-5,.4,1);const fridge=box(scene,.8,1.8,.8,M.white,-3, .9,1);const bathroomMarker=box(scene,1.5,2,1.5,mat(0xb4c7ca),-8,1,2);
// ATV and motor vehicles.
function makeATV(color=0xd85a24){const g=new THREE.Group();box(g,1.15,.32,1.65,mat(color,.45),0,.85,0);box(g,.45,.18,.5,M.metal,0,1.15,-.1);const wheels=[];for(const x of [-.72,.72])for(const z of [-.55,.55]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.28,14),M.metal);w.rotation.z=Math.PI/2;w.position.set(x,.48,z);g.add(w);wheels.push(w)}const bar=box(g,1.1,.09,.12,M.metal,0,1.35,-.5);return {group:g,wheels}}
const atvs=[makeATV(0xd95a25),makeATV(0x2c86cf),makeATV(0x39a46a)];atvs.forEach((a,i)=>{a.group.position.set(4+i*2,0,8);scene.add(a.group)});let activeVehicle=null,vehicleKind='';
// Small terrain obstacles and rocks for off-road riding.
for(let i=0;i<40;i++){const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.35+Math.random()*.55,0),M.stone);rock.position.set((Math.random()-.5)*65,.25,-Math.random()*260);rock.scale.y=.55;rock.castShadow=true;scene.add(rock)}
let state={wood:0,fruit:0,vegetables:0,meals:0,build:0,level:1,camperFixed:false,atvUnlocked:false};let cameraMode=0,started=false,paused=false,keys={},noticeTimer=0;
function message(t){$('notice').textContent=t;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').textContent='',2300)}
function updateHUD(){for(const [id,k] of [['wood','wood'],['fruit','fruit'],['veg','vegetables'],['meals','meals']])$(id).textContent=state[k];$('build').textContent=Math.round(state.build/6*100)+'%';if(state.build<6){$('missionTitle').textContent='MISSION · BUILD YOUR CABIN';$('missionText').textContent=`Collect timber and complete construction (${state.build}/6 stages)`;$('missionBar').style.width=(state.build/6*100)+'%'}else{$('missionTitle').textContent='MISSION · EXPLORE THE FOREST';$('missionText').textContent='Your first cabin is ready. Explore the connected trails.';$('missionBar').style.width='100%'}$('level').textContent='LEVEL '+state.level+' · EXPEDITION'}
function save(){localStorage.setItem('atf_jungle_save',JSON.stringify({state,active,playerPosition:player.group.position.toArray(),taken:resources.filter(r=>r.taken).map(r=>resources.indexOf(r))}));message('Progress saved on this device')}
function load(){try{const d=JSON.parse(localStorage.getItem('atf_jungle_save')||'null');if(!d)return false;state={...state,...d.state};active=Math.max(0,Math.min(3,d.active||0));player=crew[active];if(d.playerPosition)player.group.position.fromArray(d.playerPosition);(d.taken||[]).forEach(i=>{if(resources[i]){resources[i].taken=true;resources[i].obj.visible=false}});rebuild();updateHUD();return true}catch(e){return false}}
function nearestResource(){let best=null,dist=4.5;for(const r of resources){if(r.taken)continue;const d=player.group.position.distanceTo(r.obj.position);if(d<dist){dist=d;best=r}}return best}
function interact(){if(!started||activeVehicle)return;const p=player.group.position;const r=nearestResource();if(r){r.taken=true;r.obj.visible=false;state[r.type==='wood'?'wood':r.type==='fruit'?'fruit':'vegetables']+=r.type==='vegetable'?2:1;message(r.type==='wood'?'Timber collected':r.type==='fruit'?'Fruit collected':'Vegetables collected');updateHUD();save();return}if(p.distanceTo(site.position)<6){if(state.wood>=5&&state.build<6){state.wood-=5;state.build++;rebuild();message('Cabin construction advanced!');updateHUD();save()}else message(state.build>=6?'Cabin completed!':'You need 5 timber for the next stage');return}if(p.distanceTo(kitchen.position)<4){if(state.vegetables>=2){state.vegetables-=2;state.meals++;message('Vegetable meal prepared');updateHUD();save()}else message('Collect two vegetable units first');return}if(p.distanceTo(homeSUV.position)<4||p.distanceTo(storeSUV.position)<4){message('Use RIDE / EXIT to drive this vehicle');return}message('Move closer to a resource, cabin site or kitchen')}
function switchTeam(){if(activeVehicle){message('Exit the vehicle before switching');return}active=(active+1)%crew.length;player=crew[active];message('Now controlling '+player.name);}
function enterVehicle(){
 if(activeVehicle){
  player.group.position.set(activeVehicle.position.x+2,0,activeVehicle.position.z+2);
  player.group.visible=true;activeVehicle=null;vehicleKind='';
  $('vehiclePanel').classList.add('hidden');message('You exited the vehicle');return;
 }
 const candidates=[...atvs.map(a=>({o:a.group,k:'ATV'})),{o:homeSUV,k:'Home Thar'},{o:storeSUV,k:'Store Thar'},{o:camper,k:'Camper'}];
 let best=null,d=5;
 for(const v of candidates){if(!v.o.visible)continue;const n=player.group.position.distanceTo(v.o.position);if(n<d){d=n;best=v}}
 if(!best){message('Come closer to an ATV or vehicle');return}
 activeVehicle=best.o;vehicleKind=best.k;
 player.group.position.set(best.o.position.x,0,best.o.position.z);
 player.group.visible=false;$('vehiclePanel').classList.remove('hidden');
 $('vehicleName').textContent=vehicleKind;message('Driving '+vehicleKind);
}

function updateCrew(dt){crew.forEach((c,i)=>{if(i===active)return;const offsetX=(i%2?2.8:-2.8),offsetZ=3+Math.floor(i/2)*2;const target=new THREE.Vector3(player.group.position.x+offsetX,0,player.group.position.z+offsetZ);c.group.position.lerp(target,.025*dt);c.group.lookAt(player.group.position.x,0,player.group.position.z)})}
function movePlayer(dt){let x=0,z=0;if(keys.forward)z-=1;if(keys.back)z+=1;if(keys.left)x-=1;if(keys.right)x+=1;const l=Math.hypot(x,z)||1;x/=l;z/=l;const v=activeVehicle?((vehicleKind==='ATV')?.28:.22):.13;const target=activeVehicle||player.group;target.position.x+=x*v*dt;target.position.z+=z*v*dt;target.position.x=THREE.MathUtils.clamp(target.position.x,-75,75);target.position.z=THREE.MathUtils.clamp(target.position.z,-290,22);if(x||z)target.rotation.y=Math.atan2(x,-z);if(activeVehicle){$('vehicleSpeed').textContent=Math.round(Math.hypot(x,z)* (vehicleKind==='ATV'?42:65))+' km/h';if(vehicleKind==='ATV'){const a=atvs.find(v=>v.group===activeVehicle);a?.wheels.forEach(w=>w.rotation.x+=.15*dt)}}else{player.legs.forEach((leg,i)=>leg.rotation.x=Math.sin(performance.now()*.012+i*3)*.35*(x||z?1:0))}}
function cameraUpdate(dt){const target=activeVehicle||player.group;if(cameraMode===1){camera.position.set(target.position.x,target.position.y+2.1,target.position.z+(activeVehicle?-.25:0));camera.lookAt(target.position.x,1.8,target.position.z-15)}else{const desired=new THREE.Vector3(target.position.x,target.position.y+5.5,target.position.z+10);camera.position.lerp(desired,.1*dt);camera.lookAt(target.position.x,1.1,target.position.z-3)}}
function frame(){requestAnimationFrame(frame);if(started&&!paused){const dt=1;movePlayer(dt);if(!activeVehicle)updateCrew(dt);cameraUpdate(dt)}renderer.render(scene,camera)}
// Controls: keyboard and touch buttons.
document.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k==='w'||k==='arrowup')keys.forward=true;if(k==='s'||k==='arrowdown')keys.back=true;if(k==='a'||k==='arrowleft')keys.left=true;if(k==='d'||k==='arrowright')keys.right=true;if(k==='e')interact();if(k==='r')enterVehicle();if(k==='c')switchTeam();if(k==='v')cameraMode=(cameraMode+1)%2;if(k==='escape')pauseGame()});document.addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k==='w'||k==='arrowup')keys.forward=false;if(k==='s'||k==='arrowdown')keys.back=false;if(k==='a'||k==='arrowleft')keys.left=false;if(k==='d'||k==='arrowright')keys.right=false});document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key;b.onpointerdown=e=>{e.preventDefault();keys[k]=true};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>keys[k]=false});$('action').onclick=interact;$('ride').onclick=enterVehicle;$('switch').onclick=switchTeam;$('camera').onclick=()=>{cameraMode=(cameraMode+1)%2;message(cameraMode?'First-person view':'Third-person view')};
function pauseGame(){if(!started)return;paused=!paused;$('pauseMenu').classList.toggle('hidden',!paused)}$('resume').onclick=()=>{paused=false;$('pauseMenu').classList.add('hidden')};$('save').onclick=save;$('home').onclick=()=>{save();paused=false;started=false;$('pauseMenu').classList.add('hidden');$('menu').classList.remove('hidden')};$('start').onclick=()=>{started=true;$('menu').classList.add('hidden');message('Welcome to the expedition!')};$('continue').onclick=()=>{load();started=true;$('menu').classList.add('hidden');message('Saved expedition loaded')};
// Unlock expedition level 2 when the first cabin is completed; camper and sports car appear at the remote camp.
const oldUpdate=updateHUD;const observer=setInterval(()=>{if(state.build>=6&&state.level===1){state.level=2;camper.visible=true;lambo.visible=true;message('LEVEL 2 UNLOCKED · Camper and sports car discovered');updateHUD();save()}},1500);
$('vehiclePanel').classList.add('hidden');updateHUD();if(localStorage.getItem('atf_jungle_save'))$('continue').style.display='block';else $('continue').style.display='none';
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});camera.position.set(0,7,13);camera.lookAt(0,0,0);frame();
