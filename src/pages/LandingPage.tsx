import React, { useMemo, useState, useEffect } from 'react';
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  BellRing,
  Check,
  CreditCard,
  Eye,
  Flame,
  Layers,
  Lock,
  PiggyBank,
  Radar,
  RotateCcw,
  ShieldAlert,
  Skull,
  Sparkles,
  TrendingDown,
  Zap,
} from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer } from 'recharts';
import { useCountUp, useReducedMotion, useRipple } from '@/src/hooks';
import { DURATIONS, EASINGS, SPRINGS } from '@/src/lib/motion';
import { SubSlayerLogo } from '@/src/components/SubSlayerLogo';
import { Badge, Button, Card, ProgressRing, StatCard } from '@/src/components/ui';
import { RippleLayer } from '@/src/components/ui/RippleLayer';

interface LandingPageProps {
  onLaunchApp: () => void;
  onOpenSandbox: () => void;
}

const SECTIONS = [
  { id: 'problem', label: 'The Leak' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'features', label: 'Features' },
  { id: 'pricing', label: 'Pricing' },
] as const;

const PREVIEW_VAMPIRES = [
  { id: 'cultfit', name: 'Cult.fit Gym', cost: 1500, reason: '38d idle' },
  { id: 'adobe', name: 'Adobe CC', cost: 4000, reason: '+₹500 hike' },
  { id: 'news', name: 'News Bundle', cost: 199, reason: '35d idle' },
] as const;

const BASE_HEALTHY_MONTHLY = 1879;

const PROBLEM_STATS = [
  {
    label: 'Avg. forgotten spend / yr',
    value: 14800,
    prefix: '₹',
    sublabel: 'Silent auto-renewals & dormant trials',
    tone: 'crimson' as const,
    icon: <Flame className="h-4 w-4" />,
  },
  {
    label: 'Unused memberships',
    value: 38,
    suffix: '%',
    sublabel: 'Of paid subscriptions untouched in 30d',
    tone: 'amber' as const,
    icon: <ShieldAlert className="h-4 w-4" />,
  },
  {
    label: 'Silent price hikes',
    value: 3,
    suffix: 'x',
    sublabel: 'More frequent mid-year plan increases',
    tone: 'violet' as const,
    icon: <TrendingDown className="h-4 w-4" />,
  },
  {
    label: 'Average annual recovery',
    value: 18450,
    prefix: '₹',
    sublabel: 'Reclaimed after first vampire sweep',
    tone: 'emerald' as const,
    icon: <PiggyBank className="h-4 w-4" />,
  },
];

const HOW_STEPS = [
  {
    num: '01',
    title: 'Connect or log recurring bills in seconds',
    description:
      'Import your active services or run a 4-second Vampire Scan to surface forgotten cloud backups, dormant gym passes, and expiring free trials.',
    accent: 'text-[#22D3EE] border-[#22D3EE]/30 bg-[#22D3EE]/10',
  },
  {
    num: '02',
    title: 'Spot vampire drains before the next charge',
    description:
      'Our detection engine scores every subscription by inactivity, stealth price hikes, and trial conversion windows—ranking highest-impact leaks first.',
    accent: 'text-[#FF6B86] border-[#FF2D55]/30 bg-[#FF2D55]/10',
  },
  {
    num: '03',
    title: 'Slay with one guided flow & track real savings',
    description:
      'Execute clean cancellations with instant annualized savings tracking, undo protection, and pause/resume controls whenever you need a break.',
    accent: 'text-[#34D399] border-[#10B981]/30 bg-[#10B981]/10',
  },
];

const FEATURES = [
  {
    title: 'Vampire Radar Scan',
    description: '4-second sequential sweep that surfaces dormant tools and duplicate bundles.',
    icon: <Radar className="h-5 w-5 text-[#FF6B86]" />,
  },
  {
    title: 'Vampire Risk Score',
    description: 'Live 0–100 waste index showing exact monthly exposure at a glance.',
    icon: <Flame className="h-5 w-5 text-[#F59E0B]" />,
  },
  {
    title: '4-Step Slay Machine',
    description: 'Confirm, log reason, revoke, and celebrate with instant undo safety.',
    icon: <Skull className="h-5 w-5 text-[#FF2D55]" />,
  },
  {
    title: 'Trial Countdown Alerts',
    description: 'Amber warnings 72 hours before a free trial converts into full billing.',
    icon: <BellRing className="h-5 w-5 text-[#FBBF24]" />,
  },
  {
    title: 'Multi-Currency Engine',
    description: 'Switch instantly between INR, USD, and EUR across every metric and chart.',
    icon: <CreditCard className="h-5 w-5 text-[#22D3EE]" />,
  },
  {
    title: 'Saved Views & Bulk Actions',
    description: 'One-click filters for Vampires, Trials Ending, or custom bulk cleanups.',
    icon: <Layers className="h-5 w-5 text-[#A78BFA]" />,
  },
  {
    title: 'Price Hike Sparklines',
    description: 'Visual price history on every subscription so vendor creeps never hide.',
    icon: <Eye className="h-5 w-5 text-[#F472B6]" />,
  },
  {
    title: 'Local-First Privacy',
    description: 'Schema-validated browser persistence with zero credential harvesting.',
    icon: <Lock className="h-5 w-5 text-[#34D399]" />,
  },
];

const MARQUEE_SIGNALS = [
  { name: 'Adobe Creative Cloud', price: '₹4,000/mo', tag: 'Price hike', tone: '#FF2D55' },
  { name: 'Cult.fit Gym', price: '₹1,500/mo', tag: '38d idle', tone: '#FF2D55' },
  { name: 'Netflix', price: '₹649/mo', tag: 'Active', tone: '#7C3AED' },
  { name: 'Language Trial Plus', price: '₹299/mo', tag: 'Trial 2d left', tone: '#F59E0B' },
  { name: 'Canva Pro', price: '₹500/mo', tag: 'Active', tone: '#22D3EE' },
  { name: 'Digital News Bundle', price: '₹199/mo', tag: '35d idle', tone: '#FF2D55' },
  { name: 'Spotify', price: '₹179/mo', tag: 'Active', tone: '#10B981' },
  { name: 'iCloud+ 50GB', price: '₹75/mo', tag: 'Active', tone: '#A78BFA' },
] as const;

const MINI_SLAY_STEPS = ['Confirm', 'Log Reason', 'Revoke Token', 'Saved!'] as const;

interface TiltFeatureCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  reducedMotion: boolean;
}

const TiltFeatureCard: React.FC<TiltFeatureCardProps> = ({
  title,
  description,
  icon,
  reducedMotion,
}) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [pinged, setPinged] = useState(false);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 5.2, ry: px * 5.2 });
  };

  return (
    <motion.div
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      whileTap={reducedMotion ? undefined : { scale: 0.985 }}
      onClick={() => {
        if (reducedMotion) return;
        setPinged(true);
        window.setTimeout(() => setPinged(false), 380);
      }}
      style={
        reducedMotion
          ? undefined
          : {
              transform: `perspective(850px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
            }
      }
      className="h-full"
    >
      <Card interactive className="group/feat h-full flex flex-col gap-3 cursor-pointer">
        <div className="relative z-10 flex items-center justify-between">
          <motion.div
            animate={pinged && !reducedMotion ? { scale: [1, 1.2, 1], rotate: [0, -10, 6, 0] } : undefined}
            transition={{ duration: 0.35 }}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#121A33] border border-white/10 transition-transform duration-200 group-hover/feat:scale-110 group-hover/feat:-rotate-6"
          >
            {icon}
          </motion.div>
        </div>
        <h3 className="relative z-10 text-base font-semibold text-white">{title}</h3>
        <p className="relative z-10 text-sm text-slate-400 leading-relaxed">{description}</p>
      </Card>
    </motion.div>
  );
};

export const LandingPage: React.FC<LandingPageProps> = ({
  onLaunchApp,
  onOpenSandbox,
}) => {
  const reducedMotion = useReducedMotion();
  const { ripples, triggerRipple } = useRipple();
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('problem');
  const [activeHowStep, setActiveHowStep] = useState(0);
  const [annualBilling, setAnnualBilling] = useState(false);

  // Playful interactive Hero Spend Snapshot state
  const [slainPreviewIds, setSlainPreviewIds] = useState<string[]>([]);
  const [previewTilt, setPreviewTilt] = useState({ rx: 0, ry: 0 });

  // Interactive Leak Estimator state
  const [estSubsCount, setEstSubsCount] = useState(9);
  const [includeTrials, setIncludeTrials] = useState(true);

  // Interactive micro-demo states in How It Works & Bento Features
  const [radarPingCount, setRadarPingCount] = useState(0);
  const [step3Slain, setStep3Slain] = useState(false);
  const [bentoPulseCount, setBentoPulseCount] = useState(1);
  const [bentoSlayStep, setBentoSlayStep] = useState(0);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });
  const heroParallaxY = useTransform(scrollYProgress, [0, 0.25], [0, -24]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);

      for (let i = SECTIONS.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTIONS[i].id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 180) {
            setActiveSection(SECTIONS[i].id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  // Hero snapshot live calculations
  const activePreviewVampires = PREVIEW_VAMPIRES.filter(
    (v) => !slainPreviewIds.includes(v.id)
  );
  const remainingVampireSpend = activePreviewVampires.reduce(
    (sum, v) => sum + v.cost,
    0
  );
  const previewMonthlyBurn = BASE_HEALTHY_MONTHLY + remainingVampireSpend;
  const previewRecoverableYearly = remainingVampireSpend * 12;
  const previewSavedYearly = slainPreviewIds.reduce((sum, id) => {
    const found = PREVIEW_VAMPIRES.find((v) => v.id === id);
    return sum + (found ? found.cost * 12 : 0);
  }, 0);
  const previewScore =
    previewMonthlyBurn > 0
      ? Math.round(
          (remainingVampireSpend / previewMonthlyBurn) * 55 +
            (activePreviewVampires.length / 8) * 35
        )
      : 0;

  const previewSparkData = useMemo(() => {
    const base = [9200, 8900, 9650, 8400, 7950];
    const reductionRatio =
      previewMonthlyBurn / (BASE_HEALTHY_MONTHLY + 1500 + 4000 + 199);
    const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((m, idx) => ({
      m,
      v: idx === 5 ? previewMonthlyBurn : Math.round(base[idx] * (0.55 + reductionRatio * 0.45)),
    }));
  }, [previewMonthlyBurn]);

  const togglePreviewVampire = (id: string) => {
    setSlainPreviewIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      if (!exists && next.length === PREVIEW_VAMPIRES.length && !reducedMotion) {
        confetti({
          particleCount: 42,
          spread: 60,
          origin: { y: 0.45, x: 0.72 },
          colors: ['#10B981', '#22D3EE', '#7C3AED'],
        });
      }
      return next;
    });
  };

  // Leak Estimator calculations
  const estimatedMonthlyLeak = Math.round(
    estSubsCount * 420 * (includeTrials ? 1.22 : 1)
  );
  const estimatedAnnualRecovery = estimatedMonthlyLeak * 12;
  const animatedLeakMonthly = useCountUp(estimatedMonthlyLeak, { duration: 320 });
  const animatedLeakAnnual = useCountUp(estimatedAnnualRecovery, { duration: 320 });

  const heroContainerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: reducedMotion
        ? { duration: DURATIONS.short }
        : { staggerChildren: 0.09, delayChildren: 0.04 },
    },
  };

  const heroItemVariants = {
    hidden: reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: DURATIONS.medium, ease: EASINGS.decelerate },
    },
  };

  return (
    <div className="relative z-10 min-h-screen text-slate-100">
      {/* Top Scroll-Progress Bar */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: reducedMotion ? scrollYProgress : scaleX, transformOrigin: '0% 50%' }}
        className="fixed top-0 left-0 right-0 h-[3px] z-50 bg-gradient-to-r from-[#FF2D55] via-[#7C3AED] to-[#10B981]"
      />

      {/* Fixed 3-Zone Navbar */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-200 ${
          scrolled
            ? 'bg-[#070A14]/85 backdrop-blur-xl border-b border-white/[0.08]'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
            }}
            className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] rounded-lg px-1"
          >
            <SubSlayerLogo size="sm" />
          </a>

          <nav
            aria-label="Primary sections"
            className="hidden md:flex items-center gap-4 text-sm font-medium"
          >
            {SECTIONS.map((sec) => {
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={(e) => {
                    triggerRipple(e);
                    scrollToSection(sec.id);
                  }}
                  className={`relative overflow-hidden whitespace-nowrap shrink-0 transition-all cursor-pointer px-2.5 py-1.5 rounded-lg border-b-2 hover:-translate-y-[1px] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] ${
                    isActive
                      ? 'text-white border-[#7C3AED]'
                      : 'text-slate-400 border-transparent hover:text-white'
                  }`}
                >
                  <RippleLayer ripples={ripples} colorClassName="bg-white/15" />
                  <span className="relative z-10">{sec.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <Button
              size="sm"
              variant="primary"
              magnetic
              rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              onClick={onLaunchApp}
            >
              Launch SubSlayer
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section with Architectural Grid Backdrop, Staged Entrance & Interactive Preview */}
      <section id="top" className="relative pt-28 pb-14 sm:pt-34 sm:pb-16 px-4 sm:px-6 overflow-hidden">
        {/* Vercel/Linear-inspired radial-masked architectural grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-arch-grid opacity-75"
          style={{
            WebkitMaskImage:
              'radial-gradient(ellipse 75% 65% at 50% 30%, #000 30%, transparent 100%)',
            maskImage:
              'radial-gradient(ellipse 75% 65% at 50% 30%, #000 30%, transparent 100%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <motion.div
            variants={heroContainerVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-6 space-y-6"
          >
            <motion.div variants={heroItemVariants}>
              <Badge variant="violet" size="md" icon={<Sparkles className="h-3.5 w-3.5" />}>
                Now in early access
              </Badge>
            </motion.div>

            <motion.h1
              variants={heroItemVariants}
              className="text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-white leading-[1.08] text-balance"
            >
              Stop <span className="text-gradient-vampire">vampire subscriptions</span> from bleeding your bank account.
            </motion.h1>

            <motion.p
              variants={heroItemVariants}
              className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl"
            >
              Audit every recurring plan, spot dormant charges and sneaky price hikes in seconds, and slay unwanted renewals with instant savings tracking.
            </motion.p>

            <motion.div
              variants={heroItemVariants}
              className="flex flex-wrap items-center gap-3.5 pt-2"
            >
              <Button
                size="lg"
                variant="primary"
                magnetic
                rightIcon={<ArrowRight className="h-4 w-4" />}
                onClick={onLaunchApp}
              >
                Launch SubSlayer
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => scrollToSection('how-it-works')}
              >
                See how it works
              </Button>
            </motion.div>
          </motion.div>

          {/* Right-side interactive preview card with tilt & parallax */}
          <motion.div
            style={reducedMotion ? undefined : { y: heroParallaxY }}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: DURATIONS.long,
              delay: reducedMotion ? 0 : 0.16,
              ease: EASINGS.decelerate,
            }}
            className="lg:col-span-6"
            onMouseMove={(e) => {
              if (reducedMotion) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const px = (e.clientX - rect.left) / rect.width - 0.5;
              const py = (e.clientY - rect.top) / rect.height - 0.5;
              setPreviewTilt({ rx: -py * 4, ry: px * 4 });
            }}
            onMouseLeave={() => setPreviewTilt({ rx: 0, ry: 0 })}
          >
            <div
              style={
                reducedMotion
                  ? undefined
                  : {
                      transform: `perspective(1000px) rotateX(${previewTilt.rx}deg) rotateY(${previewTilt.ry}deg)`,
                      transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }
              }
            >
              <Card raised spotlight className="p-5 sm:p-6 space-y-5 border-white/15">
                <div className="relative z-10 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-400">Interactive Preview · Click a vampire to test-slay</p>
                    <p className="text-base font-semibold text-white">
                      Monthly Recurring Audit
                    </p>
                  </div>
                  <Badge
                    variant={activePreviewVampires.length === 0 ? 'emerald' : 'crimson'}
                    icon={
                      activePreviewVampires.length === 0 ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <ShieldAlert className="h-3 w-3" />
                      )
                    }
                  >
                    {activePreviewVampires.length === 0
                      ? 'All Vampires Slain'
                      : `${activePreviewVampires.length} Vampire${activePreviewVampires.length === 1 ? '' : 's'} Flagged`}
                  </Badge>
                </div>

                <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div className="flex justify-center">
                    <ProgressRing
                      value={previewScore}
                      max={100}
                      size={136}
                      strokeWidth={11}
                      interpolateSeverity
                      label="Vampire Score"
                      sublabel={
                        previewScore === 0
                          ? 'Zero waste'
                          : previewScore < 30
                            ? 'Low drain'
                            : 'Action advised'
                      }
                    />
                  </div>

                  <div className="space-y-3">
                    <StatCard
                      label="Monthly Burn"
                      value={previewMonthlyBurn}
                      formatter={(v) => `₹${Math.round(v).toLocaleString('en-IN')}`}
                      tone="violet"
                      className="p-3.5"
                    />
                    <StatCard
                      label={previewSavedYearly > 0 ? 'Preview Saved / yr' : 'Recoverable / yr'}
                      value={previewSavedYearly > 0 ? previewSavedYearly : previewRecoverableYearly}
                      formatter={(v) => `₹${Math.round(v).toLocaleString('en-IN')}`}
                      tone="emerald"
                      className="p-3.5"
                    />
                  </div>
                </div>

                {/* Interactive Mini Vampire Slay Chips */}
                <div className="relative z-10 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Tap to test-slay flagged drains</span>
                    {slainPreviewIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSlainPreviewIds([])}
                        className="inline-flex items-center gap-1 text-[#22D3EE] hover:text-white transition-colors cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {PREVIEW_VAMPIRES.map((vamp) => {
                      const isSlain = slainPreviewIds.includes(vamp.id);
                      return (
                        <motion.button
                          key={vamp.id}
                          type="button"
                          whileHover={reducedMotion ? undefined : { y: -2 }}
                          whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                          onClick={(e) => {
                            triggerRipple(e);
                            togglePreviewVampire(vamp.id);
                          }}
                          className={`relative overflow-hidden rounded-xl border px-2.5 py-2 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] ${
                            isSlain
                              ? 'bg-[#10B981]/15 border-[#10B981]/40 text-[#34D399]'
                              : 'bg-[#FF2D55]/10 border-[#FF2D55]/30 text-white hover:border-[#FF2D55]/60'
                          }`}
                        >
                          <RippleLayer ripples={ripples} colorClassName="bg-white/20" />
                          <div className="relative z-10 flex items-center justify-between gap-1">
                            <span className="text-[11px] font-semibold truncate">{vamp.name}</span>
                            {isSlain ? (
                              <Check className="h-3 w-3 text-[#34D399] shrink-0" />
                            ) : (
                              <Skull className="h-3 w-3 text-[#FF6B86] shrink-0" />
                            )}
                          </div>
                          <p
                            className={`relative z-10 mt-0.5 font-mono tabular-nums text-[11px] ${
                              isSlain ? 'line-through text-slate-400' : 'text-[#FF6B86]'
                            }`}
                          >
                            ₹{vamp.cost.toLocaleString('en-IN')}
                          </p>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                <div className="relative z-10 rounded-xl bg-[#0B1020]/75 border border-white/[0.08] p-3.5">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="text-slate-400">6-Month Outflow Reduction</span>
                    <span className="font-mono tabular-nums text-[#34D399]">
                      {slainPreviewIds.length === 0
                        ? '-32%'
                        : `-${Math.min(82, 32 + slainPreviewIds.length * 16)}%`}
                    </span>
                  </div>
                  <div className="h-16 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={previewSparkData}>
                        <defs>
                          <linearGradient id="hero-preview-grad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#10B981" stopOpacity={0.4} />
                            <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <Area
                          type="monotone"
                          dataKey="v"
                          stroke="#10B981"
                          strokeWidth={2}
                          fill="url(#hero-preview-grad)"
                          isAnimationActive={!reducedMotion}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </Card>
            </div>
          </motion.div>
        </div>

        {/* Stripe/Mercury-inspired Live Recurring Audit Signal Marquee */}
        <div className="relative z-10 mx-auto max-w-6xl mt-14">
          <div className="marquee-paused relative overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
            <div
              className={`flex gap-3 w-max ${
                reducedMotion ? 'flex-wrap justify-center w-full' : 'animate-ss-marquee'
              }`}
            >
              {(reducedMotion
                ? MARQUEE_SIGNALS
                : [...MARQUEE_SIGNALS, ...MARQUEE_SIGNALS]
              ).map((item, idx) => (
                <button
                  key={`${item.name}-${idx}`}
                  type="button"
                  onClick={onLaunchApp}
                  className="group/sig inline-flex items-center gap-3 rounded-xl border border-white/10 bg-[#0B1020]/75 hover:border-white/25 hover:bg-[#121A33] px-3.5 py-2 text-left transition-all cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-[11px] font-bold shrink-0"
                    style={{
                      backgroundColor: `${item.tone}22`,
                      color: item.tone,
                    }}
                    aria-hidden="true"
                  >
                    {item.name.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="text-xs font-semibold text-white group-hover/sig:text-[#C4B5FD] transition-colors">
                    {item.name}
                  </span>
                  <span className="text-xs font-mono tabular-nums text-slate-300">
                    {item.price}
                  </span>
                  <span className="text-[11px] text-slate-400">· {item.tag}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Problem Section + Interactive Leak Estimator */}
      <section
        id="problem"
        className="py-20 px-4 sm:px-6 bg-gradient-to-b from-transparent via-[#FF2D55]/[0.04] to-transparent"
      >
        <div className="mx-auto max-w-6xl space-y-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#FF6B86]">
              The Hidden Drain
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-white tracking-tight text-balance">
              Small monthly charges quietly compound into massive annual waste.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PROBLEM_STATS.map((item, idx) => (
              <motion.div
                key={item.label}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{
                  duration: DURATIONS.medium,
                  delay: reducedMotion ? 0 : idx * 0.08,
                  ease: EASINGS.decelerate,
                }}
              >
                <StatCard
                  label={item.label}
                  value={item.value}
                  formatter={(v) =>
                    `${item.prefix ?? ''}${Math.round(v).toLocaleString('en-IN')}${item.suffix ?? ''}`
                  }
                  sublabel={item.sublabel}
                  icon={item.icon}
                  tone={item.tone}
                  className="h-full"
                />
              </motion.div>
            ))}
          </div>

          {/* Interactive Annual Leak Simulator */}
          <Card interactive className="p-6 border-white/12">
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      Interactive Leak Estimator
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Slide your active subscription count to preview typical annual waste
                    </p>
                  </div>
                  <span className="font-mono tabular-nums text-sm font-semibold text-[#C4B5FD]">
                    {estSubsCount} active plans
                  </span>
                </div>

                <input
                  type="range"
                  min={3}
                  max={25}
                  value={estSubsCount}
                  aria-label="Active subscriptions count"
                  onChange={(e) => setEstSubsCount(Number(e.target.value))}
                  className="w-full accent-[#7C3AED] cursor-pointer h-2 rounded-lg bg-[#121A33]"
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      triggerRipple(e);
                      setIncludeTrials((prev) => !prev);
                    }}
                    className={`relative overflow-hidden inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      includeTrials
                        ? 'bg-[#F59E0B]/15 border-[#F59E0B]/40 text-[#FBBF24]'
                        : 'bg-[#0B1020]/70 border-white/10 text-slate-400'
                    }`}
                  >
                    <RippleLayer ripples={ripples} colorClassName="bg-white/15" />
                    <span className="relative z-10">
                      {includeTrials ? '✓ Forgotten free trials (+22%)' : 'Include forgotten free trials'}
                    </span>
                  </button>
                  <span className="text-xs text-slate-400">
                    Based on 38% dormant spend benchmark
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl bg-[#0B1020]/80 border border-white/10 p-5">
                <div>
                  <p className="text-xs text-slate-400">Estimated Yearly Recovery</p>
                  <p className="mt-1 font-mono tabular-nums text-3xl font-bold text-[#34D399]">
                    ₹{Math.round(animatedLeakAnnual).toLocaleString('en-IN')}
                  </p>
                  <p className="mt-0.5 font-mono tabular-nums text-xs text-slate-400">
                    ~₹{Math.round(animatedLeakMonthly).toLocaleString('en-IN')}/mo recoverable
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="emerald"
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                  onClick={onLaunchApp}
                >
                  Audit Mine
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* How It Works (Clickable Sticky Progressive Reveal, Violet hue shift) */}
      <section
        id="how-it-works"
        className="py-24 px-4 sm:px-6 bg-gradient-to-b from-transparent via-[#7C3AED]/[0.05] to-transparent"
      >
        <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
            <div>
              <p className="text-xs font-semibold tracking-wider uppercase text-[#A78BFA]">
                How SubSlayer Works
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-white tracking-tight text-balance">
                From blind auto-pay to complete recurring clarity in three steps.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
                No clunky spreadsheets or bank-password risk. Review every renewal on one calibrated command surface.
              </p>
            </div>

            {/* Interactive Sticky Progressive Step Tracker */}
            <div className="space-y-2 pt-1">
              {HOW_STEPS.map((s, idx) => {
                const isActive = activeHowStep === idx;
                return (
                  <button
                    key={s.num}
                    type="button"
                    onClick={(e) => {
                      triggerRipple(e);
                      setActiveHowStep(idx);
                      document
                        .getElementById(`how-step-${s.num}`)
                        ?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
                    }}
                    className={`relative overflow-hidden w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 border transition-colors text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] ${
                      isActive
                        ? 'border-[#7C3AED]/45 text-white'
                        : 'bg-transparent border-transparent text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="how-step-active-bg"
                        transition={reducedMotion ? { duration: 0 } : SPRINGS.snappy}
                        className="absolute inset-0 rounded-xl bg-[#121A33]/90"
                        aria-hidden="true"
                      />
                    )}
                    <RippleLayer ripples={ripples} colorClassName="bg-white/15" />
                    <span className="relative z-10 font-mono tabular-nums text-xs font-bold">
                      {s.num}
                    </span>
                    <span className="relative z-10 text-xs font-medium truncate">{s.title}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-1">
              <Button
                variant="secondary"
                rightIcon={<ArrowRight className="h-4 w-4" />}
                onClick={onLaunchApp}
              >
                Open Interactive Workspace
              </Button>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            {HOW_STEPS.map((step, idx) => {
              const isActive = activeHowStep === idx;
              return (
                <motion.div
                  id={`how-step-${step.num}`}
                  key={step.num}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  onViewportEnter={() => setActiveHowStep(idx)}
                  viewport={{ once: false, amount: 0.6 }}
                  transition={{
                    duration: DURATIONS.medium,
                    delay: reducedMotion ? 0 : idx * 0.08,
                  }}
                >
                  <Card
                    interactive
                    onClick={() => setActiveHowStep(idx)}
                    className={`p-6 flex flex-col gap-4 transition-colors duration-200 cursor-pointer ${
                      isActive ? 'border-[#7C3AED]/45 bg-[#121A33]/80' : ''
                    }`}
                  >
                    <div className="relative z-10 flex flex-col sm:flex-row gap-5 items-start">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl border font-mono tabular-nums text-base font-bold shrink-0 ${step.accent}`}
                      >
                        {step.num}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-white">{step.title}</h3>
                        <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">
                          {step.description}
                        </p>
                      </div>
                    </div>

                    {/* Playful Interactive Step Mini-Widget */}
                    {idx === 0 && (
                      <div className="relative z-10 flex items-center justify-between gap-3 rounded-xl bg-[#0B1020]/75 border border-white/[0.08] px-4 py-2.5">
                        <span className="text-xs text-slate-300">
                          {radarPingCount === 0
                            ? 'Test a radar pulse signal'
                            : `Pulse #${radarPingCount} · 3 dormant charges surfaced`}
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          leftIcon={<Radar className="h-3.5 w-3.5 text-[#22D3EE]" />}
                          onClick={(e) => {
                            e.stopPropagation();
                            setRadarPingCount((c) => c + 1);
                          }}
                        >
                          Ping Radar
                        </Button>
                      </div>
                    )}

                    {idx === 1 && (
                      <div className="relative z-10 rounded-xl bg-[#0B1020]/75 border border-white/[0.08] px-4 py-2.5 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">Vampire Exposure Signal</span>
                          <span className="font-mono tabular-nums text-[#FF6B86]">78 / 100 High</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-white/[0.06] overflow-hidden">
                          <motion.div
                            initial={{ width: '25%' }}
                            whileInView={{ width: '78%' }}
                            viewport={{ once: false }}
                            transition={{ duration: reducedMotion ? 0 : 0.7, ease: EASINGS.decelerate }}
                            className="h-full rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FF2D55]"
                          />
                        </div>
                      </div>
                    )}

                    {idx === 2 && (
                      <div className="relative z-10 flex items-center justify-between gap-3 rounded-xl bg-[#0B1020]/75 border border-white/[0.08] px-4 py-2.5">
                        <div>
                          <p className="text-xs font-medium text-white">Cult.fit Elite Pass</p>
                          <p className="font-mono tabular-nums text-xs text-[#34D399]">
                            {step3Slain ? 'Slain · +₹18,000/yr locked' : '₹1,500/mo · 38d idle'}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant={step3Slain ? 'emerald' : 'danger'}
                          leftIcon={step3Slain ? <RotateCcw className="h-3.5 w-3.5" /> : <Skull className="h-3.5 w-3.5" />}
                          onClick={(e) => {
                            e.stopPropagation();
                            setStep3Slain((prev) => !prev);
                          }}
                        >
                          {step3Slain ? 'Restore' : 'Test Slay'}
                        </Button>
                      </div>
                    )}
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features Asymmetric Interactive Bento Grid (Linear / Raycast inspired) */}
      <section
        id="features"
        className="py-20 px-4 sm:px-6 bg-gradient-to-b from-transparent via-[#22D3EE]/[0.04] to-transparent"
      >
        <div className="mx-auto max-w-6xl space-y-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#67E8F9]">
              Precision Tooling
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-white tracking-tight text-balance">
              Everything required to hunt, pause, and eliminate wasteful billing.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4">
            {/* Marquee Bento 1: Live Interactive Radar Sweep */}
            <Card interactive className="sm:col-span-2 lg:col-span-6 p-6 flex flex-col justify-between gap-5">
              <div className="relative z-10 flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#121A33] border border-white/10">
                      {FEATURES[0].icon}
                    </span>
                    <h3 className="text-lg font-semibold text-white">{FEATURES[0].title}</h3>
                  </div>
                  <p className="text-sm text-slate-400 leading-relaxed max-w-md">
                    {FEATURES[0].description}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setBentoPulseCount((c) => c + 1)}
                  className="shrink-0"
                >
                  Pulse Sweep
                </Button>
              </div>

              <div className="relative z-10 rounded-xl bg-[#0B1020]/80 border border-white/[0.08] p-4 flex items-center justify-between gap-4">
                <div className="relative h-16 w-16 flex items-center justify-center shrink-0">
                  <div className="absolute inset-0 rounded-full border border-[#7C3AED]/35" />
                  <div className="absolute inset-3 rounded-full border border-white/10" />
                  {!reducedMotion && (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                      className="absolute inset-0 rounded-full"
                      style={{
                        background:
                          'conic-gradient(from 0deg, rgba(255,45,85,0.45) 0deg, transparent 70deg)',
                      }}
                    />
                  )}
                  <Radar className="h-5 w-5 text-[#FF6B86] relative z-10" />
                </div>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-medium">
                      Sweep #{bentoPulseCount} active
                    </span>
                    <span className="font-mono tabular-nums text-[#FF6B86]">
                      3 hidden leaks flagged
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 text-[11px] font-mono tabular-nums text-slate-400">
                    <span className="text-[#FF6B86]">Adobe CC · +₹500</span>
                    <span>·</span>
                    <span className="text-[#FBBF24]">Cult.fit · 38d idle</span>
                    <span>·</span>
                    <span className="text-[#22D3EE]">Trial · 2d left</span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Marquee Bento 2: Interactive 4-Step Slay Sequencer */}
            <Card interactive className="sm:col-span-2 lg:col-span-6 p-6 flex flex-col justify-between gap-5">
              <div className="relative z-10 flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#121A33] border border-white/10">
                      {FEATURES[2].icon}
                    </span>
                    <h3 className="text-lg font-semibold text-white">{FEATURES[2].title}</h3>
                  </div>
                  <p className="text-sm text-slate-400 leading-relaxed max-w-md">
                    {FEATURES[2].description}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant={bentoSlayStep === 3 ? 'emerald' : 'danger'}
                  onClick={() =>
                    setBentoSlayStep((prev) => (prev + 1) % MINI_SLAY_STEPS.length)
                  }
                  className="shrink-0"
                >
                  {bentoSlayStep === 3 ? 'Reset Flow' : 'Next Step'}
                </Button>
              </div>

              <div className="relative z-10 rounded-xl bg-[#0B1020]/80 border border-white/[0.08] p-4 space-y-3">
                <div className="grid grid-cols-4 gap-2">
                  {MINI_SLAY_STEPS.map((label, sIdx) => {
                    const active = bentoSlayStep === sIdx;
                    const passed = bentoSlayStep > sIdx || bentoSlayStep === 3;
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => setBentoSlayStep(sIdx)}
                        className={`rounded-lg px-2 py-2 text-[11px] font-medium border text-center transition-all cursor-pointer whitespace-nowrap truncate ${
                          active && sIdx === 3
                            ? 'bg-[#10B981]/20 border-[#10B981]/50 text-[#34D399]'
                            : active
                              ? 'bg-[#7C3AED]/20 border-[#7C3AED]/50 text-white'
                              : passed
                                ? 'bg-[#10B981]/10 border-[#10B981]/25 text-[#34D399]'
                                : 'bg-white/[0.02] border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-300 font-mono tabular-nums">
                  {bentoSlayStep === 0 && 'Step 1 · Review ₹1,500/mo recurring renewal'}
                  {bentoSlayStep === 1 && 'Step 2 · Reason recorded: Rarely or never used'}
                  {bentoSlayStep === 2 && 'Step 3 · Revoking billing authorization...'}
                  {bentoSlayStep === 3 && 'Step 4 · +₹18,000/yr locked into Savings Ledger'}
                </p>
              </div>
            </Card>

            {/* Remaining 6 Tilt Feature Cards in 3x2 Precision Grid */}
            {FEATURES.filter((_, i) => i !== 0 && i !== 2).map((feat) => (
              <div key={feat.title} className="lg:col-span-4">
                <TiltFeatureCard
                  title={feat.title}
                  description={feat.description}
                  icon={feat.icon}
                  reducedMotion={reducedMotion}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section (Emerald hue shift) */}
      <section
        id="pricing"
        className="py-24 px-4 sm:px-6 bg-gradient-to-b from-transparent via-[#10B981]/[0.05] to-transparent"
      >
        <div className="mx-auto max-w-6xl space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-semibold tracking-wider uppercase text-[#34D399]">
                Transparent Plans
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-white tracking-tight">
                Start free. Upgrade only if you want deeper automation.
              </h2>
            </div>

            {/* Working Monthly / Yearly Toggle with Sliding Spring Indicator */}
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0B1020] border border-white/10 self-start">
              <button
                type="button"
                onClick={(e) => {
                  triggerRipple(e);
                  setAnnualBilling(false);
                }}
                className={`relative overflow-hidden px-4 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] whitespace-nowrap shrink-0 ${
                  !annualBilling ? 'text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {!annualBilling && (
                  <motion.span
                    layoutId="pricing-billing-indicator"
                    transition={reducedMotion ? { duration: 0 } : SPRINGS.snappy}
                    className="absolute inset-0 rounded-lg bg-[#121A33] border border-white/15"
                    aria-hidden="true"
                  />
                )}
                <RippleLayer ripples={ripples} colorClassName="bg-white/15" />
                <span className="relative z-10">Monthly</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  triggerRipple(e);
                  setAnnualBilling(true);
                }}
                className={`relative overflow-hidden px-4 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] whitespace-nowrap shrink-0 ${
                  annualBilling ? 'text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {annualBilling && (
                  <motion.span
                    layoutId="pricing-billing-indicator"
                    transition={reducedMotion ? { duration: 0 } : SPRINGS.snappy}
                    className="absolute inset-0 rounded-lg bg-[#121A33] border border-white/15"
                    aria-hidden="true"
                  />
                )}
                <RippleLayer ripples={ripples} colorClassName="bg-white/15" />
                <span className="relative z-10">Yearly</span>
                <Badge variant="emerald" size="sm" className="relative z-10">
                  Save 33%
                </Badge>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Card interactive className="p-6 flex flex-col justify-between gap-6">
              <div className="relative z-10">
                <h3 className="text-lg font-semibold text-white">Free</h3>
                <p className="text-xs text-slate-400 mt-1">
                  For personal subscription tracking
                </p>
                <div className="mt-5 flex items-baseline gap-1">
                  <span className="font-mono tabular-nums text-4xl font-bold text-white">
                    ₹0
                  </span>
                  <span className="text-xs text-slate-400">/ forever</span>
                </div>
                <ul className="mt-6 space-y-2.5 text-sm text-slate-300">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#34D399]" />
                    <span>Up to 15 active subscriptions</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#34D399]" />
                    <span>Vampire score & risk alerts</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#34D399]" />
                    <span>Local encrypted browser storage</span>
                  </li>
                </ul>
              </div>
              <Button variant="secondary" onClick={onLaunchApp} className="relative z-10">
                Get Started Free
              </Button>
            </Card>

            <Card
              raised
              interactive
              className="p-6 flex flex-col justify-between gap-6 border-[#7C3AED]/45"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-8 h-[2px] bg-gradient-to-r from-transparent via-[#7C3AED] to-transparent"
              />
              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold text-white">Plus</h3>
                  <Badge variant="violet">Most Popular</Badge>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  For households and multi-device users
                </p>
                <div className="mt-5 flex items-baseline gap-1.5 h-10 overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={annualBilling ? 'plus-yr' : 'plus-mo'}
                      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                      transition={{ duration: DURATIONS.micro, ease: EASINGS.decelerate }}
                      className="font-mono tabular-nums text-4xl font-bold text-white"
                    >
                      {annualBilling ? '₹799' : '₹99'}
                    </motion.span>
                  </AnimatePresence>
                  <span className="text-xs text-slate-400">
                    {annualBilling ? '/ yr' : '/ mo'}
                  </span>
                </div>
                <ul className="mt-6 space-y-2.5 text-sm text-slate-300">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#34D399]" />
                    <span>Unlimited subscriptions & saved views</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#34D399]" />
                    <span>Automated vampire radar sweeps</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#34D399]" />
                    <span>Multi-currency live conversion</span>
                  </li>
                </ul>
              </div>
              <Button variant="primary" magnetic onClick={onLaunchApp} className="relative z-10">
                Launch Plus Workspace
              </Button>
            </Card>

            <Card interactive className="p-6 flex flex-col justify-between gap-6">
              <div className="relative z-10">
                <h3 className="text-lg font-semibold text-white">Pro</h3>
                <p className="text-xs text-slate-400 mt-1">
                  For freelancers & studio teams
                </p>
                <div className="mt-5 flex items-baseline gap-1.5 h-10 overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={annualBilling ? 'pro-yr' : 'pro-mo'}
                      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                      transition={{ duration: DURATIONS.micro, ease: EASINGS.decelerate }}
                      className="font-mono tabular-nums text-4xl font-bold text-white"
                    >
                      {annualBilling ? '₹1,499' : '₹199'}
                    </motion.span>
                  </AnimatePresence>
                  <span className="text-xs text-slate-400">
                    {annualBilling ? '/ yr' : '/ mo'}
                  </span>
                </div>
                <ul className="mt-6 space-y-2.5 text-sm text-slate-300">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#34D399]" />
                    <span>Everything in Plus</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#34D399]" />
                    <span>Price hike trend forensics</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#34D399]" />
                    <span>Bulk slay & tax-ready export</span>
                  </li>
                </ul>
              </div>
              <Button variant="outline" onClick={onLaunchApp} className="relative z-10">
                Try Pro Now
              </Button>
            </Card>
          </div>

          <Card className="p-5 border-[#10B981]/30 bg-[#10B981]/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#10B981]/20 text-[#34D399] shrink-0">
                <Zap className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  Zero Success-Fee Guarantee
                </p>
                <p className="text-xs text-slate-300">
                  You keep 100% of every rupee saved from slain subscriptions. We never take a cut of your recovered funds.
                </p>
              </div>
            </div>
            <Badge variant="emerald" size="md">
              100% Savings Yours
            </Badge>
          </Card>
        </div>
      </section>

      {/* Final CTA Band */}
      <section className="py-20 px-4 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <Card raised spotlight className="p-8 sm:p-12 text-center space-y-5 border-[#7C3AED]/35">
            <h2 className="relative z-10 text-3xl sm:text-4xl font-bold text-white tracking-tight text-balance">
              Ready to see which subscriptions are quietly draining your month?
            </h2>
            <p className="relative z-10 text-sm sm:text-base text-slate-300 max-w-xl mx-auto">
              Jump straight into the live SubSlayer command center pre-loaded with realistic plans and run your first Vampire Scan.
            </p>
            <div className="relative z-10 pt-2 flex justify-center">
              <Button
                size="lg"
                variant="primary"
                magnetic
                rightIcon={<ArrowRight className="h-4 w-4" />}
                onClick={onLaunchApp}
              >
                Launch SubSlayer
              </Button>
            </div>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.08] py-8 px-4 sm:px-6">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2 text-slate-300 font-medium">
            <SubSlayerLogo size="sm" />
            <span>·</span>
            <span>Subscription Intelligence</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('pricing')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Pricing
            </button>
            <button
              type="button"
              onClick={onOpenSandbox}
              className="text-[#22D3EE] hover:text-white transition-colors cursor-pointer"
            >
              UI Sandbox
            </button>
            <button
              type="button"
              onClick={onLaunchApp}
              className="text-[#C4B5FD] hover:text-white transition-colors cursor-pointer"
            >
              Open App
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
