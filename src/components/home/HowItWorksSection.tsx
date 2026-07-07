"use client";

import { Upload, FileText, Printer, Truck, ArrowRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";

const steps = [
  { icon: Upload, label: "Upload", title: "Upload Your Design", desc: "Drag & drop your PDF, PNG, or AI file. We accept all major formats." },
  { icon: FileText, label: "Confirm", title: "Review & Confirm", desc: "Choose paper type, quantity, and preview your order before checkout." },
  { icon: Printer, label: "Print", title: "Production", desc: "Our industrial printers bring your design to life with vibrant accuracy." },
  { icon: Truck, label: "Deliver", title: "Fast Delivery", desc: "We package carefully and ship to your doorstep with tracking." },
];

export function HowItWorksSection() {
  return (
    <section>
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              How It Works
            </h2>
            <p className="mt-4 text-muted-foreground">
              From design to doorstep in four simple steps.
            </p>
          </div>
        </Reveal>

        <div className="mt-14 grid gap-8 sm:grid-cols-4">
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <Reveal key={i} delay={i * 0.1}>
                <div className="relative text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/5 text-primary">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-base font-bold text-foreground">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {step.desc}
                  </p>
                  {i < steps.length - 1 && (
                    <ArrowRight className="absolute -right-4 top-7 hidden h-5 w-5 text-border sm:block" />
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
