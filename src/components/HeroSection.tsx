import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import QuoteFormDialog from "@/components/QuoteFormDialog";
import heroImg from "@/assets/hero-cover.jpg";

const stats = [
  { val: "4K UHD", sub: "Ultra-HD display" },
  { val: "40-pt", sub: "Infrared touch" },
  { val: "<5ms", sub: "Response time" },
  { val: "1-Yr", sub: "Warranty" },
];

const HeroSection = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -50]);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <section ref={ref} className="relative min-h-[100dvh] flex flex-col overflow-hidden">
      {/* Parallax background */}
      <motion.div className="absolute inset-0" style={{ y: imgY, scale: imgScale }}>
        <img src={heroImg} alt="" className="w-full h-full object-cover" fetchPriority="high" />
      </motion.div>

      {/* Left legibility wash — confined to the left, fades out before the product */}
      <div className="absolute inset-0 bg-gradient-to-r from-background/85 from-5% via-background/35 via-35% to-transparent to-60%" />
      {/* Soft bottom fade so the stat strip reads cleanly */}
      <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-background/80 to-transparent" />

      {/* Content */}
      <motion.div
        className="relative z-10 flex-1 flex items-center"
        style={{ y: textY, opacity }}
      >
        <div className="w-full px-6 sm:px-10 lg:px-16 xl:px-24 pt-28 pb-12">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xs tracking-[0.3em] uppercase text-primary font-mono mb-6"
          >
            Interactive Smart Board
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="text-5xl sm:text-6xl lg:text-[5rem] font-display font-800 leading-[0.95] tracking-tight max-w-2xl text-foreground [text-shadow:0_1px_24px_hsl(var(--background)/0.5)]"
          >
            The future of{" "}
            <span className="gradient-text">collaboration</span>{" "}
            <span className="whitespace-nowrap">is here.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="mt-7 text-base sm:text-lg text-foreground/80 max-w-sm leading-relaxed font-light"
          >
            4K display. AI-powered. Multi-touch precision — one device to transform every room.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.85 }}
            className="flex flex-wrap items-center gap-3 mt-9"
          >
            <Button size="lg" className="gap-2 shadow-lg shadow-primary/20" onClick={() => setQuoteOpen(true)}>
              Get a Quote <ArrowRight size={16} />
            </Button>
            <Button
              size="lg"
              variant="ghost"
              asChild
              className="text-foreground hover:bg-foreground/10"
            >
              <Link to="/products">
                View products <ArrowRight size={16} className="ml-1.5" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </motion.div>

      {/* Trust / stat strip pinned to the bottom edge */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.6 }}
        className="relative z-10 border-t border-border/40 bg-background/30 backdrop-blur-md"
      >
        <div className="px-6 sm:px-10 lg:px-16 xl:px-24 py-5 flex flex-wrap items-center gap-x-10 gap-y-4">
          {stats.map((s) => (
            <div key={s.sub} className="flex items-baseline gap-2.5">
              <span className="text-xl sm:text-2xl font-display font-bold text-foreground">{s.val}</span>
              <span className="text-[10px] tracking-[0.18em] uppercase text-muted-foreground font-mono">{s.sub}</span>
            </div>
          ))}
        </div>
      </motion.div>

      <QuoteFormDialog open={quoteOpen} onOpenChange={setQuoteOpen} />
    </section>
  );
};

export default HeroSection;
