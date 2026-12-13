import * as THREE from "three";

export type TableSceneHandle = {
  setProgress: (p: number) => void;
  dispose: () => void;
};

type TableSceneOptions = {
  reducedMotion: boolean;
  onReady?: () => void;
  onFail?: (reason: string) => void;
};

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

const CAMERA_KEYS = [
  { p: [0, 5.6, 5.4], t: [0, 0.05, 0], fov: 42 },
  { p: [0, 8.8, 1.2], t: [0, 0, 0], fov: 34 },
  { p: [-3.6, 7.2, -2.4], t: [0, 0.05, 0], fov: 40 },
] as const;

function woodTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = "#2c1e15";
  ctx.fillRect(0, 0, size, size);

  const cx = size / 2 + 18;
  const cy = size / 2 - 12;
  ctx.lineCap = "round";

  for (let i = 0; i < 260; i += 1) {
    const radius = (i / 260) * (size * 0.78) + Math.random() * 8;
    const wobble = 10 + Math.random() * 26;
    const start = Math.random() * Math.PI * 2;
    const span = Math.PI * 1.4 + Math.random() * Math.PI * 0.5;
    ctx.beginPath();
    for (let a = start; a <= start + span; a += 0.06) {
      const r = radius + Math.sin(a * 3.1 + i) * wobble;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (a === start) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    const light = Math.random() > 0.5;
    ctx.strokeStyle = light
      ? `rgba(122, 84, 52, ${0.05 + Math.random() * 0.1})`
      : `rgba(14, 8, 5, ${0.06 + Math.random() * 0.14})`;
    ctx.lineWidth = 0.6 + Math.random() * 3.2;
    ctx.stroke();
  }

  for (let k = 0; k < 5; k += 1) {
    const x = cx + (Math.random() - 0.5) * 420;
    const y = cy + (Math.random() - 0.5) * 420;
    const r = 12 + Math.random() * 26;
    const knot = ctx.createRadialGradient(x, y, 1, x, y, r);
    knot.addColorStop(0, "rgba(10, 6, 4, 0.5)");
    knot.addColorStop(0.6, "rgba(46, 30, 18, 0.25)");
    knot.addColorStop(1, "rgba(44, 30, 21, 0)");
    ctx.fillStyle = knot;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function glowSprite(color: string, size = 1): THREE.Sprite {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, color);
    gradient.addColorStop(0.35, `${color}80`);
    gradient.addColorStop(1, `${color}00`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  sprite.scale.setScalar(size);
  return sprite;
}

export function createTableScene(
  canvas: HTMLCanvasElement,
  { reducedMotion, onReady, onFail }: TableSceneOptions,
): TableSceneHandle {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (error) {
    onFail?.(error instanceof Error ? error.message : "WebGL unavailable");
    return { setProgress: () => {}, dispose: () => {} };
  }

  const pxFloor = 1;
  const pixelRatio = { value: Math.min(window.devicePixelRatio || 1, 2) };
  renderer.setPixelRatio(pixelRatio.value);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);

  const table = new THREE.Group();
  scene.add(table);

  const wood = woodTexture();
  const woodMaterial = new THREE.MeshStandardMaterial({ map: wood, roughness: 0.68, metalness: 0.04, color: "#e6d2bd" });
  const edgeMaterial = new THREE.MeshStandardMaterial({ color: "#1e140e", roughness: 0.8 });
  const top = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.14, 96), [
    edgeMaterial,
    woodMaterial,
    edgeMaterial,
  ]);
  top.position.y = 0;
  table.add(top);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(2.4, 0.018, 10, 120),
    new THREE.MeshStandardMaterial({ color: "#8d6a3f", roughness: 0.36, metalness: 0.7 }),
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.071;
  table.add(rim);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(9, 64),
    new THREE.MeshStandardMaterial({ color: "#16110d", roughness: 0.95 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.62;
  scene.add(floor);

  // Chairs: just the dark backs, caught at the edge of the light.
  const chairMaterial = new THREE.MeshStandardMaterial({ color: "#241a13", roughness: 0.72 });
  const chairGeometry = new THREE.BoxGeometry(0.46, 0.5, 0.08);
  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2 + Math.PI / 10;
    const chair = new THREE.Mesh(chairGeometry, chairMaterial);
    chair.position.set(Math.cos(angle) * 2.72, 0.18, Math.sin(angle) * 2.72);
    chair.rotation.y = -angle + Math.PI / 2;
    scene.add(chair);
  }

  // The pass, above the table in frame.
  const counter = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.86, 0.52),
    new THREE.MeshStandardMaterial({ color: "#2a2724", roughness: 0.42, metalness: 0.55 }),
  );
  counter.position.set(0, -0.14, -2.9);
  scene.add(counter);
  const counterTop = new THREE.Mesh(
    new THREE.BoxGeometry(3.44, 0.04, 0.56),
    new THREE.MeshStandardMaterial({ color: "#8b8781", roughness: 0.3, metalness: 0.8 }),
  );
  counterTop.position.set(0, 0.31, -2.9);
  scene.add(counterTop);

  const passGlow = glowSprite("#ffb066", 1.4);
  passGlow.position.set(0, 0.5, -2.9);
  passGlow.material.opacity = 0.4;
  scene.add(passGlow);

  // Place settings.
  const plateMaterial = new THREE.MeshStandardMaterial({ color: "#e9dfd0", roughness: 0.42, metalness: 0.02 });
  const chargerMaterial = new THREE.MeshStandardMaterial({ color: "#3a2c22", roughness: 0.55 });
  const metalMaterial = new THREE.MeshStandardMaterial({ color: "#b8ab97", roughness: 0.32, metalness: 0.82 });
  const glassMaterial = new THREE.MeshStandardMaterial({
    color: "#d9e6e4",
    roughness: 0.08,
    metalness: 0.1,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
  });
  const linenMaterial = new THREE.MeshStandardMaterial({ color: "#b7a488", roughness: 0.9 });

  const plateGeometry = new THREE.CylinderGeometry(0.34, 0.3, 0.028, 48);
  const chargerGeometry = new THREE.CylinderGeometry(0.42, 0.42, 0.012, 48);
  const forkGeometry = new THREE.BoxGeometry(0.028, 0.012, 0.3);
  const knifeGeometry = new THREE.BoxGeometry(0.032, 0.014, 0.32);
  const bowlGeometry = new THREE.CylinderGeometry(0.078, 0.052, 0.11, 32, 1, true);
  const stemGeometry = new THREE.CylinderGeometry(0.008, 0.008, 0.13, 12);
  const footGeometry = new THREE.CylinderGeometry(0.058, 0.058, 0.008, 24);
  const napkinGeometry = new THREE.BoxGeometry(0.17, 0.01, 0.26);

  const seats = 10;
  for (let i = 0; i < seats; i += 1) {
    const angle = (i / seats) * Math.PI * 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    const setting = new THREE.Group();
    setting.position.set(cos * 1.6, 0.075, sin * 1.6);
    setting.rotation.y = -angle + Math.PI / 2;
    table.add(setting);

    const charger = new THREE.Mesh(chargerGeometry, chargerMaterial);
    charger.position.y = 0.006;
    setting.add(charger);

    const plate = new THREE.Mesh(plateGeometry, plateMaterial);
    plate.position.y = 0.026;
    setting.add(plate);

    const fork = new THREE.Mesh(forkGeometry, metalMaterial);
    fork.position.set(0.53, 0.02, 0.02);
    setting.add(fork);

    const knife = new THREE.Mesh(knifeGeometry, metalMaterial);
    knife.position.set(-0.53, 0.02, 0.02);
    setting.add(knife);

    const napkin = new THREE.Mesh(napkinGeometry, linenMaterial);
    napkin.position.set(0.02, 0.02, -0.53);
    napkin.rotation.y = 0.18;
    setting.add(napkin);

    const glass = new THREE.Group();
    glass.position.set(-0.28, 0.09, -0.5);
    const bowl = new THREE.Mesh(bowlGeometry, glassMaterial);
    bowl.position.y = 0.12;
    glass.add(bowl);
    const stem = new THREE.Mesh(stemGeometry, glassMaterial);
    stem.position.y = 0.065;
    glass.add(stem);
    const foot = new THREE.Mesh(footGeometry, glassMaterial);
    foot.position.y = 0.006;
    glass.add(foot);
    setting.add(glass);

    const second = glass.clone();
    second.position.set(0.05, 0.09, -0.62);
    second.scale.setScalar(0.86);
    setting.add(second);
  }

  // Candle at the centre, and a low branch in a jug.
  const candle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.09, 0.2, 32),
    new THREE.MeshStandardMaterial({ color: "#efe3ce", roughness: 0.7, emissive: "#3a2412", emissiveIntensity: 0.3 }),
  );
  candle.position.set(0.0, 0.17, 0.02);
  table.add(candle);

  const flame = glowSprite("#ffd8a1", 0.34);
  flame.position.set(0.0, 0.36, 0.02);
  table.add(flame);

  const halo = glowSprite("#ff8a3c", 1.9);
  halo.position.set(0.0, 0.42, 0.02);
  halo.material.opacity = 0.5;
  table.add(halo);

  const candleLight = new THREE.PointLight("#ff8a3c", 4.2, 5.5, 2);
  candleLight.position.set(0, 0.6, 0.02);
  scene.add(candleLight);

  const jug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.12, 0.26, 24),
    new THREE.MeshStandardMaterial({ color: "#5b4a3a", roughness: 0.45 }),
  );
  jug.position.set(-0.55, 0.2, -0.45);
  table.add(jug);
  const sprig = new THREE.Mesh(
    new THREE.ConeGeometry(0.16, 0.55, 5),
    new THREE.MeshStandardMaterial({ color: "#3c4a33", roughness: 0.85 }),
  );
  sprig.position.set(-0.55, 0.52, -0.45);
  sprig.rotation.z = 0.08;
  table.add(sprig);

  const ambient = new THREE.HemisphereLight("#ffd9b0", "#140e0a", 0.55);
  scene.add(ambient);

  const lamp = new THREE.SpotLight("#ffc48a", 90, 14, Math.PI / 3.4, 0.55, 1.3);
  lamp.position.set(3.1, 7.4, 2.0);
  lamp.target.position.set(0, 0, 0);
  scene.add(lamp, lamp.target);

  const fill = new THREE.SpotLight("#8fa2b8", 26, 16, Math.PI / 2.6, 0.8, 1.6);
  fill.position.set(-3.4, 5.6, -1.6);
  fill.target.position.set(0, 0, 0);
  scene.add(fill, fill.target);

  let progress = 0;
  let shown = 0;
  let pointerX = 0;
  let pointerY = 0;
  let smoothX = 0;
  let smoothY = 0;
  let running = false;
  let visible = true;
  let frame = 0;
  let ready = false;

  const clock = new THREE.Clock();
  const fromPos = new THREE.Vector3();
  const toPos = new THREE.Vector3();
  const fromTarget = new THREE.Vector3();
  const toTarget = new THREE.Vector3();

  function setCamera(p: number) {
    const span = CAMERA_KEYS.length - 1;
    const scaled = clamp01(p) * span;
    const index = Math.min(span - 1, Math.floor(scaled));
    const f = smooth(scaled - index);
    const a = CAMERA_KEYS[index];
    const b = CAMERA_KEYS[index + 1];

    fromPos.set(a.p[0], a.p[1], a.p[2]);
    toPos.set(b.p[0], b.p[1], b.p[2]);
    fromTarget.set(a.t[0], a.t[1], a.t[2]);
    toTarget.set(b.t[0], b.t[1], b.t[2]);

    camera.position.lerpVectors(fromPos, toPos, f);
    camera.position.x += smoothX * 0.36;
    camera.position.z += smoothY * -0.3;

    camera.fov = lerp(a.fov, b.fov, f);
    camera.updateProjectionMatrix();
    camera.lookAt(fromTarget.lerp(toTarget, f));
  }

  function resize() {
    const width = canvas.clientWidth || 1;
    const height = canvas.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function render(time: number) {
    if (!reducedMotion) {
      table.rotation.y = time * 0.045 + shown * 0.24;
      const flicker = Math.sin(time * 7.3) * 0.5 + Math.sin(time * 11.7 + 1.2) * 0.5;
      candleLight.intensity = 4.2 + flicker * 0.55;
      halo.material.opacity = 0.46 + flicker * 0.06;
    } else {
      table.rotation.y = shown * 0.2;
    }

    setCamera(shown);
    renderer.render(scene, camera);

    if (!ready) {
      ready = true;
      onReady?.();
    }
  }

  let workEma = 16;

  function loop() {
    frame = requestAnimationFrame(loop);
    if (!running || !visible) return;
    const time = clock.getElapsedTime();
    const dt = Math.min(clock.getDelta(), 0.1);
    const k = 1 - Math.exp(-dt * 4.5);
    const kPointer = 1 - Math.exp(-dt * 3.2);
    shown = shown + (progress - shown) * k;
    smoothX = smoothX + (pointerX - smoothX) * kPointer;
    smoothY = smoothY + (pointerY - smoothY) * kPointer;

    const workStart = performance.now();
    render(time);
    workEma = workEma * 0.94 + Math.min(performance.now() - workStart, 100) * 0.06;
    if (workEma > 26 && pixelRatio.value > pxFloor) {
      pixelRatio.value = Math.max(pxFloor, pixelRatio.value - 0.15);
      renderer.setPixelRatio(pixelRatio.value);
      workEma = 16;
    }
  }

  function start() {
    if (running) return;
    running = true;
    clock.start();
  }

  const intersection = new IntersectionObserver(
    (entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) start();
    },
    { threshold: 0.05 },
  );
  intersection.observe(canvas);

  const onVisibility = () => {
    if (document.hidden) {
      running = false;
    } else {
      start();
    }
  };
  document.addEventListener("visibilitychange", onVisibility);

  const onPointer = (event: PointerEvent) => {
    if (reducedMotion) return;
    const rect = canvas.getBoundingClientRect();
    pointerX = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    pointerY = ((event.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
  };
  const onLeave = () => {
    pointerX = 0;
    pointerY = 0;
  };

  canvas.addEventListener("pointermove", onPointer);
  canvas.addEventListener("pointerleave", onLeave);

  const observer = new ResizeObserver(() => {
    resize();
    renderer.render(scene, camera);
  });
  observer.observe(canvas);

  resize();
  render(0);
  start();
  loop();

  return {
    setProgress: (value: number) => {
      progress = clamp01(value);
    },
    dispose: () => {
      cancelAnimationFrame(frame);
      running = false;
      intersection.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointermove", onPointer);
      canvas.removeEventListener("pointerleave", onLeave);

      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Sprite) {
          object.geometry?.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          for (const material of materials) {
            if (material instanceof THREE.SpriteMaterial) material.map?.dispose();
            material.dispose();
          }
        }
      });
      wood.dispose();
      renderer.dispose();
    },
  };
}
