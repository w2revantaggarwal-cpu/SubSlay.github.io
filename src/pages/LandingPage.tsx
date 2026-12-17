import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BellRing,
  Check,
  CreditCard,
  Eye,
  Flame,
  Layers,
  Lock,
  Menu,
  PiggyBank,
  Radar,
  RotateCcw,
  ShieldAlert,
  Skull,
  TrendingDown,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useCountUp, useReducedMotion } from '@/src/hooks';
import { DURATIONS, EASINGS } from '@/src/lib/motion';
import { soundEngine } from '@/src/utils/sound';
import { SubSlayerLogo } from '@/src/components/SubSlayerLogo';
import { Hero3DCanvas } from '@/src/components/Hero3DCanvas';
import { ProgressRing } from '@/src/components/ui';

export type PricingTier = 'free' | 'plus' | 'pro';

interface LandingPageProps {
  onLaunchApp: (plan?: PricingTier) => void;
  onOpenSandbox: () => void;
}

const NAV_LINKS = [
  { id: 'problem', label: 'The Leak' },
  { id: 'chapters', label: 'Chapters' },
  { id: 'tooling', label: 'Tooling' },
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
    code: '01',
    label: 'Avg. forgotten spend / yr',
    value: 14800,
    prefix: '₹',
    sublabel: 'Silent auto-renewals & dormant trials',
    accent: '#D9381E',
    icon: <Flame className="h-4 w-4" />,
  },
  {
    code: '02',
    label: 'Unused memberships',
    value: 38,
    suffix: '%',
    sublabel: 'Of paid subscriptions untouched in 30d',
    accent: '#D99B1C',
    icon: <ShieldAlert className="h-4 w-4" />,
  },
  {
    code: '03',
    label: 'Silent price hikes',
    value: 3,
    suffix: 'x',
    sublabel: 'More frequent mid-year plan increases',
    accent: '#1E5BFF',
    icon: <TrendingDown className="h-4 w-4" />,
  },
  {
    code: '04',
    label: 'Average annual recovery',
    value: 18450,
    prefix: '₹',
    sublabel: 'Reclaimed after first vampire sweep',
    accent: '#10D48E',
    icon: <PiggyBank className="h-4 w-4" />,
  },
] as const;

interface ChapterSpec {
  id: string;
  num: string;
  short: string;
  title: string;
  phonetic: string;
  bg: string;
  inkClass: string;
  mutedClass: string;
  borderClass: string;
  lead: string;
  summary: string;
  metricLabel: string;
  metricValue: string;
}

const CHAPTERS: ChapterSpec[] = [
  {
    id: 'radar',
    num: '01',
    short: 'RADAR',
    title: 'Vampire Radar',
    phonetic: '/ ˈreɪdɑːr /',
    bg: '#C9331B',
    inkClass: 'text-[#F4F3EE]',
    mutedClass: 'text-[#F4F3EE]/85',
    borderClass: 'border-[#F4F3EE]/30',
    lead: '01 — SURFACE EVERY DORMANT DRAIN',
    summary:
      'A 4-second sequential sweep inspects usage cadence, overlapping bundles, and billing creep—isolating quiet drains before the next cycle hits.',
    metricLabel: 'Average leaks surfaced per audit',
    metricValue: '3–5 services',
  },
  {
    id: 'exposure',
    num: '02',
    short: 'INDEX',
    title: 'Exposure Index',
    phonetic: '/ ˈskɔːrɪŋ /',
    bg: '#144ED8',
    inkClass: 'text-[#F4F3EE]',
    mutedClass: 'text-[#F4F3EE]/85',
    borderClass: 'border-[#F4F3EE]/30',
    lead: '02 — QUANTIFY YOUR WASTE RATIO',
    summary:
      'Every recurring plan is scored 0–100 on inactivity, stealth price increases, and approaching trial deadlines so you tackle highest-impact leaks first.',
    metricLabel: 'Typical initial household waste index',
    metricValue: '78 / 100',
  },
  {
    id: 'slay',
    num: '03',
    short: 'SLAY',
    title: '4-Step Slay',
    phonetic: '/ ˈsleɪɪŋ /',
    bg: '#D99B1C',
    inkClass: 'text-[#08090B]',
    mutedClass: 'text-[#08090B]/80',
    borderClass: 'border-[#08090B]/25',
    lead: '03 — GUIDED CANCELLATION & UNDO SAFETY',
    summary:
      'Move cleanly through Confirm, Log Reason, Revoke Token, and Saved—with pause/resume fallback and one-click undo if you change your mind.',
    metricLabel: 'Instant annual reclaim on Cult.fit alone',
    metricValue: '₹18,000 / yr',
  },
  {
    id: 'vault',
    num: '04',
    short: 'VAULT',
    title: 'Reclaimed Ledger',
    phonetic: '/ ˈvɔːlt /',
    bg: '#09744F',
    inkClass: 'text-[#F4F3EE]',
    mutedClass: 'text-[#F4F3EE]/85',
    borderClass: 'border-[#F4F3EE]/30',
    lead: '04 — PRIVATE MULTI-CURRENCY COMMAND',
    summary:
      'Track lifetime reclaimed cash across INR, USD, and EUR inside a local-first workspace—zero credential harvesting, zero success fees.',
    metricLabel: 'Supported live currency ledgers',
    metricValue: 'INR · USD · EUR',
  },
];

const CORE_ENGINES = [
  {
    num: '01',
    title: 'Vampire Risk Score',
    description: 'Live 0–100 waste index showing exact monthly exposure at a glance.',
    icon: <Flame className="h-4 w-4" />,
    accent: '#D9381E',
    shape: 'circle' as const,
  },
  {
    num: '02',
    title: 'Trial Countdown Alerts',
    description: 'Ochre warnings 72 hours before a free trial converts into full billing.',
    icon: <BellRing className="h-4 w-4" />,
    accent: '#D99B1C',
    shape: 'square' as const,
  },
  {
    num: '03',
    title: 'Multi-Currency Engine',
    description: 'Switch instantly between INR, USD, and EUR across every metric and chart.',
    icon: <CreditCard className="h-4 w-4" />,
    accent: '#144ED8',
    shape: 'arc' as const,
  },
  {
    num: '04',
    title: 'Saved Views & Bulk Slay',
    description: 'One-click filters for Vampires, Trials Ending, or custom bulk cleanups.',
    icon: <Layers className="h-4 w-4" />,
    accent: '#08090B',
    shape: 'square' as const,
  },
  {
    num: '05',
    title: 'Price Hike Sparklines',
    description: 'Visual price history on every subscription so vendor creeps never hide.',
    icon: <Eye className="h-4 w-4" />,
    accent: '#D9381E',
    shape: 'arc' as const,
  },
  {
    num: '06',
    title: 'Local-First Privacy',
    description: 'Schema-validated browser persistence with zero credential harvesting.',
    icon: <Lock className="h-4 w-4" />,
    accent: '#09744F',
    shape: 'circle' as const,
  },
] as const;

const MARQUEE_SIGNALS = [
  { name: 'Adobe Creative Cloud', price: '₹4,000/mo', tag: 'Price hike', tone: '#D9381E' },
  { name: 'Cult.fit Gym', price: '₹1,500/mo', tag: '38d idle', tone: '#D9381E' },
  { name: 'Netflix', price: '₹649/mo', tag: 'Active', tone: '#1E5BFF' },
  { name: 'Language Trial Plus', price: '₹299/mo', tag: 'Trial 2d left', tone: '#D99B1C' },
  { name: 'Canva Pro', price: '₹500/mo', tag: 'Active', tone: '#0284C7' },
  { name: 'Digital News Bundle', price: '₹199/mo', tag: '35d idle', tone: '#D9381E' },
  { name: 'Spotify', price: '₹179/mo', tag: 'Active', tone: '#09744F' },
  { name: 'iCloud+ 50GB', price: '₹75/mo', tag: 'Active', tone: '#1E5BFF' },
] as const;

const MINI_SLAY_STEPS = ['Confirm', 'Log Reason', 'Revoke Token', 'Saved!'] as const;

const RADAR_DEMO_TARGETS = [
  { name: 'Adobe Creative Cloud', price: '₹4,000/mo', flag: 'Price hike +₹500' },
  { name: 'Cult.fit Gym', price: '₹1,500/mo', flag: '38d idle' },
  { name: 'Language Trial Plus', price: '₹299/mo', flag: 'Trial ends in 2d' },
] as const;

const StatCountNumber: React.FC<{ value: number; prefix?: string; suffix?: string }> = ({
  value,
  prefix = '',
  suffix = '',
}) => {
  const animated = useCountUp(value, { duration: 1000 });
  return (
    <span className="tabular-nums">
      {prefix}
      {Math.round(animated).toLocaleString('en-IN')}
      {suffix}
    </span>
  );
};

export const LandingPage: React.FC<LandingPageProps> = ({
  onLaunchApp,
  onOpenSandbox,
}) => {
  const reducedMotion = useReducedMotion();

  // Interactive Hero Vampire Slay State
  const [slainPreviewIds, setSlainPreviewIds] = useState<string[]>([]);
  const [lastInteractedBlock, setLastInteractedBlock] = useState<string>('ALL MODULES ARMED');

  // Sound FX state synced globally with soundEngine
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => soundEngine.isEnabled());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    return soundEngine.subscribe(setSoundEnabled);
  }, []);

  // Scroll Progress (0..1) for 3D Canvas Choreography & WamosAir Live Counter
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 280, damping: 32, restDelta: 0.001 });
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const unsub = scrollYProgress.on('change', (v) => {
      setScrollPct(v);
    });
    return () => unsub();
  }, [scrollYProgress]);

  // Interactive Leak Estimator
  const [activeSubs, setActiveSubs] = useState(9);
  const [includeForgottenTrials, setIncludeForgottenTrials] = useState(true);
  const [includePriceCreep, setIncludePriceCreep] = useState(true);

  // Interactive Der Baukasten / CCUS Chapter Drawer State
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [chapterDir, setChapterDir] = useState<1 | -1>(1);
  const [chapterRadarPinged, setChapterRadarPinged] = useState(false);

  const selectChapter = (nextIdx: number) => {
    const normalized = ((nextIdx % CHAPTERS.length) + CHAPTERS.length) % CHAPTERS.length;
    setChapterDir(normalized >= activeChapterIdx ? 1 : -1);
    setActiveChapterIdx(normalized);
  };

  // Interactive Bone Tooling Bench States
  const [radarScanningIdx, setRadarScanningIdx] = useState<number | null>(null);
  const [miniSlayStep, setMiniSlayStep] = useState(0);

  // Pricing Billing Cycle
  const [yearlyBilling, setYearlyBilling] = useState(false);

  const toggleSound = () => {
    soundEngine.toggle();
  };

  const chapterCultSlain = slainPreviewIds.includes('cultfit');
  const liveExposureScore = Math.max(0, 78 - slainPreviewIds.length * 26);

  const monthlySpend = useMemo(() => {
    const activeVampireSum = PREVIEW_VAMPIRES.filter((v) => !slainPreviewIds.includes(v.id)).reduce(
      (sum, v) => sum + v.cost,
      0
    );
    return BASE_HEALTHY_MONTHLY + activeVampireSum;
  }, [slainPreviewIds]);

  const savedAnnualPreview = useMemo(() => {
    return PREVIEW_VAMPIRES.filter((v) => slainPreviewIds.includes(v.id)).reduce(
      (sum, v) => sum + v.cost * 12,
      0
    );
  }, [slainPreviewIds]);

  const remainingVampires = PREVIEW_VAMPIRES.length - slainPreviewIds.length;
  const allThreeSlain = slainPreviewIds.length === PREVIEW_VAMPIRES.length;

  const estimatedAnnualWaste = useMemo(() => {
    const baseWaste = activeSubs * 1950;
    const trialWaste = includeForgottenTrials ? 4200 : 0;
    const hikeWaste = includePriceCreep ? 2400 : 0;
    return baseWaste + trialWaste + hikeWaste;
  }, [activeSubs, includeForgottenTrials, includePriceCreep]);

  const animatedHeroSpend = useCountUp(monthlySpend, { duration: 500 });
  const animatedEstimatorWaste = useCountUp(estimatedAnnualWaste, { duration: 450 });

  const togglePreviewSlay = (id: string) => {
    setSlainPreviewIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      if (!exists) {
        soundEngine.playSlay();
        if (next.length === PREVIEW_VAMPIRES.length && !reducedMotion) {
          confetti({
            particleCount: 55,
            spread: 68,
            origin: { y: 0.35, x: 0.8 },
            colors: ['#10D48E', '#1E5BFF', '#D9381E', '#E3A018'],
          });
        }
      } else {
        soundEngine.playClick();
      }
      return next;
    });
  };

  const scrollToSection = (id: string) => {
    soundEngine.playClick();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const triggerRadarSweep = () => {
    soundEngine.playPing();
    setRadarScanningIdx(0);
    window.setTimeout(() => setRadarScanningIdx(1), 280);
    window.setTimeout(() => setRadarScanningIdx(2), 560);
    window.setTimeout(() => setRadarScanningIdx(null), 1300);
  };

  const advanceMiniSlay = () => {
    if (miniSlayStep < MINI_SLAY_STEPS.length - 1) {
      const next = miniSlayStep + 1;
      setMiniSlayStep(next);
      if (next === MINI_SLAY_STEPS.length - 1) {
        soundEngine.playSlay();
        if (!reducedMotion) {
          confetti({
            particleCount: 40,
            spread: 55,
            origin: { y: 0.68 },
            colors: ['#10D48E', '#1E5BFF', '#F4F3EE'],
          });
        }
      } else {
        soundEngine.playClick();
      }
    } else {
      soundEngine.playClick();
      setMiniSlayStep(0);
    }
  };

  const activeChapter = CHAPTERS[activeChapterIdx];
  const scrollPctDisplay = String(Math.min(100, Math.round(scrollPct * 100))).padStart(2, '0');

  return (
    <div className="relative bg-black text-[#F4F3EE] selection:bg-[#1E5BFF]/40 selection:text-white">
      {/* Live Scroll Progress Top Line */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[2px] bg-[#D9381E] origin-left z-50 pointer-events-none"
      />

      {/* Interactive 3D WebGL Sculpture Stage (Pitch Black + Floating Extruded Blocks -> Totem) */}
      <Hero3DCanvas
        scrollProgress={scrollPct}
        slainCount={slainPreviewIds.length}
        activeChapterIdx={activeChapterIdx}
        onBlockInteract={(blockName) => setLastInteractedBlock(`${blockName.toUpperCase()} · PULSED`)}
      />

      {/* Strict 3-Zone Architectural Header (Solid black/92 — NO backdrop-blur over WebGL) */}
      <header className="fixed top-0 left-0 right-0 z-40 h-16 bg-black/94 border-b border-white/12">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12 gap-4">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setMobileMenuOpen(false);
              window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
            }}
            className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5BFF] cursor-pointer shrink-0"
          >
            <SubSlayerLogo size="sm" />
          </button>

          <nav
            className="hidden md:flex items-center gap-7 lg:gap-10"
            aria-label="Primary landing navigation"
          >
            {NAV_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="text-xs font-mono uppercase tracking-[0.16em] text-zinc-400 hover:text-[#F4F3EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onOpenSandbox();
              }}
              className="hidden lg:inline-flex items-center text-xs font-mono uppercase tracking-[0.15em] text-zinc-400 hover:text-[#F4F3EE] transition-colors whitespace-nowrap cursor-pointer"
            >
              UI Sandbox
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playPing();
                onLaunchApp();
              }}
              className="inline-flex items-center gap-2 bg-[#F4F3EE] text-[#08090B] hover:bg-white px-3.5 sm:px-4 py-2 text-xs font-mono font-semibold uppercase tracking-[0.12em] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Launch App</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => {
                soundEngine.playClick();
                setMobileMenuOpen((prev) => !prev);
              }}
              className="md:hidden inline-flex h-9 w-9 items-center justify-center border border-white/25 bg-black text-[#F4F3EE] hover:border-white transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Architectural Mobile Drawer Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: reducedMotion ? 0 : DURATIONS.micro }}
              className="md:hidden border-b border-white/15 bg-black px-5 py-5 space-y-2"
            >
              {NAV_LINKS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    scrollToSection(item.id);
                  }}
                  className="w-full flex items-center justify-between py-2.5 border-b border-white/10 font-mono text-xs uppercase tracking-[0.18em] text-[#F4F3EE] cursor-pointer"
                >
                  <span>0{idx + 1} · {item.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-zinc-400" />
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  soundEngine.playClick();
                  onOpenSandbox();
                }}
                className="w-full flex items-center justify-between py-2.5 border-b border-white/10 font-mono text-xs uppercase tracking-[0.18em] text-[#38BDF8] cursor-pointer"
              >
                <span>UI Primitive Sandbox</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={toggleSound}
                className="w-full flex items-center justify-between pt-2 font-mono text-xs uppercase tracking-[0.18em] text-zinc-400 cursor-pointer"
              >
                <span>Audio Micro-FX</span>
                <span className={soundEnabled ? 'text-[#10D48E]' : 'text-zinc-400'}>
                  {soundEnabled ? 'ON' : 'OFF'}
                </span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ========================================================================
          SECTION 00: FULL-VIEWPORT SPATIAL HERO STAGE (Unobstructed 3D Center)
      ======================================================================== */}
      <section className="relative z-10 min-h-screen flex flex-col justify-between pt-[74px] sm:pt-20 pb-5 sm:pb-6 px-5 sm:px-8 lg:px-12 pointer-events-none">
        {/* Top 2 Corners (Orbyte Studio Framing) */}
        <div className="mx-auto w-full max-w-[1440px] flex flex-col sm:flex-row items-start justify-between gap-4">
          {/* Top-Left Corner: Micro-Kicker + Sound Switch + 3D Interaction Telemetry */}
          <div className="pointer-events-auto flex flex-col gap-2.5 max-w-xs">
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 bg-[#D9381E]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-400">
                Subscription Intelligence
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={toggleSound}
                aria-label={soundEnabled ? 'Mute UI micro-sounds' : 'Enable UI micro-sounds'}
                className="inline-flex items-center gap-2 border border-white/20 bg-black/90 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#F4F3EE] hover:border-white/50 transition-colors whitespace-nowrap cursor-pointer"
              >
                {soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5 text-[#10D48E]" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 text-zinc-400" />
                )}
                <span>{soundEnabled ? 'SOUND ON' : 'SOUND OFF'}</span>
              </button>

              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                {lastInteractedBlock}
              </span>
            </div>
          </div>

          {/* Top-Right Corner: Compact Interactive Audit Frame (Preserves Hero Slay Preview) */}
          <div className="pointer-events-auto w-full sm:w-[292px] border border-white/18 bg-black/90 p-3.5">
            <div className="flex items-center justify-between border-b border-white/12 pb-2.5 mb-2.5">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                  Monthly Burn
                </p>
                <p className="font-mono text-xl font-bold text-[#F4F3EE] tabular-nums">
                  ₹{Math.round(animatedHeroSpend).toLocaleString('en-IN')}
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                  {allThreeSlain ? 'Reclaimed/Yr' : 'Vampires'}
                </p>
                <p
                  className={`font-mono text-sm font-bold tabular-nums ${
                    allThreeSlain ? 'text-[#10D48E]' : 'text-[#FF453A]'
                  }`}
                >
                  {allThreeSlain
                    ? `+₹${savedAnnualPreview.toLocaleString('en-IN')}`
                    : `${remainingVampires} flagged`}
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              {PREVIEW_VAMPIRES.map((v) => {
                const isSlain = slainPreviewIds.includes(v.id);
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => togglePreviewSlay(v.id)}
                    aria-pressed={isSlain}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 text-left font-mono text-[11px] border transition-colors cursor-pointer ${
                      isSlain
                        ? 'border-[#10D48E]/40 bg-[#10D48E]/10 text-zinc-400'
                        : 'border-white/12 bg-white/[0.03] text-[#F4F3EE] hover:border-[#D9381E]/70'
                    }`}
                  >
                    <span className={isSlain ? 'line-through' : 'truncate'}>{v.name}</span>
                    <span className="flex items-center gap-2 shrink-0 tabular-nums">
                      <span>₹{v.cost.toLocaleString('en-IN')}</span>
                      <span
                        className={
                          isSlain
                            ? 'text-[#10D48E] uppercase text-[10px]'
                            : 'text-[#FF453A] uppercase text-[10px]'
                        }
                      >
                        {isSlain ? 'Slain' : 'Slay'}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-white/10 font-mono text-[10px] uppercase tracking-[0.14em]">
              <span className="text-zinc-400">
                {savedAnnualPreview > 0
                  ? `+₹${savedAnnualPreview.toLocaleString('en-IN')}/yr saved`
                  : 'Click row to test slay'}
              </span>
              {slainPreviewIds.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSlainPreviewIds([]);
                  }}
                  className="inline-flex items-center gap-1 text-[#38BDF8] hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              ) : (
                <span className="text-[#D9381E]">Interactive</span>
              )}
            </div>
          </div>
        </div>

        {/* Center Open Stage — Unobstructed so the 3D Metallic Core & Bauhaus Blocks Shine */}
        <div className="flex-1 min-h-[140px] sm:min-h-[260px] flex flex-col items-center justify-end pb-2 sm:pb-4">
          <span className="bg-black/85 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] sm:tracking-[0.28em] text-zinc-300 select-none text-center">
            Drag To Orbit · Click Core Or Blocks To Pulse
          </span>
        </div>

        {/* Bottom Architectural Stage: WamosAir Extending Hairline + Der Baukasten Monumental Title */}
        <div className="mx-auto w-full max-w-[1440px] pointer-events-auto bg-gradient-to-t from-black via-black/90 to-transparent pt-6 sm:pt-0 sm:bg-none">
          {/* WamosAir Extending Thin Line + Live Scroll Telemetry */}
          <div className="flex items-center gap-4 mb-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#F4F3EE] whitespace-nowrap">
              Zero silent renewals
            </span>
            <motion.div
              initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.9, ease: EASINGS.decelerate }}
              className="flex-1 h-px bg-white/30 origin-left"
            />
            <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400 tabular-nums whitespace-nowrap">
              {scrollPctDisplay}% Depth
            </span>
            <button
              type="button"
              onClick={() => scrollToSection('problem')}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-300 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Audit</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Monumental Edge-to-Edge Wordmark + Action Block */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <h1 className="font-[var(--ss-font-display)] font-extrabold text-[clamp(3.3rem,10.8vw,9.2rem)] leading-[0.86] tracking-[-0.045em] text-[#F4F3EE] select-none">
              Sub<span className="text-[#D9381E]">Slayer</span>
            </h1>

            <div className="lg:max-w-md flex flex-col gap-4 lg:items-end lg:text-right pb-1">
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                Catch dormant memberships, stealth price hikes, and expiring free trials in one
                4-second sweep. Local-first clarity with real-time savings telemetry.
              </p>

              <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPing();
                    onLaunchApp();
                  }}
                  className="inline-flex items-center gap-2.5 bg-[#F4F3EE] text-[#08090B] hover:bg-white px-5 py-3 text-xs font-mono font-bold uppercase tracking-[0.14em] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Start Your First Audit</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('chapters')}
                  className="inline-flex items-center gap-2 border border-white/25 bg-black/90 hover:border-white/60 px-4 py-3 text-xs font-mono uppercase tracking-[0.14em] text-[#F4F3EE] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Explore Chapters</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================
          SECTION 01: WAMOS-INSPIRED MONUMENTAL NUMBERS + OPEN LEAK ESTIMATOR
      ======================================================================== */}
      <section
        id="problem"
        className="scroll-mt-16 relative z-10 bg-black/92 border-t border-white/15 py-20 sm:py-28 px-5 sm:px-8 lg:px-12"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="flex items-center gap-4 mb-10">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#D9381E] whitespace-nowrap">
              01 · The Recurring Leak
            </span>
            <div className="flex-1 h-px bg-white/15" />
            <span className="hidden sm:inline font-mono text-xs uppercase tracking-[0.18em] text-zinc-400 whitespace-nowrap">
              Average Household Exposure
            </span>
          </div>

          <h2 className="font-[var(--ss-font-display)] text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F4F3EE] max-w-4xl mb-12 leading-[1.03]">
            Recurring charges quietly compound while dormant tools stay invisible.
          </h2>

          {/* Crisp 4-Column Architectural Grid (Zero rounded SaaS boxes) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y border-white/15 divide-y sm:divide-y-0 sm:divide-x divide-white/15">
            {PROBLEM_STATS.map((stat) => (
              <div key={stat.code} className="py-8 sm:px-6 first:sm:pl-0 last:sm:pr-0 flex flex-col justify-between gap-6">
                <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.16em] text-zinc-400">
                  <span>{stat.code}</span>
                  <span style={{ color: stat.accent }}>{stat.icon}</span>
                </div>

                <div>
                  <p
                    className="font-[var(--ss-font-display)] text-5xl sm:text-6xl font-extrabold tracking-tight tabular-nums"
                    style={{ color: stat.accent }}
                  >
                    <StatCountNumber value={stat.value} prefix={'prefix' in stat ? stat.prefix : ''} suffix={'suffix' in stat ? stat.suffix : ''} />
                  </p>
                  <p className="mt-3 text-sm font-semibold text-[#F4F3EE]">{stat.label}</p>
                  <p className="mt-1 text-xs text-zinc-400 leading-relaxed">{stat.sublabel}</p>
                </div>

                <div className="h-[3px] w-full bg-white/10">
                  <div className="h-full w-2/5" style={{ backgroundColor: stat.accent }} />
                </div>
              </div>
            ))}
          </div>

          {/* Open-Grid Interactive Leak Estimator */}
          <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 border border-white/15 bg-black/95">
            <div className="lg:col-span-7 p-6 sm:p-10 border-b lg:border-b-0 lg:border-r border-white/15 flex flex-col justify-between gap-6">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#38BDF8]">
                  Interactive Leak Estimator
                </p>
                <h3 className="mt-2 font-[var(--ss-font-display)] text-2xl sm:text-3xl font-bold text-[#F4F3EE]">
                  How much is draining from your accounts right now?
                </h3>
              </div>

              <div>
                <div className="flex items-center justify-between text-sm mb-3">
                  <label htmlFor="landing-active-subs" className="text-zinc-300 font-medium">
                    Active monthly subscriptions
                  </label>
                  <span className="font-mono text-lg font-bold text-[#F4F3EE] tabular-nums">
                    {activeSubs} plans
                  </span>
                </div>
                <input
                  id="landing-active-subs"
                  type="range"
                  min={3}
                  max={25}
                  value={activeSubs}
                  onChange={(e) => {
                    soundEngine.playClick();
                    setActiveSubs(Number(e.target.value));
                  }}
                  className="w-full accent-[#D9381E] cursor-pointer"
                />

                {/* Bauhaus proportional indicator bars */}
                <div className="mt-4 flex items-center gap-1 h-4" aria-hidden="true">
                  {Array.from({ length: activeSubs }).map((_, idx) => {
                    const colors = ['#1E5BFF', '#D9381E', '#D99B1C', '#10D48E', '#F4F3EE'];
                    return (
                      <span
                        key={idx}
                        className="h-full flex-1 transition-all duration-200"
                        style={{ backgroundColor: colors[idx % colors.length] }}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setIncludeForgottenTrials((p) => !p);
                  }}
                  className={`px-4 py-2 text-xs font-mono uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
                    includeForgottenTrials
                      ? 'border-[#D99B1C] bg-[#D99B1C]/15 text-[#F4F3EE]'
                      : 'border-white/20 text-zinc-400 hover:border-white/40'
                  }`}
                >
                  {includeForgottenTrials ? '✓ ' : '+ '}Forgotten Trials (+₹4,200/yr)
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setIncludePriceCreep((p) => !p);
                  }}
                  className={`px-4 py-2 text-xs font-mono uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
                    includePriceCreep
                      ? 'border-[#D9381E] bg-[#D9381E]/15 text-[#F4F3EE]'
                      : 'border-white/20 text-zinc-400 hover:border-white/40'
                  }`}
                >
                  {includePriceCreep ? '✓ ' : '+ '}Silent Price Hikes (+₹2,400/yr)
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 p-6 sm:p-10 flex flex-col justify-between gap-6 bg-white/[0.02]">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#10D48E]">
                  Estimated Yearly Recovery
                </p>
                <p className="mt-3 font-[var(--ss-font-display)] text-5xl sm:text-6xl font-extrabold text-[#10D48E] tabular-nums tracking-tight">
                  ₹{Math.round(animatedEstimatorWaste).toLocaleString('en-IN')}
                </p>
                <p className="mt-2 font-mono text-xs text-zinc-400 tabular-nums">
                  ≈ ₹{Math.round(estimatedAnnualWaste / 12).toLocaleString('en-IN')} / month back in your pocket
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playPing();
                  onLaunchApp();
                }}
                className="w-full inline-flex items-center justify-between bg-[#F4F3EE] text-[#08090B] hover:bg-white px-5 py-4 text-xs font-mono font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                <span>Run Real Audit On My Stack</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================
          SECTION 02: DER BAUKASTEN SLIDING COLOR SLABS + CCUS ZONE STEPPER
          Left side stays transparent so the 3D Totem inside Hero3DCanvas sits beside it!
      ======================================================================== */}
      <section
        id="chapters"
        className="scroll-mt-16 relative z-10 min-h-[760px] py-20 sm:py-24 px-5 sm:px-8 lg:px-12 border-t border-white/15"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="flex items-center gap-4 mb-10">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#38BDF8] whitespace-nowrap">
              02 · Architectural Chapters
            </span>
            <div className="flex-1 h-px bg-white/15" />
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-400 tabular-nums">
              Chapter {activeChapter.num} / 04
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Stage: Transparent viewport box whose center drives Hero3DCanvas Totem Alignment */}
            <div className="lg:col-span-5 flex flex-col justify-between min-h-[360px] lg:min-h-[600px] border border-white/15 p-6 bg-transparent">
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
                <span>Totem Assembly</span>
                <span className="text-[#10D48E]">Live 3D Stage</span>
              </div>

              {/* Exact DOM target aligned with 3D WebGL Totem */}
              <div
                id="totem-stage-box"
                className="flex-1 min-h-[220px] lg:min-h-[420px] w-full my-2"
                aria-hidden="true"
              />

              {/* CCUS Heidelberg Prev / Next Zone Stepper */}
              <div className="pt-4 border-t border-white/15 flex items-center justify-between gap-4 bg-black/55">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                    Active Module
                  </p>
                  <p className="font-[var(--ss-font-display)] text-lg font-bold text-[#F4F3EE]">
                    {activeChapter.num} · {activeChapter.title}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous chapter"
                    onClick={() => {
                      soundEngine.playClick();
                      setChapterDir(-1);
                      setActiveChapterIdx((i) => (i - 1 + CHAPTERS.length) % CHAPTERS.length);
                    }}
                    className="h-10 w-10 border border-white/25 bg-black/90 hover:border-white flex items-center justify-center text-[#F4F3EE] transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next chapter"
                    onClick={() => {
                      soundEngine.playClick();
                      setChapterDir(1);
                      setActiveChapterIdx((i) => (i + 1) % CHAPTERS.length);
                    }}
                    className="h-10 w-10 border border-white/25 bg-black/90 hover:border-white flex items-center justify-center text-[#F4F3EE] transition-colors cursor-pointer"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right Stage: Der Baukasten Split-Dossier Accordion — visited tabs slide LEFT beside Totem Assembly */}
            <div className="lg:col-span-7 min-h-[540px] lg:min-h-[600px] flex flex-col sm:flex-row border border-white/15 overflow-hidden bg-black">
              {/* Visited Chapter Notes Docked on the LEFT (slid beside Totem Assembly) */}
              {activeChapterIdx > 0 && (
                <div className="flex sm:flex-row flex-wrap sm:flex-nowrap shrink-0">
                  {CHAPTERS.slice(0, activeChapterIdx).map((chap, idx) => (
                    <button
                      key={chap.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        selectChapter(idx);
                      }}
                      style={{ backgroundColor: chap.bg }}
                      className={`flex-1 sm:flex-none sm:w-12 md:w-14 hover:sm:w-16 transition-all duration-200 border-b sm:border-b-0 sm:border-r border-black/30 p-3 sm:py-6 flex sm:flex-col items-center justify-between cursor-pointer ${chap.inkClass}`}
                      aria-label={`Open chapter ${chap.num}: ${chap.title}`}
                    >
                      <span className="font-mono text-[11px] font-bold">{chap.num}</span>
                      <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] sm:[writing-mode:vertical-rl] sm:rotate-180">
                        {chap.short}
                      </span>
                      <ArrowLeft className="h-3.5 w-3.5 sm:rotate-90" />
                    </button>
                  ))}
                </div>
              )}

              {/* Active Expanded Matte Color Slab */}
              <div className="relative flex-1 flex overflow-hidden">
                <AnimatePresence mode="wait" custom={chapterDir}>
                  <motion.div
                    key={activeChapter.id}
                    initial={
                      reducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, x: chapterDir * 44 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    exit={
                      reducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, x: -chapterDir * 44 }
                    }
                    transition={{ duration: DURATIONS.short, ease: EASINGS.decelerate }}
                    style={{ backgroundColor: activeChapter.bg }}
                    className={`flex-1 w-full p-7 sm:p-10 flex flex-col justify-between ${activeChapter.inkClass}`}
                  >
                    {/* Top Phonetic + Sound Chime Row (Signature Der Baukasten) */}
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm sm:text-base tracking-wide">
                          {activeChapter.phonetic}
                        </span>
                        <button
                          type="button"
                          aria-label={`Play audio tone for ${activeChapter.title}`}
                          onClick={() => soundEngine.playPing()}
                          className={`h-8 w-8 border ${activeChapter.borderClass} flex items-center justify-center hover:opacity-80 transition-opacity cursor-pointer`}
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>

                      <span className="font-mono text-xs uppercase tracking-[0.18em]">
                        {activeChapter.num} / 04
                      </span>
                    </div>

                    {/* Center Monumental Slab Title + Interactive Micro-Tool */}
                    <div className="my-8 space-y-6">
                      <div>
                        <p className={`font-mono text-[11px] uppercase tracking-[0.18em] ${activeChapter.mutedClass}`}>
                          {activeChapter.lead}
                        </p>
                        <h3 className="mt-2 font-[var(--ss-font-display)] text-4xl sm:text-6xl font-extrabold tracking-tight leading-[0.95]">
                          {activeChapter.title}
                        </h3>
                        <p className={`mt-4 text-sm sm:text-base leading-relaxed max-w-xl ${activeChapter.mutedClass}`}>
                          {activeChapter.summary}
                        </p>
                      </div>

                      {/* Chapter-Specific Live Interactive Micro-Experience */}
                      {activeChapter.id === 'radar' && (
                        <div className={`border ${activeChapter.borderClass} bg-black/15 p-4 flex flex-wrap items-center justify-between gap-4`}>
                          <div>
                            <p className="font-mono text-[11px] uppercase tracking-[0.16em]">
                              {chapterRadarPinged
                                ? '3 Vampire drains detected: ₹5,699/mo'
                                : 'Ready for 4-second diagnostic sweep'}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playPing();
                              setChapterRadarPinged((p) => !p);
                            }}
                            className="border border-current px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] hover:bg-black/20 transition-colors cursor-pointer"
                          >
                            {chapterRadarPinged ? 'Reset Radar' : 'Ping Radar'}
                          </button>
                        </div>
                      )}

                      {activeChapter.id === 'exposure' && (
                        <div className={`border ${activeChapter.borderClass} bg-black/20 p-4 flex items-center gap-5`}>
                          <ProgressRing
                            value={liveExposureScore}
                            size={86}
                            strokeWidth={8}
                            color="#F4F3EE"
                            label="Risk"
                          />
                          <div>
                            <p className="font-mono text-xs uppercase tracking-[0.16em]">
                              Exposure Index · {liveExposureScore >= 60 ? 'High' : liveExposureScore > 0 ? 'Reduced' : 'Clean'}
                            </p>
                            <p className="mt-1 text-sm opacity-90">
                              {slainPreviewIds.length > 0
                                ? `${slainPreviewIds.length} vampire${slainPreviewIds.length === 1 ? '' : 's'} slain in preview — waste dropped from 78 to ${liveExposureScore}.`
                                : 'Unused gym & price-hiked design suite contribute 64% of waste.'}
                            </p>
                          </div>
                        </div>
                      )}

                      {activeChapter.id === 'slay' && (
                        <div className={`border ${activeChapter.borderClass} bg-black/10 p-4 flex flex-wrap items-center justify-between gap-4`}>
                          <span className="font-mono text-xs uppercase tracking-[0.14em] font-semibold">
                            {chapterCultSlain
                              ? 'Cult.fit Gym Slain · +₹18,000/yr Saved'
                              : 'Target: Cult.fit Gym · ₹1,500/mo'}
                          </span>
                          <button
                            type="button"
                            onClick={() => togglePreviewSlay('cultfit')}
                            className="border border-current px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.14em] hover:bg-black/10 transition-colors cursor-pointer"
                          >
                            {chapterCultSlain ? 'Undo Slay' : 'Test Slay ->'}
                          </button>
                        </div>
                      )}

                      {activeChapter.id === 'vault' && (
                        <div className={`border ${activeChapter.borderClass} bg-black/15 p-4 flex flex-wrap items-center justify-between gap-4`}>
                          <span className="font-mono text-xs uppercase tracking-[0.14em]">
                            100% Browser Storage · Instant Switch: INR / USD / EUR
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playPing();
                              onLaunchApp();
                            }}
                            className="bg-[#F4F3EE] text-[#08090B] px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.14em] hover:bg-white transition-colors cursor-pointer"
                          >
                            Open Workspace -&gt;
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Bottom Structural Hairline Stat */}
                    <div className={`pt-4 border-t ${activeChapter.borderClass} flex items-center justify-between gap-4 font-mono text-xs uppercase tracking-[0.14em]`}>
                      <span className={activeChapter.mutedClass}>{activeChapter.metricLabel}</span>
                      <span className="font-bold tabular-nums">{activeChapter.metricValue}</span>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Upcoming Chapter Notes Docked on the RIGHT */}
              {activeChapterIdx < CHAPTERS.length - 1 && (
                <div className="flex sm:flex-row flex-wrap sm:flex-nowrap shrink-0">
                  {CHAPTERS.slice(activeChapterIdx + 1).map((chap, offset) => {
                    const idx = activeChapterIdx + 1 + offset;
                    return (
                      <button
                        key={chap.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          selectChapter(idx);
                        }}
                        style={{ backgroundColor: chap.bg }}
                        className={`flex-1 sm:flex-none sm:w-12 md:w-14 hover:sm:w-16 transition-all duration-200 border-t sm:border-t-0 sm:border-l border-black/30 p-3 sm:py-6 flex sm:flex-col items-center justify-between cursor-pointer ${chap.inkClass}`}
                        aria-label={`Open chapter ${chap.num}: ${chap.title}`}
                      >
                        <span className="font-mono text-[11px] font-bold">{chap.num}</span>
                        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] sm:[writing-mode:vertical-rl] sm:rotate-180">
                          {chap.short}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 sm:rotate-90" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================
          SECTION 03: STARK BONE ALABASTER (#F4F3EE) ARCHITECTURAL LEDGER & WORKBENCH
      ======================================================================== */}
      <section
        id="tooling"
        className="scroll-mt-16 relative z-10 bg-[#F4F3EE] text-[#08090B] py-20 sm:py-28 px-5 sm:px-8 lg:px-12 border-t border-black/15"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="flex items-center gap-4 mb-10">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#D9381E] font-bold whitespace-nowrap">
              03 · Interactive Workbench
            </span>
            <div className="flex-1 h-px bg-black/15" />
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#08090B]/70 whitespace-nowrap">
              06 Core Engines
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <h2 className="font-[var(--ss-font-display)] text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-3xl leading-[1.02]">
              Built like a surgical audit desk, not another spreadsheet.
            </h2>
            <p className="text-sm sm:text-base text-[#08090B]/75 max-w-md">
              Test the Vampire Radar sweep and 4-Step Slay Machine directly inside the ledger before launching your private workspace.
            </p>
          </div>

          {/* Interactive Workbench Dual-Panel Ledger */}
          <div className="grid grid-cols-1 lg:grid-cols-2 border border-black/20 mb-14 bg-white">
            {/* Left: Live Radar Diagnostic Sweep */}
            <div className="p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-black/20 flex flex-col justify-between gap-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <Radar className="h-5 w-5 text-[#D9381E]" />
                  <h3 className="font-[var(--ss-font-display)] text-xl font-bold">
                    Vampire Radar Scan
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={triggerRadarSweep}
                  className="bg-[#08090B] text-[#F4F3EE] hover:bg-black/85 px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer"
                >
                  Pulse Sweep
                </button>
              </div>

              <div className="divide-y divide-black/15 border-y border-black/15">
                {RADAR_DEMO_TARGETS.map((target, idx) => {
                  const scanning = radarScanningIdx === idx;
                  return (
                    <div
                      key={target.name}
                      className={`py-3.5 px-2 flex items-center justify-between gap-4 transition-colors ${
                        scanning ? 'bg-[#D9381E]/12' : 'bg-transparent'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-[#08090B] truncate">{target.name}</p>
                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#D9381E]">
                          {target.flag}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-bold tabular-nums shrink-0">
                        {target.price}
                      </span>
                    </div>
                  );
                })}
              </div>

              <p className="font-mono text-xs text-[#08090B]/70 uppercase tracking-[0.12em]">
                {radarScanningIdx !== null
                  ? `Scanning target 0${radarScanningIdx + 1} / 03...`
                  : 'Total silent exposure detected: ₹5,799 / mo'}
              </p>
            </div>

            {/* Right: Interactive 4-Step Slay Machine */}
            <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <Skull className="h-5 w-5 text-[#144ED8]" />
                  <h3 className="font-[var(--ss-font-display)] text-xl font-bold">
                    4-Step Slay Machine
                  </h3>
                </div>
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#08090B]/70 tabular-nums">
                  Step {miniSlayStep + 1} / {MINI_SLAY_STEPS.length}
                </span>
              </div>

              {/* 4 Architectural Blocks */}
              <div className="grid grid-cols-4 gap-2">
                {MINI_SLAY_STEPS.map((stepLabel, idx) => {
                  const done = idx < miniSlayStep;
                  const active = idx === miniSlayStep;
                  return (
                    <div
                      key={stepLabel}
                      className={`p-3 border transition-colors ${
                        active
                          ? 'border-[#08090B] bg-[#08090B] text-[#F4F3EE]'
                          : done
                            ? 'border-[#09744F] bg-[#09744F] text-[#F4F3EE]'
                            : 'border-black/20 bg-[#F4F3EE] text-[#08090B]/70'
                      }`}
                    >
                      <span className="block font-mono text-[10px]">0{idx + 1}</span>
                      <span className="mt-1 block font-mono text-[11px] font-bold uppercase tracking-tight">
                        {stepLabel}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-black/15">
                <span className="font-mono text-xs uppercase tracking-[0.12em] text-[#09744F] font-bold">
                  {miniSlayStep === 3
                    ? 'Cult.fit Slain · +₹18,000/yr Logged'
                    : `Stage: ${MINI_SLAY_STEPS[miniSlayStep]}`}
                </span>
                <button
                  type="button"
                  onClick={advanceMiniSlay}
                  className="bg-[#144ED8] text-[#F4F3EE] hover:bg-[#103eb2] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer"
                >
                  {miniSlayStep === 3 ? 'Reset Slay Demo' : 'Advance Step ->'}
                </button>
              </div>
            </div>
          </div>

          {/* 6-Cell Bauhaus Engine Ledger Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-black/20">
            {CORE_ENGINES.map((engine) => (
              <div
                key={engine.num}
                className="border-r border-b border-black/20 p-6 sm:p-8 flex flex-col justify-between gap-6 bg-[#F4F3EE] hover:bg-white transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-[#08090B]/70">
                    <span>{engine.num}</span>
                    <span>{engine.icon}</span>
                  </div>

                  {/* Pure Bauhaus Geometric Signature */}
                  <span
                    aria-hidden="true"
                    className={
                      engine.shape === 'circle'
                        ? 'h-4 w-4 rounded-full'
                        : engine.shape === 'arc'
                          ? 'h-4 w-4 rounded-tl-full'
                          : 'h-4 w-4'
                    }
                    style={{ backgroundColor: engine.accent }}
                  />
                </div>

                <div>
                  <h3 className="font-[var(--ss-font-display)] text-xl font-bold text-[#08090B]">
                    {engine.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#08090B]/75 leading-relaxed">
                    {engine.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Crisp Architectural Live Signal Marquee */}
          <div className="mt-12 border border-black/20 bg-[#08090B] text-[#F4F3EE] py-3.5 overflow-hidden marquee-paused">
            <div className="flex w-max animate-ss-marquee">
              {[...MARQUEE_SIGNALS, ...MARQUEE_SIGNALS].map((sig, i) => (
                <div
                  key={`${sig.name}-${i}`}
                  className="flex items-center gap-3 px-6 border-r border-white/15 whitespace-nowrap font-mono text-xs"
                >
                  <span className="h-2 w-2" style={{ backgroundColor: sig.tone }} />
                  <span className="font-semibold">{sig.name}</span>
                  <span className="text-zinc-400 tabular-nums">{sig.price}</span>
                  <span className="uppercase text-[10px]" style={{ color: sig.tone }}>
                    {sig.tag}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================
          SECTION 04: PITCH-BLACK PRICING LEDGER & MONUMENTAL FOOTER
      ======================================================================== */}
      <section
        id="pricing"
        className="scroll-mt-16 relative z-10 bg-black text-[#F4F3EE] pt-20 sm:pt-28 pb-12 px-5 sm:px-8 lg:px-12 border-t border-white/15"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-12">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#10D48E]">
                04 · Transparent Pricing
              </span>
              <h2 className="mt-2 font-[var(--ss-font-display)] text-3xl sm:text-5xl font-extrabold tracking-tight">
                Slay ₹18,000+ a year. Keep every rupee.
              </h2>
            </div>

            <div className="inline-flex border border-white/25">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setYearlyBilling(false);
                }}
                className={`px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  !yearlyBilling
                    ? 'bg-[#F4F3EE] text-[#08090B] font-bold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setYearlyBilling(true);
                }}
                className={`px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  yearlyBilling
                    ? 'bg-[#10D48E] text-[#08090B] font-bold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Yearly · Save 33%
              </button>
            </div>
          </div>

          {/* 3-Column Architectural Pricing Ledger */}
          <div className="grid grid-cols-1 lg:grid-cols-3 border border-white/20">
            {/* Free Plan */}
            <div className="p-7 sm:p-9 border-b lg:border-b-0 lg:border-r border-white/20 flex flex-col justify-between gap-8">
              <div>
                <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.16em] text-zinc-400">
                  <span>01 · Free</span>
                  <span>Starter</span>
                </div>
                <p className="mt-5 font-[var(--ss-font-display)] text-5xl font-extrabold tabular-nums">
                  ₹0{' '}
                  <span className="font-mono text-xs font-normal uppercase text-zinc-400">
                    / forever
                  </span>
                </p>
                <p className="mt-2 text-sm text-zinc-400">
                  Audit your core recurring bills with full local privacy.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-zinc-300">
                  {[
                    'Track up to 12 subscriptions',
                    'Vampire Radar & Risk Score',
                    'Guided 4-Step Slay Machine',
                    '100% local browser persistence',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 text-[#10D48E] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onLaunchApp('free');
                }}
                className="w-full border border-white/25 hover:border-white py-3.5 font-mono text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                Start Free
              </button>
            </div>

            {/* Plus Plan — Inverted Stark Bone Architectural Highlight */}
            <div className="p-7 sm:p-9 border-b lg:border-b-0 lg:border-r border-white/20 bg-[#F4F3EE] text-[#08090B] flex flex-col justify-between gap-8">
              <div>
                <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.16em]">
                  <span className="font-bold">02 · Plus</span>
                  <span className="bg-[#D9381E] text-[#F4F3EE] px-2 py-0.5 text-[10px] font-bold">
                    Most Popular
                  </span>
                </div>
                <p className="mt-5 font-[var(--ss-font-display)] text-5xl font-extrabold tabular-nums">
                  {yearlyBilling ? '₹66' : '₹99'}{' '}
                  <span className="font-mono text-xs font-normal uppercase text-[#08090B]/70">
                    / mo
                  </span>
                </p>
                <p className="mt-2 text-sm text-[#08090B]/75">
                  Full automation, multi-currency clarity, and 72h trial warnings.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-[#08090B]">
                  {[
                    'Unlimited active & slain plans',
                    'Instant INR · USD · EUR engine',
                    '72h Trial conversion warnings',
                    'Saved Views & Bulk Slay actions',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 text-[#09744F] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playPing();
                  onLaunchApp('plus');
                }}
                className="w-full bg-[#08090B] text-[#F4F3EE] hover:bg-black/85 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                Start 14-Day Plus Trial -&gt;
              </button>
            </div>

            {/* Pro Plan */}
            <div className="p-7 sm:p-9 flex flex-col justify-between gap-8">
              <div>
                <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.16em] text-zinc-400">
                  <span>03 · Pro</span>
                  <span>Household</span>
                </div>
                <p className="mt-5 font-[var(--ss-font-display)] text-5xl font-extrabold tabular-nums">
                  {yearlyBilling ? '₹133' : '₹199'}{' '}
                  <span className="font-mono text-xs font-normal uppercase text-zinc-400">
                    / mo
                  </span>
                </p>
                <p className="mt-2 text-sm text-zinc-400">
                  Household workspaces, price-hike history, and CSV exports.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-zinc-300">
                  {[
                    'Everything in SubSlayer Plus',
                    'Shared household audit workspace',
                    'Price-hike trend sparkline ledger',
                    'Full CSV / JSON ledger exports',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 text-[#38BDF8] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onLaunchApp('pro');
                }}
                className="w-full border border-white/25 hover:border-white py-3.5 font-mono text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                Get Pro
              </button>
            </div>
          </div>

          <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
            Zero Success-Fee Guarantee · Local-First Privacy · Cancel Anytime
          </p>

          {/* Monumental Architectural Footer (Der Baukasten Scale) */}
          <footer className="mt-20 pt-10 border-t border-white/15">
            <div className="flex flex-wrap items-center justify-between gap-6 mb-10">
              <div className="flex flex-wrap items-center gap-6 font-mono text-xs uppercase tracking-[0.16em] text-zinc-400">
                {NAV_LINKS.map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => scrollToSection(link.id)}
                    className="hover:text-[#F4F3EE] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onOpenSandbox();
                  }}
                  className="hover:text-[#F4F3EE] transition-colors cursor-pointer"
                >
                  UI Sandbox
                </button>
              </div>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={toggleSound}
                  className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-400 hover:text-white cursor-pointer"
                >
                  {soundEnabled ? 'Sound On' : 'Sound Off'}
                </button>
                <span className="font-mono text-xs text-zinc-500">·</span>
                <span className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-500">
                  SubSlayer Atelier
                </span>
              </div>
            </div>

            <div className="overflow-hidden">
              <p className="font-[var(--ss-font-display)] font-extrabold text-[clamp(3.2rem,14vw,12rem)] leading-[0.84] tracking-[-0.05em] text-[#F4F3EE] select-none">
                Sub<span className="text-[#D9381E]">Slayer</span>
              </p>
            </div>
          </footer>
        </div>
      </section>
    </div>
  );
};
