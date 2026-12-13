import * as THREE from "three";

export type SceneHandle = {
  setProgress: (p: number) => void;
  setHold: (on: boolean) => void;
  dispose: () => void;
};

type SceneOptions = {
  reducedMotion: boolean;
  onReady?: () => void;
  onFail?: (reason: string) => void;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/* Camera choreography: a low three-quarter on the plate, a descent onto
   the food, a grazing macro, then a pull back to the lit table. */
const KEYS = [
  { p: [1.55, 1.42, 2.72], t: [-0.3, 0.11, -0.05], fov: 34 },
  { p: [0.86, 0.9, 1.62], t: [-0.02, 0.11, 0.02], fov: 32 },
  { p: [0.24, 0.5, 1.15], t: [-0.02, 0.07, 0.06], fov: 38 },
  { p: [-2.2, 2.42, 5.45], t: [0, 0.32, -0.28], fov: 40 },
];

function stoneTexture(size = 512): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#1a1512";
  ctx.fillRect(0, 0, size, size);

  const img = ctx.getImageData(0, 0, size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 22;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);

  ctx.strokeStyle = "rgba(255,226,190,0.045)";
  for (let i = 0; i < 16; i++) {
    ctx.lineWidth = 0.4 + Math.random() * 1.4;
    ctx.beginPath();
    let x = Math.random() * size;
    let y = Math.random() * size;
    ctx.moveTo(x, y);
    for (let s = 0; s < 7; s++) {
      x += (Math.random() - 0.5) * 220;
      y += (Math.random() - 0.5) * 220;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function softSprite(color: string, size = 128): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, color);
  g.addColorStop(0.32, color.replace(/[\d.]+\)$/, "0.4)"));
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Flat coupe: a shallow well, a low lip, a fold under the edge. */
function plateGeometry(radius = 1): THREE.LatheGeometry {
  const profile: [number, number][] = [
    [0.0, 0.016],
    [0.2, 0.015],
    [0.4, 0.014],
    [0.55, 0.014],
    [0.68, 0.017],
    [0.76, 0.026],
    [0.84, 0.04],
    [0.9, 0.048],
    [0.93, 0.04],
    [0.934, 0.02],
    [0.9, 0.008],
    [0.84, 0.006],
    [0.78, 0.01],
  ];
  const pts = profile.map(([x, y]) => new THREE.Vector2(x * radius, y * radius));
  return new THREE.LatheGeometry(pts, 128);
}

export function createDishScene(
  canvas: HTMLCanvasElement,
  { reducedMotion, onReady, onFail }: SceneOptions,
): SceneHandle {
  const compact = window.innerWidth < 768;
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !compact && (window.devicePixelRatio || 1) < 1.5,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch (err) {
    onFail?.(err instanceof Error ? err.message : "WebGL unavailable");
    return { setProgress: () => {}, setHold: () => {}, dispose: () => {} };
  }

  const gl = renderer.getContext();
  const debug = gl.getExtension("WEBGL_debug_renderer_info");
  const gpu = debug ? String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)) : "";
  if (/swiftshader|llvmpipe|software|basic render/i.test(gpu)) {
    renderer.dispose();
    onFail?.("Software renderer — showing the photograph instead.");
    return { setProgress: () => {}, setHold: () => {}, dispose: () => {} };
  }

  const pxFloor = compact ? 0.75 : 1;
  const pixelRatio = { value: Math.min(window.devicePixelRatio || 1, compact ? 1.25 : 1.5) };
  renderer.setPixelRatio(pixelRatio.value);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  renderer.shadowMap.enabled = false;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x080706, 0.075);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.04, 80);

  /* ── a small dark room, reflected in the glaze and the glass ───── */
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x040302);

  const envFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.04, 0.032, 0.026) }),
  );
  envFloor.rotation.x = -Math.PI / 2;
  envFloor.position.y = -1;
  envScene.add(envFloor);

  const warmPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 2.6),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.75, 1.02) }),
  );
  warmPanel.position.set(1.9, 2.6, 1.1);
  warmPanel.lookAt(0, 0, 0);
  envScene.add(warmPanel);

  const windowPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 1.8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 0.4, 0.72) }),
  );
  windowPanel.position.set(-3.2, 1.4, -2.4);
  windowPanel.lookAt(0, 0.4, 0);
  envScene.add(windowPanel);

  const candlePanel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.4, 0.4),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.1, 0.4) }),
  );
  candlePanel.position.set(-1.6, 0.2, 1.9);
  candlePanel.lookAt(0, 0.4, 0);
  envScene.add(candlePanel);

  const envRT = pmrem.fromScene(envScene, 0.02);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.55;

  const textures: THREE.Texture[] = [];
  const track = <T extends THREE.Texture>(t: T) => {
    textures.push(t);
    return t;
  };

  /* ── the stone top ─────────────────────────────────────────────── */
  const stoneTex = track(stoneTexture());
  const table = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    new THREE.MeshStandardMaterial({
      map: stoneTex,
      bumpMap: stoneTex,
      bumpScale: 0.006,
      roughness: 0.58,
      metalness: 0.05,
      envMapIntensity: 0.2,
    }),
  );
  table.rotation.x = -Math.PI / 2;
  table.receiveShadow = true;
  scene.add(table);

  /* ── lighting: one warm key, a thin cool rim, almost no fill ───── */
  const key = new THREE.SpotLight(0xffc78a, 78, 18, 0.48, 0.75, 1.8);
  key.position.set(2.2, 4.4, 1.7);
  key.castShadow = true;
  key.shadow.mapSize.set(compact ? 1024 : 2048, compact ? 1024 : 2048);
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 16;
  key.shadow.bias = -0.0005;
  key.shadow.radius = 5;
  key.shadow.blurSamples = 12;
  scene.add(key);
  scene.add(key.target);

  const rim = new THREE.DirectionalLight(0x6d86c6, 0.34);
  rim.position.set(-3.6, 1.6, -3.2);
  scene.add(rim);

  const rimWarm = new THREE.DirectionalLight(0xff9448, 0.38);
  rimWarm.position.set(3.4, 0.5, -2.2);
  scene.add(rimWarm);

  const ambient = new THREE.HemisphereLight(0x18120d, 0x040302, 0.16);
  scene.add(ambient);

  /* ── bokeh: lights of other tables, far behind ────────────────── */
  const bokehTex = track(softSprite("rgba(255,186,120,0.55)", 128));
  const bokeh = new THREE.Group();
  for (let i = 0; i < 16; i++) {
    const spr = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: bokehTex,
        transparent: true,
        opacity: 0.07 + Math.random() * 0.14,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    );
    const z = -2.6 - Math.random() * 5;
    spr.position.set((Math.random() - 0.5) * 7, 0.25 + Math.random() * 1.6, z);
    spr.scale.setScalar(0.18 + Math.random() * 0.5);
    bokeh.add(spr);
  }
  scene.add(bokeh);

  /* ── the plate ────────────────────────────────────────────────── */
  const hero = new THREE.Group();
  scene.add(hero);

  const ceramic = new THREE.MeshPhysicalMaterial({
    color: 0xf1e9db,
    roughness: 0.33,
    metalness: 0,
    clearcoat: 0.7,
    clearcoatRoughness: 0.22,
    side: THREE.DoubleSide,
    envMapIntensity: 0.85,
  });

  const plateGeo = plateGeometry(1);
  const plate = new THREE.Mesh(plateGeo, ceramic);
  plate.castShadow = true;
  plate.receiveShadow = true;
  hero.add(plate);

  const shadowTex = track(softSprite("rgba(0,0,0,0.95)"));
  const contact = new THREE.Mesh(
    new THREE.PlaneGeometry(2.35, 2.35),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      toneMapped: false,
      color: 0x000000,
    }),
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = 0.0016;
  scene.add(contact);

  /* ── the course: scallop, seaweed butter, lemon ───────────────── */
  const food = new THREE.Group();
  food.position.y = 0.02;
  food.scale.setScalar(1.08);
  hero.add(food);

  const foodShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.2, 1.2),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
      toneMapped: false,
      color: 0x000000,
    }),
  );
  foodShadow.rotation.x = -Math.PI / 2;
  foodShadow.position.set(0, -0.001, -0.02);
  hero.add(foodShadow);

  const scallopMat = new THREE.MeshPhysicalMaterial({
    color: 0xf3e7d4,
    roughness: 0.34,
    clearcoat: 0.45,
    clearcoatRoughness: 0.3,
    envMapIntensity: 0.7,
  });
  const searMat = new THREE.MeshPhysicalMaterial({
    color: 0xbb8341,
    roughness: 0.32,
    clearcoat: 0.65,
    clearcoatRoughness: 0.22,
    envMapIntensity: 0.95,
  });
  const butterMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9a95c,
    roughness: 0.09,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    envMapIntensity: 1.4,
    transparent: true,
    opacity: 0.94,
  });
  const oilMat = new THREE.MeshPhysicalMaterial({
    color: 0x2b441c,
    roughness: 0.08,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.2,
  });
  const zestMat = new THREE.MeshPhysicalMaterial({
    color: 0xdec14b,
    roughness: 0.42,
    clearcoat: 0.5,
    envMapIntensity: 0.8,
  });
  const herbMat = new THREE.MeshPhysicalMaterial({
    color: 0x46612f,
    roughness: 0.5,
    clearcoat: 0.35,
    side: THREE.DoubleSide,
    envMapIntensity: 0.5,
  });
  const roeMat = new THREE.MeshPhysicalMaterial({
    color: 0xd08a72,
    roughness: 0.14,
    clearcoat: 1,
    envMapIntensity: 1,
  });

  // butter sauce, pooled and drizzled
  const pool = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), butterMat);
  pool.position.set(0.01, 0.002, -0.01);
  pool.scale.set(0.26, 0.0045, 0.2);
  pool.receiveShadow = true;
  food.add(pool);

  const drizzlePoints: THREE.Vector3[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const a = -0.8 + t * 2.6;
    const r = 0.26 + Math.sin(t * Math.PI) * 0.12;
    drizzlePoints.push(new THREE.Vector3(Math.cos(a) * r, 0.003, Math.sin(a) * r));
  }
  food.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(drizzlePoints), 96, 0.0042, 8, false),
      butterMat,
    ),
  );

  // scallops: three whole, one sliced, seared face up
  const scallopProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.076, 0),
    new THREE.Vector2(0.086, 0.009),
    new THREE.Vector2(0.088, 0.044),
    new THREE.Vector2(0.081, 0.057),
    new THREE.Vector2(0, 0.057),
  ];
  const scallopGeo = new THREE.LatheGeometry(scallopProfile, 64);
  const searGeo = new THREE.CircleGeometry(0.075, 48);
  const cutGeo = new THREE.CircleGeometry(0.068, 40);

  const scallops: [number, number, number, number][] = [
    [-0.15, 0.035, 0.35, 1],
    [0.06, 0.09, -0.5, 1.04],
    [0.22, -0.04, 0.9, 0.97],
  ];
  scallops.forEach(([x, z, rot, s]) => {
    const body = new THREE.Mesh(scallopGeo, scallopMat);
    body.position.set(x, 0.002, z);
    body.rotation.y = rot;
    body.scale.setScalar(s);
    body.castShadow = true;
    body.receiveShadow = true;
    food.add(body);

    const top = new THREE.Mesh(searGeo, searMat);
    top.rotation.x = -Math.PI / 2;
    top.rotation.z = rot;
    top.position.set(x, 0.002 + 0.0575 * s, z);
    top.scale.setScalar(s);
    top.receiveShadow = true;
    food.add(top);
  });

  // the sliced one, leaning, pale cut face showing
  const cut = new THREE.Mesh(cutGeo, scallopMat);
  cut.position.set(0.025, 0.043, -0.16);
  cut.rotation.set(-1.15, 0.2, 0.1);
  cut.castShadow = true;
  food.add(cut);

  const cutRim = new THREE.Mesh(new THREE.TorusGeometry(0.067, 0.004, 8, 40, Math.PI * 2), searMat);
  cutRim.position.copy(cut.position);
  cutRim.rotation.copy(cut.rotation);
  food.add(cutRim);

  // herb oil dots
  const dotGeo = new THREE.SphereGeometry(1, 20, 12);
  const oilDots: [number, number, number][] = [
    [0.33, 0.1, 0.014],
    [-0.3, -0.08, 0.011],
    [0.12, 0.28, 0.01],
    [-0.18, 0.22, 0.009],
    [0.3, -0.19, 0.012],
    [-0.36, 0.1, 0.008],
  ];
  oilDots.forEach(([x, z, r]) => {
    const d = new THREE.Mesh(dotGeo, oilMat);
    d.position.set(x, 0.004, z);
    d.scale.set(r, r * 0.4, r);
    food.add(d);
  });

  // lemon zest, cut into fine curls
  for (let i = 0; i < 3; i++) {
    const curl = new THREE.Mesh(
      new THREE.TorusGeometry(0.032 + i * 0.006, 0.0028, 6, 24, Math.PI * 1.25),
      zestMat,
    );
    curl.position.set(-0.24 + i * 0.06, 0.02 + i * 0.004, 0.16 - i * 0.03);
    curl.rotation.set(Math.PI / 2 - 0.35, i * 0.8, i * 0.4);
    food.add(curl);
  }

  // roe
  for (let i = 0; i < 6; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 0.1 + Math.random() * 0.18;
    const roe = new THREE.Mesh(dotGeo, roeMat);
    roe.position.set(Math.cos(a) * r, 0.013, Math.sin(a) * r + 0.04);
    roe.scale.setScalar(0.0075);
    food.add(roe);
  }

  // micro herbs
  const leafGeo = new THREE.SphereGeometry(1, 10, 8);
  leafGeo.scale(0.006, 0.0016, 0.017);
  const leaves = new THREE.InstancedMesh(leafGeo, herbMat, 22);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 22; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 0.05 + Math.random() * 0.28;
    dummy.position.set(Math.cos(a) * r, 0.012 + Math.random() * 0.028, Math.sin(a) * r);
    dummy.rotation.set(Math.random() * 0.7 - 0.35, a, Math.random() * 0.6 - 0.3);
    dummy.scale.setScalar(0.8 + Math.random() * 0.5);
    dummy.updateMatrix();
    leaves.setMatrixAt(i, dummy.matrix);
  }
  food.add(leaves);

  // sea salt
  const saltGeo = new THREE.DodecahedronGeometry(0.005, 0);
  const saltMat = new THREE.MeshStandardMaterial({
    color: 0xfbf7f0,
    roughness: 0.3,
    metalness: 0,
    envMapIntensity: 1.2,
  });
  const salt = new THREE.InstancedMesh(saltGeo, saltMat, 46);
  for (let i = 0; i < 46; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 0.04 + Math.random() * 0.4;
    dummy.position.set(Math.cos(a) * r, 0.02, Math.sin(a) * r);
    dummy.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    dummy.scale.setScalar(0.5 + Math.random() * 0.9);
    dummy.updateMatrix();
    salt.setMatrixAt(i, dummy.matrix);
  }
  food.add(salt);

  /* ── steam ─────────────────────────────────────────────────────── */
  const steamTex = track(softSprite("rgba(255,236,214,0.5)", 128));
  const puffs: { sprite: THREE.Sprite; phase: number; speed: number }[] = [];
  for (let i = 0; i < 4; i++) {
    const spr = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: steamTex,
        transparent: true,
        opacity: 0.04,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    );
    spr.position.set((Math.random() - 0.5) * 0.24, 0.08 + i * 0.05, (Math.random() - 0.5) * 0.18);
    spr.scale.setScalar(0.3 + Math.random() * 0.22);
    food.add(spr);
    puffs.push({ sprite: spr, phase: Math.random() * 6.28, speed: 0.14 + Math.random() * 0.09 });
  }

  /* ── candle and glass, for the last frame ─────────────────────── */
  const supporting = new THREE.Group();
  scene.add(supporting);

  const glassProfile: [number, number][] = [
    [0, 0],
    [0.088, 0.002],
    [0.098, 0.01],
    [0.07, 0.026],
    [0.012, 0.045],
    [0.01, 0.24],
    [0.032, 0.262],
    [0.06, 0.3],
    [0.076, 0.36],
    [0.07, 0.43],
    [0.05, 0.468],
    [0.038, 0.476],
  ];
  const glassGeo = new THREE.LatheGeometry(
    glassProfile.map(([x, y]) => new THREE.Vector2(x, y)),
    48,
  );
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdfe6ea,
    roughness: 0.02,
    metalness: 0,
    transparent: true,
    opacity: 0.14,
    clearcoat: 1,
    side: THREE.DoubleSide,
    envMapIntensity: 2.2,
  });
  const glass = new THREE.Mesh(glassGeo, glassMat);
  glass.position.set(1.35, 0, -1.5);
  supporting.add(glass);

  const wine = new THREE.Mesh(
    new THREE.SphereGeometry(1, 32, 20),
    new THREE.MeshPhysicalMaterial({
      color: 0x4a0a12,
      roughness: 0.05,
      transparent: true,
      opacity: 0.7,
      clearcoat: 1,
      envMapIntensity: 0.8,
    }),
  );
  wine.position.set(1.35, 0.352, -1.5);
  wine.scale.set(0.059, 0.028, 0.059);
  supporting.add(wine);

  const candle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.05, 0.19, 28),
    new THREE.MeshStandardMaterial({ color: 0xefe0c2, roughness: 0.7 }),
  );
  candle.position.set(-0.95, 0.095, -1.7);
  candle.castShadow = true;
  supporting.add(candle);

  const flame = new THREE.Mesh(
    new THREE.SphereGeometry(0.016, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xffbd6a, toneMapped: false }),
  );
  flame.scale.set(0.6, 2.3, 0.6);
  flame.position.set(-0.95, 0.215, -1.7);
  supporting.add(flame);

  const glowTex = track(softSprite("rgba(255,166,84,0.9)", 128));
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  glow.position.set(-0.95, 0.23, -1.7);
  glow.scale.setScalar(0.9);
  supporting.add(glow);

  const candleLight = new THREE.PointLight(0xffa14f, 3.2, 4.6, 2);
  candleLight.position.set(-0.95, 0.32, -1.7);
  supporting.add(candleLight);

  /* ── camera ────────────────────────────────────────────────────── */
  const camPos = new THREE.Vector3();
  const camTarget = new THREE.Vector3();
  const drift = new THREE.Vector3();
  let progress = 0;
  let wanted = 0;
  let pointerX = 0;
  let pointerY = 0;
  let smoothX = 0;
  let smoothY = 0;

  function setCamera(p: number, time: number) {
    const scaled = clamp01(p) * (KEYS.length - 1);
    const i = Math.min(KEYS.length - 2, Math.floor(scaled));
    const local = smooth(scaled - i);
    const a = KEYS[i];
    const b = KEYS[i + 1];

    camPos.set(
      a.p[0] + (b.p[0] - a.p[0]) * local,
      a.p[1] + (b.p[1] - a.p[1]) * local,
      a.p[2] + (b.p[2] - a.p[2]) * local,
    );
    camTarget.set(
      a.t[0] + (b.t[0] - a.t[0]) * local,
      a.t[1] + (b.t[1] - a.t[1]) * local,
      a.t[2] + (b.t[2] - a.t[2]) * local,
    );

    const driftX = reducedMotion ? 0 : Math.sin(time * 0.31) * 0.028;
    const driftY = reducedMotion ? 0 : Math.cos(time * 0.24) * 0.018;
    drift.set(smoothX * 0.14 + driftX, smoothY * 0.09 + driftY, 0);

    camera.position.copy(camPos).add(drift);
    camera.lookAt(camTarget);
    camera.fov = a.fov + (b.fov - a.fov) * local;
    camera.updateProjectionMatrix();
  }

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  if (canvas.parentElement) ro.observe(canvas.parentElement);
  resize();
  document.addEventListener("pointermove", onPointer, { passive: true });

  /* ── loop ──────────────────────────────────────────────────────── */
  const timer = new THREE.Timer();
  let raf = 0;
  let visible = true;
  let held = false;
  let ready = false;
  let lastDraw = 0;
  let workEma = 16;

  function frame(now = 0) {
    raf = requestAnimationFrame(frame);
    if (!visible || held) return;
    if (now - lastDraw < 32) return;
    lastDraw = now;

    timer.update();
    const time = timer.getElapsed();
    const dt = Math.min(timer.getDelta(), 0.1);
    const k = 1 - Math.exp(-dt * 4.5);
    const kPointer = 1 - Math.exp(-dt * 3);
    progress += (wanted - progress) * k;
    smoothX += (pointerX - smoothX) * kPointer;
    smoothY += (pointerY - smoothY) * kPointer;

    if (!reducedMotion) {
      food.rotation.y = Math.sin(time * 0.16) * 0.05;
      hero.rotation.y = progress * 0.22 + Math.sin(time * 0.09) * 0.035;
    } else {
      hero.rotation.y = 0.1;
    }

    const steamOn = 1 - clamp01((progress - 0.86) * 5);
    puffs.forEach(({ sprite, phase, speed }, i) => {
      const life = (time * speed + phase) % 1;
      sprite.position.y = 0.08 + life * 0.42;
      sprite.position.x = Math.sin(time * 0.5 + i) * 0.06;
      (sprite.material as THREE.SpriteMaterial).opacity =
        (reducedMotion ? 0.015 : 0.055) * steamOn * (1 - life) * Math.min(1, life * 4);
    });

    const flicker = reducedMotion ? 0 : Math.sin(time * 7.7) * 0.32 + Math.sin(time * 13.1) * 0.18;
    candleLight.intensity = 3.2 + flicker;
    flame.scale.set(0.6 + flicker * 0.02, 2.3 + flicker * 0.1, 0.6 + flicker * 0.02);
    glow.scale.setScalar(0.9 + flicker * 0.05);
    (glow.material as THREE.SpriteMaterial).opacity = 0.46 + flicker * 0.03;

    if (!reducedMotion) bokeh.rotation.y = Math.sin(time * 0.02) * 0.03;

    const workStart = performance.now();
    setCamera(progress, time);
    renderer.render(scene, camera);

    workEma = workEma * 0.94 + Math.min(performance.now() - workStart, 100) * 0.06;
    if (workEma > 26 && pixelRatio.value > pxFloor) {
      pixelRatio.value = Math.max(pxFloor, pixelRatio.value - 0.15);
      renderer.setPixelRatio(pixelRatio.value);
      workEma = 16;
    }

    if (!ready) {
      ready = true;
      onReady?.();
    }
  }
  raf = requestAnimationFrame(frame);

  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    },
    { rootMargin: "140px" },
  );
  io.observe(canvas);

  const onVisibility = () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) raf = requestAnimationFrame(frame);
  };
  document.addEventListener("visibilitychange", onVisibility);

  return {
    setProgress: (p: number) => {
      wanted = clamp01(p);
    },
    setHold: (on: boolean) => {
      held = on;
    },
    dispose: () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("pointermove", onPointer);
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose?.();
        const mat = mesh.material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else mat?.dispose?.();
      });
      textures.forEach((t) => t.dispose());
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };

  function onPointer(event: PointerEvent) {
    pointerX = (event.clientX / window.innerWidth) * 2 - 1;
    pointerY = -((event.clientY / window.innerHeight) * 2 - 1);
  }
}
