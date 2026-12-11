"use client";

import { useEffect, useRef } from "react";

/**
 * Full-screen painted meadow, drawn in one WebGL fragment shader:
 * - Sky with slowly billowing toon-shaded cumulus clouds.
 * - A tilted grassy hill in perspective. Wind rolls visible waves of light across it,
 *   blades fan and flutter, and the ridge line itself ripples.
 * - The pointer (or a finger) parts the grass: swirl, push and a brighter wake.
 * - Scrolling tips the camera down so the horizon leaves and the page sits on grass.
 */

const TRAIL = 8;

const VERT = `
attribute vec2 aPos;

void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 uRes;
uniform float uTime;
uniform float uScroll;
uniform vec4 uTrail[${TRAIL}];
uniform vec2 uTrailV[${TRAIL}];

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + 11.7;
    a *= 0.5;
  }
  return v;
}

/* ---------- clouds ---------- */

// A cumulus built from overlapping round billows, each lit toward the sun like a toon cloud.
vec4 cloudCluster(vec2 p, vec2 c, float R, float seed, float t) {
  float best = -1.0;
  vec2 nrm = vec2(0.0);
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    vec2 off = vec2(hash(vec2(fi, seed)) - 0.5, hash(vec2(fi + 7.0, seed)) * 0.9 - 0.15) * R * vec2(1.55, 0.75);
    float r = R * (0.42 + 0.50 * hash(vec2(fi * 3.1, seed + 2.0)));
    off += vec2(sin(t * 0.21 + fi * 1.7), cos(t * 0.17 + fi * 1.3)) * 0.006;
    vec2 q = p - (c + off);
    float d = length(q) + (vnoise(q * 18.0 + fi * 5.0) - 0.5) * 0.012;
    float f = 1.0 - d / r;
    if (f > best) {
      best = f;
      nrm = q / r;
    }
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

vec3 skyColor(vec2 uv, vec2 sp, float h, float aspect, float t) {
  float k = clamp((uv.y - h) / max(0.15, 1.0 - h), 0.0, 1.0);
  vec3 low = vec3(0.52, 0.80, 0.93);
  vec3 high = vec3(0.10, 0.45, 0.76);
  vec3 col = mix(low, high, pow(k, 0.7));

  vec2 c1 = vec2(aspect * 0.55 + sin(t * 0.05) * 0.03, 0.60);
  if (length(sp - c1) < 0.55) {
    vec4 cl = cloudCluster(sp, c1, 0.22, 1.0, t);
    col = mix(col, cl.rgb, cl.a);
  }
  vec2 c2 = vec2(aspect * 0.90 + sin(t * 0.04 + 2.0) * 0.03, 0.62);
  if (length(sp - c2) < 0.30) {
    vec4 cl = cloudCluster(sp, c2, 0.11, 9.0, t);
    col = mix(col, cl.rgb, cl.a);
  }
  vec2 c3 = vec2(aspect * 0.14 + sin(t * 0.03) * 0.03, 0.60);
  if (length(sp - c3) < 0.26) {
    vec4 cl = cloudCluster(sp, c3, 0.08, 17.0, t);
    col = mix(col, cl.rgb, cl.a);
  }
  return col;
}

/* ---------- grass ---------- */

vec3 grassColor(vec2 uv, vec2 sp, float dy, float aspect, float t) {
  // Perspective ground plane. Past dy=0.62 (page scrolled onto the grass) it continues linearly
  // instead of zooming in, so the blade scale stays the same all the way down the page.
  float z = 1.0 / (min(dy, 0.62) * 2.4 + 0.16);
  vec2 w = vec2((uv.x - 0.5) * aspect * z * 2.2, z * 1.2 - max(dy - 0.62, 0.0) * 1.05);

  // Wind: a gust band rolls across the hill.
  float gust = vnoise(vec2(w.x * 0.35 - t * 0.35, w.y * 0.5 + t * 0.05));
  float wave = 0.5 + 0.5 * sin(dot(w, vec2(1.0, 0.22)) * 1.3 - t * 1.8 + fbm(w * 0.4) * 3.0);
  float sway = sin(t * 1.1 + dot(w, vec2(1.0, 0.4)) * 1.3 + gust * 3.0) * (0.18 + 0.30 * gust);

  float ang = 1.15 + (fbm(w * 0.25 + vec2(0.0, t * 0.012)) - 0.5) * 1.6 + sway + (wave - 0.5) * 1.3;
  vec2 v = vec2(cos(ang), sin(ang));

  // Pointer wake (screen space).
  vec2 disp = vec2(0.0);
  float lift = 0.0;
  for (int i = 0; i < ${TRAIL}; i++) {
    vec4 tr = uTrail[i];
    vec2 d = sp - tr.xy;
    float r2 = dot(d, d);
    float f = exp(-r2 * 16.0) * tr.z;
    vec2 away = d / (sqrt(r2) + 0.03);
    vec2 tangent = vec2(-away.y, away.x);
    v += tangent * f * 3.0 + away * f * 1.1 + uTrailV[i] * f * 1.8;
    disp += uTrailV[i] * f * 0.35 + away * f * 0.10;
    lift += f;
  }
  lift = clamp(lift, 0.0, 1.0);

  vec2 dir = normalize(v);
  vec2 perp = vec2(-dir.y, dir.x);
  vec2 pw = w + disp * z * 1.2;
  // Each blade flutters at its own phase.
  pw += perp * sin(dot(pw, dir) * 6.0 + t * 2.6) * 0.03 * (0.4 + wave + lift);

  float broad = 0.0;
  float fine = 0.0;
  for (int i = -4; i <= 4; i++) {
    float fi = float(i);
    broad += vnoise((pw + dir * fi * 0.10) * 6.5);
    fine += vnoise((pw + dir * fi * 0.034) * 19.0 + 31.4);
  }
  broad = clamp((broad / 9.0 - 0.5) * 2.8 + 0.5, 0.0, 1.0);
  fine = clamp((fine / 9.0 - 0.5) * 3.8 + 0.5, 0.0, 1.0);

  float patch = fbm(w * 0.28 + 7.0);
  float tone = broad * 0.46 + fine * 0.30 + patch * 0.42 - 0.12;
  float near = smoothstep(0.0, 0.22, dy);
  tone = mix(0.50, tone, 0.35 + 0.65 * near);
  tone += (wave - 0.5) * 0.20 * (0.4 + 0.6 * near) + lift * 0.12;
  // Soft posterize: reads like gouache patches rather than a smooth gradient.
  float q = floor(tone * 6.0) / 6.0;
  tone = q + smoothstep(0.30, 0.70, fract(tone * 6.0)) / 6.0;

  vec3 c1 = vec3(0.24, 0.50, 0.16);
  vec3 c2 = vec3(0.42, 0.70, 0.18);
  vec3 c3 = vec3(0.68, 0.84, 0.28);
  vec3 c4 = vec3(0.90, 0.94, 0.48);

  vec3 col = mix(c1, c2, smoothstep(0.18, 0.50, tone));
  col = mix(col, c3, smoothstep(0.48, 0.74, tone));
  col = mix(col, c4, smoothstep(0.76, 1.00, tone) * 0.8);
  col += vec3(0.10, 0.12, 0.02) * lift;

  // Aerial haze toward the horizon.
  col = mix(col, vec3(0.62, 0.82, 0.46), smoothstep(0.14, 0.0, dy) * 0.55);
  return col;
}

/* ---------- foreground blades ---------- */

vec4 bladeLayer(vec2 uv, vec2 sp, float n, float maxH, float seed, float t, float fade) {
  float x = uv.x * n;
  float id = floor(x);
  float fx = fract(x) - 0.5;
  float hgt = maxH * (0.45 + 0.55 * hash(vec2(id, seed))) * fade;
  if (hgt < 0.002) return vec4(0.0);
  float y = uv.y / hgt;
  if (y > 1.0) return vec4(0.0);

  float ph = hash(vec2(id, seed + 3.0)) * 6.283;
  float gust = vnoise(vec2(sp.x * 0.7 - t * 0.45, seed));
  float bend = sin(t * 2.0 + ph + sp.x * 3.0) * (0.10 + 0.14 * gust) + (gust - 0.4) * 0.30;

  for (int i = 0; i < ${TRAIL}; i++) {
    vec4 tr = uTrail[i];
    vec2 d = vec2(sp.x - tr.x, (sp.y - tr.y) * 0.6);
    float f = exp(-dot(d, d) * 14.0) * tr.z;
    bend += (d.x / (abs(d.x) + 0.08)) * f * 0.28 + uTrailV[i].x * f * 0.25;
  }
  bend = clamp(bend, -0.26, 0.26);

  float center = bend * y * y;
  float halfW = 0.38 * (1.0 - y);
  float m = smoothstep(halfW, halfW - 0.10, abs(fx - center));
  return vec4(vec3(y), m);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 sp = vec2(uv.x * aspect, uv.y);
  float t = uTime;

  // Tilted hill whose ridge ripples in the wind; scrolling tips the camera down.
  float h = 0.50 + 0.075 * (uv.x - 0.5) + uScroll * 0.62;
  h += sin(uv.x * 3.1 + 0.6) * 0.012;
  float sx = uv.x * aspect * 90.0 + sin(t * 1.6 + uv.x * 6.0) * 2.0;
  h += (vnoise(vec2(sx, 3.0)) - 0.5) * 0.010;

  float aa = 1.5 / uRes.y;
  float dy = h - uv.y;
  vec3 col;
  if (dy > aa) {
    col = grassColor(uv, sp, dy, aspect, t);
  } else if (dy < -aa) {
    col = skyColor(uv, sp, h, aspect, t);
  } else {
    vec3 g = grassColor(uv, sp, max(dy, 0.0), aspect, t);
    vec3 s = skyColor(uv, sp, h, aspect, t);
    col = mix(s, g, smoothstep(-aa, aa, dy));
  }

  // Two rows of swaying blades along the bottom edge; they fade out as the page scrolls.
  float fade = 1.0 - smoothstep(0.0, 0.55, uScroll);
  if (fade > 0.0 && uv.y < 0.13) {
    vec4 b1 = bladeLayer(uv, sp, 64.0, 0.075, 5.0, t, fade);
    col = mix(col, mix(vec3(0.30, 0.58, 0.17), vec3(0.62, 0.82, 0.28), b1.r), b1.a);
    vec4 b2 = bladeLayer(uv, sp, 38.0, 0.100, 11.0, t, fade);
    col = mix(col, mix(vec3(0.17, 0.40, 0.11), vec3(0.48, 0.72, 0.21), b2.r), b2.a);
  }

  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn("GrassField shader error:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function GrassField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return; // CSS fallback stays visible

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn("GrassField link error:", gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "uRes");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uScroll = gl.getUniformLocation(program, "uScroll");
    const uTrail = gl.getUniformLocation(program, "uTrail");
    const uTrailV = gl.getUniformLocation(program, "uTrailV");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Render at a fraction of CSS pixels: faster, and the softness suits the painted look.
    let scale = window.innerWidth < 700 ? 0.45 : 0.62;
    const resize = () => {
      const w = Math.max(2, Math.floor(window.innerWidth * scale));
      const h = Math.max(2, Math.floor(window.innerHeight * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };
    resize();

    // Pointer state in aspect-corrected screen units (x: 0..aspect, y: 0..1).
    const trail = new Float32Array(TRAIL * 4);
    const trailV = new Float32Array(TRAIL * 2);
    const target = { x: 0.5, y: 0.5 };
    const smooth = { x: 0.5, y: 0.5 };
    let lastMove = -1e9;
    let frames = 0;
    let shiftTick = 0;

    const onPointer = (e: PointerEvent) => {
      target.x = e.clientX / window.innerWidth;
      target.y = 1 - e.clientY / window.innerHeight;
      lastMove = performance.now();
    };

    const start = performance.now();
    let raf = 0;
    let last = start;
    let slowFrames = 0;

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const scrollNorm = Math.min(1.6, window.scrollY / window.innerHeight);

      if (!reduced) {
        const aspect = window.innerWidth / window.innerHeight;
        const prevX = smooth.x;
        const prevY = smooth.y;
        smooth.x += (target.x - smooth.x) * 0.16;
        smooth.y += (target.y - smooth.y) * 0.16;

        const vx = (smooth.x - prevX) * aspect * 14;
        const vy = (smooth.y - prevY) * 14;
        const speed = Math.min(1, Math.hypot(vx, vy) * 2);
        const idleFor = now - lastMove;
        const presence = idleFor < 1800 ? 1 : Math.max(0, 1 - (idleFor - 1800) / 2500);

        // Every few frames the wake shifts back one slot and fades.
        shiftTick += 1;
        if (shiftTick >= 3) {
          shiftTick = 0;
          for (let i = TRAIL - 1; i > 0; i--) {
            trail[i * 4] = trail[(i - 1) * 4];
            trail[i * 4 + 1] = trail[(i - 1) * 4 + 1];
            trail[i * 4 + 2] = trail[(i - 1) * 4 + 2] * 0.78;
            trailV[i * 2] = trailV[(i - 1) * 2] * 0.85;
            trailV[i * 2 + 1] = trailV[(i - 1) * 2 + 1] * 0.85;
          }
        }
        trail[0] = smooth.x * aspect;
        trail[1] = smooth.y;
        trail[2] = presence * (0.75 + 0.9 * speed);
        trailV[0] = Math.max(-1.5, Math.min(1.5, vx));
        trailV[1] = Math.max(-1.5, Math.min(1.5, vy));
      }

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, reduced ? 3.0 : (now - start) / 1000);
      gl.uniform1f(uScroll, scrollNorm);
      gl.uniform4fv(uTrail, trail);
      gl.uniform2fv(uTrailV, trailV);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // If the device struggles, quietly drop the render resolution.
      frames += 1;
      if (dt > 0.034) slowFrames += 1;
      if (frames % 90 === 0) {
        if (slowFrames > 30 && scale > 0.28) {
          scale *= 0.8;
          resize();
        }
        slowFrames = 0;
      }

      if (!reduced) raf = requestAnimationFrame(draw);
    };

    const onResize = () => {
      resize();
      if (reduced) draw(performance.now());
    };

    window.addEventListener("resize", onResize);
    if (!reduced) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("pointerdown", onPointer, { passive: true });
    } else {
      window.addEventListener("scroll", onResize, { passive: true });
    }
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("scroll", onResize);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="grass-canvas" />;
}
