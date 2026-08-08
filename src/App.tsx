import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion';
import { create } from 'zustand';
import {
  ArrowRight,
  Award,
  Bike,
  ChefHat,
  ChevronRight,
  Clock,
  CreditCard,
  Flame,
  Gift,
  Heart,
  MapPin,
  Menu as MenuIcon,
  Minus,
  PackageCheck,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Timer,
  Trash2,
  Truck,
  Utensils,
  X,
  Zap,
} from 'lucide-react';

type Category =
  | 'Fried Chicken'
  | 'Burgers'
  | 'Wings'
  | 'Popcorn Chicken'
  | 'Rice Bowls'
  | 'Wraps'
  | 'Sandwiches'
  | 'Combos'
  | 'Family Meals'
  | 'Drinks'
  | 'Desserts'
  | 'Sides';

type Product = {
  id: string;
  name: string;
  category: Category;
  description: string;
  rating: number;
  price: number;
  calories: number;
  spice: number;
  popular: number;
  image: string;
  badge?: string;
  ingredients: string[];
};

type CartLine = { product: Product; qty: number };

const images = {
  // Fried chicken — crispy golden pieces
  crispy: 'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=1200&q=85',
  // Spicy / hot chicken
  spicy: 'https://images.unsplash.com/photo-1598514983318-2f64f8f4796c?auto=format&fit=crop&w=1200&q=85',
  // Nashville hot chicken
  nashville: 'https://images.unsplash.com/photo-1632778149955-e80f8ceca2e8?auto=format&fit=crop&w=1200&q=85',
  // Honey butter chicken
  honey: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=1200&q=85',
  // Garlic chicken
  garlic: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=85',
  // Chicken wings — BBQ
  wings: 'https://images.unsplash.com/photo-1527477396000-e27163b481c2?auto=format&fit=crop&w=1200&q=85',
  // Korean fried chicken
  korean: 'https://images.unsplash.com/photo-1635363638580-c2809d049eee?auto=format&fit=crop&w=1200&q=85',
  // Peri peri wings
  peri: 'https://images.unsplash.com/photo-1608039829572-78524f79c4c7?auto=format&fit=crop&w=1200&q=85',
  // Classic burger
  burger: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=85',
  // Double burger
  double: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=1200&q=85',
  // Wrap
  wrap: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=1200&q=85',
  // Rice bowl
  rice: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=1200&q=85',
  // Popcorn chicken — bite-size pieces
  popcorn: 'https://images.unsplash.com/photo-1625398407796-82650a8c135f?auto=format&fit=crop&w=1200&q=85',
  // Fries
  fries: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=1200&q=85',
  // Onion rings
  rings: 'https://images.unsplash.com/photo-1639024471283-03518883512d?auto=format&fit=crop&w=1200&q=85',
  // Brownie
  brownie: 'https://images.unsplash.com/photo-1564355808539-22fda35bed7e?auto=format&fit=crop&w=1200&q=85',
  // Lava cake / ice cream
  lava: 'https://images.unsplash.com/photo-1617305855058-336d24456869?auto=format&fit=crop&w=1200&q=85',
  // Cola / drinks
  cola: 'https://images.unsplash.com/photo-1581636625402-29b2a704ef13?auto=format&fit=crop&w=1200&q=85',
  // Milkshake
  shake: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=1200&q=85',
};

const products: Product[] = [
  ['classic-crispy', 'Classic Crispy Chicken', 'Fried Chicken', 'Buttermilk brined, pressure fried, finished with amber crunch.', 4.9, 12.5, 720, 1, 98, images.crispy, 'Bestseller'],
  ['hot-spicy', 'Hot & Spicy Chicken', 'Fried Chicken', 'Cayenne crust, chile oil glaze, pickled pepper dust.', 4.8, 13.75, 760, 4, 94, images.spicy, 'Hot'],
  ['nashville', 'Nashville Chicken', 'Fried Chicken', 'Fire-red Nashville glaze over shattering crispy thighs.', 4.9, 14.5, 790, 5, 96, images.nashville, 'Chef Pick'],
  ['honey-butter', 'Honey Butter Chicken', 'Fried Chicken', 'Whipped honey butter, sea salt, and warm biscuit crumble.', 4.7, 13.25, 740, 1, 88, images.honey],
  ['garlic-chicken', 'Garlic Chicken', 'Fried Chicken', 'Roasted garlic glaze, sesame, scallions, crisp skin.', 4.8, 13.95, 735, 2, 90, images.garlic],
  ['bbq-wings', 'BBQ Wings', 'Wings', 'Smoked maple BBQ, charred edges, ranch snow.', 4.6, 10.95, 610, 1, 82, images.wings],
  ['buffalo-wings', 'Buffalo Wings', 'Wings', 'Classic buffalo heat with blue cheese cream.', 4.7, 11.5, 630, 4, 87, images.spicy, 'Crowd Fav'],
  ['korean-wings', 'Korean Wings', 'Wings', 'Gochujang glaze, toasted sesame, scallion lift.', 4.9, 12.25, 650, 3, 93, images.korean, 'Bestseller'],
  ['peri-wings', 'Peri Peri Wings', 'Wings', 'Smoky citrus peri peri with cooling herb dip.', 4.6, 11.75, 625, 4, 84, images.peri],
  ['garlic-parm', 'Garlic Parmesan Wings', 'Wings', 'Parmesan snow, garlic butter, parsley oil.', 4.8, 12, 640, 1, 89, images.garlic],
  ['crispy-burger', 'Crispy Chicken Burger', 'Burgers', 'Crunchy breast filet, brioche, amber mayo, pickles.', 4.9, 11.95, 680, 2, 99, images.burger, 'Bestseller'],
  ['double-burger', 'Double Chicken Burger', 'Burgers', 'Two crisp filets, cheddar, slaw, secret sauce.', 4.8, 15.5, 940, 2, 91, images.double],
  ['cheese-burger', 'Cheese Chicken Burger', 'Burgers', 'Crispy chicken, melted cheddar, smoky aioli.', 4.6, 12.75, 720, 1, 78, images.burger],
  ['spicy-burger', 'Spicy Burger', 'Burgers', 'Pepper crisp filet, jalapeno relish, flame mayo.', 4.7, 12.95, 735, 5, 86, images.spicy, 'Hot'],
  ['chicken-wrap', 'Chicken Wrap', 'Wraps', 'Crispy strips, greens, tomato, amber ranch.', 4.6, 9.95, 520, 1, 76, images.wrap],
  ['grilled-wrap', 'Grilled Wrap', 'Wraps', 'Chargrilled chicken, quinoa crunch, lemon herb sauce.', 4.7, 10.95, 480, 1, 80, images.wrap],
  ['spicy-wrap', 'Spicy Wrap', 'Wraps', 'Fire strips, slaw, hot honey, chili crisp.', 4.8, 10.75, 560, 4, 85, images.wrap],
  ['rice-bowl', 'Chicken Rice Bowl', 'Rice Bowls', 'Crispy chicken, garlic rice, corn, amber drizzle.', 4.8, 12.95, 710, 2, 88, images.rice],
  ['korean-bowl', 'Korean Rice Bowl', 'Rice Bowls', 'Korean wings, kimchi slaw, sesame rice.', 4.9, 13.95, 760, 3, 92, images.korean, 'New'],
  ['teriyaki-bowl', 'Teriyaki Bowl', 'Rice Bowls', 'Glazed chicken, jasmine rice, cucumber, nori.', 4.7, 12.95, 690, 1, 79, images.rice],
  ['popcorn', 'Popcorn Chicken', 'Popcorn Chicken', 'Bite-size crunch with three dipping sauces.', 4.8, 8.95, 580, 2, 90, images.popcorn],
  ['nuggets', 'Chicken Nuggets', 'Sides', 'Golden hand-cut nuggets with amber ketchup.', 4.5, 7.95, 510, 1, 72, images.popcorn],
  ['strips', 'Chicken Strips', 'Sides', 'Long-cut tenders, crisp ridges, house ranch.', 4.7, 9.25, 590, 1, 83, images.crispy],
  ['fries', 'Fries', 'Sides', 'Skin-on fries with chicken salt.', 4.5, 4.95, 390, 0, 70, images.fries],
  ['cheese-fries', 'Cheese Fries', 'Sides', 'Fries, molten cheddar, crispy chicken bits.', 4.7, 6.95, 620, 1, 81, images.fries],
  ['onion-rings', 'Onion Rings', 'Sides', 'Beer-battered rings with chipotle dip.', 4.4, 5.95, 430, 1, 65, images.rings],
  ['brownie', 'Brownie', 'Desserts', 'Dark chocolate slab, salted caramel gloss.', 4.8, 6.25, 520, 0, 76, images.brownie],
  ['ice-cream', 'Ice Cream', 'Desserts', 'Vanilla bean soft scoop with honey crunch.', 4.6, 4.5, 280, 0, 68, images.lava],
  ['lava-cake', 'Chocolate Lava Cake', 'Desserts', 'Warm center, cocoa crumble, cream ribbon.', 4.9, 7.25, 610, 0, 87, images.lava],
  ['coke', 'Coke', 'Drinks', 'Ice-cold classic cola.', 4.4, 2.95, 150, 0, 54, images.cola],
  ['pepsi', 'Pepsi', 'Drinks', 'Chilled cola with a bright fizz.', 4.3, 2.95, 150, 0, 52, images.cola],
  ['sprite', 'Sprite', 'Drinks', 'Lemon-lime sparkle over pebble ice.', 4.3, 2.95, 140, 0, 51, images.cola],
  ['lemon-tea', 'Lemon Tea', 'Drinks', 'Black tea, citrus, mint, amber syrup.', 4.6, 3.95, 120, 0, 61, images.shake],
  ['mojito', 'Mojito', 'Drinks', 'Mint, lime, soda snap, crushed ice.', 4.7, 4.25, 130, 0, 69, images.shake],
  ['milkshake', 'Milkshake', 'Drinks', 'Vanilla cream shake with toasted sugar.', 4.8, 5.95, 440, 0, 74, images.shake],
  ['club-sandwich', 'Crispy Club Sandwich', 'Sandwiches', 'Crispy chicken, lettuce, tomato, cheddar, house mayo.', 4.7, 10.95, 650, 1, 83, images.burger],
  ['grilled-sandwich', 'Grilled Chicken Sandwich', 'Sandwiches', 'Chargrilled breast, herb aioli, cucumber, toasted bun.', 4.6, 10.5, 540, 1, 77, images.double],
  ['hot-honey-sandwich', 'Hot Honey Sandwich', 'Sandwiches', 'Pepper crisp chicken, hot honey, slaw, pickles.', 4.8, 11.75, 690, 3, 89, images.spicy, 'Hot'],
  ['classic-combo', 'Classic Chicken Combo', 'Combos', 'Two crispy pieces, fries, dip, and a chilled drink.', 4.8, 16.95, 1050, 1, 92, images.crispy, 'Bestseller'],
  ['burger-combo', 'Burger Combo', 'Combos', 'Crispy chicken burger with fries and lemonade.', 4.7, 15.95, 980, 2, 88, images.burger],
  ['wings-combo', 'Wings Combo', 'Combos', 'Eight wings, fries, ranch, and cola over ice.', 4.8, 17.5, 1120, 3, 90, images.wings],
  ['rice-combo', 'Rice Bowl Combo', 'Combos', 'Chicken rice bowl with onion rings and iced tea.', 4.6, 16.25, 1040, 1, 78, images.rice],
  ['family-crunch-box', 'Family Crunch Box', 'Family Meals', 'Ten crispy pieces, two fries, four dips, four drinks.', 4.9, 39.95, 3200, 2, 96, images.crispy, 'Family'],
  ['wings-party-box', 'Wings Party Box', 'Family Meals', 'Twenty-four glazed wings with three signature sauces.', 4.8, 34.95, 2880, 3, 91, images.korean],
  ['burger-family-meal', 'Burger Family Meal', 'Family Meals', 'Four chicken burgers, large fries, nuggets, and drinks.', 4.7, 42.95, 3400, 2, 87, images.double],
  ['tender-family-tray', 'Tender Family Tray', 'Family Meals', 'Twelve hand-cut tenders with slaw, dips, and fries.', 4.8, 36.95, 2950, 1, 89, images.crispy],
  ['loaded-popcorn', 'Loaded Popcorn Chicken', 'Popcorn Chicken', 'Popcorn chicken with cheese sauce, jalapenos, and ranch.', 4.7, 10.25, 720, 3, 84, images.popcorn],
  ['sweet-chili-popcorn', 'Sweet Chili Popcorn', 'Popcorn Chicken', 'Crispy bites tossed in sweet chili glaze and sesame.', 4.8, 9.75, 640, 2, 86, images.korean],
  ['mango-tea', 'Mango Iced Tea', 'Drinks', 'Mango black tea, lemon, mint, and crushed ice.', 4.6, 4.25, 135, 0, 66, images.shake],
  ['strawberry-shake', 'Strawberry Milkshake', 'Drinks', 'Creamy strawberry shake with vanilla soft cream.', 4.7, 6.25, 460, 0, 71, images.shake],
  ['caramel-shake', 'Salted Caramel Shake', 'Drinks', 'Caramel shake with sea salt and whipped cream.', 4.8, 6.5, 510, 0, 75, images.shake],
  ['apple-pie', 'Apple Hand Pie', 'Desserts', 'Warm apple filling in a crisp golden pastry pocket.', 4.6, 4.95, 360, 0, 69, images.lava],
  ['churro-bites', 'Churro Bites', 'Desserts', 'Cinnamon sugar bites with chocolate dipping sauce.', 4.7, 5.95, 430, 0, 73, images.brownie],
  ['cookie-skillet', 'Cookie Skillet', 'Desserts', 'Warm chocolate chip cookie with vanilla cream.', 4.8, 7.5, 620, 0, 80, images.lava],
  ['coleslaw', 'Creamy Coleslaw', 'Sides', 'Cool cabbage slaw with peppered buttermilk dressing.', 4.4, 3.95, 210, 0, 58, images.wrap],
  ['mac-cheese', 'Mac & Cheese', 'Sides', 'Baked macaroni with cheddar cream and crisp crumbs.', 4.7, 5.95, 520, 0, 79, images.fries],
  ['corn-ribs', 'Corn Ribs', 'Sides', 'Charred corn ribs with lime butter and chili salt.', 4.6, 5.5, 310, 2, 74, images.rice],
  ['biscuit-honey', 'Honey Butter Biscuit', 'Sides', 'Warm biscuit glazed with whipped honey butter.', 4.8, 3.75, 330, 0, 82, images.honey],
].map(([id, name, category, description, rating, price, calories, spice, popular, image, badge]) => ({
  id,
  name,
  category,
  description,
  rating,
  price,
  calories,
  spice,
  popular,
  image,
  badge,
  ingredients: ['free-range chicken', 'buttermilk', 'house spice', 'amber glaze', 'fresh herbs'],
} as Product));

const categories: Category[] = ['Fried Chicken', 'Burgers', 'Wings', 'Popcorn Chicken', 'Rice Bowls', 'Wraps', 'Sandwiches', 'Combos', 'Family Meals', 'Drinks', 'Desserts', 'Sides'];

type Store = {
  cart: CartLine[];
  wishlist: string[];
  coupon: string;
  add: (product: Product, qty?: number) => void;
  inc: (id: string) => void;
  dec: (id: string) => void;
  remove: (id: string) => void;
  toggleWish: (id: string) => void;
  setCoupon: (coupon: string) => void;
  clear: () => void;
};

const useStore = create<Store>((set) => ({
  cart: [],
  wishlist: JSON.parse(localStorage.getItem('Crunch-wishlist') || '[]'),
  coupon: '',
  add: (product, qty = 1) => set((s) => {
    const found = s.cart.find((line) => line.product.id === product.id);
    return { cart: found ? s.cart.map((line) => line.product.id === product.id ? { ...line, qty: line.qty + qty } : line) : [...s.cart, { product, qty }] };
  }),
  inc: (id) => set((s) => ({ cart: s.cart.map((line) => line.product.id === id ? { ...line, qty: line.qty + 1 } : line) })),
  dec: (id) => set((s) => ({ cart: s.cart.map((line) => line.product.id === id ? { ...line, qty: Math.max(1, line.qty - 1) } : line) })),
  remove: (id) => set((s) => ({ cart: s.cart.filter((line) => line.product.id !== id) })),
  toggleWish: (id) => set((s) => {
    const wishlist = s.wishlist.includes(id) ? s.wishlist.filter((item) => item !== id) : [...s.wishlist, id];
    localStorage.setItem('Crunch-wishlist', JSON.stringify(wishlist));
    return { wishlist };
  }),
  setCoupon: (coupon) => set({ coupon }),
  clear: () => set({ cart: [], coupon: '' }),
}));

const money = (value: number) => `$${value.toFixed(2)}`;
const fade = { hidden: { opacity: 0, y: 28, filter: 'blur(10px)' }, show: { opacity: 1, y: 0, filter: 'blur(0px)' } };

function TiltCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-80, 80], [8, -8]);
  const rotateY = useTransform(x, [-80, 80], [-8, 8]);
  return (
    <motion.div
      style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
      onMouseMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        x.set(event.clientX - rect.left - rect.width / 2);
        y.set(event.clientY - rect.top - rect.height / 2);
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      whileHover={{ y: -8 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function App() {
  const [page, setPage] = useState('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | 'All'>('All');
  const [sort, setSort] = useState('popular');
  const [orderId, setOrderId] = useState('CLX-84291');
  const cart = useStore((s) => s.cart);
  const count = cart.reduce((sum, line) => sum + line.qty, 0);
  const mouseX = useSpring(0, { stiffness: 90, damping: 22 });
  const mouseY = useSpring(0, { stiffness: 90, damping: 22 });

  useEffect(() => {
    document.title = 'Crunch Luxe - Premium Chicken Kitchen';
    const move = (event: MouseEvent) => {
      mouseX.set(event.clientX);
      mouseY.set(event.clientY);
    };
    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, [mouseX, mouseY]);

  const filtered = useMemo(() => {
    const list = products.filter((item) => (category === 'All' || item.category === category) && `${item.name} ${item.description}`.toLowerCase().includes(query.toLowerCase()));
    return [...list].sort((a, b) => sort === 'price' ? a.price - b.price : sort === 'rating' ? b.rating - a.rating : b.popular - a.popular);
  }, [category, query, sort]);

  const navigate = (target: string) => {
    setPage(target);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="site-shell">
      <motion.div className="cursor-glow" style={{ x: mouseX, y: mouseY }} />
      <div className="ambient-grid" />
      <Particles />
      <AnimatePresence mode="wait">
        <motion.main key={page} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} transition={{ duration: 0.42 }}>
          {page === 'home' && <Home navigate={navigate} openProduct={setSelected} />}
          {page === 'menu' && <MenuPage filtered={filtered} query={query} setQuery={setQuery} category={category} setCategory={setCategory} sort={sort} setSort={setSort} openProduct={setSelected} />}
          {page === 'offers' && <Offers />}
          {page === 'orders' && <Orders orderId={orderId} setOrderId={setOrderId} />}
          {page === 'about' && <About />}
          {page === 'contact' && <Contact />}
          {page === 'checkout' && <Checkout setOrderId={setOrderId} navigate={navigate} />}
        </motion.main>
      </AnimatePresence>
      <Navbar page={page} navigate={navigate} cartCount={count} openCart={() => setCartOpen(true)} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <Footer navigate={navigate} />
      <CartDrawer open={cartOpen} close={() => setCartOpen(false)} checkout={() => { setCartOpen(false); navigate('checkout'); }} />
      <ProductModal product={selected} close={() => setSelected(null)} />
    </div>
  );
}

function Navbar({ page, navigate, cartCount, openCart, menuOpen, setMenuOpen }: { page: string; navigate: (p: string) => void; cartCount: number; openCart: () => void; menuOpen: boolean; setMenuOpen: (v: boolean) => void }) {
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();

  const links = [
    ['home', 'Home'],
    ['menu', 'Menu'],
    ['about', 'About Us'],
    ['contact', 'Contact'],
  ];

  useMotionValueEvent(scrollY, 'change', (latest) => {
    if (latest > 20) {
      setScrolled(true);
    } else if (latest <= 5) {
      setScrolled(false);
    }
  });

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop =
        window.scrollY ||
        window.pageYOffset ||
        document.documentElement.scrollTop ||
        document.body.scrollTop ||
        0;
      if (scrollTop > 20) {
        setScrolled(true);
      } else if (scrollTop <= 5) {
        setScrolled(false);
      }
    };

    handleScroll();

    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <header className={`nav-wrap${scrolled ? ' nav-scrolled' : ''}`}>
      <nav className="nav">
        <button className="brand" onClick={() => navigate('home')} aria-label="Crunch Luxe home">
          Crunch <span>&</span> Puff
        </button>
        <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
          {links.map(([link, label]) => (
            <button key={link} className={page === link ? 'active' : ''} onClick={() => navigate(link)}>{label}</button>
          ))}
        </div>
        <div className="nav-actions">
          <button className="icon-button" onClick={openCart} aria-label="Open cart">
            <ShoppingBag size={18} />
            {cartCount > 0 && <span className="cart-dot">{cartCount}</span>}
          </button>
          <button className="signup-button" onClick={() => navigate('checkout')}>Sign Up</button>
          <button className="icon-button mobile-only" onClick={() => setMenuOpen(!menuOpen)} aria-label="Open navigation">
            {menuOpen ? <X size={20} /> : <MenuIcon size={20} />}
          </button>
        </div>
      </nav>
    </header>
  );
}

function Home({ navigate, openProduct }: { navigate: (p: string) => void; openProduct: (p: Product) => void }) {
  const featured = [products[10], products[18], products[7], products[0]];
  return (
    <>
      <section className="hero">
        <motion.div className="hero-copy" variants={fade} initial="hidden" animate="show" transition={{ duration: 0.8 }}>
          <h1>it's not just Food, It's an Experience.</h1>
          <div className="hero-actions">
            <MagneticButton onClick={() => navigate('menu')}>View Menu</MagneticButton>
            <button className="ghost-button" onClick={() => navigate('checkout')}>Book A Table</button>
          </div>
          <div className="hero-reviews">
            <span>Reviews</span>
            <div className="avatar-stack"><b>AR</b><b>MK</b><b>SL</b><em>4.9</em></div>
            <div className="stars">{Array.from({ length: 5 }).map((_, index) => <Star key={index} size={17} fill="currentColor" />)}</div>
          </div>
        </motion.div>
        <motion.div className="hero-plate" initial={{ scale: 0.92, opacity: 0, rotate: -4 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ duration: 0.9 }}>
          <img src={images.rice} alt="Fresh chicken rice bowl" />
          <span className="garnish leaf-one" />
          <span className="garnish leaf-two" />
          <span className="garnish tomato-one" />
        </motion.div>
        <div className="hero-menu-row">
          <button className="round-arrow" aria-label="Previous item"><ChevronRight size={18} /></button>
          {featured.map((product) => <React.Fragment key={product.id}><HeroMenuCard product={product} openProduct={openProduct} /></React.Fragment>)}
          <button className="round-arrow next" aria-label="Next item"><ChevronRight size={18} /></button>
        </div>
      </section>
      <SectionIntro eyebrow="Featured Menu" title="Simple favorites, prepared beautifully." />
      <ProductGrid items={featured} openProduct={openProduct} />
      <WhyChoose />
      <section className="cta-band">
        <h2>Fresh food, quick service, and a table when you need one.</h2>
        <MagneticButton onClick={() => navigate('menu')}>Start an Order <ShoppingBag size={18} /></MagneticButton>
      </section>
    </>
  );
}

function HeroMenuCard({ product, openProduct }: { product: Product; openProduct: (p: Product) => void }) {
  const add = useStore((s) => s.add);
  return (
    <motion.article className="hero-menu-card" whileHover={{ y: -8 }}>
      <button className="hero-menu-image" onClick={() => openProduct(product)}><img src={product.image} alt={product.name} /></button>
      <h3>{product.name}</h3>
      <p>{product.category}</p>
      <div><strong>{money(product.price)}</strong><button onClick={() => add(product)} aria-label={`Add ${product.name}`}><ShoppingBag size={16} /></button></div>
    </motion.article>
  );
}

function MenuPage({ filtered, query, setQuery, category, setCategory, sort, setSort, openProduct }: { filtered: Product[]; query: string; setQuery: (v: string) => void; category: Category | 'All'; setCategory: (v: Category | 'All') => void; sort: string; setSort: (v: string) => void; openProduct: (p: Product) => void }) {
  return (
    <section className="page-section">
      <SectionIntro eyebrow="Menu" title="Find your crunch." />
      <div className="menu-tools glass-panel">
        <label className="search-box"><Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search chicken, wings, bowls..." /></label>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort menu">
          <option value="popular">Sort by popularity</option>
          <option value="rating">Sort by rating</option>
          <option value="price">Sort by price</option>
        </select>
      </div>
      <div className="category-strip">
        {(['All', ...categories] as const).map((item) => (
          <button key={item} className={category === item ? 'selected' : ''} onClick={() => setCategory(item)}>{item}</button>
        ))}
      </div>
      <ProductGrid items={filtered} openProduct={openProduct} />
    </section>
  );
}

function ProductGrid({ items, openProduct }: { items: Product[]; openProduct: (p: Product) => void }) {
  return (
    <motion.div className="product-grid" initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }} transition={{ staggerChildren: 0.055 }}>
      {items.map((product) => <React.Fragment key={product.id}><ProductCard product={product} openProduct={openProduct} /></React.Fragment>)}
    </motion.div>
  );
}

function ProductCard({ product, openProduct }: { product: Product; openProduct: (p: Product) => void }) {
  const add = useStore((s) => s.add);
  const wishlist = useStore((s) => s.wishlist);
  const toggleWish = useStore((s) => s.toggleWish);
  const wished = wishlist.includes(product.id);
  return (
    <motion.article variants={fade}>
      <TiltCard className="product-card glass-panel">
        <button className={`wish ${wished ? 'on' : ''}`} onClick={() => toggleWish(product.id)} aria-label="Favorite item"><Heart size={18} fill={wished ? 'currentColor' : 'none'} /></button>
        {product.badge && <span className="badge">{product.badge}</span>}
        <button className="product-image" onClick={() => openProduct(product)}><img src={product.image} alt={product.name} loading="lazy" /></button>
        <div className="product-body">
          <div><h3>{product.name}</h3><p>{product.description}</p></div>
          <div className="meta-row"><span><Star size={15} fill="currentColor" /> {product.rating}</span><span>{product.calories} cal</span><span>{product.spice ? `Heat ${product.spice}/5` : 'Mild'}</span></div>
          <div className="price-row"><strong>{money(product.price)}</strong><button onClick={() => add(product)}><Plus size={17} /> Add</button></div>
        </div>
      </TiltCard>
    </motion.article>
  );
}

function ProductModal({ product, close }: { product: Product | null; close: () => void }) {
  const add = useStore((s) => s.add);
  const [qty, setQty] = useState(1);
  useEffect(() => setQty(1), [product?.id]);
  return (
    <AnimatePresence>
      {product && (
        <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="product-modal glass-panel" initial={{ opacity: 0, scale: 0.92, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}>
            <button className="icon-button modal-close" onClick={close}><X size={20} /></button>
            <div className="modal-gallery"><img src={product.image} alt={product.name} /><div><img src={product.image} alt="" /><img src={product.image} alt="" /></div></div>
            <div className="modal-copy">
              <span className="eyebrow"><Flame size={15} /> {product.category}</span>
              <h2>{product.name}</h2>
              <p>{product.description}</p>
              <div className="nutrition">
                <span>{product.calories} calories</span><span>{product.rating} rating</span><span>Spice {product.spice}/5</span>
              </div>
              <h4>Ingredients</h4>
              <p>{product.ingredients.join(', ')}.</p>
              <h4>Reviews</h4>
              <p>"Crisp that actually travels. The glaze is ridiculous."</p>
              <div className="modal-actions">
                <Quantity value={qty} dec={() => setQty(Math.max(1, qty - 1))} inc={() => setQty(qty + 1)} />
                <MagneticButton onClick={() => { add(product, qty); close(); }}>Add to Cart</MagneticButton>
                <button className="ghost-button" onClick={() => { add(product, qty); close(); }}>Buy Now</button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function CartDrawer({ open, close, checkout }: { open: boolean; close: () => void; checkout: () => void }) {
  const { cart, inc, dec, remove, coupon, setCoupon } = useStore();
  const subtotal = cart.reduce((sum, line) => sum + line.product.price * line.qty, 0);
  const discount = coupon.toUpperCase() === 'Crunch20' ? subtotal * 0.2 : 0;
  const delivery = subtotal > 45 || subtotal === 0 ? 0 : 4.99;
  const tax = (subtotal - discount) * 0.0825;
  const total = subtotal - discount + delivery + tax;
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="drawer-layer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button className="drawer-scrim" onClick={close} aria-label="Close cart" />
          <motion.aside className="cart-drawer glass-panel" initial={{ x: 420 }} animate={{ x: 0 }} exit={{ x: 460 }} transition={{ type: 'spring', damping: 28, stiffness: 240 }}>
            <div className="drawer-head"><h2>Your Cart</h2><button className="icon-button" onClick={close}><X size={20} /></button></div>
            <div className="cart-lines">
              <AnimatePresence initial={false}>
                {cart.length === 0 && <p className="empty">Your cart is waiting for something crispy.</p>}
                {cart.map((line) => (
                  <motion.div className="cart-line" key={line.product.id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }}>
                    <img src={line.product.image} alt={line.product.name} />
                    <div><h4>{line.product.name}</h4><span>{money(line.product.price)}</span><Quantity value={line.qty} inc={() => inc(line.product.id)} dec={() => dec(line.product.id)} /></div>
                    <button className="icon-button" onClick={() => remove(line.product.id)}><Trash2 size={17} /></button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            <input className="coupon" value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Coupon code: Crunch20" />
            <div className="totals">
              <span>Subtotal <b>{money(subtotal)}</b></span><span>Discount <b>-{money(discount)}</b></span><span>Delivery <b>{delivery ? money(delivery) : 'Free'}</b></span><span>Taxes <b>{money(tax)}</b></span><strong>Total <b>{money(total)}</b></strong>
            </div>
            <button className="checkout-button" disabled={!cart.length} onClick={checkout}>Checkout <ChevronRight size={18} /></button>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Checkout({ setOrderId, navigate }: { setOrderId: (id: string) => void; navigate: (page: string) => void }) {
  const [step, setStep] = useState(1);
  const [done, setDone] = useState(false);
  const clear = useStore((s) => s.clear);
  const cart = useStore((s) => s.cart);
  const placeOrder = () => {
    const id = `CLX-${Math.floor(10000 + Math.random() * 89999)}`;
    setOrderId(id);
    setDone(true);
    clear();
  };
  const fields = [
    ['Name', 'Phone', 'Email'],
    ['Address', 'Landmark', 'City', 'Pincode'],
    ['Home Delivery', 'Pickup'],
    ['Cash on Delivery', 'UPI', 'Card', 'Wallet'],
  ];
  const stepMeta = [
    { label: 'Customer Details', icon: '👤' },
    { label: 'Delivery Address', icon: '📍' },
    { label: 'Delivery Method', icon: '🚚' },
    { label: 'Payment', icon: '💳' },
    { label: 'Review Order', icon: '✅' },
  ];

  return (
    <section className="signup-page">
      <div className="signup-layout">
        {/* Left — Brand Panel */}
        <div className="signup-brand-panel">
          <div className="signup-brand-logo">Crunch <span>&</span> Puff</div>
          <div className="signup-brand-tagline">Premium chicken.<br />Midnight cravings.<br />Zero compromise.</div>
          <div className="signup-brand-dish">🍗</div>
          <ul className="signup-brand-perks">
            <li>✦ Free delivery on first order</li>
            <li>✦ Live order tracking</li>
            <li>✦ 4.9★ rated kitchen</li>
          </ul>
        </div>

        {/* Right — Form Card */}
        <div className="signup-form-card">
          {!done ? (
            <>
              <div className="signup-form-header">
                <h2>Let's get you sorted</h2>
                <p>Step {step} of 5 — {stepMeta[step - 1].label}</p>
              </div>

              {/* Step indicators */}
              <div className="signup-steps">
                {stepMeta.map((s, i) => (
                  <button
                    key={i}
                    className={`signup-step ${step === i + 1 ? 'active' : step > i + 1 ? 'done' : ''}`}
                    onClick={() => setStep(i + 1)}
                    title={s.label}
                  >
                    <span className="signup-step-icon">{step > i + 1 ? '✓' : s.icon}</span>
                    <span className="signup-step-num">{i + 1}</span>
                  </button>
                ))}
              </div>

              {/* Progress bar */}
              <div className="signup-progress">
                <div className="signup-progress-fill" style={{ width: `${((step - 1) / 4) * 100}%` }} />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  className="signup-fields"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.22 }}
                >
                  {step < 3 && fields[step - 1].map((field) => (
                    <div className="signup-input-wrap" key={field}>
                      <input className="signup-input" placeholder={field} />
                    </div>
                  ))}
                  {step === 3 && (
                    <div className="choice-group">
                      {fields[2].map((field) => (
                        <label className="choice" key={field}>
                          <input name="delivery" type="radio" defaultChecked={field === 'Home Delivery'} />
                          <span className="choice-tick"><svg viewBox="0 0 12 10" fill="none"><polyline points="1.5,5 4.5,8.5 10.5,1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></span>
                          <span className="choice-label">{field}</span>
                        </label>
                      ))}
                    </div>
                  )}
                  {step === 4 && (
                    <div className="choice-group">
                      {fields[3].map((field) => (
                        <label className="choice" key={field}>
                          <input name="pay" type="radio" defaultChecked={field === 'Cash on Delivery'} />
                          <span className="choice-tick"><svg viewBox="0 0 12 10" fill="none"><polyline points="1.5,5 4.5,8.5 10.5,1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></span>
                          <span className="choice-label">{field}</span>
                        </label>
                      ))}
                    </div>
                  )}
                  {step === 5 && (
                    <div className="signup-review">
                      {cart.length === 0
                        ? <p className="signup-empty">Add items from the menu before placing an order.</p>
                        : cart.map((line) => (
                          <div className="signup-review-line" key={line.product.id}>
                            <span>{line.qty}× {line.product.name}</span>
                            <b>{(line.product.price * line.qty / 100).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</b>
                          </div>
                        ))
                      }
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className="signup-actions">
                <button className="signup-back-btn" disabled={step === 1} onClick={() => setStep(step - 1)}>← Back</button>
                {step < 5
                  ? <button className="signup-continue-btn" onClick={() => setStep(step + 1)}>Continue →</button>
                  : <button className="signup-continue-btn" onClick={placeOrder}>🎉 Place Order</button>
                }
              </div>
            </>
          ) : (
            <motion.div className="signup-success" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              <div className="signup-success-icon">🎉</div>
              <h2>Order Confirmed!</h2>
              <p>Your kitchen timer is live.<br />Estimated delivery: <strong>28 minutes</strong>.</p>
              <button className="signup-continue-btn" onClick={() => navigate('orders')}>Track Order →</button>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}

function Orders({ orderId, setOrderId }: { orderId: string; setOrderId: (id: string) => void }) {
  const stages = ['Preparing', 'Cooking', 'Packed', 'Out for Delivery', 'Delivered'];
  return (
    <section className="page-section">
      <SectionIntro eyebrow="Orders" title="Track without logging in." />
      <div className="orders-shell glass-panel">
        <div className="menu-tools"><label className="search-box"><Search size={18} /><input value={orderId} onChange={(e) => setOrderId(e.target.value)} placeholder="Order ID or phone number" /></label><button>Find Order</button></div>
        <div className="timeline">{stages.map((stage, i) => <div className={i < 4 ? 'lit' : ''} key={stage}><span />{stage}</div>)}</div>
        <div className="partner-card"><Bike size={36} /><div><h3>Aarav is on the way</h3><p>Arrival in 14-18 minutes. Receipt ready for download.</p></div><button>Download receipt</button><button>Reorder</button></div>
      </div>
    </section>
  );
}

function Offers() {
  return (
    <section className="page-section">
      <SectionIntro eyebrow="Offers" title="Deals with a timer on them." />
      <div className="offer-grid">
        {['Crunch20', 'WINGRUSH', 'FAMILY45'].map((code, i) => <motion.div className="offer-card glass-panel" key={code} whileHover={{ y: -8, rotate: i - 1 }}><Gift size={32} /><h3>{i === 0 ? '20% off first order' : i === 1 ? 'Buy 8 wings, get 4' : 'Family box free fries'}</h3><p>Use {code} before the amber countdown melts away.</p><strong>00:{24 - i * 7}:59</strong></motion.div>)}
        <div className="wheel glass-panel"><div className="spin-wheel">SPIN</div><h3>Spin-to-win discount wheel</h3></div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section className="page-section">
      <SectionIntro eyebrow="About" title="Built around the sound of crunch." />
      <div className="story-grid">
        <img src={images.nashville} alt="Chef plating fried chicken" />
        <div className="glass-panel story-copy"><ChefHat size={42} /><h3>Small kitchen, obsessive standards.</h3><p>We brine overnight, fry in micro batches, and finish every order with sauces made in-house. The result is fast food with a chef's pulse.</p><div className="stats"><span><b>14</b> awards</span><span><b>3.2m</b> wings</span><span><b>98%</b> reorder love</span></div></div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section className="page-section">
      <SectionIntro eyebrow="Contact" title="Come hungry. Leave glossy-fingered." />
      <div className="contact-grid">
        <div className="map-panel glass-panel"><MapPin size={44} /><h3>Amber District Kitchen</h3><p>42 Golden Fry Ave, Downtown</p><p>Open daily, 11 AM - midnight</p></div>
        <form className="contact-form glass-panel"><input placeholder="Name" /><input placeholder="Email" /><textarea placeholder="Message" /><button>Send Message</button></form>
      </div>
    </section>
  );
}

function WhyChoose() {
  return <section className="feature-grid">{[[Zap, 'Fast fire', 'Average pickup in 18 minutes.'], [ShieldCheck, 'Fresh batch promise', 'No heat-lamp sadness.'], [Truck, 'Delivery built-in', 'Cart totals update instantly.'], [Award, 'Chef-level sauces', 'Glazes with actual personality.']].map(([Icon, title, text]) => <motion.div className="feature glass-panel" key={String(title)} variants={fade} initial="hidden" whileInView="show" viewport={{ once: true }}><Icon size={32} /><h3>{String(title)}</h3><p>{String(text)}</p></motion.div>)}</section>;
}

function ChefSpecials({ openProduct }: { openProduct: (p: Product) => void }) {
  const specials = [products[2], products[10], products[18]];
  return <><SectionIntro eyebrow="Chef Specials" title="Three signatures, zero restraint." /><ProductGrid items={specials} openProduct={openProduct} /></>;
}

function Reviews() {
  return <section className="reviews"><SectionIntro eyebrow="Reviews" title="People are saying the quiet part loudly." /><div className="review-row">{['Best delivery chicken in the city.', 'The Nashville box is pure theater.', 'Checkout took less time than choosing sauce.'].map((text, i) => <motion.div className="review-card glass-panel" key={text} whileHover={{ y: -7 }}><div className="avatar">{['AR', 'MK', 'SL'][i]}</div><p>{text}</p><span><Star size={15} fill="currentColor" /> 5.0</span></motion.div>)}</div></section>;
}

function BestSellers({ openProduct }: { openProduct: (p: Product) => void }) {
  return <><SectionIntro eyebrow="Best Sellers" title="The boxes that keep coming back." /><ProductGrid items={products.filter((p) => p.badge === 'Bestseller')} openProduct={openProduct} /></>;
}

function Gallery() {
  return <section className="gallery-section"><SectionIntro eyebrow="Gallery" title="A wall of amber appetite." /><div className="masonry">{[images.crispy, images.burger, images.wings, images.rice, images.fries, images.lava, images.wrap, images.korean].map((src, i) => <motion.img key={src + i} src={src} alt="Chicken restaurant gallery" loading="lazy" whileHover={{ scale: 1.04 }} />)}</div></section>;
}

function Footer({ navigate }: { navigate: (p: string) => void }) {
  return <footer><div className="footer-wave" /><div><h2>Crunch Luxe</h2><p>Amber chicken, midnight cravings, premium delivery.</p></div><div className="footer-links">{['menu', 'offers', 'orders', 'contact'].map((link) => <button key={link} onClick={() => navigate(link)}>{link}</button>)}</div><label className="newsletter"><input placeholder="Email for crispy drops" /><button>Join</button></label></footer>;
}

function SectionIntro({ eyebrow, title }: { eyebrow: string; title: string }) {
  return <motion.div className="section-intro" variants={fade} initial="hidden" whileInView="show" viewport={{ once: true }}><span className="eyebrow"><Sparkles size={15} /> {eyebrow}</span><h2>{title}</h2></motion.div>;
}

function MagneticButton({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) {
  return <motion.button className="magnetic-button" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={onClick}>{children}</motion.button>;
}

function Quantity({ value, inc, dec }: { value: number; inc: () => void; dec: () => void }) {
  return <div className="qty"><button onClick={dec}><Minus size={14} /></button><span>{value}</span><button onClick={inc}><Plus size={14} /></button></div>;
}

function FloatingCard({ label, value, className }: { label: string; value: string; className: string }) {
  return <motion.div className={`floating-card glass-panel ${className}`} animate={{ y: [0, -12, 0] }} transition={{ repeat: Infinity, duration: 4 }}><span>{label}</span><strong>{value}</strong></motion.div>;
}

function Particles() {
  return <div className="particles">{Array.from({ length: 22 }).map((_, i) => <span key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${i * -0.45}s`, animationDuration: `${7 + (i % 5)}s` }} />)}</div>;
}

export default App;
