"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  FileText,
  Image,
  Package,
  Shirt,
  Palette,
  type LucideIcon,
} from "lucide-react";
import { Reveal } from "@/components/Reveal";

interface Service {
  icon: LucideIcon;
  title: string;
  desc: string;
}

const services: Service[] = [
  {
    icon: FileText,
    title: "Business Cards",
    desc: "Premium cardstock with various finishes — matte, glossy, or embossed.",
  },
  {
    icon: Image,
    title: "Banners & Posters",
    desc: "Large-format printing for events, promotions, and indoor signage.",
  },
  {
    icon: Package,
    title: "Custom Packaging",
    desc: "Branded boxes, bags, and wrapping tailored to your product.",
  },
  {
    icon: Shirt,
    title: "Apparel Printing",
    desc: "Screen-printed and DTG t-shirts, hoodies, and tote bags.",
  },
  {
    icon: Palette,
    title: "Brochures & Flyers",
    desc: "Multi-page marketing materials with crisp, full-color output.",
  },
  {
    icon: Palette,
    title: "Custom Design",
    desc: "Need help? Our designers will craft the perfect layout for you.",
  },
];

function ServiceCard({ service, index }: { service: Service; index: number }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [glow, setGlow] = useState({ x: 0, y: 0 });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    setRotate({
      x: ((y - centerY) / centerY) * -8,
      y: ((x - centerX) / centerX) * 8,
    });
    setGlow({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100,
    });
  }

  function handleMouseLeave() {
    setRotate({ x: 0, y: 0 });
    setGlow({ x: 0, y: 0 });
  }

  const Icon = service.icon;

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(600px) rotateX(${rotate.x}deg) rotateY(${rotate.y}deg)`,
        transition: "transform 0.1s ease-out",
      }}
      className="group relative overflow-hidden rounded-2xl border bg-background p-6 transition-shadow hover:shadow-lg"
    >
      <div
        className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(600px circle at ${glow.x}% ${glow.y}%, hsl(var(--color-primary) / 0.08), transparent 40%)`,
        }}
      />

      <div className="relative">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/5 text-primary transition-colors group-hover:bg-primary/10">
          <Icon className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-bold text-foreground">{service.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {service.desc}
        </p>
      </div>
    </motion.div>
  );
}

export function ServicesSection() {
  return (
    <section className="border-t bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Our Printing Services
            </h2>
            <p className="mt-4 text-muted-foreground">
              Whatever you need printed, we have the right material, finish, and
              expertise to bring it to life.
            </p>
          </div>
        </Reveal>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, i) => (
            <Reveal key={i} delay={i * 0.05}>
              <ServiceCard service={service} index={i} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
