import * as THREE from "three";

const viewport = document.querySelector("#viewport");
const shell = document.querySelector(".game-shell");
const $ = (id) => document.getElementById(id);
const ui = {
  score: $("score"), best: $("best"), lives: $("lives"), distance: $("distance"), level: $("level"),
  start: $("startScreen"), over: $("gameOverScreen"), final: $("finalScore"),
  newBest: $("newBest"), pause: $("pauseIndicator"), toast: $("toast"),
  hud: $("hud"), mission: $("missionStrip"), touch: $("touchControls"), powerups: $("powerupStatus")
};
const BEST_KEY = "cyberEscapeBestV1";
let bestScore = Number(localStorage.getItem(BEST_KEY) || 0);
ui.best.textContent = String(bestScore).padStart(6, "0");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050b17);
scene.fog = new THREE.FogExp2(0x050b17, 0.025);
const camera = new THREE.PerspectiveCamera(68, 1, 0.1, 160);
camera.position.set(0, 4.25, 9.4);
camera.lookAt(0, 1, -8);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
const isMobileDevice = matchMedia("(max-width: 650px)").matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
renderer.setPixelRatio(Math.min(devicePixelRatio, isMobileDevice ? 1.35 : 1.8));
renderer.shadowMap.enabled = !isMobileDevice;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
viewport.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0x82eaff, 0x10152d, 1.4));
const keyLight = new THREE.DirectionalLight(0xb1faff, 2);
keyLight.position.set(-4, 9, 6); keyLight.castShadow = true; scene.add(keyLight);
const cyanLight = new THREE.PointLight(0x20e7dc, 20, 26); cyanLight.position.set(0, 4, -6); scene.add(cyanLight);
const blueLight = new THREE.PointLight(0x286dff, 15, 22); blueLight.position.set(5, 3, -13); scene.add(blueLight);

const mat = (color, emissive = color, intensity = 0.15, roughness = 0.35) =>
  new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: intensity, roughness, metalness: 0.35 });
// A proper three-lane asphalt running track with shoulders, lane dividers and edge rails.
const floorMat = mat(0x101b2a, 0x07111d, 0.08, 0.88);
const road = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 180), floorMat);
road.rotation.x = -Math.PI / 2; road.position.set(0, -0.055, -65); road.receiveShadow = true; scene.add(road);
const shoulderMat = mat(0x142c3d, 0x0b6470, 0.28, 0.65);
for (const x of [-4.65, 4.65]) {
  const shoulder = new THREE.Mesh(new THREE.PlaneGeometry(1.1,180), shoulderMat);
  shoulder.rotation.x=-Math.PI/2; shoulder.position.set(x,-.045,-65); scene.add(shoulder);
}
const laneDashes=[];
for (const x of [-1.33,1.33]) for(let i=0;i<22;i++){
  const dash=new THREE.Mesh(new THREE.BoxGeometry(.045,.025,2.6),mat(0x9ab4c7,0x315a70,.22));
  dash.position.set(x,.012,-i*7.2); scene.add(dash); laneDashes.push(dash);
}
for (const x of [-4.22,4.22]) {
  const edge=new THREE.Mesh(new THREE.BoxGeometry(.09,.045,180),mat(0x26d9dc,0x12bfc8,.8));
  edge.position.set(x,.015,-65); scene.add(edge);
}
const railMat=mat(0x1a3b50,0x168a9c,.45,.3);
for(const x of [-4.85,4.85]){
  const rail=new THREE.Mesh(new THREE.BoxGeometry(.14,.42,180),railMat);
  rail.position.set(x,.35,-65); scene.add(rail);
}
const sidePillars = [];
for (let side of [-1, 1]) for (let i = 0; i < 12; i++) {
  const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.2 + Math.random() * 3, 0.5),
    new THREE.MeshStandardMaterial({ color: 0x102a44, emissive: 0x0b9cbb, emissiveIntensity: 0.55, metalness: 0.8, roughness: 0.25 }));
  pillar.position.set(side * (5.2 + Math.random() * 1.6), pillar.geometry.parameters.height / 2 - 0.05, -i * 10 - 4);
  scene.add(pillar); sidePillars.push(pillar);
}
const starsGeo = new THREE.BufferGeometry();
const stars = new Float32Array(500 * 3);
for (let i = 0; i < 500; i++) { stars[i*3] = (Math.random()-.5)*65; stars[i*3+1] = Math.random()*22; stars[i*3+2] = -Math.random()*115; }
starsGeo.setAttribute("position", new THREE.BufferAttribute(stars, 3));
scene.add(new THREE.Points(starsGeo, new THREE.PointsMaterial({ color: 0x7bdce9, size: 0.07, transparent: true, opacity: 0.7 })));

// Build a compact low-poly runner character.
const player = new THREE.Group(); scene.add(player);
const bodyMat = mat(0x19bfc2, 0x20f5e7, 0.55, 0.28);
const darkMat = mat(0x102b47, 0x2679b9, 0.5);
const visorMat = new THREE.MeshStandardMaterial({ color: 0xbaffff, emissive: 0x45eaff, emissiveIntensity: 1.5, metalness: 0.7, roughness: 0.12 });
function addBox(parent, size, material, position) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), material); m.position.set(...position); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
const torso = addBox(player, [0.58, 0.72, 0.34], bodyMat, [0, 1.12, 0]);
const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), darkMat); head.position.set(0, 1.68, 0); head.castShadow = true; player.add(head);
const visor = addBox(player, [0.39, 0.12, 0.075], visorMat, [0, 1.7, -0.22]);
const leftArm = addBox(player, [0.18, 0.58, 0.2], darkMat, [-0.4, 1.15, 0]);
const rightArm = addBox(player, [0.18, 0.58, 0.2], darkMat, [0.4, 1.15, 0]);
const leftLeg = addBox(player, [0.22, 0.48, 0.25], darkMat, [-0.17, 0.43, 0]);
const rightLeg = addBox(player, [0.22, 0.48, 0.25], darkMat, [0.17, 0.43, 0]);
player.position.set(0, 0, 3);
const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.52, 20), new THREE.MeshBasicMaterial({ color: 0x20e9df, transparent: true, opacity: 0.15 }));
shadow.rotation.x = -Math.PI/2; shadow.position.set(0, 0.015, 3); scene.add(shadow);

const lanes = [-2, 0, 2];
let lane = 1, state = "ready", score = 0, lives = 3, elapsed = 0;
let distanceTravelled = 0, difficultyLevel = 1;
let speed = 30, spawnClock = 0, invulnerable = 0, jumpTime = 0, slideTime = 0, lastFrame = 0;
let objects = [], particles = [], toastTimer = 0, soundOn = false;
let magnetTime = 0, shieldTime = 0, boostTime = 0;
let audioCtx = null;
const obstacleMats = {
  virus: mat(0x9f245f, 0xff256b, 1.4, 0.22),
  firewall: mat(0x982b35, 0xff3b50, 1.2, 0.25),
  malware: mat(0xff263f, 0xff263f, 1.4, 0.22),
  data: mat(0x19acac, 0x38fff0, 1.8, 0.16)
};
function tone(freq = 440, duration = .08, type = "sine", volume = .035) {
  if (!soundOn) return;
  try {
    audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq; g.gain.value = volume;
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + duration);
  } catch {}
}
function showToast(message) {
  ui.toast.textContent = message; ui.toast.classList.add("show"); toastTimer = 1.1;
}
function makeObjectLabel(text, color) {
  const canvas=document.createElement("canvas"); canvas.width=512; canvas.height=128;
  const ctx=canvas.getContext("2d");
  ctx.fillStyle="rgba(3,10,22,.88)"; ctx.fillRect(8,8,496,112);
  ctx.strokeStyle="#"+color.toString(16).padStart(6,"0"); ctx.lineWidth=7; ctx.strokeRect(8,8,496,112);
  ctx.font="bold 58px Oxanium, Arial"; ctx.textAlign="center"; ctx.textBaseline="middle";
  ctx.fillStyle="#"+color.toString(16).padStart(6,"0"); ctx.fillText(text,256,65);
  const texture=new THREE.CanvasTexture(canvas);
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false}));
  sprite.scale.set(2.05,.51,1); sprite.position.y=2.45; return sprite;
}
function makeObstacle(type, laneIndex, z) {
  const group = new THREE.Group(); group.position.set(lanes[laneIndex], 0, z);
  if (type === "data") {
    // Blue round data coin, like a classic runner-game collectible.
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.12,32), obstacleMats.data);
    coin.rotation.x=Math.PI/2; coin.position.y=1.05; coin.castShadow=true; group.add(coin);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(.34,.035,8,32),mat(0x78dfff,0x35aaff,1.8));
    rim.position.set(0,1.05,-.065); group.add(rim);
  } else if (type === "magnet" || type === "shield" || type === "boost") {
    const colors = { magnet: 0xf4fbff, shield: 0xf4fbff, boost: 0xf4fbff };
    const glow = mat(colors[type], 0xffffff, 1.25, 0.18);
    if(type==="magnet"){
      // Horseshoe magnet: two coloured poles joined by a curved metal bar.
      const left=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.62,12),glow); left.position.set(-.24,1.05,0); group.add(left);
      const right=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.62,12),glow); right.position.set(.24,1.05,0); group.add(right);
      const bridge=new THREE.Mesh(new THREE.TorusGeometry(.24,.11,10,20,Math.PI),glow); bridge.rotation.z=Math.PI; bridge.position.set(0,1.34,0); group.add(bridge);
      const poleL=new THREE.Mesh(new THREE.BoxGeometry(.19,.12,.2),glow); poleL.position.set(-.24,.72,0); group.add(poleL);
      const poleR=new THREE.Mesh(new THREE.BoxGeometry(.19,.12,.2),glow); poleR.position.set(.24,.72,0); group.add(poleR);
    } else if(type==="shield"){
      const shape=new THREE.Shape(); shape.moveTo(0,.52); shape.lineTo(.43,.34); shape.lineTo(.36,-.18); shape.lineTo(0,-.55); shape.lineTo(-.36,-.18); shape.lineTo(-.43,.34); shape.closePath();
      const shieldMesh=new THREE.Mesh(new THREE.ShapeGeometry(shape),glow); shieldMesh.position.y=1.2; group.add(shieldMesh);
      const rim=new THREE.Mesh(new THREE.TorusGeometry(.43,.045,8,4),glow); rim.scale.set(1,1.25,1); rim.position.y=1.2; group.add(rim);
    } else {
      const boltShape=new THREE.Shape(); boltShape.moveTo(-.05,.58); boltShape.lineTo(-.42,-.02); boltShape.lineTo(-.08,-.02); boltShape.lineTo(-.24,-.55); boltShape.lineTo(.42,.12); boltShape.lineTo(.08,.12); boltShape.closePath();
      const bolt=new THREE.Mesh(new THREE.ShapeGeometry(boltShape),glow); bolt.position.y=1.2; group.add(bolt);
    }
    const powerLabels={magnet:"MAGNET",shield:"SHIELD",boost:"SPEED BOOST"};
    group.add(makeObjectLabel(powerLabels[type],colors[type]));
  } else if (type === "firewall") {
    // Bright red horizontal laser gate: jump over this barrier.
    addBox(group, [1.65, .16, .28], obstacleMats.firewall, [0, 1.05, 0]);
    for(const x of [-.72,.72]){
      const post=addBox(group,[.12,1.55,.18],mat(0xff596b,0xff263f,1.7),[x,.85,0]);
      post.rotation.z=x<0?-.08:.08;
    }
    group.add(makeObjectLabel("FIREWALL // JUMP",0xff6678));
  } else {
    // Spiky red infected orb, visually distinct from the rectangular malware block.
    const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(.62, 1), obstacleMats.virus);
    orb.position.y = 1; orb.castShadow = true; group.add(orb);
    for (let i=0;i<7;i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(.12,.36,5), obstacleMats.virus);
      const a = i/7*Math.PI*2; spike.position.set(Math.cos(a)*.57,1+Math.sin(a)*.57,0); spike.rotation.z = -a; group.add(spike);
    }
    group.add(makeObjectLabel("VIRUS // DODGE",0xff557c));
  }
  scene.add(group);
  const item = { group, type, laneIndex, hit: false, phase: Math.random()*6 };
  objects.push(item);
}
function burst(position, color = 0x4ffff0) {
  for (let i=0;i<10;i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(.045,5,5), new THREE.MeshBasicMaterial({ color, transparent: true }));
    p.position.copy(position); scene.add(p);
    particles.push({ mesh:p, velocity:new THREE.Vector3((Math.random()-.5)*3,Math.random()*3,(Math.random()-.5)*3), life:.45+Math.random()*.25 });
  }
}
function spawnWave() {
  const primary = Math.floor(Math.random()*3);
  const roll = Math.random();
  // Never place a second immediate obstacle directly beside the required dodge.
  const type = roll < .28 ? "data" : roll < .64 ? "virus" : "firewall";
  makeObstacle(type, primary, -56);
  if (Math.random() < Math.min(.42, .16 + (difficultyLevel - 1) * .025) && type !== "data") {
    const free = [0,1,2].filter(n => n !== primary);
    makeObstacle("data", free[Math.floor(Math.random()*free.length)], -66);
  }
  // A separate collectible lane makes risk/reward visible without blocking every route.
  if (Math.random() < Math.max(.18, .32 - (difficultyLevel - 1) * .012)) makeObstacle("data", (primary + 1 + Math.floor(Math.random()*2)) % 3, -73);
  // Rare power-ups: choose an open lane and keep them spaced behind the obstacle wave.
  if (Math.random() < .22) {
    const open = [0,1,2].filter(n => n !== primary);
    const powerType = ["magnet","shield","boost"][Math.floor(Math.random()*3)];
    makeObstacle(powerType, open[Math.floor(Math.random()*open.length)], -82);
  }
}
function updateHUD() {
  ui.score.textContent = String(Math.floor(score)).padStart(6, "0");
  ui.distance.textContent = Math.floor(distanceTravelled).toLocaleString() + " m";
  ui.level.textContent = "LEVEL " + String(difficultyLevel).padStart(2, "0");
  ui.lives.textContent = "♥ ".repeat(lives).trim() + "♡ ".repeat(3-lives).trim();
  const active = [];
  if(magnetTime>0) active.push("🧲 MAGNET "+Math.ceil(magnetTime)+"s");
  if(shieldTime>0) active.push("🛡 SHIELD "+Math.ceil(shieldTime)+"s");
  if(boostTime>0) active.push("⚡ BOOST "+Math.ceil(boostTime)+"s");
  ui.powerups.textContent=active.join("  ·  ");
  ui.powerups.classList.toggle("active",active.length>0);
}
function setRunning() {
  state = "running"; shell.classList.add("running"); ui.start.classList.add("hidden"); ui.over.classList.add("hidden");
  ui.pause.classList.add("hidden"); ui.hud.classList.remove("hidden"); ui.mission.classList.remove("hidden");
  ui.touch.style.display = ""; resetWorld();
}
function resetWorld() {
  for (const o of objects) scene.remove(o.group); objects = [];
  for (const p of particles) scene.remove(p.mesh); particles = [];
  score = 0; lives = 3; elapsed = 0; distanceTravelled = 0; difficultyLevel = 1; speed = 30; spawnClock = .65; lane = 1;
  magnetTime=0; shieldTime=0; boostTime=0;
  invulnerable = 0; jumpTime = 0; slideTime = 0; player.position.set(0,0,3);
  player.scale.set(1,1,1); updateHUD();
}
const PORTAL_API = "https://wjebpjanhlucdtaxlgph.supabase.co/functions/v1/student-portal-api";
const PORTAL_KEY = "sb_publishable_ZOgnyR13NGuODlqimH81CA_Q__ozsXB";
let portalRun = null;
const portalParams = new URLSearchParams(location.search);
const referrerOrigin = (() => { try { return document.referrer ? new URL(document.referrer).origin : ""; } catch { return ""; } })();
const portalOrigin = portalParams.get("portal_origin") || referrerOrigin;
if (portalParams.get("portal") === "1" && window.opener && portalOrigin) {
  window.addEventListener("message", (event) => {
    if (event.source !== window.opener || event.origin !== portalOrigin) return;
    if (event.data?.type !== "DIQ_PORTAL_SESSION") return;
    const { id, token } = event.data.session || {};
    if (!id || !token) return;
    portalRun = { id, token, attemptNumber: Number(event.data.session.attemptNumber || 1), attemptType: event.data.session.attemptType || "trial", attemptsRemaining: Number(event.data.session.attemptsRemaining ?? 2) };
    showToast((portalRun.attemptType === "trial" ? "PRACTICE TRIAL" : "OFFICIAL ATTEMPT") + " " + portalRun.attemptNumber + "/3 // PORTAL CONNECTED");
  });
  window.opener.postMessage({ type: "DIQ_GAME_READY" }, portalOrigin);
}

async function reportPortalScore(finalScore) {
  if (new URLSearchParams(location.search).get("portal") !== "1") return;
  const run = portalRun;
  if (!run?.id || !run?.token) {
    showToast("PORTAL SESSION NOT FOUND // SCORE NOT SYNCED");
    if (portalParams.get("portal") === "1") { $("restartBtn").classList.add("hidden"); $("menuBtn").textContent = "RETURN TO STUDENT PORTAL"; }
    return;
  }
  try {
    const response = await fetch(PORTAL_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": PORTAL_KEY,
        "Authorization": "Bearer " + run.token
      },
      body: JSON.stringify({ action: "submit_score", game_session_id: run.id, score: finalScore })
    });
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error(result.error || "SCORE_SAVE_FAILED");
    const completedRun = portalRun;
    portalRun = null;
    showToast(result.attempt_type === "trial" ? "TRIAL COMPLETE // SCORE NOT COUNTED" : "OFFICIAL SCORE SAVED TO PORTAL");
    if (window.opener && portalOrigin) window.opener.postMessage({ type: "DIQ_SCORE_SAVED" }, portalOrigin);
    if (portalParams.get("portal") === "1") {
      $("restartBtn").classList.add("hidden");
      $("menuBtn").textContent = "RETURN TO STUDENT PORTAL";
      setTimeout(() => { try { window.close(); } catch {} }, 3500);
    }
  } catch (error) {
    console.error("Portal score sync failed:", error);
    showToast("SCORE SYNC FAILED // RETURN TO PORTAL AND TRY AGAIN");
  }
}

function endRun() {
  state = "over"; shell.classList.remove("running");
  const final = Math.floor(score); ui.final.textContent = String(final).padStart(6,"0");
  void reportPortalScore(final);
  const isNew = final > bestScore;
  if (isNew) { bestScore = final; localStorage.setItem(BEST_KEY,String(bestScore)); ui.best.textContent = String(bestScore).padStart(6,"0"); }
  ui.newBest.classList.toggle("hidden",!isNew);
  ui.over.classList.remove("hidden"); ui.pause.classList.add("hidden"); tone(110,.28,"sawtooth",.05);
}
function move(dir) { if (state !== "running") return; lane = THREE.MathUtils.clamp(lane + dir,0,2); tone(250,.045); }
function jump() { if (state !== "running" || jumpTime > 0 || slideTime > 0) return; jumpTime = .78; tone(520,.08); }
function action(name) { if (name==="left") move(-1); else if (name==="right") move(1); else if (name==="jump") jump(); }
window.addEventListener("keydown", (e) => {
  if (["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"," "].includes(e.key)) e.preventDefault();
  if (e.repeat) return;
  if (e.key==="ArrowLeft"||e.key.toLowerCase()==="a") action("left");
  if (e.key==="ArrowRight"||e.key.toLowerCase()==="d") action("right");
  if (e.key==="ArrowUp"||e.key===" ") jump();
  if (e.key.toLowerCase()==="p" && (state==="running"||state==="paused")) togglePause();
});
function togglePause() {
  if (state==="running") { state="paused"; ui.pause.classList.remove("hidden"); }
  else if (state==="paused") { state="running"; ui.pause.classList.add("hidden"); lastFrame=performance.now(); }
}
ui.touch.addEventListener("pointerdown", e => {
  const btn = e.target.closest("button[data-action]"); if (!btn) return;
  e.preventDefault(); action(btn.dataset.action);
});
let pointerStart = null;
renderer.domElement.addEventListener("pointerdown", e => { pointerStart = {x:e.clientX,y:e.clientY}; });
renderer.domElement.addEventListener("pointerup", e => {
  if (!pointerStart || state!=="running") return;
  const dx=e.clientX-pointerStart.x, dy=e.clientY-pointerStart.y;
  if (Math.max(Math.abs(dx),Math.abs(dy))>24) {
    if (Math.abs(dx)>Math.abs(dy)) move(dx>0?1:-1); else if (dy<0) jump();
  }
  pointerStart=null;
});
$("startBtn").addEventListener("click", () => { setRunning(); tone(620,.12); });
$("restartBtn").addEventListener("click", () => { if (portalParams.get("portal") === "1") return; setRunning(); tone(620,.12); });
$("menuBtn").addEventListener("click", () => { if (portalParams.get("portal") === "1") { try { window.close(); } catch {} return; } state="ready"; ui.over.classList.add("hidden"); ui.start.classList.remove("hidden"); });
if (portalParams.get("portal") === "1") { $("restartBtn").classList.add("hidden"); $("menuBtn").textContent = "RETURN TO STUDENT PORTAL"; }
function setSoundEnabled(enabled) {
  soundOn = enabled;
  $("soundBtn").innerHTML = soundOn ? "♫ <span>SOUND ON</span>" : "♪ <span>SOUND</span>";
  const menuSound = $("soundMenuBtn");
  if (menuSound) {
    menuSound.textContent = soundOn ? "♫  SOUND ON" : "♪  SOUND OFF";
    menuSound.setAttribute("aria-pressed", String(soundOn));
  }
  if (soundOn) {
    audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    tone(660,.08);
  }
}
$("soundBtn").addEventListener("click", () => setSoundEnabled(!soundOn));
$("soundMenuBtn").addEventListener("click", () => setSoundEnabled(!soundOn));
document.addEventListener("visibilitychange", () => { if (document.hidden && state==="running") togglePause(); });

const clock = new THREE.Clock();
function resize() {
  const w=viewport.clientWidth, h=viewport.clientHeight;
  camera.aspect=w/h; camera.updateProjectionMatrix(); renderer.setSize(w,h,false);
}
new ResizeObserver(resize).observe(viewport); resize();

function animate(now) {
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.04);
  if (state==="running") update(dt);
  else if (state==="ready" || state==="over") {
    player.position.y = Math.sin(now*.0015)*.035;
    torso.rotation.z=Math.sin(now*.001)*.025;
    camera.position.x=Math.sin(now*.0003)*.12;
    camera.lookAt(0,1,-8);
  }
  renderer.render(scene,camera);
}
function update(dt) {
  elapsed += dt;
  // Distance is the progression source: each 250 m raises the threat level.
  magnetTime=Math.max(0,magnetTime-dt);
  shieldTime=Math.max(0,shieldTime-dt);
  boostTime=Math.max(0,boostTime-dt);
  const effectiveSpeed=speed*(boostTime>0?1.38:1);
  distanceTravelled += effectiveSpeed * dt;
  difficultyLevel = 1 + Math.floor(distanceTravelled / 250);
  speed = Math.min(58, 30 + (difficultyLevel - 1) * 2.5 + (distanceTravelled % 250) * .006);
  score += dt*18;
  updateHUD();
  spawnClock -= dt;
  const spawnInterval = Math.max(.54, 1.28 - (difficultyLevel - 1) * .075);
  if (spawnClock <= 0) { spawnWave(); spawnClock=spawnInterval; }
  const targetX=lanes[lane];
  player.position.x=THREE.MathUtils.damp(player.position.x,targetX,13,dt);
  if (jumpTime>0) {
    jumpTime=Math.max(0,jumpTime-dt);
    const t=1-jumpTime/.78; player.position.y=Math.sin(t*Math.PI)*1.45;
  } else player.position.y=0;
  player.scale.y=1;
  player.rotation.z=THREE.MathUtils.damp(player.rotation.z,(targetX-player.position.x)*-.08,8,dt);
  const run=Math.sin(elapsed*speed*.72);
  leftArm.rotation.x=run*.7; rightArm.rotation.x=-run*.7;
  leftLeg.rotation.x=-run*.75; rightLeg.rotation.x=run*.75;
  if (invulnerable>0) { invulnerable-=dt; player.visible=Math.floor(invulnerable*14)%2===0; }
  else player.visible=true;
  shadow.position.x=player.position.x; shadow.material.opacity=.15-player.position.y*.06;
  for(const dash of laneDashes){dash.position.z += effectiveSpeed*dt; if(dash.position.z>8) dash.position.z-=158.4;}
  for (const p of sidePillars) { p.position.z += effectiveSpeed*dt*.82; if (p.position.z>9) p.position.z-=120; }
  for (let i=objects.length-1;i>=0;i--) {
    const o=objects[i]; o.group.position.z += effectiveSpeed*dt;
    o.group.rotation.y += dt*(o.type==="data"?1.2:.35);
    if (o.type==="data") {
      o.group.position.y=Math.sin(elapsed*3+o.phase)*.08;
      if(magnetTime>0 && o.group.position.z>-16 && o.group.position.z<player.position.z+1)
        o.group.position.x=THREE.MathUtils.damp(o.group.position.x,player.position.x,5,dt);
    }
    const nearPlayer=Math.abs(o.group.position.z-player.position.z)<.85;
    const sameLane=o.laneIndex===lane;
    const magnetCollected=o.type==="data" && magnetTime>0 && nearPlayer && Math.abs(o.group.position.x-player.position.x)<.9;
    if (!o.hit && nearPlayer && (sameLane || magnetCollected)) {
      if (o.type==="data") {
        o.hit=true; score+=100; burst(new THREE.Vector3(o.group.position.x,1.1,o.group.position.z)); showToast("+100 DATA RECOVERED"); tone(760,.1,"sine",.045); scene.remove(o.group); objects.splice(i,1); continue;
      }
      if(o.type==="magnet" || o.type==="shield" || o.type==="boost") {
        o.hit=true;
        if(o.type==="magnet"){magnetTime=8;showToast("MAGNET ONLINE // DATA ATTRACTED");tone(680,.16,"sine",.05);}
        if(o.type==="shield"){shieldTime=8;showToast("SHIELD ACTIVATED // PROTECTION");tone(520,.16,"triangle",.05);}
        if(o.type==="boost"){boostTime=5;showToast("SPEED BOOST // OVERDRIVE");tone(900,.18,"sawtooth",.04);}
        burst(new THREE.Vector3(o.group.position.x,1.1,o.group.position.z),o.type==="magnet"?0x55aaff:o.type==="shield"?0x55f5cf:0xffc45c);
        scene.remove(o.group);objects.splice(i,1);updateHUD();continue;
      }
      const safe = o.type==="firewall" ? jumpTime>0.2 : false;
      if (!safe && invulnerable<=0 && shieldTime<=0) {
        o.hit=true; lives--; invulnerable=1.25; updateHUD();
        burst(new THREE.Vector3(player.position.x,1,player.position.z),0xff577b); showToast("SYSTEM DAMAGE // -1 LIFE"); tone(145,.18,"sawtooth",.05);
        if (lives<=0) { endRun(); return; }
      } else if (shieldTime>0 && !safe) { o.hit=true; score+=10; burst(new THREE.Vector3(player.position.x,1,player.position.z),0x55f5cf); showToast("SHIELD BLOCKED ATTACK"); }
      else if (safe && !o.hit) { o.hit=true; score+=25; }
    }
    if (o.group.position.z>11) { scene.remove(o.group); objects.splice(i,1); }
  }
  for(let i=particles.length-1;i>=0;i--) {
    const p=particles[i]; p.life-=dt; p.mesh.position.addScaledVector(p.velocity,dt); p.velocity.y-=5*dt;
    if(p.life<=0){scene.remove(p.mesh);particles.splice(i,1);}
  }
  if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)ui.toast.classList.remove("show");}
  camera.position.x=THREE.MathUtils.damp(camera.position.x,player.position.x*.08,3,dt);
  camera.lookAt(player.position.x*.04,1,-8);
}
requestAnimationFrame(animate);
