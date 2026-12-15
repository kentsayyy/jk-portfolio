"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Pause, Play } from "lucide-react";

/**
 * Real-time 3D meadow (three.js), not a texture:
 * - Tens of thousands of individual grass blades, bent by a travelling wind field (gusts + flutter).
 * - Cloud shadows drift across the hill with the wind.
 * - Leaves tumble and spiral through the air along the same wind.
 * - The pointer (or a finger) is raycast onto the hill and parts the blades.
 * - Vanta-style fbm clouds (baked low-res) with a pointer-driven sun; scrolling tips the camera down into the grass.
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
// Clouds follow the Vanta.js "clouds" effect (fbm + ridged noise, after drift's 2D clouds).
// They are baked into a small render target in (azimuth, elevation) space at ~24fps and then
// sampled by the sky dome, so the expensive noise never runs per screen pixel.
const AZ0 = -1.1;
const AZ1 = 1.1;
const EL0 = -0.15;
const EL1 = 0.8;
const MAP = `
const float AZ0 = ${AZ0.toFixed(3)};
const float AZ1 = ${AZ1.toFixed(3)};
const float EL0 = ${EL0.toFixed(3)};
const float EL1 = ${EL1.toFixed(3)};
`;

const BAKE_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const BAKE_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uT;
uniform vec3 uSky;
uniform vec3 uCloud;
uniform vec3 uShadow;
${MAP}
const mat2 M = mat2(1.6, 1.2, -1.2, 1.6);

vec2 hash22(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}
float snoise(vec2 p) {
  const float K1 = 0.366025404;
  const float K2 = 0.211324865;
  vec2 i = floor(p + (p.x + p.y) * K1);
  vec2 a = p - i + (i.x + i.y) * K2;
  vec2 o = (a.x > a.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec2 b = a - o + K2;
  vec2 c = a - 1.0 + 2.0 * K2;
  vec3 h = max(0.5 - vec3(dot(a, a), dot(b, b), dot(c, c)), 0.0);
  vec3 n = h * h * h * h * vec3(dot(a, hash22(i)), dot(b, hash22(i + o)), dot(c, hash22(i + 1.0)));
  return dot(n, vec3(70.0));
}
float fbm(vec2 n) {
  float total = 0.0;
  float amp = 0.1;
  for (int i = 0; i < 6; i++) { total += snoise(n) * amp; n = M * n; amp *= 0.4; }
  return total;
}

void main() {
  float az = mix(AZ0, AZ1, vUv.x);
  float el = mix(EL0, EL1, vUv.y);
  vec2 p = vec2(az, el) / 0.6 + vec2(1.8, 0.0);

  const float scale = 1.1;
  float time = uT * 0.04;
  float q = fbm(p * scale * 0.5);

  // ridged noise: the shape
  float r = 0.0;
  vec2 uv = p * scale - (q - time);
  float w = 0.8;
  for (int i = 0; i < 6; i++) { r += abs(w * snoise(uv)); uv = M * uv + time; w *= 0.7; }

  // plain noise: the body
  float f = 0.0;
  uv = p * scale - (q - time);
  w = 0.7;
  for (int i = 0; i < 6; i++) { f += w * snoise(uv); uv = M * uv + time; w *= 0.6; }
  f *= r + f;

  // shading
  float c = 0.0;
  float t2 = uT * 0.08;
  uv = p * scale * 2.0 - (q - t2);
  w = 0.4;
  for (int i = 0; i < 5; i++) { c += w * snoise(uv); uv = M * uv + t2; w *= 0.6; }
  float c1 = 0.0;
  float t3 = uT * 0.12;
  uv = p * scale * 3.0 - (q - t3);
  w = 0.4;
  for (int i = 0; i < 5; i++) { c1 += abs(w * snoise(uv)); uv = M * uv + t3; w *= 0.6; }
  c += c1;

  float k = clamp(el / 0.7, 0.0, 1.0);
  vec3 sky = mix(mix(uSky, vec3(1.0), 0.30), uSky * 0.92, pow(k, 0.7));

  f = -0.05 + 8.0 * f * r;
  float cover = clamp(f + c, 0.0, 1.0);
  float shade = clamp(0.78 + 1.2 * c, 0.0, 1.0);
  vec3 body = mix(uShadow, uCloud, smoothstep(0.15, 0.65, shade));
  body = mix(body, vec3(1.0, 0.98, 0.94), smoothstep(0.7, 1.0, shade) * 0.35);

  gl_FragColor = vec4(mix(sky, body, cover), cover);
}
`;

const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const SKY_FRAG = /* glsl */ `
varying vec3 vDir;
uniform sampler2D uClouds;
uniform vec2 uSun;
uniform vec3 uSunColor;
uniform vec3 uGlare;
uniform vec3 uSunlight;
${MAP}
void main() {
  vec3 d = normalize(vDir);
  float el = asin(clamp(d.y, -1.0, 1.0));
  float az = atan(d.x, -d.z);
  vec2 uv = vec2((az - AZ0) / (AZ1 - AZ0), (el - EL0) / (EL1 - EL0));
  vec4 tex = texture2D(uClouds, clamp(uv, 0.001, 0.999));
  vec3 col = tex.rgb;
  float mask = tex.a;

  vec2 dd = vec2((az - uSun.x) * cos(el), el - uSun.y);
  float dist = length(dd);
  float halo = exp(-dist * dist / 0.09);
  float core = exp(-dist * dist / 0.006);
  float disc = smoothstep(0.034, 0.012, dist);

  col = mix(col, uSunlight, halo * mask * 0.45);
  col = mix(col, uGlare, halo * (1.0 - mask) * 0.40);
  col = 1.0 - (1.0 - col) * (1.0 - uGlare * core * 0.55);
  col = mix(col, vec3(1.0, 0.86, 0.6), disc * (1.0 - mask * 0.8));

  col = mix(col, vec3(0.78, 0.90, 0.92), smoothstep(0.10, -0.03, el) * 0.85);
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
  vec3 soil = vec3(0.04, 0.08, 0.03);
  vec3 turf = mix(vec3(0.10, 0.21, 0.05), vec3(0.19, 0.31, 0.08), streak);
  vec3 col = mix(soil, turf, smoothstep(1.5, 28.0, dist));
  col = mix(col, turf * 1.05, smoothstep(0.0, 0.4, streak) * 0.25);
  col *= mix(1.0, 0.76, cloudShadow(vWorld.xz, uTime, uWind));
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
varying vec2 vFace;
varying vec3 vWp;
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
  float travel = dot(b, wd) * 0.22 - uTime * 1.1;
  float gust = vnoise(vec2(travel * 0.7, dot(b, sd) * 0.10 + uTime * 0.10));
  float wave = 0.5 + 0.5 * sin(travel + vnoise(b * 0.15) * 3.0);
  float strength = clamp(0.20 + 0.60 * (gust * 0.7 + wave * 0.5), 0.0, 1.1);

  float flutter = sin(uTime * (2.2 + aVar.z * 1.3) + aVar.z * 6.283 + b.x * 0.7) * 0.055;
  float t2 = t * t;
  float bendLen = (strength * 0.5 + 0.08 + flutter * strength) * H * t2 * aVar.w;
  float sway = sin(uTime * 1.7 + aVar.z * 6.283 + travel * 0.5) * 0.11 * strength * H * t2;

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
    push += away * f * H * 0.85 + uTrailV[i] * f * H * 0.6;
    squash += f;
  }
  squash = clamp(squash, 0.0, 1.0);

  // Each blade rests with its own droop direction instead of standing ramrod straight.
  float leanA = aVar.z * 6.2831 + aBase.z;
  vec2 lean = vec2(cos(leanA), sin(leanA)) * (0.10 + 0.22 * aVar.y) * H * t2;

  vec2 disp = wd * bendLen + sd * sway + lean + push * t2;
  float l = length(disp) / H;
  float yy = t * H * (1.0 - 0.5 * min(1.0, l * l)) * (1.0 - 0.35 * squash * t);

  float taper = 1.0 - 0.9 * pow(t, 1.5);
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
  vFace = face;
  vWp = wp;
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
varying vec2 vFace;
varying vec3 vWp;
uniform vec3 uFog;
void main() {
  // Natural meadow palette: deep olive roots, muted greens, a few straw-dry tips.
  float dry = smoothstep(0.80, 0.98, fract(vTint * 7.31));
  vec3 root = vec3(0.04, 0.09, 0.03);
  vec3 mid = mix(vec3(0.13, 0.27, 0.06), vec3(0.20, 0.35, 0.08), vTint);
  vec3 tip = mix(vec3(0.30, 0.46, 0.11), vec3(0.46, 0.55, 0.18), vTint);
  vec3 straw = vec3(0.58, 0.52, 0.26);
  vec3 base = mix(root, mid, smoothstep(0.0, 0.5, vY));
  base = mix(base, tip, smoothstep(0.4, 1.0, vY));
  base = mix(base, straw, dry * smoothstep(0.3, 1.0, vY) * 0.7);

  // Sun sits low in front of the camera: blades are mostly backlit.
  vec3 V = normalize(cameraPosition - vWp);
  vec3 L = normalize(vec3(0.33, 0.30, -0.85));
  vec3 n = vec3(-vFace.y, 0.0, vFace.x);
  n *= sign(dot(n, V) + 1e-4);
  n = normalize(n + vec3(0.0, 0.55, 0.0));
  float diff = dot(n, L) * 0.5 + 0.5;
  float ao = mix(0.30, 1.0, smoothstep(0.0, 0.6, vY));

  vec3 col = base * (vec3(0.50, 0.60, 0.62) + vec3(1.0, 0.84, 0.62) * diff * 0.75) * ao * 1.25;

  // Light shining through thin blade tips, stronger when a gust lays them over.
  float back = pow(clamp(dot(-V, L), 0.0, 1.0), 2.0) * smoothstep(0.25, 1.0, vY) * (0.55 + 0.45 * clamp(vLight, 0.0, 1.0));
  col += vec3(0.30, 0.34, 0.05) * back * base.g * 1.6;

  vec3 H = normalize(L + V);
  col += vec3(1.0, 0.92, 0.72) * pow(max(dot(n, H), 0.0), 24.0) * 0.10 * vY;

  col *= 1.0 - 0.22 * smoothstep(0.0, 0.9, abs(vSide));
  col *= mix(1.0, 0.74, vShadow);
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
  float size = 0.14 + 0.16 * aSeed.x;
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

  vec3 green = vec3(0.24, 0.42, 0.10);
  vec3 dark = vec3(0.12, 0.28, 0.08);
  vec3 gold = vec3(0.62, 0.50, 0.18);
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

  // Only the homepage gets the living field. Project pages hold a still frame so the demos stay readable.
  const isHome = usePathname() === "/";
  const calmRef = useRef(!isHome);
  useEffect(() => {
    calmRef.current = !isHome;
  }, [isHome]);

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

      const fog = new THREE.Color(0.66, 0.79, 0.80);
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

      // ---- sky (Vanta clouds palette) ----
      const hex = (h: number) => new THREE.Vector3(((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255);
      const cw = mobile ? 384 : 512;
      const cloudRT = new THREE.WebGLRenderTarget(cw, cw / 2, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        depthBuffer: false,
      });
      const bakeU = {
        uT: { value: 0 },
        uSky: { value: hex(0x68b8d7) },
        uCloud: { value: hex(0xadc1de) },
        uShadow: { value: hex(0x183850) },
      };
      const bakeGeo = new THREE.PlaneGeometry(2, 2);
      const bakeMat = new THREE.ShaderMaterial({
        vertexShader: BAKE_VERT,
        fragmentShader: BAKE_FRAG,
        uniforms: bakeU,
        depthTest: false,
        depthWrite: false,
      });
      const bakeMesh = new THREE.Mesh(bakeGeo, bakeMat);
      bakeMesh.frustumCulled = false;
      const bakeScene = new THREE.Scene();
      bakeScene.add(bakeMesh);
      const bakeCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      disposables.push(cloudRT, bakeGeo, bakeMat);

      const sunPos = { value: new THREE.Vector2(0.35, 0.3) };
      const skyGeo = new THREE.SphereGeometry(500, 32, 16);
      const skyMat = new THREE.ShaderMaterial({
        vertexShader: SKY_VERT,
        fragmentShader: SKY_FRAG,
        uniforms: {
          uClouds: { value: cloudRT.texture },
          uSun: sunPos,
          uSunColor: { value: hex(0xff9919) },
          uGlare: { value: hex(0xff6633) },
          uSunlight: { value: hex(0xff9933) },
        },
        side: THREE.BackSide,
        depthWrite: false,
        depthTest: false,
      });
      const sky = new THREE.Mesh(skyGeo, skyMat);
      sky.renderOrder = -10;
      sky.frustumCulled = false;
      scene.add(sky);
      disposables.push(skyGeo, skyMat);

      let lastBake = -1e9;
      let cloudInterval = 1000 / 24;
      const bakeClouds = (now: number) => {
        bakeU.uT.value = shared.uTime.value;
        renderer.setRenderTarget(cloudRT);
        renderer.render(bakeScene, bakeCam);
        renderer.setRenderTarget(null);
        lastBake = now;
      };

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
      const levels = 5;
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
        { n: 40000, x: [-9, 9], z: [-12, 5], h: [0.5, 1.0], w: [0.05, 0.085], scale: [1, 1], seed: 1 },
        { n: 20000, x: [-24, 24], z: [-46, -11], h: [0.8, 1.4], w: [0.12, 0.19], scale: [1, 1], seed: 2 },
        { n: 9000, x: [-70, 70], z: [-88, -40], h: [1.3, 2.1], w: [0.26, 0.40], scale: [1, 1], seed: 3 },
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
      const leafCount = mobile ? 14 : 30;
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
        const calm = calmRef.current;
        const on = motionRef.current && !calm;
        if (on) simTime += dt;
        shared.uTime.value = simTime;

        // Scrolling tips the camera down into the grass.
        const scrollTarget = calm ? 0 : Math.min(1, window.scrollY / (window.innerHeight * 1.25));
        scrollSmooth += (scrollTarget - scrollSmooth) * 0.12;
        const s = scrollSmooth * scrollSmooth * (3 - 2 * scrollSmooth);

        ndcSmooth.x += ((calm || ndc.x > 1.5 ? 0 : ndc.x) - ndcSmooth.x) * 0.04;
        ndcSmooth.y += ((calm || ndc.y > 1.5 ? 0 : ndc.y) - ndcSmooth.y) * 0.04;
        camera.position.set(ndcSmooth.x * 0.35, 1.7 + s * 1.2 + ndcSmooth.y * 0.05, 3.0 - s * 2.2);
        camera.rotation.set(0.085 - s * 1.12, -ndcSmooth.x * 0.035, 0, "YXZ");
        camera.updateMatrixWorld();
        sky.position.copy(camera.position);
        sunPos.value.set(0.35 + ndcSmooth.x * 0.3, 0.3 + ndcSmooth.y * 0.12);
        if (now - lastBake > (on ? cloudInterval : 1e9) || lastBake < 0) bakeClouds(now);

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
              cloudInterval = Math.min(90, cloudInterval * 1.5);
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
      {isHome && (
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
      )}
    </>
  );
}
