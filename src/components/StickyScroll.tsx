"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Package, PenTool, Truck } from "lucide-react";

const iconMap: Record<string, React.ElementType> = {
  Package,
  PenTool,
  Truck,
};

interface Step {
  icon: string;
  title: string;
  desc: string;
}

interface Props {
  steps: Step[];
  title?: string;
}

function StickyStep({
  step,
  index,
  total,
  scrollYProgress,
}: {
  step: Step;
  index: number;
  total: number;
  scrollYProgress: import("framer-motion").MotionValue<number>;
}) {
  const Icon = iconMap[step.icon];
  const progressStart = index / total;
  const progressEnd = (index + 1) / total;

  const opacity = useTransform(
    scrollYProgress,
    [progressStart, progressStart + 0.05, progressEnd - 0.05, progressEnd],
    [0.15, 1, 1, 0.15]
  );
  const scale = useTransform(
    scrollYProgress,
    [progressStart, progressStart + 0.05, progressEnd - 0.05, progressEnd],
    [0.9, 1, 1, 0.9]
  );
  const y = useTransform(
    scrollYProgress,
    [progressStart, progressStart + 0.05, progressEnd - 0.05, progressEnd],
    [30, 0, 0, -30]
  );

  return (
    <motion.div style={{ opacity, scale, y }} className="flex flex-col items-center text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/5 text-primary">
        {Icon && <Icon className="h-7 w-7" />}
      </div>
      <h3 className="text-lg font-bold tracking-tight text-foreground">{step.title}</h3>
      <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-muted-foreground">{step.desc}</p>
    </motion.div>
  );
}

export function StickyScroll({ steps, title }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  return (
    <div ref={containerRef} className="relative">
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          {title && (
            <h2 className="mb-16 text-center text-4xl font-extrabold tracking-tight text-foreground">
              {title}
            </h2>
          )}
          <div className="grid gap-8 sm:grid-cols-3">
            {steps.map((step, i) => (
              <StickyStep
                key={i}
                step={step}
                index={i}
                total={steps.length}
                scrollYProgress={scrollYProgress}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="h-[300vh]" />
    </div>
  );
}
