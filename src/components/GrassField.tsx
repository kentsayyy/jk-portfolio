"use client";

import { useEffect, useRef } from "react";

/**
 * Full-screen painterly grass field, drawn in a single WebGL fragment shader.
 * - Streaks are noise smeared along a slowly changing flow field (brush-stroke look).
 * - Wind: travelling gusts bend the flow direction over time.
 * - Cursor / finger: a short wake of swirl + push + brighten points follows the pointer.
 * - Page darkens with scroll so text stays readable below the hero.
 */

const TRAIL = 8;
const FIELD_HEIGHT = 3.2; // field-space units across the viewport height (must match the shader)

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
uniform float uDim;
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

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * ${FIELD_HEIGHT.toFixed(1)};
  p.y -= uScroll * 0.5;
  float t = uTime;

  // Wind: a gust band travels across the field and bends the grass.
  float gust = vnoise(vec2(p.x * 0.5 - t * 0.28, p.y * 0.45 + t * 0.05));
  float sway = sin(t * 0.85 + p.x * 1.1 + p.y * 0.6 + gust * 4.0) * (0.14 + 0.22 * gust);

  // Base flow direction: big slow swirls, like brush strokes in a painted field.
  float base = 0.5 + fbm(p * 0.7 + vec2(0.0, t * 0.02)) * 3.2 + sway;
  vec2 v = vec2(cos(base), sin(base));

  // Pointer wake.
  vec2 disp = vec2(0.0);
  float lift = 0.0;
  for (int i = 0; i < ${TRAIL}; i++) {
    vec4 tr = uTrail[i];
    vec2 d = p - tr.xy;
    float r2 = dot(d, d);
    float f = exp(-r2 * 1.5) * tr.z;
    vec2 away = d / (sqrt(r2) + 0.06);
    vec2 tangent = vec2(-away.y, away.x);
    v += tangent * f * 3.6 + away * f * 1.1 + uTrailV[i] * f * 1.8;
    disp += uTrailV[i] * f * 0.35 + away * f * 0.10;
    lift += f;
  }
  lift = clamp(lift, 0.0, 1.0);

  vec2 dir = normalize(v);
  vec2 perp = vec2(-dir.y, dir.x);
  vec2 pp = p + disp;
  // Blades flutter sideways as the gust passes.
  pp += perp * sin(dot(pp, dir) * 3.2 + t * 1.6) * 0.016 * (0.4 + gust + lift);

  // Smear noise along the flow direction (cheap line-integral convolution).
  float broad = 0.0;
  float fine = 0.0;
  for (int i = -4; i <= 4; i++) {
    float fi = float(i);
    broad += vnoise((pp + dir * fi * 0.062) * 20.0);
    fine += vnoise((pp + dir * fi * 0.020) * 62.0 + 31.4);
  }
  broad = clamp((broad / 9.0 - 0.5) * 2.7 + 0.5, 0.0, 1.0);
  fine = clamp((fine / 9.0 - 0.5) * 2.7 + 0.5, 0.0, 1.0);

  float patch = fbm(p * 0.55 + 7.0);
  float tone = broad * 0.50 + fine * 0.32 + patch * 0.34 - 0.10;
  tone += lift * 0.10;

  vec3 c1 = vec3(0.040, 0.190, 0.065);
  vec3 c2 = vec3(0.150, 0.440, 0.110);
  vec3 c3 = vec3(0.400, 0.700, 0.160);
  vec3 c4 = vec3(0.820, 0.880, 0.320);

  vec3 col = mix(c1, c2, smoothstep(0.12, 0.52, tone));
  col = mix(col, c3, smoothstep(0.50, 0.80, tone));
  col = mix(col, c4, smoothstep(0.78, 1.00, tone) * 0.85);
  col += vec3(0.11, 0.15, 0.02) * lift;

  // Darken for readability further down the page, plus a soft vignette.
  col = mix(col, col * 0.30 + vec3(0.0, 0.012, 0.0), uDim);
  float vig = length((uv - 0.5) * vec2(1.0, 0.9));
  col *= 1.0 - 0.55 * pow(vig * 1.25, 2.2);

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
    if (!gl) return; // CSS fallback gradient stays visible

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
    const uDim = gl.getUniformLocation(program, "uDim");
    const uScroll = gl.getUniformLocation(program, "uScroll");
    const uTrail = gl.getUniformLocation(program, "uTrail");
    const uTrailV = gl.getUniformLocation(program, "uTrailV");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Render at a fraction of CSS pixels: faster, and the softness suits the painted look.
    let scale = window.innerWidth < 700 ? 0.4 : 0.5;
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

    // Pointer state, in field space.
    const trail = new Float32Array(TRAIL * 4);
    const trailV = new Float32Array(TRAIL * 2);
    const target = { x: 0.5, y: 0.5 };
    const smooth = { x: 0.5, y: 0.5 };
    let lastMove = -1e9;
    let frames = 0;
    let shiftTick = 0;

    const toField = (ux: number, uy: number, scroll: number) => ({
      x: (ux - 0.5) * (window.innerWidth / window.innerHeight) * FIELD_HEIGHT,
      y: (uy - 0.5) * FIELD_HEIGHT - scroll * 0.5,
    });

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

      const scrollNorm = window.scrollY / window.innerHeight;
      const dim = Math.min(1, Math.max(0, scrollNorm * 0.9)) * 0.62 + 0.10;

      if (!reduced) {
        const prevX = smooth.x;
        const prevY = smooth.y;
        smooth.x += (target.x - smooth.x) * 0.16;
        smooth.y += (target.y - smooth.y) * 0.16;

        const aspect = window.innerWidth / window.innerHeight;
        const vx = (smooth.x - prevX) * aspect * FIELD_HEIGHT * 14;
        const vy = (smooth.y - prevY) * FIELD_HEIGHT * 14;
        const speed = Math.min(1, Math.hypot(vx, vy));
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
        const f = toField(smooth.x, smooth.y, scrollNorm);
        trail[0] = f.x;
        trail[1] = f.y;
        trail[2] = presence * (0.75 + 0.9 * speed);
        trailV[0] = Math.max(-1.5, Math.min(1.5, vx));
        trailV[1] = Math.max(-1.5, Math.min(1.5, vy));
      }

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, reduced ? 3.0 : (now - start) / 1000);
      gl.uniform1f(uDim, dim);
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
