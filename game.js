const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const minimap = document.getElementById("minimap");
const miniCtx = minimap.getContext("2d");

const menu = document.getElementById("menu");
const gameScreen = document.getElementById("gameScreen");
const trackCards = document.getElementById("trackCards");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const backButton = document.getElementById("backButton");
const finishOverlay = document.getElementById("finishOverlay");
const winnerText = document.getElementById("winnerText");
const finalStanding = document.getElementById("finalStanding");
const countdownEl = document.getElementById("countdown");

const healthBar = document.getElementById("healthBar");
const healthText = document.getElementById("healthText");
const shieldRow = document.getElementById("shieldRow");
const shieldBar = document.getElementById("shieldBar");
const shieldText = document.getElementById("shieldText");
const weaponText = document.getElementById("weaponText");
const ammoText = document.getElementById("ammoText");
const lapText = document.getElementById("lapText");
const positionText = document.getElementById("positionText");
const standingList = document.getElementById("standingList");

const LAP_TARGET = 3;
const PLAYER_ID = 0;
const ROAD_EDGE = "#161b1f";
const ROAD_SURFACE = "#3f464d";
const ROAD_MARK = "rgba(255, 255, 255, 0.45)";
const TRACK_DEPTH = 26;
const keys = new Set();
const mobile = { up: false, down: false, left: false, right: false, fire: false };

let selectedTrack = 0;
let state = "menu";
let currentTrack = null;
let cars = [];
let projectiles = [];
let mines = [];
let particles = [];
let camera = { x: 0, y: 0 };
let lastTime = 0;
let countdown = 0;
let standingsCache = [];

const carRoster = [
  { name: "Raptor", color: "#f04f4f", accent: "#ffe066" },
  { name: "Valkyrie", color: "#3cc4ff", accent: "#eef9ff" },
  { name: "Mantis", color: "#76e36c", accent: "#111" },
  { name: "Bulldog", color: "#ff9b42", accent: "#3a1a08" },
  { name: "Specter", color: "#b77cff", accent: "#f6efff" },
];

const tracks = [
  {
    name: "Foundry Loop",
    difficulty: "Medium",
    description: "Loop industri yang jauh lebih panjang dengan tikungan cepat dan pickup di jalur luar.",
    world: { w: 3400, h: 2200 },
    roadWidth: 220,
    startAngle: -1.35,
    path: [
      { x: 520, y: 1180 },
      { x: 650, y: 600 },
      { x: 1100, y: 280 },
      { x: 1800, y: 300 },
      { x: 2480, y: 540 },
      { x: 3000, y: 980 },
      { x: 2860, y: 1500 },
      { x: 2250, y: 1880 },
      { x: 1500, y: 1780 },
      { x: 980, y: 1980 },
      { x: 520, y: 1620 },
      { x: 350, y: 1350 },
    ],
    walls: [],
    pickups: [
      { x: 620, y: 840, type: "rocket" },
      { x: 890, y: 420, type: "mine" },
      { x: 1380, y: 300, type: "shield" },
      { x: 2020, y: 360, type: "rocket" },
      { x: 2620, y: 650, type: "mine" },
      { x: 2990, y: 1140, type: "shield" },
      { x: 2700, y: 1620, type: "rocket" },
      { x: 2140, y: 1850, type: "mine" },
      { x: 1650, y: 1790, type: "shield" },
      { x: 1100, y: 1940, type: "rocket" },
      { x: 630, y: 1700, type: "mine" },
      { x: 420, y: 1320, type: "shield" },
      { x: 1680, y: 450, type: "rocket" },
      { x: 2380, y: 1740, type: "mine" },
    ],
  },
  {
    name: "Harbor Split",
    difficulty: "Hard",
    description: "Sirkuit pelabuhan ekstra panjang dengan hairpin besar dan straight untuk duel senjata.",
    world: { w: 3800, h: 2400 },
    roadWidth: 215,
    startAngle: -1.3,
    path: [
      { x: 520, y: 1260 },
      { x: 700, y: 610 },
      { x: 1300, y: 360 },
      { x: 2200, y: 360 },
      { x: 3100, y: 680 },
      { x: 3350, y: 1180 },
      { x: 2850, y: 1480 },
      { x: 3360, y: 2020 },
      { x: 2260, y: 2140 },
      { x: 1460, y: 1900 },
      { x: 900, y: 2160 },
      { x: 450, y: 1780 },
      { x: 360, y: 1450 },
    ],
    walls: [],
    pickups: [
      { x: 620, y: 850, type: "shield" },
      { x: 1010, y: 470, type: "rocket" },
      { x: 1610, y: 360, type: "mine" },
      { x: 2450, y: 460, type: "rocket" },
      { x: 3150, y: 820, type: "shield" },
      { x: 3230, y: 1270, type: "mine" },
      { x: 2880, y: 1490, type: "rocket" },
      { x: 3260, y: 1900, type: "mine" },
      { x: 2640, y: 2100, type: "shield" },
      { x: 1840, y: 2010, type: "rocket" },
      { x: 1080, y: 2100, type: "mine" },
      { x: 580, y: 1880, type: "shield" },
      { x: 410, y: 1520, type: "rocket" },
      { x: 2050, y: 360, type: "shield" },
      { x: 3360, y: 1120, type: "rocket" },
    ],
  },
  {
    name: "Neon Canyon",
    difficulty: "Hard",
    description: "Canyon panjang dengan chicane tajam, elevasi visual, dan pickup rapat untuk chaos.",
    world: { w: 3600, h: 2350 },
    roadWidth: 210,
    startAngle: -1.42,
    path: [
      { x: 560, y: 1220 },
      { x: 650, y: 640 },
      { x: 1120, y: 320 },
      { x: 1650, y: 530 },
      { x: 2150, y: 330 },
      { x: 3020, y: 610 },
      { x: 3220, y: 1130 },
      { x: 2760, y: 1540 },
      { x: 2230, y: 1320 },
      { x: 1760, y: 1800 },
      { x: 1160, y: 2100 },
      { x: 620, y: 1840 },
      { x: 360, y: 1500 },
    ],
    walls: [],
    pickups: [
      { x: 620, y: 850, type: "rocket" },
      { x: 890, y: 450, type: "shield" },
      { x: 1320, y: 420, type: "mine" },
      { x: 1760, y: 500, type: "rocket" },
      { x: 2300, y: 390, type: "shield" },
      { x: 2960, y: 580, type: "mine" },
      { x: 3180, y: 1000, type: "rocket" },
      { x: 2860, y: 1460, type: "shield" },
      { x: 2290, y: 1360, type: "mine" },
      { x: 1820, y: 1760, type: "rocket" },
      { x: 1270, y: 2060, type: "shield" },
      { x: 700, y: 1880, type: "mine" },
      { x: 410, y: 1520, type: "rocket" },
      { x: 2060, y: 360, type: "mine" },
      { x: 2650, y: 1510, type: "rocket" },
    ],
  },
];

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function angleWrap(angle) {
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function closestPointOnSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy || 1;
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
  const x = ax + dx * t;
  const y = ay + dy * t;
  return { x, y, t, distance: Math.hypot(px - x, py - y) };
}

function closestPointOnTrack(x, y) {
  let best = { x: 0, y: 0, distance: Infinity };
  const path = currentTrack.path;
  for (let i = 0; i < path.length; i++) {
    const a = path[i];
    const b = path[(i + 1) % path.length];
    const point = closestPointOnSegment(x, y, a.x, a.y, b.x, b.y);
    if (point.distance < best.distance) best = point;
  }
  return best;
}

function distanceToTrack(x, y) {
  return closestPointOnTrack(x, y).distance;
}

function prepareTrackMetrics(track) {
  track.segmentLengths = [];
  track.cumulativeLengths = [0];
  track.totalLength = 0;
  for (let i = 0; i < track.path.length; i++) {
    const a = track.path[i];
    const b = track.path[(i + 1) % track.path.length];
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    track.segmentLengths.push(length);
    track.totalLength += length;
    track.cumulativeLengths.push(track.totalLength);
  }
}

function trackProgressAt(x, y) {
  let best = { progress: 0, segment: 0, distance: Infinity };
  const path = currentTrack.path;
  for (let i = 0; i < path.length; i++) {
    const a = path[i];
    const b = path[(i + 1) % path.length];
    const point = closestPointOnSegment(x, y, a.x, a.y, b.x, b.y);
    if (point.distance < best.distance) {
      best = {
        progress: currentTrack.cumulativeLengths[i] + point.t * currentTrack.segmentLengths[i],
        segment: i,
        distance: point.distance,
      };
    }
  }
  return best;
}

function stableProgressForCar(car) {
  const totalLength = currentTrack.totalLength;
  const previousDistance = car.raceDistance || 0;
  const baseLap = Math.floor(previousDistance / totalLength);
  let best = { distance: Infinity, raceDistance: previousDistance, lapProgress: car.lapProgress || 0, segment: 0 };

  currentTrack.path.forEach((a, segment) => {
    const b = currentTrack.path[(segment + 1) % currentTrack.path.length];
    const point = closestPointOnSegment(car.x, car.y, a.x, a.y, b.x, b.y);
    const lapProgress = currentTrack.cumulativeLengths[segment] + point.t * currentTrack.segmentLengths[segment];

    for (let lapOffset = -1; lapOffset <= 1; lapOffset++) {
      const lap = baseLap + lapOffset;
      const raceDistance = lap * totalLength + lapProgress;
      const distance = Math.abs(raceDistance - previousDistance) + point.distance * 0.2;
      if (distance < best.distance) {
        best = { distance, raceDistance, lapProgress, segment };
      }
    }
  });

  best.raceDistance = Math.max(0, best.raceDistance);
  best.lapProgress = ((best.raceDistance % totalLength) + totalLength) % totalLength;
  return best;
}

function drawTrackPreview(track, canvasEl) {
  const c = canvasEl.getContext("2d");
  const w = canvasEl.width;
  const h = canvasEl.height;
  const sx = w / track.world.w;
  const sy = h / track.world.h;
  c.clearRect(0, 0, w, h);
  c.fillStyle = "#151d22";
  c.fillRect(0, 0, w, h);
  c.lineCap = "round";
  c.lineJoin = "round";
  c.strokeStyle = "#252d33";
  c.lineWidth = track.roadWidth * Math.min(sx, sy) + 10;
  c.beginPath();
  track.path.forEach((p, i) => {
    const x = p.x * sx;
    const y = p.y * sy;
    if (i === 0) c.moveTo(x, y);
    else c.lineTo(x, y);
  });
  c.closePath();
  c.stroke();
  c.strokeStyle = "#505963";
  c.lineWidth = track.roadWidth * Math.min(sx, sy);
  c.stroke();
  c.fillStyle = "#f0c04d";
  track.pickups.forEach((p) => c.fillRect(p.x * sx - 2, p.y * sy - 2, 4, 4));
}

function buildMenu() {
  tracks.forEach((track, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `track-card${index === selectedTrack ? " is-selected" : ""}`;
    button.innerHTML = `
      <canvas class="track-preview" width="340" height="150"></canvas>
      <div>
        <h3>${track.name}</h3>
        <p>${track.description}</p>
        <p><strong>Difficulty:</strong> ${track.difficulty}</p>
      </div>
    `;
    button.addEventListener("click", () => {
      selectedTrack = index;
      document.querySelectorAll(".track-card").forEach((card) => card.classList.remove("is-selected"));
      button.classList.add("is-selected");
    });
    trackCards.appendChild(button);
    drawTrackPreview(track, button.querySelector("canvas"));
  });
}

function createCar(index, laneOffset) {
  const start = currentTrack.path[0];
  const side = {
    x: Math.cos(currentTrack.startAngle + Math.PI / 2),
    y: Math.sin(currentTrack.startAngle + Math.PI / 2),
  };
  const back = { x: Math.cos(currentTrack.startAngle + Math.PI), y: Math.sin(currentTrack.startAngle + Math.PI) };
  return {
    id: index,
    ...carRoster[index],
    isPlayer: index === PLAYER_ID,
    x: start.x + side.x * laneOffset + back.x * (index * 34),
    y: start.y + side.y * laneOffset + back.y * (index * 34),
    angle: currentTrack.startAngle,
    speed: 0,
    radius: 19,
    health: 100,
    shield: 0,
    shieldTimer: 0,
    weapon: "machine",
    rocketAmmo: 0,
    mineAmmo: 0,
    alive: true,
    invulnerable: 2,
    respawnTimer: 0,
    nextCheckpoint: 1,
    lap: 0,
    lapProgress: 0,
    totalProgress: 0,
    raceDistance: 0,
    finished: false,
    finishTime: 0,
    lastCheckpoint: { ...start },
    fireCooldown: 0,
    aiDecision: 0,
    aiFireIntent: false,
  };
}

function startRace() {
  currentTrack = tracks[selectedTrack];
  prepareTrackMetrics(currentTrack);
  cars = [-52, -26, 0, 26, 52].map((offset, index) => createCar(index, offset));
  projectiles = [];
  mines = [];
  particles = [];
  currentTrack.pickups = currentTrack.pickups.map((pickup) => ({ ...pickup, available: true, timer: 0, pulse: 0 }));
  countdown = 3.2;
  state = "racing";
  finishOverlay.classList.add("is-hidden");
  menu.classList.add("is-hidden");
  gameScreen.classList.remove("is-hidden");
  resizeCanvas();
}

function resetToMenu() {
  state = "menu";
  gameScreen.classList.add("is-hidden");
  menu.classList.remove("is-hidden");
}

function resizeCanvas() {
  const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.floor(rect.width * dpr);
  canvas.height = Math.floor(rect.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function worldToScreen(x, y) {
  return { x: x - camera.x, y: y - camera.y };
}

function updateCamera() {
  const player = cars[PLAYER_ID];
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  camera.x = clamp(lerp(camera.x, player.x - width / 2, 0.1), 0, Math.max(0, currentTrack.world.w - width));
  camera.y = clamp(lerp(camera.y, player.y - height / 2, 0.1), 0, Math.max(0, currentTrack.world.h - height));
}

function playerControls() {
  return {
    throttle: 1,
    steer: keys.has("ArrowLeft") || mobile.left ? -1 : keys.has("ArrowRight") || mobile.right ? 1 : 0,
    fire: keys.has("Space") || mobile.fire,
  };
}

function aiControls(car) {
  const target = currentTrack.path[car.nextCheckpoint];
  const desired = Math.atan2(target.y - car.y, target.x - car.x);
  const diff = angleWrap(desired - car.angle);
  const trackDist = distanceToTrack(car.x, car.y);
  const steer = clamp(diff * 1.8, -1, 1);
  const throttle = Math.abs(diff) > 1.25 ? 0.45 : 1;
  car.aiFireIntent = false;

  let closest = null;
  let closestDist = Infinity;
  cars.forEach((other) => {
    if (other === car || !other.alive || other.finished) return;
    const d = distance(car, other);
    if (d < closestDist) {
      closest = other;
      closestDist = d;
    }
  });

  if (closest && closestDist < 520) {
    const aim = Math.atan2(closest.y - car.y, closest.x - car.x);
    const aimDiff = Math.abs(angleWrap(aim - car.angle));
    car.aiFireIntent = aimDiff < 0.32 || closestDist < 120;
    if (car.rocketAmmo > 0 && closestDist > 170 && Math.random() < 0.012) car.weapon = "rocket";
    if (car.mineAmmo > 0 && closestDist < 130 && Math.random() < 0.018) car.weapon = "mine";
    if (!hasAmmoForWeapon(car.weapon)) car.weapon = "machine";
  }

  return {
    throttle: trackDist > currentTrack.roadWidth * 0.62 ? 0.55 : throttle,
    steer,
    fire: car.aiFireIntent,
  };
}

function hasAmmoForWeapon(weapon, car = null) {
  const owner = car || cars[PLAYER_ID];
  if (weapon === "machine") return true;
  if (weapon === "rocket") return owner.rocketAmmo > 0;
  if (weapon === "mine") return owner.mineAmmo > 0;
  return false;
}

function cycleWeapon(car) {
  const order = ["machine"];
  if (car.rocketAmmo > 0) order.push("rocket");
  if (car.mineAmmo > 0) order.push("mine");
  const index = order.indexOf(car.weapon);
  car.weapon = order[(index + 1) % order.length];
}

function applyDriving(car, controls, dt) {
  if (!car.alive || car.finished) return;
  const offroad = distanceToTrack(car.x, car.y) > currentTrack.roadWidth * 0.55;
  const accel = controls.throttle > 0 ? 360 : 290;
  const maxSpeed = offroad ? 205 : 370;
  car.speed += controls.throttle * accel * dt;
  car.speed *= controls.throttle === 0 ? 1 - 2.2 * dt : 1 - 0.62 * dt;
  car.speed = clamp(car.speed, -145, maxSpeed);
  const steerPower = (0.9 + Math.min(Math.abs(car.speed), 260) / 260) * 2.25;
  car.angle += controls.steer * steerPower * dt * (car.speed >= 0 ? 1 : -1);
  car.x += Math.cos(car.angle) * car.speed * dt;
  car.y += Math.sin(car.angle) * car.speed * dt;
  resolveTrackCollision(car);
}

function resolveTrackCollision(car) {
  const closest = closestPointOnTrack(car.x, car.y);
  const roadLimit = currentTrack.roadWidth / 2 - car.radius * 0.82;
  if (closest.distance > roadLimit) {
    const nx = closest.distance ? (car.x - closest.x) / closest.distance : Math.cos(car.angle + Math.PI);
    const ny = closest.distance ? (car.y - closest.y) / closest.distance : Math.sin(car.angle + Math.PI);
    car.x = closest.x + nx * roadLimit;
    car.y = closest.y + ny * roadLimit;
    car.speed *= -0.22;
    spawnSparks(car.x, car.y, 3, "#ffd166");
  }

  car.x = clamp(car.x, car.radius, currentTrack.world.w - car.radius);
  car.y = clamp(car.y, car.radius, currentTrack.world.h - car.radius);
}

function updateCheckpoints(car, time) {
  if (!car.alive || car.finished) return;
  const progress = stableProgressForCar(car);
  const totalLength = currentTrack.totalLength;
  const previousRaceDistance = car.raceDistance || 0;
  const maxForwardStep = Math.max(180, Math.abs(car.speed) * 0.14 + 48);
  const nextRaceDistance = clamp(progress.raceDistance, previousRaceDistance - 90, previousRaceDistance + maxForwardStep);

  car.raceDistance = nextRaceDistance;
  car.lap = Math.floor(car.raceDistance / totalLength);
  car.lapProgress = car.raceDistance - car.lap * totalLength;
  car.totalProgress = car.raceDistance;
  car.nextCheckpoint = car.raceDistance < 60 ? 1 : (progress.segment + 1) % currentTrack.path.length;

  const checkpoint = currentTrack.path[progress.segment];
  car.lastCheckpoint = { ...checkpoint };

  if (car.lap >= LAP_TARGET) {
    car.finished = true;
    car.finishTime = time;
    car.speed = 0;
    if (state === "racing") finishRace(car);
  }
}

function progressValue(car) {
  if (car.finished) return LAP_TARGET * currentTrack.totalLength;
  return car.raceDistance || car.totalProgress || 0;
}

function getStandings() {
  standingsCache = [...cars].sort((a, b) => {
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished) return -1;
    if (b.finished) return 1;
    const progressDiff = progressValue(b) - progressValue(a);
    if (Math.abs(progressDiff) > 1) return progressDiff;
    return a.id - b.id;
  });
  return standingsCache;
}

function updatePickups(dt) {
  currentTrack.pickups.forEach((pickup) => {
    pickup.pulse += dt;
    if (!pickup.available) {
      pickup.timer -= dt;
      if (pickup.timer <= 0) pickup.available = true;
      return;
    }
    cars.forEach((car) => {
      if (!car.alive || car.finished || distance(car, pickup) > 36) return;
      if (pickup.type === "rocket") {
        car.rocketAmmo = 3;
        car.weapon = "rocket";
      } else if (pickup.type === "mine") {
        car.mineAmmo = 1;
        car.weapon = "mine";
      } else {
        car.shield = 50;
        car.shieldTimer = 15;
      }
      pickup.available = false;
      pickup.timer = 5;
      spawnSparks(pickup.x, pickup.y, 16, pickupColor(pickup.type));
    });
  });
}

function pickupColor(type) {
  if (type === "rocket") return "#ff5757";
  if (type === "mine") return "#ffd166";
  return "#40d6ff";
}

function fireWeapon(car) {
  if (!car.alive || car.finished || car.fireCooldown > 0 || countdown > 0) return;
  if (!hasAmmoForWeapon(car.weapon, car)) car.weapon = "machine";
  const nose = {
    x: car.x + Math.cos(car.angle) * 28,
    y: car.y + Math.sin(car.angle) * 28,
  };
  if (car.weapon === "machine") {
    car.fireCooldown = 0.13;
    projectiles.push({
      type: "bullet",
      owner: car.id,
      x: nose.x,
      y: nose.y,
      angle: car.angle + (Math.random() - 0.5) * 0.08,
      speed: 710,
      damage: 7,
      radius: 4,
      life: 0.72,
    });
  } else if (car.weapon === "rocket" && car.rocketAmmo > 0) {
    car.fireCooldown = 0.58;
    car.rocketAmmo -= 1;
    projectiles.push({
      type: "rocket",
      owner: car.id,
      x: nose.x,
      y: nose.y,
      angle: car.angle,
      speed: 470,
      damage: 46,
      radius: 8,
      life: 1.8,
    });
    if (car.rocketAmmo <= 0) car.weapon = "machine";
  } else if (car.weapon === "mine" && car.mineAmmo > 0) {
    car.fireCooldown = 0.38;
    car.mineAmmo -= 1;
    mines.push({
      owner: car.id,
      x: car.x - Math.cos(car.angle) * 34,
      y: car.y - Math.sin(car.angle) * 34,
      radius: 15,
      arm: 0.35,
      life: 18,
    });
    car.weapon = "machine";
  }
}

function updateProjectiles(dt) {
  projectiles = projectiles.filter((shot) => {
    shot.life -= dt;
    shot.x += Math.cos(shot.angle) * shot.speed * dt;
    shot.y += Math.sin(shot.angle) * shot.speed * dt;
    if (shot.life <= 0 || shot.x < 0 || shot.y < 0 || shot.x > currentTrack.world.w || shot.y > currentTrack.world.h) {
      if (shot.type === "rocket") explode(shot.x, shot.y, 65, shot.damage, shot.owner);
      return false;
    }
    for (const car of cars) {
      if (!car.alive || car.id === shot.owner || car.invulnerable > 0) continue;
      if (Math.hypot(car.x - shot.x, car.y - shot.y) < car.radius + shot.radius) {
        if (shot.type === "rocket") explode(shot.x, shot.y, 78, shot.damage, shot.owner);
        else {
          damageCar(car, shot.damage, shot.owner);
          spawnSparks(shot.x, shot.y, 6, "#ffe066");
        }
        return false;
      }
    }
    return true;
  });
}

function updateMines(dt) {
  mines = mines.filter((mine) => {
    mine.arm -= dt;
    mine.life -= dt;
    if (mine.life <= 0) return false;
    for (const car of cars) {
      if (!car.alive || car.id === mine.owner || mine.arm > 0 || car.invulnerable > 0) continue;
      if (Math.hypot(car.x - mine.x, car.y - mine.y) < car.radius + mine.radius + 8) {
        explode(mine.x, mine.y, 82, 39, mine.owner);
        return false;
      }
    }
    return true;
  });
}

function explode(x, y, radius, damage, owner) {
  spawnExplosion(x, y);
  cars.forEach((car) => {
    if (!car.alive || car.id === owner || car.invulnerable > 0) return;
    const d = Math.hypot(car.x - x, car.y - y);
    if (d <= radius + car.radius) {
      const falloff = 1 - d / (radius + car.radius);
      damageCar(car, Math.max(12, damage * (0.45 + falloff * 0.55)), owner);
      car.speed += falloff * 120;
    }
  });
}

function damageCar(car, amount) {
  if (!car.alive || car.invulnerable > 0 || car.finished) return;
  let remaining = amount;
  if (car.shield > 0 && car.shieldTimer > 0) {
    const absorbed = Math.min(car.shield, amount * 0.5);
    car.shield -= absorbed;
    remaining -= absorbed;
    if (car.shield <= 0) car.shieldTimer = 0;
  }
  car.health -= remaining;
  if (car.health <= 0) killCar(car);
}

function killCar(car) {
  car.health = 0;
  car.alive = false;
  car.respawnTimer = 3;
  car.speed = 0;
  car.shield = 0;
  car.shieldTimer = 0;
  car.weapon = "machine";
  car.rocketAmmo = 0;
  car.mineAmmo = 0;
  spawnExplosion(car.x, car.y, true);
}

function respawnCar(car) {
  const next = currentTrack.path[car.nextCheckpoint];
  car.x = car.lastCheckpoint.x;
  car.y = car.lastCheckpoint.y;
  car.angle = Math.atan2(next.y - car.y, next.x - car.x);
  car.health = 100;
  car.alive = true;
  car.invulnerable = 1.8;
}

function updateCars(dt, time) {
  cars.forEach((car) => {
    car.fireCooldown = Math.max(0, car.fireCooldown - dt);
    car.invulnerable = Math.max(0, car.invulnerable - dt);
    if (car.shieldTimer > 0) {
      car.shieldTimer -= dt;
      if (car.shieldTimer <= 0) car.shield = 0;
    }
    if (!car.alive) {
      car.respawnTimer -= dt;
      if (car.respawnTimer <= 0) respawnCar(car);
      return;
    }
    const controls = car.isPlayer ? playerControls() : aiControls(car);
    if (countdown > 0) {
      controls.throttle = 0;
      controls.fire = false;
    }
    applyDriving(car, controls, dt);
    if (controls.fire) fireWeapon(car);
    updateCheckpoints(car, time);
  });
}

function updateParticles(dt) {
  particles = particles.filter((p) => {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 1 - 1.6 * dt;
    p.vy *= 1 - 1.6 * dt;
    return p.life > 0;
  });
}

function spawnSparks(x, y, count, color) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 50 + Math.random() * 170;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 2 + Math.random() * 3,
      color,
      life: 0.25 + Math.random() * 0.45,
    });
  }
}

function spawnExplosion(x, y, big = false) {
  spawnSparks(x, y, big ? 46 : 28, "#ff5757");
  spawnSparks(x, y, big ? 24 : 12, "#ffd166");
  particles.push({ x, y, vx: 0, vy: 0, size: big ? 70 : 52, color: "rgba(255, 120, 55, 0.34)", life: 0.28 });
}

function finishRace(winner) {
  state = "finished";
  winnerText.textContent = `${winner.name} Menang`;
  const final = getStandings();
  finalStanding.innerHTML = final
    .map((car) => `<li>${car.name} - Lap ${Math.min(car.lap, LAP_TARGET)}/${LAP_TARGET}</li>`)
    .join("");
  finishOverlay.classList.remove("is-hidden");
}

function drawWorld() {
  ctx.save();
  ctx.translate(-camera.x, -camera.y);
  drawBackground();
  drawRoad();
  drawPickups();
  drawMines();
  drawProjectiles();
  drawCars();
  drawParticles();
  ctx.restore();
}

function drawBackground() {
  ctx.fillStyle = "#172027";
  ctx.fillRect(camera.x, camera.y, canvas.clientWidth, canvas.clientHeight);
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1;
  const grid = 120;
  const startX = Math.floor(camera.x / grid) * grid;
  const endX = camera.x + canvas.clientWidth;
  const startY = Math.floor(camera.y / grid) * grid;
  const endY = camera.y + canvas.clientHeight;
  for (let x = startX; x < endX; x += grid) {
    ctx.beginPath();
    ctx.moveTo(x, camera.y);
    ctx.lineTo(x, endY);
    ctx.stroke();
  }
  for (let y = startY; y < endY; y += grid) {
    ctx.beginPath();
    ctx.moveTo(camera.x, y);
    ctx.lineTo(endX, y);
    ctx.stroke();
  }
  ctx.restore();
}

function strokePath(width, color, dash = null, offsetX = 0, offsetY = 0) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash || []);
  ctx.beginPath();
  currentTrack.path.forEach((p, i) => {
    if (i === 0) ctx.moveTo(p.x + offsetX, p.y + offsetY);
    else ctx.lineTo(p.x + offsetX, p.y + offsetY);
  });
  ctx.closePath();
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawRoad() {
  for (let i = TRACK_DEPTH; i >= 4; i -= 4) {
    const shade = 18 + Math.floor((TRACK_DEPTH - i) * 1.7);
    strokePath(currentTrack.roadWidth + 42, `rgb(${shade}, ${shade + 7}, ${shade + 12})`, null, i * 0.9, i);
  }
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.58)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetX = 18;
  ctx.shadowOffsetY = 22;
  strokePath(currentTrack.roadWidth + 34, ROAD_EDGE);
  ctx.restore();
  strokePath(currentTrack.roadWidth + 18, "#0f1418");
  strokePath(currentTrack.roadWidth + 12, "#ffc857");
  strokePath(currentTrack.roadWidth, ROAD_SURFACE);
  strokePath(currentTrack.roadWidth - 24, "#48515a");
  strokePath(3, ROAD_MARK, [34, 28]);
  strokePath(currentTrack.roadWidth + 5, "rgba(255, 255, 255, 0.22)", [18, 34]);
  const start = currentTrack.path[0];
  const angle = currentTrack.startAngle + Math.PI / 2;
  ctx.save();
  ctx.translate(start.x, start.y);
  ctx.rotate(angle);
  for (let i = -3; i <= 3; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#f4f7fb" : "#11161b";
    ctx.fillRect(i * 24, -currentTrack.roadWidth / 2, 24, currentTrack.roadWidth);
  }
  ctx.restore();
}

function drawPickups() {
  currentTrack.pickups.forEach((pickup) => {
    if (!pickup.available) return;
    const bob = Math.sin(pickup.pulse * 4) * 4;
    ctx.save();
    ctx.translate(pickup.x, pickup.y);
    ctx.fillStyle = "rgba(0, 0, 0, 0.34)";
    ctx.beginPath();
    ctx.ellipse(7, 18, 19, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(0, bob - 10);
    ctx.rotate(pickup.pulse * 2);
    ctx.fillStyle = pickupColor(pickup.type);
    ctx.shadowBlur = 20;
    ctx.shadowColor = pickupColor(pickup.type);
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(18, 0);
    ctx.lineTo(0, 18);
    ctx.lineTo(-18, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(18, 0);
    ctx.lineTo(0, 6);
    ctx.lineTo(-18, 0);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#11161b";
    ctx.font = "900 13px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(pickup.type === "rocket" ? "R" : pickup.type === "mine" ? "M" : "S", 0, 1);
    ctx.restore();
  });
}

function drawMines() {
  mines.forEach((mine) => {
    ctx.save();
    ctx.translate(mine.x, mine.y);
    ctx.fillStyle = "rgba(0, 0, 0, 0.36)";
    ctx.beginPath();
    ctx.ellipse(5, 7, mine.radius + 7, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = mine.arm > 0 ? "#6b7078" : "#ffd166";
    ctx.beginPath();
    ctx.arc(0, 0, mine.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#111";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  });
}

function drawProjectiles() {
  projectiles.forEach((shot) => {
    ctx.save();
    ctx.translate(shot.x, shot.y);
    ctx.rotate(shot.angle);
    if (shot.type === "rocket") {
      ctx.fillStyle = "#ff5757";
      ctx.fillRect(-10, -5, 20, 10);
      ctx.fillStyle = "#ffd166";
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(-20, -5);
      ctx.lineTo(-20, 5);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = "#ffe066";
      ctx.fillRect(-3, -2, 12, 4);
    }
    ctx.restore();
  });
}

function drawCars() {
  cars.forEach((car) => {
    if (!car.alive) return;
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.rotate(car.angle);
    ctx.fillStyle = "rgba(0, 0, 0, 0.36)";
    ctx.beginPath();
    ctx.ellipse(8, 13, 34, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(car.x, car.y);
    if (car.shield > 0 && car.shieldTimer > 0) {
      ctx.strokeStyle = `rgba(64, 214, 255, ${0.35 + Math.sin(performance.now() / 130) * 0.18})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (car.invulnerable > 0) ctx.globalAlpha = 0.55 + Math.sin(performance.now() / 70) * 0.25;
    ctx.rotate(car.angle);
    drawCarModel(car);
    ctx.restore();

    ctx.save();
    ctx.translate(car.x, car.y - 42);
    ctx.textAlign = "center";
    ctx.font = "800 12px sans-serif";
    ctx.fillStyle = "#f4f7fb";
    ctx.fillText(car.name, 0, -9);
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.fillRect(-26, 0, 52, 5);
    ctx.fillStyle = car.health > 35 ? "#50e07a" : "#ff5757";
    ctx.fillRect(-26, 0, 52 * (car.health / 100), 5);
    ctx.restore();
  });
}

function drawCarModel(car) {
  drawWheel(-22, -20);
  drawWheel(18, -20);
  drawWheel(-22, 13);
  drawWheel(18, 13);
  drawMirror(10, -23, car.color);
  drawMirror(10, 18, car.color);
  drawCarHull("rgba(8, 12, 16, 0.95)", 4, 5, 1.08);
  drawCarHull(car.color, 0, 0, 1);

  ctx.save();
  ctx.clip();
  ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
  ctx.fillRect(-36, -17, 36, 34);
  ctx.fillStyle = "rgba(0, 0, 0, 0.1)";
  ctx.fillRect(0, -17, 38, 34);
  ctx.restore();

  ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
  roundedRectPath(-27, -11, 46, 22, 7);
  ctx.fill();

  ctx.fillStyle = "#26374f";
  ctx.beginPath();
  ctx.moveTo(6, -13);
  ctx.quadraticCurveTo(19, -15, 30, -10);
  ctx.lineTo(27, 10);
  ctx.quadraticCurveTo(17, 14, 5, 12);
  ctx.lineTo(10, 4);
  ctx.lineTo(10, -4);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#213149";
  ctx.beginPath();
  ctx.moveTo(-27, -12);
  ctx.quadraticCurveTo(-17, -15, -5, -12);
  ctx.lineTo(-9, 12);
  ctx.quadraticCurveTo(-18, 15, -29, 10);
  ctx.lineTo(-25, 2);
  ctx.lineTo(-25, -2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#22334b";
  ctx.fillRect(-6, -16, 5, 32);
  ctx.fillRect(14, -17, 5, 34);
  ctx.fillStyle = car.accent;
  roundedRectPath(-3, -9, 18, 18, 5);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
  ctx.fillRect(-2, -8, 3, 16);

  ctx.strokeStyle = "rgba(0, 0, 0, 0.16)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(22, -7);
  ctx.quadraticCurveTo(29, -2, 29, 0);
  ctx.quadraticCurveTo(29, 2, 22, 7);
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(30, -13);
  ctx.lineTo(35, -5);
  ctx.lineTo(35, 5);
  ctx.lineTo(30, 13);
  ctx.stroke();

  ctx.strokeStyle = "rgba(0, 0, 0, 0.18)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(13, -12);
  ctx.lineTo(22, -4);
  ctx.moveTo(13, 12);
  ctx.lineTo(22, 4);
  ctx.moveTo(-22, -10);
  ctx.lineTo(-28, -4);
  ctx.moveTo(-22, 10);
  ctx.lineTo(-28, 4);
  ctx.stroke();

  ctx.fillStyle = "#fff1a8";
  ctx.beginPath();
  ctx.ellipse(33, -10, 5, 8, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(33, 10, 5, 8, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ff202b";
  ctx.beginPath();
  ctx.ellipse(-35, -9, 6, 4, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-35, 9, 6, 4, -0.2, 0, Math.PI * 2);
  ctx.fill();
}

function drawWheel(x, y) {
  ctx.save();
  ctx.translate(x, y);
  roundedRectPath(-10, 0, 20, 8, 3);
  ctx.fillStyle = "#080a0c";
  ctx.fill();
  ctx.fillStyle = "#2b3035";
  ctx.fillRect(-5, 2, 10, 4);
  ctx.restore();
}

function drawMirror(x, y, color) {
  ctx.save();
  ctx.translate(x, y);
  roundedRectPath(-8, -4, 16, 8, 4);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
  ctx.fillRect(-2, -4, 10, 8);
  ctx.restore();
}

function drawCarHull(color, offsetX, offsetY, scale) {
  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-30, -17);
  ctx.quadraticCurveTo(-38, -17, -39, -6);
  ctx.lineTo(-39, 6);
  ctx.quadraticCurveTo(-38, 17, -30, 17);
  ctx.lineTo(20, 18);
  ctx.quadraticCurveTo(39, 17, 41, 5);
  ctx.lineTo(41, -5);
  ctx.quadraticCurveTo(39, -17, 20, -18);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function roundedRectPath(x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawParticles() {
  particles.forEach((p) => {
    ctx.save();
    ctx.globalAlpha = clamp(p.life * 2.7, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function drawMinimap() {
  const w = minimap.width;
  const h = minimap.height;
  const sx = w / currentTrack.world.w;
  const sy = h / currentTrack.world.h;
  miniCtx.clearRect(0, 0, w, h);
  miniCtx.fillStyle = "rgba(0, 0, 0, 0.28)";
  miniCtx.fillRect(0, 0, w, h);
  miniCtx.lineCap = "round";
  miniCtx.lineJoin = "round";
  miniCtx.strokeStyle = "#4a525b";
  miniCtx.lineWidth = currentTrack.roadWidth * Math.min(sx, sy);
  miniCtx.beginPath();
  currentTrack.path.forEach((p, i) => {
    if (i === 0) miniCtx.moveTo(p.x * sx, p.y * sy);
    else miniCtx.lineTo(p.x * sx, p.y * sy);
  });
  miniCtx.closePath();
  miniCtx.stroke();
  cars.forEach((car) => {
    miniCtx.fillStyle = car.alive ? car.color : "#667";
    miniCtx.beginPath();
    miniCtx.arc(car.x * sx, car.y * sy, car.isPlayer ? 4 : 3, 0, Math.PI * 2);
    miniCtx.fill();
  });
}

function updateHud() {
  const player = cars[PLAYER_ID];
  const hp = clamp(player.health, 0, 100);
  healthBar.style.width = `${hp}%`;
  healthText.textContent = `${Math.round(hp)}%`;
  if (player.shield > 0 && player.shieldTimer > 0) {
    shieldRow.classList.remove("is-hidden");
    shieldBar.style.width = `${clamp(player.shield / 50, 0, 1) * 100}%`;
    shieldText.textContent = `${Math.round(player.shield)}%`;
  } else {
    shieldRow.classList.add("is-hidden");
  }
  weaponText.textContent =
    player.weapon === "machine" ? "Machine Gun" : player.weapon === "rocket" ? "Rocket Launcher" : "Mine";
  ammoText.textContent =
    player.weapon === "machine" ? "Unlimited" : player.weapon === "rocket" ? `${player.rocketAmmo} ammo` : `${player.mineAmmo} ammo`;
  lapText.textContent = `Lap ${Math.min(player.lap + 1, LAP_TARGET)}/${LAP_TARGET}`;
  const standings = getStandings();
  const position = standings.findIndex((car) => car.id === PLAYER_ID) + 1;
  positionText.textContent = `Posisi ${position}/5`;
  standingList.innerHTML = standings
    .map((car) => `<li>${car.name} L${Math.min(car.lap + 1, LAP_TARGET)}</li>`)
    .join("");
}

function render() {
  if (!currentTrack) return;
  ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  updateCamera();
  drawWorld();
  drawMinimap();
  updateHud();
}

function tick(timeMs) {
  const time = timeMs / 1000;
  const dt = Math.min(0.033, time - lastTime || 0.016);
  lastTime = time;
  if (state === "racing") {
    countdown = Math.max(0, countdown - dt);
    countdownEl.textContent = countdown > 0 ? `${Math.ceil(countdown)}` : "";
    countdownEl.classList.toggle("is-hidden", countdown <= 0);
    updateCars(dt, time);
    updatePickups(dt);
    updateProjectiles(dt);
    updateMines(dt);
    updateParticles(dt);
    render();
  } else if (state === "finished") {
    updateParticles(dt);
    render();
  }
  requestAnimationFrame(tick);
}

window.addEventListener("resize", resizeCanvas);

window.addEventListener("keydown", (event) => {
  if (["ArrowLeft", "ArrowRight", "Space"].includes(event.code)) event.preventDefault();
  if (event.code === "ShiftLeft" || event.code === "ShiftRight") {
    if (!event.repeat && state === "racing") cycleWeapon(cars[PLAYER_ID]);
    return;
  }
  keys.add(event.code);
});

window.addEventListener("keyup", (event) => {
  keys.delete(event.code);
});

document.querySelectorAll("[data-control]").forEach((button) => {
  const control = button.dataset.control;
  const setControl = (value) => {
    if (control === "swap" && value && state === "racing") cycleWeapon(cars[PLAYER_ID]);
    else if (control === "fire") mobile.fire = value;
    else if (control in mobile) mobile[control] = value;
  };
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    setControl(true);
  });
  button.addEventListener("pointerup", () => setControl(false));
  button.addEventListener("pointercancel", () => setControl(false));
  button.addEventListener("pointerleave", () => {
    if (control !== "swap") setControl(false);
  });
});

startButton.addEventListener("click", startRace);
restartButton.addEventListener("click", startRace);
backButton.addEventListener("click", resetToMenu);

buildMenu();
requestAnimationFrame(tick);
