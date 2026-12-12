"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

/**
 * Real-time 3D meadow (three.js), not a texture:
 * - Tens of thousands of individual grass blades, bent by a travelling wind field (gusts + flutter).
 * - Cloud shadows drift across the hill with the wind.
 * - Leaves tumble and spiral through the air along the same wind.
 * - The pointer (or a finger) is raycast onto the hill and parts the blades.
 * - Toon-shaded cumulus sky; scrolling tips the camera down into the grass.
 */

const TRAIL = 6;

// ---------- shared GLSL ----------
const COMMON = /* glsl */ `
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// Hill: rises away from the camera to a crest, then drops. Mirrored in JS for the pointer ray.
float terrain(vec2 p) {
  float d = -p.y;
  float h = 6.0 * smoothstep(0.0, 85.0, d) - 10.0 * smoothstep(85.0, 130.0, d);
  h += 0.9 * sin(p.x * 0.05 + d * 0.03) * smoothstep(0.0, 50.0, d);
  h += 0.18 * sin(p.x * 0.23 + d * 0.05) * smoothstep(2.0, 25.0, d);
  return h;
}

// Soft cloud shadows sliding across the field with the wind.
float cloudShadow(vec2 p, float t, vec2 wind) {
  float n = vnoise(p * 0.03 - wind * t * 0.55 + vec2(3.0, 7.0)) * 0.7 + vnoise(p * 0.09 - wind * t * 0.35) * 0.3;
  return smoothstep(0.50, 0.70, n);
}
`;

// ---------- sky ----------
const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const SKY_FRAG = /* glsl */ `
varying vec3 vDir;
uniform float uTime;
${COMMON}

vec4 cloudCluster(vec2 p, vec2 c, float R, float seed, float t) {
  float best = -1.0;
  vec2 nrm = vec2(0.0);
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    vec2 off = vec2(hash12(vec2(fi, seed)) - 0.5, hash12(vec2(fi + 7.0, seed)) * 0.9 - 0.15) * R * vec2(1.55, 0.75);
    float r = R * (0.42 + 0.50 * hash12(vec2(fi * 3.1, seed + 2.0)));
    off += vec2(sin(t * 0.21 + fi * 1.7), cos(t * 0.17 + fi * 1.3)) * 0.006;
    vec2 q = p - (c + off);
    float d = length(q) + (vnoise(q * 18.0 + fi * 5.0) - 0.5) * 0.012;
    float f = 1.0 - d / r;
    if (f > best) { best = f; nrm = q / r; }
  }
  float flatBottom = smoothstep(c.y - R * 0.42, c.y - R * 0.30, p.y);
  float alpha = smoothstep(0.0, 0.055, best) * flatBottom;
  vec2 L = normalize(vec2(-0.55, 0.85));
  float lit = dot(nrm, L) * 0.5 + 0.5;
  lit += (p.y - c.y) * 0.5 / R * 0.25 + 0.08;
  vec3 cShade = vec3(0.68, 0.83, 0.93);
  vec3 cMid = vec3(0.92, 0.96, 0.95);
  vec3 cWhite = vec3(1.0, 1.0, 0.94);
  vec3 col = mix(cShade, cMid, smoothstep(0.30, 0.36, lit));
  col = mix(col, cWhite, smoothstep(0.54, 0.60, lit));
  return vec4(col, alpha);
}

void main() {
  vec3 d = normalize(vDir);
  float el = asin(clamp(d.y, -1.0, 1.0));
  float az = atan(d.x, -d.z);
  float t = uTime;

  float k = clamp(el / 0.95, 0.0, 1.0);
  vec3 low = vec3(0.66, 0.86, 0.93);
  vec3 high = vec3(0.08, 0.44, 0.80);
  vec3 col = mix(low, high, pow(k, 0.62));

  vec2 p = vec2(az, el);
  float drift = t * 0.004;

  vec2 c1 = vec2(0.14 + drift, 0.22);
  if (length(p - c1) < 0.40) { vec4 cl = cloudCluster(p, c1, 0.15, 1.0, t); col = mix(col, cl.rgb, cl.a); }
  vec2 c2 = vec2(0.66 + drift * 1.2, 0.17);
  if (length(p - c2) < 0.25) { vec4 cl = cloudCluster(p, c2, 0.085, 9.0, t); col = mix(col, cl.rgb, cl.a); }
  vec2 c3 = vec2(-0.40 + drift * 0.8, 0.19);
  if (length(p - c3) < 0.25) { vec4 cl = cloudCluster(p, c3, 0.08, 17.0, t); col = mix(col, cl.rgb, cl.a); }
  vec2 c4 = vec2(-0.98 + drift, 0.22);
  if (length(p - c4) < 0.30) { vec4 cl = cloudCluster(p, c4, 0.10, 25.0, t); col = mix(col, cl.rgb, cl.a); }
  vec2 c5 = vec2(1.20 + drift * 0.9, 0.20);
  if (length(p - c5) < 0.28) { vec4 cl = cloudCluster(p, c5, 0.09, 33.0, t); col = mix(col, cl.rgb, cl.a); }
  vec2 c6 = vec2(-0.05 + drift, 0.42);
  if (length(p - c6) < 0.16) { vec4 cl = cloudCluster(p, c6, 0.05, 41.0, t); col = mix(col, cl.rgb, cl.a); }

  gl_FragColor = vec4(col, 1.0);
}
`;

// ---------- ground ----------
const GROUND_VERT = /* glsl */ `
varying vec3 vWorld;
${COMMON}
void main() {
  vec3 p = position;
  p.y = terrain(p.xz);
  vWorld = p;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

const GROUND_FRAG = /* glsl */ `
varying vec3 vWorld;
uniform float uTime;
uniform vec2 uWind;
uniform vec3 uFog;
${COMMON}
void main() {
  float dist = length(vWorld - cameraPosition);
  float streak = vnoise(vWorld.xz * vec2(0.9, 0.35)) * 0.5 + vnoise(vWorld.xz * vec2(0.22, 0.09)) * 0.5;
  vec3 soil = vec3(0.07, 0.20, 0.05);
  vec3 turf = mix(vec3(0.20, 0.45, 0.10), vec3(0.42, 0.68, 0.17), streak);
  vec3 col = mix(soil, turf, smoothstep(1.5, 28.0, dist));
  col = mix(col, turf * 1.05, smoothstep(0.0, 0.4, streak) * 0.25);
  col *= mix(1.0, 0.62, cloudShadow(vWorld.xz, uTime, uWind));
  float fog = 1.0 - exp(-pow(dist * 0.0105, 1.6));
  col = mix(col, uFog, fog);
  gl_FragColor = vec4(col, 1.0);
}
`;

// ---------- blades ----------
const BLADE_VERT = /* glsl */ `
attribute vec4 aBase;  // x, z, yaw, height
attribute vec4 aVar;   // width, tint, phase, stiffness
uniform float uTime;
uniform vec2 uWind;
uniform vec2 uScale;   // width mul, height mul
uniform vec4 uTrail[${TRAIL}];
uniform vec2 uTrailV[${TRAIL}];
varying float vY;
varying float vTint;
varying float vLight;
varying float vDist;
varying float vShadow;
varying float vSide;
${COMMON}

void main() {
  vec2 b = aBase.xy;
  float yaw = aBase.z;
  float H = aBase.w * uScale.y;
  float W = aVar.x * uScale.x;
  float t = position.y;
  float ground = terrain(b);

  // Wind: a gust front travels along uWind; noise breaks it into patches.
  vec2 wd = uWind;
  vec2 sd = vec2(-wd.y, wd.x);
  float travel = dot(b, wd) * 0.22 - uTime * 1.5;
  float gust = vnoise(vec2(travel * 0.7, dot(b, sd) * 0.10 + uTime * 0.10));
  float wave = 0.5 + 0.5 * sin(travel + vnoise(b * 0.15) * 3.0);
  float strength = clamp(0.22 + 0.80 * (gust * 0.7 + wave * 0.5), 0.0, 1.25);

  float flutter = sin(uTime * (2.2 + aVar.z * 1.3) + aVar.z * 6.283 + b.x * 0.7) * 0.10;
  float t2 = t * t;
  float bendLen = (strength * 0.78 + 0.10 + flutter * strength) * H * t2 * aVar.w;
  float sway = sin(uTime * 1.7 + aVar.z * 6.283 + travel * 0.5) * 0.20 * strength * H * t2;

  // Pointer wake: blades are shoved away and flattened.
  vec2 push = vec2(0.0);
  float squash = 0.0;
  for (int i = 0; i < ${TRAIL}; i++) {
    vec4 tr = uTrail[i];
    if (tr.z < 0.01) continue;
    vec2 d = b - tr.xy;
    float r = tr.w;
    float f = exp(-dot(d, d) / (r * r)) * tr.z;
    vec2 away = d / (length(d) + 0.05);
    push += away * f * H * 1.15 + uTrailV[i] * f * H * 0.9;
    squash += f;
  }
  squash = clamp(squash, 0.0, 1.0);

  vec2 disp = wd * bendLen + sd * sway + push * t2;
  float l = length(disp) / H;
  float yy = t * H * (1.0 - 0.5 * min(1.0, l * l)) * (1.0 - 0.35 * squash * t);

  float taper = 1.0 - 0.78 * t;
  vec2 face = vec2(cos(yaw), sin(yaw));
  vec3 wp = vec3(
    b.x + face.x * position.x * W * taper + disp.x,
    ground + yy,
    b.y + face.y * position.x * W * taper + disp.y
  );

  vY = t;
  vTint = aVar.y;
  vLight = clamp(strength + 0.45 * squash, 0.0, 1.4);
  vDist = length(wp - cameraPosition);
  vShadow = cloudShadow(b, uTime, wd);
  vSide = position.x;
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}
`;

const BLADE_FRAG = /* glsl */ `
varying float vY;
varying float vTint;
varying float vLight;
varying float vDist;
varying float vShadow;
varying float vSide;
uniform vec3 uFog;
void main() {
  vec3 root = vec3(0.06, 0.19, 0.05);
  vec3 mid = mix(vec3(0.20, 0.46, 0.10), vec3(0.34, 0.60, 0.12), vTint);
  vec3 tip = mix(vec3(0.56, 0.80, 0.22), vec3(0.84, 0.90, 0.36), vTint);
  vec3 col = mix(root, mid, smoothstep(0.0, 0.45, vY));
  col = mix(col, tip, smoothstep(0.35, 1.0, vY));
  // Blades leaning with a gust catch more light.
  col *= 0.88 + 0.32 * vLight * vY;
  col += vec3(0.09, 0.11, 0.0) * vLight * vLight * vY;
  col *= mix(1.0, 0.60, vShadow);
  col *= 1.0 - 0.16 * abs(vSide);
  float fog = 1.0 - exp(-pow(vDist * 0.0105, 1.6));
  col = mix(col, uFog, fog);
  gl_FragColor = vec4(col, 1.0);
}
`;

// ---------- leaves ----------
const LEAF_VERT = /* glsl */ `
attribute vec4 aSeed;
uniform float uTime;
uniform vec2 uWind;
varying vec2 vUv;
varying float vShade;
varying float vSeed;
varying float vFade;
varying float vDist;
${COMMON}

mat3 rot(vec3 a) {
  vec3 c = cos(a);
  vec3 s = sin(a);
  mat3 rx = mat3(1.0, 0.0, 0.0, 0.0, c.x, s.x, 0.0, -s.x, c.x);
  mat3 ry = mat3(c.y, 0.0, -s.y, 0.0, 1.0, 0.0, s.y, 0.0, c.y);
  mat3 rz = mat3(c.z, s.z, 0.0, -s.z, c.z, 0.0, 0.0, 0.0, 1.0);
  return rz * ry * rx;
}

void main() {
  vec2 wd = uWind;
  vec2 sd = vec2(-wd.y, wd.x);
  float span = 34.0;
  float spd = 1.6 + aSeed.x * 2.0;
  float prog = fract(aSeed.y + uTime * spd / span);

  vec2 xz = vec2(0.0, -6.0) + wd * (prog * span - span * 0.5) + sd * ((aSeed.z - 0.5) * 16.0);
  float lift = sin(prog * 14.0 + aSeed.w * 9.0) * 0.45 + sin(uTime * 0.8 + aSeed.x * 20.0) * 0.35;
  xz += sd * sin(prog * 9.0 + aSeed.z * 12.0) * 0.8;
  float y = terrain(xz) + 0.6 + aSeed.w * 3.4 + lift;

  vec3 ang = vec3(
    uTime * (1.3 + aSeed.x * 2.4) + aSeed.y * 30.0,
    uTime * (0.9 + aSeed.z * 2.0) + aSeed.w * 20.0,
    uTime * (1.7 + aSeed.w * 1.8) + aSeed.x * 11.0
  );
  mat3 R = rot(ang);
  float size = 0.20 + 0.26 * aSeed.x;
  vec3 local = vec3(position.x, position.y, 0.0) * size;
  vec3 wp = vec3(xz.x, y, xz.y) + R * local;

  vec3 n = R * vec3(0.0, 0.0, 1.0);
  vShade = 0.50 + 0.50 * abs(dot(n, normalize(vec3(-0.4, 0.8, 0.5))));
  vUv = uv;
  vSeed = aSeed.x;
  vFade = smoothstep(0.0, 0.06, prog) * smoothstep(1.0, 0.94, prog);
  vDist = length(wp - cameraPosition);
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}
`;

const LEAF_FRAG = /* glsl */ `
varying vec2 vUv;
varying float vShade;
varying float vSeed;
varying float vFade;
varying float vDist;
uniform vec3 uFog;
void main() {
  float l = vUv.x;
  float s = (vUv.y - 0.5) * 2.0;
  float hw = pow(max(sin(3.14159 * l), 0.0), 0.7) * 0.85 * (1.0 - 0.25 * l);
  float a = smoothstep(hw, hw - 0.10, abs(s));
  if (a < 0.5 || vFade < 0.35) discard;

  vec3 green = vec3(0.30, 0.58, 0.13);
  vec3 dark = vec3(0.14, 0.40, 0.10);
  vec3 gold = vec3(0.86, 0.74, 0.22);
  vec3 col = vSeed < 0.55 ? mix(dark, green, vSeed * 1.8) : mix(green, gold, (vSeed - 0.55) * 2.2);
  float rib = smoothstep(0.07, 0.0, abs(s));
  float vein = smoothstep(0.55, 0.9, abs(sin((l * 9.0 - abs(s) * 3.5) * 3.14159))) * 0.12;
  col = mix(col, col * 0.62, rib) - vein * col;
  col *= vShade;
  float fog = 1.0 - exp(-pow(vDist * 0.0105, 1.6));
  col = mix(col, uFog, fog);
  gl_FragColor = vec4(col, 1.0);
}
`;

// ---------- JS helpers ----------
const sstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Must match terrain() in GLSL.
const terrainJS = (x: number, z: number) => {
  const d = -z;
  let h = 6 * sstep(0, 85, d) - 10 * sstep(85, 130, d);
  h += 0.9 * Math.sin(x * 0.05 + d * 0.03) * sstep(0, 50, d);
  h += 0.18 * Math.sin(x * 0.23 + d * 0.05) * sstep(2, 25, d);
  return h;
};

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function GrassField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const motionRef = useRef(true);
  const [motionOn, setMotionOn] = useState(true);

  // Remembered choice only; the background animates by default, whatever the OS motion setting says.
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        if (localStorage.getItem("grass-motion") === "off") {
          motionRef.current = false;
          setMotionOn(false);
        }
      } catch {
        /* storage unavailable */
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const toggleMotion = () => {
    const next = !motionOn;
    motionRef.current = next;
    setMotionOn(next);
    try {
      localStorage.setItem("grass-motion", next ? "on" : "off");
    } catch {
      /* storage unavailable */
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;
    let cleanup: () => void = () => {};

    (async () => {
      const THREE = await import("three");
      if (disposed) return;

      const mobile = window.innerWidth < 760 || window.matchMedia("(pointer: coarse)").matches;

      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
      } catch {
        return; // CSS fallback stays visible
      }

      let dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      renderer.setPixelRatio(dpr);
      renderer.setClearColor(0xa9d9ee);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 700);

      const fog = new THREE.Color(0.60, 0.80, 0.74);
      const windDir = new THREE.Vector2(1.0, -0.28).normalize();
      const trailPos = Array.from({ length: TRAIL }, () => new THREE.Vector4(0, 0, 0, 2));
      const trailVel = Array.from({ length: TRAIL }, () => new THREE.Vector2());
      const shared = {
        uTime: { value: 0 },
        uWind: { value: windDir },
        uFog: { value: fog },
        uTrail: { value: trailPos },
        uTrailV: { value: trailVel },
      };

      const disposables: { dispose: () => void }[] = [];

      // ---- sky ----
      const skyGeo = new THREE.SphereGeometry(500, 32, 16);
      const skyMat = new THREE.ShaderMaterial({
        vertexShader: SKY_VERT,
        fragmentShader: SKY_FRAG,
        uniforms: { uTime: shared.uTime },
        side: THREE.BackSide,
        depthWrite: false,
        depthTest: false,
      });
      const sky = new THREE.Mesh(skyGeo, skyMat);
      sky.renderOrder = -10;
      sky.frustumCulled = false;
      scene.add(sky);
      disposables.push(skyGeo, skyMat);

      // ---- ground ----
      const groundGeo = new THREE.PlaneGeometry(400, 170, 200, 120);
      groundGeo.rotateX(-Math.PI / 2);
      groundGeo.translate(0, 0, -62);
      const groundMat = new THREE.ShaderMaterial({
        vertexShader: GROUND_VERT,
        fragmentShader: GROUND_FRAG,
        uniforms: { uTime: shared.uTime, uWind: shared.uWind, uFog: shared.uFog },
      });
      const ground = new THREE.Mesh(groundGeo, groundMat);
      ground.frustumCulled = false;
      scene.add(ground);
      disposables.push(groundGeo, groundMat);

      // ---- blades ----
      const bladeBase = new THREE.BufferGeometry();
      const verts: number[] = [];
      const levels = 4;
      for (let i = 0; i < levels; i++) {
        const y = i / levels;
        verts.push(-1, y, 0, 1, y, 0);
      }
      verts.push(0, 1, 0);
      const idx: number[] = [];
      for (let i = 0; i < levels - 1; i++) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
      }
      idx.push((levels - 1) * 2, (levels - 1) * 2 + 1, levels * 2);
      bladeBase.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
      bladeBase.setIndex(idx);
      disposables.push(bladeBase);

      const q0 = mobile ? 0.5 : 1;
      type Zone = {
        n: number;
        x: [number, number];
        z: [number, number];
        h: [number, number];
        w: [number, number];
        scale: [number, number];
        seed: number;
      };
      const zones: Zone[] = [
        { n: 34000, x: [-9, 9], z: [-12, 5], h: [0.5, 1.0], w: [0.07, 0.115], scale: [1, 1], seed: 1 },
        { n: 17000, x: [-24, 24], z: [-46, -11], h: [0.8, 1.4], w: [0.16, 0.25], scale: [1, 1], seed: 2 },
        { n: 8000, x: [-70, 70], z: [-88, -40], h: [1.3, 2.1], w: [0.34, 0.52], scale: [1, 1], seed: 3 },
      ];

      const bladeGeos: { geo: import("three").InstancedBufferGeometry; max: number }[] = [];
      for (const zone of zones) {
        const n = Math.floor(zone.n * q0);
        const geo = new THREE.InstancedBufferGeometry();
        geo.index = bladeBase.index;
        geo.setAttribute("position", bladeBase.getAttribute("position"));
        const base = new Float32Array(n * 4);
        const vari = new Float32Array(n * 4);
        const rand = rng(zone.seed * 7919);
        for (let i = 0; i < n; i++) {
          base[i * 4] = zone.x[0] + rand() * (zone.x[1] - zone.x[0]);
          base[i * 4 + 1] = zone.z[0] + rand() * (zone.z[1] - zone.z[0]);
          base[i * 4 + 2] = rand() * Math.PI;
          base[i * 4 + 3] = zone.h[0] + rand() * (zone.h[1] - zone.h[0]);
          vari[i * 4] = zone.w[0] + rand() * (zone.w[1] - zone.w[0]);
          vari[i * 4 + 1] = rand();
          vari[i * 4 + 2] = rand();
          vari[i * 4 + 3] = 0.65 + rand() * 0.7;
        }
        geo.setAttribute("aBase", new THREE.InstancedBufferAttribute(base, 4));
        geo.setAttribute("aVar", new THREE.InstancedBufferAttribute(vari, 4));
        geo.instanceCount = n;
        const mat = new THREE.ShaderMaterial({
          vertexShader: BLADE_VERT,
          fragmentShader: BLADE_FRAG,
          uniforms: {
            uTime: shared.uTime,
            uWind: shared.uWind,
            uFog: shared.uFog,
            uTrail: shared.uTrail,
            uTrailV: shared.uTrailV,
            uScale: { value: new THREE.Vector2(zone.scale[0], zone.scale[1]) },
          },
          side: THREE.DoubleSide,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.frustumCulled = false;
        scene.add(mesh);
        bladeGeos.push({ geo, max: n });
        disposables.push(geo, mat);
      }

      // ---- leaves ----
      const leafCount = mobile ? 26 : 64;
      const leafGeo = new THREE.InstancedBufferGeometry();
      const quad = new THREE.PlaneGeometry(1, 0.55);
      leafGeo.index = quad.index;
      leafGeo.setAttribute("position", quad.getAttribute("position"));
      leafGeo.setAttribute("uv", quad.getAttribute("uv"));
      const seeds = new Float32Array(leafCount * 4);
      const lr = rng(424242);
      for (let i = 0; i < seeds.length; i++) seeds[i] = lr();
      leafGeo.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds, 4));
      leafGeo.instanceCount = leafCount;
      const leafMat = new THREE.ShaderMaterial({
        vertexShader: LEAF_VERT,
        fragmentShader: LEAF_FRAG,
        uniforms: { uTime: shared.uTime, uWind: shared.uWind, uFog: shared.uFog },
        side: THREE.DoubleSide,
      });
      const leaves = new THREE.Mesh(leafGeo, leafMat);
      leaves.frustumCulled = false;
      scene.add(leaves);
      disposables.push(leafGeo, quad, leafMat);

      // ---- sizing ----
      const resize = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();

      // ---- pointer ----
      const ndc = new THREE.Vector2(2, 2);
      const ndcSmooth = new THREE.Vector2(0, 0);
      const ray = new THREE.Raycaster();
      const smoothHit = new THREE.Vector2();
      const prevHit = new THREE.Vector2();
      let haveHit = false;
      let lastMove = -1e9;
      let shiftTick = 0;

      const onPointer = (e: PointerEvent) => {
        ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
        lastMove = performance.now();
      };

      const pickGround = (): { x: number; z: number; dist: number } | null => {
        ray.setFromCamera(ndc, camera);
        const o = ray.ray.origin;
        const d = ray.ray.direction;
        let prevT = 0.3;
        for (let t = 0.6; t < 110; t += t < 20 ? 0.5 : 1.5) {
          const x = o.x + d.x * t;
          const z = o.z + d.z * t;
          if (o.y + d.y * t < terrainJS(x, z)) {
            let lo = prevT;
            let hi = t;
            for (let k = 0; k < 6; k++) {
              const mid = (lo + hi) / 2;
              if (o.y + d.y * mid < terrainJS(o.x + d.x * mid, o.z + d.z * mid)) hi = mid;
              else lo = mid;
            }
            return { x: o.x + d.x * hi, z: o.z + d.z * hi, dist: hi };
          }
          prevT = t;
        }
        return null;
      };

      // ---- loop ----
      const start = performance.now();
      let last = start;
      let raf = 0;
      let scrollSmooth = 0;
      let simTime = 0;
      let frames = 0;
      let accum = 0;
      let quality = mobile ? 0.7 : 0.55; // start light, ramp up if the device keeps up
      let canGrow = true;
      let lastKey = "";

      const applyQuality = () => {
        for (const g of bladeGeos) g.geo.instanceCount = Math.floor(g.max * quality);
      };
      applyQuality();

      const render = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const on = motionRef.current;
        if (on) simTime += dt;
        shared.uTime.value = simTime;

        // Scrolling tips the camera down into the grass.
        const scrollTarget = Math.min(1, window.scrollY / (window.innerHeight * 1.25));
        scrollSmooth += (scrollTarget - scrollSmooth) * 0.12;
        const s = scrollSmooth * scrollSmooth * (3 - 2 * scrollSmooth);

        ndcSmooth.x += ((ndc.x > 1.5 ? 0 : ndc.x) - ndcSmooth.x) * 0.04;
        ndcSmooth.y += ((ndc.y > 1.5 ? 0 : ndc.y) - ndcSmooth.y) * 0.04;
        camera.position.set(ndcSmooth.x * 0.35, 1.7 + s * 1.2 + ndcSmooth.y * 0.05, 3.0 - s * 2.2);
        camera.rotation.set(0.085 - s * 1.12, -ndcSmooth.x * 0.035, 0, "YXZ");
        camera.updateMatrixWorld();
        sky.position.copy(camera.position);

        if (on) {
          const idle = now - lastMove;
          const presence = idle < 1800 ? 1 : Math.max(0, 1 - (idle - 1800) / 2500);
          const hit = presence > 0 && ndc.x < 1.5 ? pickGround() : null;

          shiftTick += 1;
          if (shiftTick >= 3) {
            shiftTick = 0;
            for (let i = TRAIL - 1; i > 0; i--) {
              trailPos[i].set(trailPos[i - 1].x, trailPos[i - 1].y, trailPos[i - 1].z * 0.8, trailPos[i - 1].w);
              trailVel[i].copy(trailVel[i - 1]).multiplyScalar(0.85);
            }
          }

          if (hit) {
            if (!haveHit) {
              smoothHit.set(hit.x, hit.z);
              prevHit.copy(smoothHit);
              haveHit = true;
            }
            prevHit.copy(smoothHit);
            smoothHit.x += (hit.x - smoothHit.x) * 0.25;
            smoothHit.y += (hit.z - smoothHit.y) * 0.25;
            const r = 1.2 + hit.dist * 0.11;
            const vx = Math.max(-1.5, Math.min(1.5, (smoothHit.x - prevHit.x) * 5 / Math.max(0.6, r * 0.5)));
            const vz = Math.max(-1.5, Math.min(1.5, (smoothHit.y - prevHit.y) * 5 / Math.max(0.6, r * 0.5)));
            const speed = Math.min(1, Math.hypot(vx, vz));
            trailPos[0].set(smoothHit.x, smoothHit.y, presence * (0.8 + 0.7 * speed), r);
            trailVel[0].set(vx, vz);
          } else {
            haveHit = false;
            trailPos[0].z *= 0.85;
          }
        } else {
          for (const t of trailPos) t.z *= 0.8;
        }

        // Paused: only redraw when the camera actually moved (scroll / parallax).
        const key = `${on}|${scrollSmooth.toFixed(4)}|${ndcSmooth.x.toFixed(3)}|${ndcSmooth.y.toFixed(3)}`;
        if (on || key !== lastKey) {
          renderer.render(scene, camera);
          lastKey = key;
        }

        // Auto-tune to this device: thin the field when slow, fill it in while there is headroom.
        if (on) {
          frames += 1;
          accum += dt;
          if (frames === 45) {
            const avg = (accum / frames) * 1000;
            if (avg > 24) {
              canGrow = false;
              if (quality > 0.25) {
                quality = Math.max(0.25, quality * 0.72);
                applyQuality();
              } else if (dpr > 0.75) {
                dpr -= 0.25;
                renderer.setPixelRatio(dpr);
                resize();
              }
            } else if (avg < 18.5 && canGrow && quality < 1) {
              quality = Math.min(1, quality * 1.3);
              applyQuality();
            }
            frames = 0;
            accum = 0;
          }
        }

        raf = requestAnimationFrame(render);
      };

      window.addEventListener("resize", resize);
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("pointerdown", onPointer, { passive: true });
      raf = requestAnimationFrame(render);

      cleanup = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", resize);
        window.removeEventListener("pointermove", onPointer);
        window.removeEventListener("pointerdown", onPointer);
        disposables.forEach((d) => d.dispose());
        renderer.dispose();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} aria-hidden className="grass-canvas" />
      <button
        type="button"
        onClick={toggleMotion}
        aria-pressed={!motionOn}
        aria-label={motionOn ? "Pause background motion" : "Play background motion"}
        title={motionOn ? "Pause background motion" : "Play background motion"}
        className="btn-secondary fixed bottom-4 right-4 z-40 h-10 w-10 rounded-full"
        style={{ padding: 0 }}
      >
        {motionOn ? <Pause size={16} /> : <Play size={16} />}
      </button>
    </>
  );
}
