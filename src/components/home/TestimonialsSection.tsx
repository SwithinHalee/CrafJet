"use client";

import { Star } from "lucide-react";
import { motion } from "framer-motion";
import { Reveal } from "@/components/Reveal";

const brands = [
  "Google", "Nike", "Spotify", "Adobe", "Slack", "Figma",
  "Linear", "Notion", "Stripe", "Vercel", "Netflix", "Dribbble",
];

const testimonials = [
  {
    name: "Sarah Chen",
    role: "Founder, Bloom Studio",
    text: "The print quality exceeded my expectations. Colors were vibrant and the cardstock felt premium. Will definitely order again.",
  },
  {
    name: "Marcus Rivera",
    role: "Event Coordinator, Spark Events",
    text: "We needed 500 banners in 3 days. CraftJet delivered on time with zero defects. A reliable partner for our events.",
  },
  {
    name: "Aisha Patel",
    role: "Creative Director, Lune Branding",
    text: "The online editor is a game-changer. I could tweak my design right in the browser and see exactly how it would print.",
  },
  {
    name: "David Kim",
    role: "Owner, Kim&apos;s Bakery",
    text: "Our custom cake boxes turned out beautiful. The matte lamination with gold foil stamping was absolutely stunning.",
  },
  {
    name: "James Wilson",
    role: "Marketing Lead, Bright Agency",
    text: "Fast turnaround and impeccable quality. Our brochures looked better than the mockups.",
  },
  {
    name: "Priya Sharma",
    role: "Designer, Crest Studio",
    text: "Finally a print service that understands color accuracy. My gradients printed exactly as designed.",
  },
];

const duplicatedBrands = [...brands, ...brands];
const duplicatedTestimonials = [...testimonials, ...testimonials];

function InfiniteScroll({
  children,
  duration,
}: {
  children: React.ReactNode;
  duration: number;
}) {
  return (
    <div className="relative overflow-hidden">
      <motion.div
        animate={{ x: ["0%", "-50%"] }}
        transition={{ repeat: Infinity, duration, ease: "linear" }}
        className="flex w-max"
      >
        {children}
      </motion.div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-background to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-background to-transparent" />
    </div>
  );
}

export function TestimonialsSection() {
  return (
    <section>
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Trusted by Creatives
            </h2>
            <p className="mt-4 text-muted-foreground">
              Join thousands of satisfied customers who trust us with their print projects.
            </p>
          </div>
        </Reveal>

        <div className="mt-14">
          <InfiniteScroll duration={40}>
            {duplicatedBrands.map((name, i) => (
              <div
                key={i}
                className="flex h-10 items-center whitespace-nowrap px-10 text-lg font-bold text-muted-foreground/30"
              >
                {name}
              </div>
            ))}
          </InfiniteScroll>
        </div>

        <div className="mt-12">
          <InfiniteScroll duration={60}>
            {duplicatedTestimonials.map((t, i) => (
              <div
                key={i}
                className="mx-4 w-80 shrink-0 rounded-2xl border bg-background p-6"
              >
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Star
                      key={j}
                      className="h-4 w-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                  &ldquo;{t.text}&rdquo;
                </p>
                <div className="mt-5 border-t pt-4">
                  <p className="text-sm font-semibold text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            ))}
          </InfiniteScroll>
        </div>
      </div>
    </section>
  );
}
