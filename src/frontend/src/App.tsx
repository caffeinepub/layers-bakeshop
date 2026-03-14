import type { ShoppingItem } from "@/backend.d";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useActor } from "@/hooks/useActor";
import {
  useCreateCheckoutSession,
  useIsStripeConfigured,
  usePopularItems,
  useShopInfo,
} from "@/hooks/useQueries";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  AlertCircle,
  Cake,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  Loader2,
  MapPin,
  Menu,
  Minus,
  Phone,
  Plus,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

const queryClient = new QueryClient();

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface CartItem {
  name: string;
  description: string;
  price: bigint;
  quantity: number;
}

// ---------------------------------------------------------------------------
// Static data
// ---------------------------------------------------------------------------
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

// ---------------------------------------------------------------------------
// CartSheet
// ---------------------------------------------------------------------------
function CartSheet({
  cart,
  onIncrement,
  onDecrement,
  onRemove,
  open,
  onOpenChange,
}: {
  cart: CartItem[];
  onIncrement: (name: string) => void;
  onDecrement: (name: string) => void;
  onRemove: (name: string) => void;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { data: stripeConfigured, isLoading: stripeLoading } =
    useIsStripeConfigured();
  const createSession = useCreateCheckoutSession();

  const total = cart.reduce(
    (acc, item) => acc + Number(item.price) * item.quantity,
    0,
  );
  const itemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleCheckout = useCallback(async () => {
    if (!stripeConfigured) return;
    const items: ShoppingItem[] = cart.map((item) => ({
      productName: item.name,
      currency: "pkr",
      quantity: BigInt(item.quantity),
      priceInCents: item.price * 100n,
      productDescription: item.description,
    }));
    const base = window.location.href.split("?")[0];
    const successUrl = `${base}?session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = base;
    try {
      const url = await createSession.mutateAsync({
        items,
        successUrl,
        cancelUrl,
      });
      window.location.href = url;
    } catch {
      // error shown in UI
    }
  }, [cart, stripeConfigured, createSession]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>
        <button
          type="button"
          data-ocid="cart.open_modal_button"
          className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-warm-lg flex items-center justify-center hover:scale-105 active:scale-95 transition-transform duration-200"
          aria-label="Open cart"
        >
          <ShoppingCart className="w-6 h-6" />
          {itemCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-foreground text-background text-xs font-bold flex items-center justify-center font-body">
              {itemCount}
            </span>
          )}
        </button>
      </SheetTrigger>

      <SheetContent
        side="right"
        data-ocid="cart.sheet"
        className="w-full sm:max-w-md flex flex-col p-0"
      >
        {/* Header */}
        <SheetHeader className="px-6 pt-6 pb-4 border-b border-border">
          <SheetTitle className="font-display text-2xl font-700 text-foreground flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-primary" />
            Your Order
            {itemCount > 0 && (
              <Badge className="ml-auto bg-primary/10 text-primary border-0 font-body">
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </Badge>
            )}
          </SheetTitle>
        </SheetHeader>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center gap-4 py-16 text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                <ShoppingCart className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <p className="font-display text-lg font-600 text-foreground">
                  Your cart is empty
                </p>
                <p className="font-body text-sm text-muted-foreground mt-1">
                  Add some treats from our popular items!
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence>
                {cart.map((item, i) => (
                  <motion.div
                    key={item.name}
                    data-ocid={`cart.item.${i + 1}`}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="bg-card rounded-xl p-4 shadow-warm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-display text-sm font-600 text-foreground leading-snug">
                          {item.name}
                        </p>
                        <p className="font-body text-xs text-muted-foreground mt-0.5">
                          Rs. {item.price.toString()} each
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(item.name)}
                        className="text-muted-foreground hover:text-destructive transition-colors p-1 rounded"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onDecrement(item.name)}
                          className="w-7 h-7 rounded-full border border-border flex items-center justify-center hover:bg-muted transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-body text-sm font-semibold w-6 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onIncrement(item.name)}
                          className="w-7 h-7 rounded-full border border-border flex items-center justify-center hover:bg-muted transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <p className="font-body text-sm font-bold text-primary">
                        Rs.{" "}
                        {(Number(item.price) * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="px-6 pb-6 pt-4 border-t border-border space-y-4">
            {/* Total */}
            <div className="flex items-center justify-between">
              <span className="font-body text-base font-medium text-muted-foreground">
                Total
              </span>
              <span className="font-display text-xl font-700 text-foreground">
                Rs. {total.toLocaleString()}
              </span>
            </div>

            <Separator />

            {/* Stripe not configured */}
            {!stripeLoading && stripeConfigured === false && (
              <div className="flex items-start gap-3 bg-accent/30 rounded-xl p-3">
                <AlertCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <p className="font-body text-sm text-foreground/80">
                  Online payment is coming soon. Please call us or order via
                  Foodpanda.
                </p>
              </div>
            )}

            {/* Error */}
            {createSession.isError && (
              <div
                data-ocid="cart.error_state"
                className="flex items-start gap-3 bg-destructive/10 rounded-xl p-3"
              >
                <AlertCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                <p className="font-body text-sm text-destructive">
                  Failed to create payment session. Please try again.
                </p>
              </div>
            )}

            {/* Loading */}
            {createSession.isPending && (
              <div
                data-ocid="cart.loading_state"
                className="flex items-center gap-3 justify-center py-2"
              >
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                <p className="font-body text-sm text-muted-foreground">
                  Preparing your order…
                </p>
              </div>
            )}

            {/* Pay button */}
            <Button
              data-ocid="cart.submit_button"
              onClick={handleCheckout}
              disabled={
                createSession.isPending ||
                stripeLoading ||
                stripeConfigured === false
              }
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-body font-semibold py-6 text-base rounded-full shadow-warm hover:shadow-warm-lg transition-all duration-300 hover:scale-[1.02] disabled:opacity-60 disabled:scale-100"
            >
              {createSession.isPending ? (
                <>
                  <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                  Processing…
                </>
              ) : (
                <>
                  <CreditCard className="mr-2 w-4 h-4" />
                  Proceed to Pay
                </>
              )}
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

// ---------------------------------------------------------------------------
// PaymentSuccess
// ---------------------------------------------------------------------------
function PaymentSuccess({ onClose }: { onClose: () => void }) {
  return (
    <motion.div
      data-ocid="payment.success_state"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/60 backdrop-blur-sm px-6"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, type: "spring", bounce: 0.3 }}
        className="bg-card rounded-3xl p-8 max-w-sm w-full text-center shadow-warm-lg relative"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", bounce: 0.5 }}
          className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6"
        >
          <CheckCircle2 className="w-10 h-10 text-primary" />
        </motion.div>

        <h2 className="font-display text-3xl font-700 text-foreground mb-2">
          Order Confirmed!
        </h2>
        <p className="font-body text-muted-foreground leading-relaxed">
          Thank you for your order from Layers Bakeshop. We've received your
          payment and will have your treats ready soon.
        </p>
        <p className="font-body text-xs text-muted-foreground/60 mt-4">
          A confirmation email will be sent to you shortly.
        </p>

        <Button
          onClick={onClose}
          className="mt-6 w-full bg-primary hover:bg-primary/90 text-primary-foreground font-body font-semibold py-5 rounded-full"
        >
          Back to Shop
        </Button>
      </motion.div>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// NavLink
// ---------------------------------------------------------------------------
function NavLink({
  href,
  children,
  onClick,
}: { href: string; children: React.ReactNode; onClick?: () => void }) {
  return (
    <a
      href={href}
      data-ocid="nav.link"
      onClick={onClick}
      className="text-foreground/70 hover:text-primary transition-colors duration-200 font-body font-medium text-sm tracking-wide"
    >
      {children}
    </a>
  );
}

// ---------------------------------------------------------------------------
// Navbar
// ---------------------------------------------------------------------------
function Navbar({
  shopName,
  cartCount,
  onCartOpen,
}: {
  shopName: string;
  cartCount: number;
  onCartOpen: () => void;
}) {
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
          <button
            type="button"
            data-ocid="nav.link"
            onClick={onCartOpen}
            className="relative flex items-center gap-1.5 text-foreground/70 hover:text-primary transition-colors duration-200 font-body font-medium text-sm tracking-wide"
          >
            <ShoppingCart className="w-4 h-4" />
            Pay
            {cartCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </nav>

        {/* Mobile Toggle */}
        <div className="flex md:hidden items-center gap-3">
          {cartCount > 0 && (
            <button
              type="button"
              onClick={onCartOpen}
              className="relative p-2"
              aria-label="Open cart"
            >
              <ShoppingCart className="w-5 h-5 text-primary" />
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            </button>
          )}
          <button
            type="button"
            className="p-2 rounded-lg hover:bg-muted transition-colors"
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
              <button
                type="button"
                data-ocid="nav.link"
                onClick={() => {
                  setMobileOpen(false);
                  onCartOpen();
                }}
                className="flex items-center gap-2 text-primary font-body font-semibold py-1 text-left"
              >
                <ShoppingCart className="w-4 h-4" />
                View Cart & Pay
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

// ---------------------------------------------------------------------------
// HeroSection
// ---------------------------------------------------------------------------
function HeroSection() {
  return (
    <section
      id="home"
      className="relative h-screen min-h-[600px] flex items-center justify-center overflow-hidden"
    >
      <div className="absolute inset-0">
        <img
          src="/assets/generated/hero-banner.dim_1200x600.jpg"
          alt="Layers Bakeshop"
          className="w-full h-full object-cover"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-foreground/60 via-foreground/40 to-foreground/70" />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-transparent to-primary/10" />
      </div>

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

// ---------------------------------------------------------------------------
// MenuSection
// ---------------------------------------------------------------------------
function MenuSection() {
  return (
    <section
      id="menu"
      data-ocid="menu.section"
      className="py-24 px-6 bg-muted/40"
    >
      <div className="max-w-6xl mx-auto">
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

// ---------------------------------------------------------------------------
// PopularSection
// ---------------------------------------------------------------------------
function PopularSection({
  items,
  onAddToCart,
}: {
  items: typeof DEFAULT_POPULAR_ITEMS;
  onAddToCart: (item: (typeof DEFAULT_POPULAR_ITEMS)[0]) => void;
}) {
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
                className="bg-card rounded-2xl overflow-hidden shadow-warm hover:shadow-warm-lg transition-all duration-300 group flex flex-col"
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
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="font-display text-lg font-600 text-foreground mb-1 leading-snug">
                    {item.name}
                  </h3>
                  <p className="font-body text-sm text-muted-foreground leading-relaxed mb-3 flex-1">
                    {item.description}
                  </p>
                  <div className="flex items-center justify-between mt-auto pt-3 border-t border-border">
                    <p className="font-body text-sm font-semibold text-primary">
                      Rs. {item.price.toString()}
                    </p>
                    <Button
                      size="sm"
                      data-ocid={`popular.add_button.${i + 1}`}
                      onClick={() => onAddToCart(item)}
                      className="bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground border-0 font-body font-semibold text-xs rounded-full px-4 transition-all duration-200"
                    >
                      <Plus className="w-3 h-3 mr-1" />
                      Add
                    </Button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// OrderSection
// ---------------------------------------------------------------------------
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

// ---------------------------------------------------------------------------
// ContactFooter
// ---------------------------------------------------------------------------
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

// ---------------------------------------------------------------------------
// AppContent
// ---------------------------------------------------------------------------
function AppContent() {
  const { actor } = useActor();
  const initRef = useRef(false);
  const { data: shopInfo } = useShopInfo();
  const { data: popularItems } = usePopularItems();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  // Check for Stripe success redirect
  const [showSuccess, setShowSuccess] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return !!params.get("session_id");
  });

  useEffect(() => {
    if (actor && !initRef.current) {
      initRef.current = true;
      actor.initializeData().catch(console.error);
    }
  }, [actor]);

  // Clean up URL after showing success
  useEffect(() => {
    if (showSuccess) {
      const url = new URL(window.location.href);
      url.searchParams.delete("session_id");
      window.history.replaceState({}, "", url.toString());
    }
  }, [showSuccess]);

  const displayItems = (
    popularItems && popularItems.length > 0
      ? popularItems
      : DEFAULT_POPULAR_ITEMS
  ) as typeof DEFAULT_POPULAR_ITEMS;

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleAddToCart = useCallback(
    (item: (typeof DEFAULT_POPULAR_ITEMS)[0]) => {
      setCart((prev) => {
        const existing = prev.find((c) => c.name === item.name);
        if (existing) {
          return prev.map((c) =>
            c.name === item.name ? { ...c, quantity: c.quantity + 1 } : c,
          );
        }
        return [...prev, { ...item, quantity: 1 }];
      });
    },
    [],
  );

  const handleIncrement = useCallback((name: string) => {
    setCart((prev) =>
      prev.map((c) =>
        c.name === name ? { ...c, quantity: c.quantity + 1 } : c,
      ),
    );
  }, []);

  const handleDecrement = useCallback((name: string) => {
    setCart((prev) =>
      prev
        .map((c) => (c.name === name ? { ...c, quantity: c.quantity - 1 } : c))
        .filter((c) => c.quantity > 0),
    );
  }, []);

  const handleRemove = useCallback((name: string) => {
    setCart((prev) => prev.filter((c) => c.name !== name));
  }, []);

  return (
    <div className="min-h-screen">
      <Navbar
        shopName={shopInfo?.name ?? "Layers"}
        cartCount={cartCount}
        onCartOpen={() => setCartOpen(true)}
      />

      <CartSheet
        cart={cart}
        onIncrement={handleIncrement}
        onDecrement={handleDecrement}
        onRemove={handleRemove}
        open={cartOpen}
        onOpenChange={setCartOpen}
      />

      <AnimatePresence>
        {showSuccess && (
          <PaymentSuccess onClose={() => setShowSuccess(false)} />
        )}
      </AnimatePresence>

      <main>
        <HeroSection />
        <MenuSection />
        <PopularSection items={displayItems} onAddToCart={handleAddToCart} />
        <OrderSection />
      </main>
      <ContactFooter shopInfo={shopInfo} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------
export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}
