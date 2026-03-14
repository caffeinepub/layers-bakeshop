import { Button } from "@/components/ui/button";
import { useActor } from "@/hooks/useActor";
import {
  useMenuCategories,
  usePopularItems,
  useShopInfo,
} from "@/hooks/useQueries";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Cake,
  Clock,
  ExternalLink,
  MapPin,
  Menu,
  Phone,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

const queryClient = new QueryClient();

const POPULAR_ITEM_IMAGES: Record<string, string> = {
  "Three Milk Cake (Tres Leches)":
    "/assets/generated/tres-leches.dim_400x300.jpg",
  "Fudge Brownie Pastry": "/assets/generated/fudge-brownie.dim_400x300.jpg",
  "Lotus Cheesecake Slice":
    "/assets/generated/lotus-cheesecake.dim_400x300.jpg",
  "Chocolate Fudge Cake": "/assets/generated/choc-fudge-cake.dim_400x300.jpg",
};

const MENU_CATEGORIES = [
  {
    emoji: "🎂",
    name: "Custom Birthday Cakes",
    desc: "Made to order, designed to delight",
  },
  { emoji: "🍰", name: "Pastries & Slices", desc: "Freshly baked, daily" },
  {
    emoji: "🥐",
    name: "Croissants & Patties",
    desc: "Flaky, buttery perfection",
  },
  { emoji: "🍪", name: "Cookies & Brownies", desc: "Classic treats, elevated" },
  { emoji: "🧁", name: "Cupcakes", desc: "Little luxuries, big flavors" },
  { emoji: "☕", name: "Coffee & Snacks", desc: "The perfect pairing" },
];

const DEFAULT_POPULAR_ITEMS = [
  {
    name: "Three Milk Cake (Tres Leches)",
    description:
      "A cloud-soft sponge soaked in three milks, crowned with fresh whipped cream",
    price: 950n,
  },
  {
    name: "Fudge Brownie Pastry",
    description:
      "Dense, glossy chocolate fudge brownie with a crackly top and gooey center",
    price: 380n,
  },
  {
    name: "Lotus Cheesecake Slice",
    description:
      "Silky cheesecake on a Lotus Biscoff base, draped with caramelized spread",
    price: 680n,
  },
  {
    name: "Chocolate Fudge Cake",
    description:
      "Layers of dark chocolate sponge with velvety ganache frosting",
    price: 850n,
  },
];

function NavLink({
  href,
  children,
}: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      data-ocid="nav.link"
      className="text-foreground/70 hover:text-primary transition-colors duration-200 font-body font-medium text-sm tracking-wide"
    >
      {children}
    </a>
  );
}

function Navbar({ shopName }: { shopName: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-background/95 backdrop-blur-md shadow-warm"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <a
          href="#home"
          data-ocid="nav.link"
          className="flex items-center gap-2 group"
        >
          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
            <Cake className="w-5 h-5 text-primary" />
          </div>
          <span className="font-display text-xl font-700 text-foreground tracking-tight">
            {shopName}
          </span>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          <NavLink href="#home">Home</NavLink>
          <NavLink href="#menu">Menu</NavLink>
          <NavLink href="#popular">Popular</NavLink>
          <NavLink href="#order">Order Online</NavLink>
          <NavLink href="#contact">Contact</NavLink>
        </nav>

        {/* Mobile Toggle */}
        <button
          type="button"
          className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="md:hidden bg-background/98 backdrop-blur-md border-t border-border"
          >
            <nav className="flex flex-col px-6 py-4 gap-4">
              {["Home", "Menu", "Popular", "Order Online", "Contact"].map(
                (item) => (
                  <a
                    key={item}
                    href={`#${item.toLowerCase().replace(" ", "")}`}
                    data-ocid="nav.link"
                    className="text-foreground/70 hover:text-primary transition-colors font-body font-medium py-1"
                    onClick={() => setMobileOpen(false)}
                  >
                    {item}
                  </a>
                ),
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function HeroSection() {
  return (
    <section
      id="home"
      className="relative h-screen min-h-[600px] flex items-center justify-center overflow-hidden"
    >
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src="/assets/generated/hero-banner.dim_1200x600.jpg"
          alt="Layers Bakeshop"
          className="w-full h-full object-cover"
          loading="eager"
        />
        {/* Warm gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-foreground/60 via-foreground/40 to-foreground/70" />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-transparent to-primary/10" />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
        >
          <p className="font-body text-sm font-medium tracking-[0.3em] uppercase text-white/70 mb-4">
            Rawalpindi's Favorite Bakery
          </p>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.35 }}
          className="font-display text-6xl sm:text-7xl md:text-8xl font-800 text-white leading-none mb-4"
        >
          Layers
          <br />
          <span className="italic font-400 text-white/85 text-5xl sm:text-6xl">
            Bakeshop
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.55 }}
          className="font-body text-lg text-white/80 mb-8 max-w-md mx-auto"
        >
          Handcrafted with love at Victoria Square Mall, Saddar
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.75 }}
        >
          <Button
            asChild
            size="lg"
            data-ocid="hero.primary_button"
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-body font-semibold px-8 py-6 text-base rounded-full shadow-warm-lg hover:shadow-warm transition-all duration-300 hover:scale-105"
          >
            <a
              href="https://www.foodpanda.pk"
              target="_blank"
              rel="noopener noreferrer"
            >
              Order on Foodpanda
              <ExternalLink className="ml-2 w-4 h-4" />
            </a>
          </Button>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1"
      >
        <span className="font-body text-xs tracking-widest uppercase text-white/50">
          Scroll
        </span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{
            repeat: Number.POSITIVE_INFINITY,
            duration: 1.5,
            ease: "easeInOut",
          }}
          className="w-px h-8 bg-white/30"
        />
      </motion.div>
    </section>
  );
}

function MenuSection() {
  return (
    <section
      id="menu"
      data-ocid="menu.section"
      className="py-24 px-6 bg-muted/40"
    >
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p className="font-body text-xs font-semibold tracking-[0.3em] uppercase text-primary mb-3">
            Our Menu
          </p>
          <h2 className="font-display text-4xl md:text-5xl font-700 text-foreground">
            What We Offer
          </h2>
          <div className="mt-4 w-16 h-0.5 bg-primary/40 mx-auto" />
        </motion.div>

        {/* Category Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
          {MENU_CATEGORIES.map((cat, i) => (
            <motion.div
              key={cat.name}
              data-ocid={`menu.item.${i + 1}`}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              whileHover={{ y: -4, scale: 1.01 }}
              className="bg-card rounded-2xl p-6 text-center shadow-warm hover:shadow-warm-lg transition-all duration-300 cursor-default group"
            >
              <div className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-300">
                {cat.emoji}
              </div>
              <h3 className="font-display text-lg font-600 text-foreground mb-1">
                {cat.name}
              </h3>
              <p className="font-body text-sm text-muted-foreground">
                {cat.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function PopularSection({ items }: { items: typeof DEFAULT_POPULAR_ITEMS }) {
  const ocids = [
    "popular.item.1",
    "popular.item.2",
    "popular.item.3",
    "popular.item.4",
  ];

  return (
    <section id="popular" className="py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p className="font-body text-xs font-semibold tracking-[0.3em] uppercase text-primary mb-3">
            Fan Favorites
          </p>
          <h2 className="font-display text-4xl md:text-5xl font-700 text-foreground">
            Most Loved Treats
          </h2>
          <div className="mt-4 w-16 h-0.5 bg-primary/40 mx-auto" />
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((item, i) => {
            const img = POPULAR_ITEM_IMAGES[item.name];
            return (
              <motion.div
                key={item.name}
                data-ocid={ocids[i]}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ y: -6 }}
                className="bg-card rounded-2xl overflow-hidden shadow-warm hover:shadow-warm-lg transition-all duration-300 group"
              >
                <div className="relative overflow-hidden h-48">
                  <img
                    src={img}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/30 to-transparent" />
                </div>
                <div className="p-5">
                  <h3 className="font-display text-lg font-600 text-foreground mb-1 leading-snug">
                    {item.name}
                  </h3>
                  <p className="font-body text-sm text-muted-foreground leading-relaxed mb-3">
                    {item.description}
                  </p>
                  <p className="font-body text-sm font-semibold text-primary">
                    Rs. {item.price.toString()}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function OrderSection() {
  return (
    <section id="order" className="py-20 px-6">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-3xl bg-primary/90 px-8 py-14 text-center shadow-warm-lg"
        >
          {/* Decorative circles */}
          <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-white/5" />
          <div className="absolute -bottom-8 -left-8 w-36 h-36 rounded-full bg-white/5" />

          <p className="font-body text-sm font-semibold tracking-[0.25em] uppercase text-white/60 mb-4">
            Delivery Available
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-700 text-white mb-4">
            Order from the Comfort of Your Home
          </h2>
          <p className="font-body text-white/75 text-lg mb-8 max-w-md mx-auto">
            Get your favorite Layers treats delivered to your doorstep via
            Foodpanda.
          </p>
          <Button
            asChild
            size="lg"
            data-ocid="order.primary_button"
            className="bg-white text-primary hover:bg-white/90 font-body font-semibold px-8 py-6 text-base rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
          >
            <a
              href="https://www.foodpanda.pk"
              target="_blank"
              rel="noopener noreferrer"
            >
              Order Now on Foodpanda
              <ExternalLink className="ml-2 w-4 h-4" />
            </a>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}

function ContactFooter({
  shopInfo,
}: {
  shopInfo:
    | { name: string; address: string; phone: string; hours: string }
    | undefined;
}) {
  const name = shopInfo?.name ?? "Layers Bakeshop";
  const address =
    shopInfo?.address ??
    "Shop No G-10, Victoria Square Shopping Mall, Main Mall Road, Saddar, Rawalpindi 46000, Pakistan";
  const phone = shopInfo?.phone ?? "0300-4006182";
  const year = new Date().getFullYear();

  return (
    <footer
      id="contact"
      data-ocid="contact.section"
      className="bg-foreground text-background"
    >
      <div className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Cake className="w-6 h-6 text-primary" />
              <span className="font-display text-2xl font-700">{name}</span>
            </div>
            <p className="font-body text-background/60 text-sm leading-relaxed">
              Rawalpindi's beloved bakery, crafting sweet memories since day
              one. Every bite tells a story.
            </p>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display text-lg font-600 mb-5">Get in Touch</h4>
            <ul className="space-y-4">
              <li className="flex gap-3">
                <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <span className="font-body text-sm text-background/70 leading-relaxed">
                  {address}
                </span>
              </li>
              <li className="flex gap-3 items-center">
                <Phone className="w-5 h-5 text-primary shrink-0" />
                <a
                  href={`tel:${phone}`}
                  className="font-body text-sm text-background/70 hover:text-primary transition-colors"
                >
                  {phone}
                </a>
              </li>
            </ul>
          </div>

          {/* Hours */}
          <div>
            <h4 className="font-display text-lg font-600 mb-5">
              Opening Hours
            </h4>
            <div className="flex gap-3">
              <Clock className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-body text-sm text-background/70">
                  Daily: 10:00 AM – 12:00 AM
                </p>
                <p className="font-body text-xs text-background/40 mt-2">
                  Hours may vary on weekends and public holidays.
                </p>
              </div>
            </div>

            <div className="mt-8">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="border-background/20 text-background/70 hover:bg-background/10 hover:text-background font-body rounded-full"
              >
                <a
                  href="https://www.foodpanda.pk"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Order on Foodpanda
                  <ExternalLink className="ml-1.5 w-3 h-3" />
                </a>
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-background/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-body text-xs text-background/40">
            © {year} {name}. All rights reserved.
          </p>
          <p className="font-body text-xs text-background/40">
            Built with ❤️ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

function AppContent() {
  const { actor } = useActor();
  const initRef = useRef(false);
  const { data: shopInfo } = useShopInfo();
  const { data: popularItems } = usePopularItems();

  useEffect(() => {
    if (actor && !initRef.current) {
      initRef.current = true;
      actor.initializeData().catch(console.error);
    }
  }, [actor]);

  const displayItems = (
    popularItems && popularItems.length > 0
      ? popularItems
      : DEFAULT_POPULAR_ITEMS
  ) as typeof DEFAULT_POPULAR_ITEMS;

  return (
    <div className="min-h-screen">
      <Navbar shopName={shopInfo?.name ?? "Layers"} />
      <main>
        <HeroSection />
        <MenuSection />
        <PopularSection items={displayItems} />
        <OrderSection />
      </main>
      <ContactFooter shopInfo={shopInfo} />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}
