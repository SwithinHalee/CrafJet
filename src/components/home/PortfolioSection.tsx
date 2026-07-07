"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import { Eye } from "lucide-react";
import { Reveal } from "@/components/Reveal";

import "swiper/css";
import "swiper/css/pagination";

const portfolioItems = [
  {
    title: "Luxury Business Cards",
    category: "Business Cards",
    image: "https://picsum.photos/seed/cards/600/450",
  },
  {
    title: "Roll-up Banner",
    category: "Banners",
    image: "https://picsum.photos/seed/banner/600/450",
  },
  {
    title: "Branded Packaging Box",
    category: "Packaging",
    image: "https://picsum.photos/seed/packaging/600/450",
  },
  {
    title: "Event Flyer Set",
    category: "Flyers",
    image: "https://picsum.photos/seed/flyer/600/450",
  },
  {
    title: "T-Shirt Print Run",
    category: "Apparel",
    image: "https://picsum.photos/seed/apparel/600/450",
  },
  {
    title: "Custom Notebook",
    category: "Stationery",
    image: "https://picsum.photos/seed/notebook/600/450",
  },
];

function PortfolioCard({
  item,
  index,
}: {
  item: (typeof portfolioItems)[number];
  index: number;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: "easeOut" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group relative cursor-pointer overflow-hidden rounded-2xl border bg-background shadow-sm transition-shadow duration-300 hover:shadow-lg"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <motion.img
          src={item.image}
          alt={item.title}
          loading="lazy"
          className="h-full w-full object-cover"
          animate={{ scale: hovered ? 1.12 : 1 }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
        />

        <motion.div
          initial={false}
          animate={{ opacity: hovered ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          className="absolute inset-0 bg-black/40"
        />

        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="absolute inset-0 flex flex-col justify-end p-5"
            >
              <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-white backdrop-blur-sm">
                <Eye className="h-3 w-3" />
                {item.category}
              </div>
              <h3 className="mt-3 text-xl font-bold text-white drop-shadow-sm">
                {item.title}
              </h3>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between px-5 py-4">
        <div>
          <p className="text-xs text-muted-foreground">{item.category}</p>
          <p className="mt-0.5 text-sm font-semibold text-foreground">
            {item.title}
          </p>
        </div>
        <motion.div
          animate={{ x: hovered ? 4 : 0, opacity: hovered ? 1 : 0.5 }}
          transition={{ duration: 0.3 }}
        >
          <Eye className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary" />
        </motion.div>
      </div>
    </motion.div>
  );
}

export function PortfolioSection() {
  return (
    <section className="border-t bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Recent Works
            </h2>
            <p className="mt-4 text-muted-foreground">
              A glimpse of the quality and craftsmanship behind every order.
            </p>
          </div>
        </Reveal>

        <div className="relative mt-14">
          <Swiper
            modules={[Autoplay, Pagination]}
            spaceBetween={24}
            slidesPerView={1}
            pagination={{ clickable: true }}
            autoplay={{ delay: 4000, disableOnInteraction: false, pauseOnMouseEnter: true }}
            grabCursor
            breakpoints={{
              640: { slidesPerView: 2 },
              1024: { slidesPerView: 3 },
            }}
            className="!pb-14"
          >
            {portfolioItems.map((item, i) => (
              <SwiperSlide key={i}>
                <PortfolioCard item={item} index={i} />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </section>
  );
}
