import type { Metadata } from "next";
import { ChaosPendulumDemo } from "@/components/demos/ChaosPendulumDemo";

export const metadata: Metadata = {
  title: "Chaos Pendulum Demo — Jhon Kenneth Aguilar",
  description: "Interactive Verlet physics simulation with drag interaction and particle collisions.",
};

export default function ChaosPendulumPage() {
  return <ChaosPendulumDemo />;
}
