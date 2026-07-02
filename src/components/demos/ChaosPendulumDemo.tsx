"use client";

import { useEffect, useRef, useState } from "react";
import { DemoShell } from "./DemoShell";

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

class Node {
  x: number;
  y: number;
  radius: number;
  prevX: number;
  prevY: number;
  locked: boolean;

  constructor(x: number, y: number, radius = 10) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.prevX = x;
    this.prevY = y;
    this.locked = false;
  }

  get velocity() {
    return { x: this.x - this.prevX, y: this.y - this.prevY };
  }

  setVelocity(vx: number, vy: number) {
    this.prevX = this.x - vx;
    this.prevY = this.y - vy;
  }
}

type Anchor = { x: number; y: number; locked: boolean };

class Constraint {
  a: Node | Anchor;
  b: Node;
  length: number;

  constructor(a: Node | Anchor, b: Node, length: number) {
    this.a = a;
    this.b = b;
    this.length = length;
  }

  satisfy() {
    const dx = this.b.x - this.a.x;
    const dy = this.b.y - this.a.y;
    const distance = Math.sqrt(dx * dx + dy * dy) || 0.0001;
    const correction = (distance - this.length) / distance;
    const offsetX = (dx * correction) / 2;
    const offsetY = (dy * correction) / 2;

    if (!("locked" in this.a) || !this.a.locked) {
      this.a.x += offsetX;
      this.a.y += offsetY;
    }
    if (!this.b.locked) {
      this.b.x -= offsetX;
      this.b.y -= offsetY;
    }
  }
}

class Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  age = 0;

  constructor(x: number, y: number, vx: number, vy: number, life: number) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.life = life;
  }

  update(dt: number) {
    this.age += dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vy += 150 * dt;
  }

  get alive() {
    return this.age < this.life;
  }
}

class ParticleSystem {
  particles: Particle[] = [];

  addCollisionSparks(x: number, y: number, intensity = 1) {
    for (let i = 0; i < 18; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 120 + Math.random() * 180 * intensity;
      this.particles.push(
        new Particle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed * 0.4, 0.85 + Math.random() * 0.55),
      );
    }
  }

  update(dt: number) {
    this.particles.forEach((p) => p.update(dt));
    this.particles = this.particles.filter((p) => p.alive);
  }

  draw(ctx: CanvasRenderingContext2D) {
    this.particles.forEach((particle) => {
      const alpha = 1 - particle.age / particle.life;
      ctx.fillStyle = `rgba(255, 210, 110, ${alpha})`;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}

class PhysicsEngine extends EventTarget {
  width: number;
  height: number;
  gravity = 9.8;
  damping = 0.995;
  detachedNode: Node | null = null;
  state = "Idle";
  nodes: Node[] = [];
  constraints: Constraint[] = [];
  anchor: Anchor;
  particleSystem = new ParticleSystem();

  constructor(width: number, height: number) {
    super();
    this.width = width;
    this.height = height;
    this.anchor = { x: width / 2, y: 80, locked: true };
    this.initChain();
  }

  initChain() {
    this.nodes = [];
    this.constraints = [];
    const segmentLength = 70;
    const count = 7;
    for (let i = 0; i < count; i++) {
      this.nodes.push(new Node(this.anchor.x, this.anchor.y + (i + 1) * segmentLength));
    }
    for (let i = 0; i < count; i++) {
      const a = i === 0 ? this.anchor : this.nodes[i - 1];
      this.constraints.push(new Constraint(a, this.nodes[i], segmentLength));
    }
  }

  resize(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.anchor.x = width / 2;
    this.anchor.y = 80;
    this.initChain();
  }

  setGravity(value: number) {
    this.gravity = clamp(value, 0, 24);
  }

  selectNode(x: number, y: number) {
    return this.nodes.find((node) => {
      const dx = node.x - x;
      const dy = node.y - y;
      return Math.sqrt(dx * dx + dy * dy) < node.radius * 1.7;
    });
  }

  setState(state: string) {
    this.state = state;
  }

  update(dt: number) {
    for (const node of this.nodes) {
      if (node === this.detachedNode || node.locked) continue;
      const vx = (node.x - node.prevX) * this.damping;
      const vy = (node.y - node.prevY) * this.damping;
      node.prevX = node.x;
      node.prevY = node.y;
      node.x += vx;
      node.y += vy;
      node.y += this.gravity * dt * dt * 35;
    }
    for (let i = 0; i < 8; i++) {
      this.constraints.forEach((c) => c.satisfy());
      this.constrainWalls();
    }
    this.particleSystem.update(dt);
  }

  constrainWalls() {
    this.nodes.forEach((node) => {
      if (node === this.detachedNode) return;
      let collided = false;
      if (node.x < 20) {
        node.x = 20;
        node.setVelocity(0, node.velocity.y);
        collided = true;
      } else if (node.x > this.width - 20) {
        node.x = this.width - 20;
        node.setVelocity(0, node.velocity.y);
        collided = true;
      }
      if (node.y < 20) {
        node.y = 20;
        node.setVelocity(node.velocity.x, 0);
      }
      if (node.y > this.height - 20) {
        node.y = this.height - 20;
        node.setVelocity(node.velocity.x, 0);
      }
      if (collided) {
        this.dispatchEvent(new CustomEvent("collision", { detail: { x: node.x, y: node.y } }));
      }
    });
  }
}

function drawScene(ctx: CanvasRenderingContext2D, engine: PhysicsEngine) {
  ctx.clearRect(0, 0, engine.width, engine.height);
  const gradient = ctx.createLinearGradient(0, 0, 0, engine.height);
  gradient.addColorStop(0, "rgba(38, 55, 117, 0.12)");
  gradient.addColorStop(1, "rgba(8, 11, 18, 0.98)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, engine.width, engine.height);

  ctx.strokeStyle = "#86a1ff";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(engine.anchor.x, engine.anchor.y);
  engine.nodes.forEach((node) => ctx.lineTo(node.x, node.y));
  ctx.stroke();

  ctx.fillStyle = "#6cd0ff";
  ctx.beginPath();
  ctx.arc(engine.anchor.x, engine.anchor.y, 8, 0, Math.PI * 2);
  ctx.fill();

  engine.nodes.forEach((node, index) => {
    const hue = 210 - index * 8;
    ctx.fillStyle = `hsl(${hue}, 92%, 66%)`;
    ctx.strokeStyle = "#ffffff88";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  engine.particleSystem.draw(ctx);
}

export function ChaosPendulumDemo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [gravity, setGravity] = useState(9.8);
  const [fsmState, setFsmState] = useState("Idle");

  useEffect(() => {
    const canvas = canvasRef.current;
    const frame = frameRef.current;
    if (!canvas || !frame) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const engine = new PhysicsEngine(frame.clientWidth, frame.clientHeight);

    const resize = () => {
      const width = frame.clientWidth;
      const height = frame.clientHeight;
      canvas.width = width * devicePixelRatio;
      canvas.height = height * devicePixelRatio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      engine.resize(width, height);
    };

    resize();

    const drag = {
      pointerId: null as number | null,
      node: null as Node | null,
      offsetX: 0,
      offsetY: 0,
      state: "Idle" as string,
    };

    const setState = (state: string) => {
      drag.state = state;
      engine.setState(state);
      setFsmState(state);
    };

    const normalize = (event: PointerEvent | WheelEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };

    const onCollision = (event: Event) => {
      const detail = (event as CustomEvent<{ x: number; y: number }>).detail;
      engine.particleSystem.addCollisionSparks(detail.x, detail.y, 1.1);
    };

    engine.addEventListener("collision", onCollision);

    const onPointerDown = (event: PointerEvent) => {
      const point = normalize(event);
      const node = engine.selectNode(point.x, point.y);
      if (!node) return;
      drag.pointerId = event.pointerId;
      drag.node = node;
      node.locked = true;
      drag.offsetX = point.x - node.x;
      drag.offsetY = point.y - node.y;
      engine.detachedNode = node;
      setState("Dragging");
      canvas.setPointerCapture(event.pointerId);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (drag.state !== "Dragging" || event.pointerId !== drag.pointerId || !drag.node) return;
      const point = normalize(event);
      drag.node.x = point.x - drag.offsetX;
      drag.node.y = point.y - drag.offsetY;
    };

    const onPointerUp = (event: PointerEvent) => {
      if (drag.state !== "Dragging" || event.pointerId !== drag.pointerId || !drag.node) return;
      const node = drag.node;
      node.setVelocity(node.x - node.prevX, node.y - node.prevY);
      node.locked = false;
      engine.detachedNode = null;
      drag.node = null;
      drag.pointerId = null;
      setState("Releasing");
      requestAnimationFrame(() => setState("Idle"));
    };

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const delta = event.deltaY > 0 ? -0.5 : 0.5;
      engine.setGravity(engine.gravity + delta);
      setGravity(engine.gravity);
    };

    let lastTime = performance.now();
    let raf = 0;

    const animate = (time: number) => {
      const dt = clamp((time - lastTime) / 1000, 0.001, 0.032);
      lastTime = time;
      engine.update(dt);
      drawScene(ctx, engine);
      raf = requestAnimationFrame(animate);
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("resize", resize);
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      engine.removeEventListener("collision", onCollision);
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <DemoShell
      title="Chaos Pendulum"
      subtitle="Drag the rope, scroll to change gravity. Sparks when a node hits the wall."
    >
      <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
        <div className="space-y-4 text-sm text-[#94a3b8]">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/8 bg-white/[0.03] p-4">
              <p className="text-[#64748b]">Gravity</p>
              <p className="mt-1 text-xl font-medium text-white">{gravity.toFixed(1)}</p>
            </div>
            <div className="rounded-xl border border-white/8 bg-white/[0.03] p-4">
              <p className="text-[#64748b]">Input</p>
              <p className="mt-1 text-xl font-medium text-white">{fsmState}</p>
            </div>
          </div>
          <p>Scroll on the canvas to tweak gravity. Works best with a mouse or trackpad.</p>
        </div>

        <div
          ref={frameRef}
          className="min-h-[380px] overflow-hidden rounded-2xl border border-white/10 md:min-h-[480px]"
        >
          <canvas ref={canvasRef} className="block h-full min-h-[380px] w-full touch-none md:min-h-[480px]" />
        </div>
      </div>
    </DemoShell>
  );
}
