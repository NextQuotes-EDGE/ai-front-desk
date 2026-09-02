import Link from "next/link";
import {
  BellRing,
  Globe,
  CalendarCheck,
  BarChart3,
  Bot,
  Mic,
  ShieldCheck,
  ArrowRight,
  Check,
  Star,
  Sparkles,
  Languages,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

const stats = [
  { value: "97.8%", label: "Calls answered" },
  { value: "24/7", label: "Availability" },
  { value: "12,840", label: "Calls handled / mo" },
  { value: "₦28.4M", label: "Revenue recovered" },
];

const features = [
  {
    icon: Bot,
    title: "AI Receptionist",
    description:
      "A voice receptionist that answers every call instantly, understands intent, and takes action — bookings, FAQs, directions, and more.",
  },
  {
    icon: CalendarCheck,
    title: "Bookings & Appointments",
    description:
      "Guests book tables and appointments conversationally. Double-bookings and missed calls become a thing of the past.",
  },
  {
    icon: Languages,
    title: "Multilingual Support",
    description:
      "Greet every guest in their own language. Multilingual conversations, automatically detected and handled.",
  },
  {
    icon: Mic,
    title: "Live Call Handling",
    description:
      "Watch active calls in real time. The AI handles routine requests and escalates to your team at exactly the right moment.",
  },
  {
    icon: BarChart3,
    title: "Analytics & Insights",
    description:
      "Understand call volumes, intents, conversion, and revenue attribution with dashboards built for hospitality.",
  },
  {
    icon: ShieldCheck,
    title: "Enterprise-grade Control",
    description:
      "Conversation flows, knowledge bases, business hours, and permissions — tune every detail of how your desk answers.",
  },
];

const steps = [
  {
    step: "01",
    title: "Connect your business",
    description: "Add your business hours, services, locations, and answers to common guest questions.",
  },
  {
    step: "02",
    title: "Train your receptionist",
    description: "Give the AI your tone, policies, and conversation flows — or use one of our hospitality templates.",
  },
  {
    step: "03",
    title: "Go live in minutes",
    description: "Activate your phone lines, then watch bookings, answers, and revenue roll in around the clock.",
  },
];

const testimonials = [
  {
    quote:
      "We haven't missed a call since going live. Bookings from phone calls are up 32% and our team finally focuses on guests, not ringing lines.",
    name: "Eleanor Adeyemi",
    role: "Owner · Grand Meridian Hotels",
  },
  {
    quote:
      "Setup took an afternoon. Our Spanish-speaking guests get answered in Spanish, our Hungarian guests in Hungarian. Guests notice — reviews mention it.",
    name: "Marco Ferenczi",
    role: "GM · Danube Boutique Resort",
  },
  {
    quote:
      "The dashboard pays for itself. We could finally see which intents convert and what each answered call is worth. Game changer.",
    name: "Sarah Okafor",
    role: "Operations Lead · Cedar & Co",
  },
];

const plans = [
  {
    name: "Starter",
    price: "Free",
    period: "14-day trial",
    description: "For small businesses getting started.",
    features: [
      "1 phone number",
      "Up to 100 AI call minutes / mo",
      "1 location",
      "Call analytics dashboard",
      "Email support",
    ],
    cta: "Start free trial",
    highlighted: false,
  },
  {
    name: "Growth",
    price: "₦49,000",
    period: "/ month",
    description: "For growing hospitality businesses.",
    features: [
      "3 phone numbers",
      "1,000 AI call minutes / mo",
      "Unlimited locations",
      "Advanced analytics & revenue reports",
      "Multilingual AI (5 languages)",
      "Priority support",
    ],
    cta: "Get started",
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "Annual",
    description: "For multi-property groups and franchises.",
    features: [
      "Unlimited numbers & minutes",
      "Dedicated success manager",
      "Custom integrations & API access",
      "SLA & compliance support",
      "On-prem / regional hosting options",
    ],
    cta: "Talk to sales",
    highlighted: false,
  },
];

const faqs = [
  {
    q: "How quickly can I go live?",
    a: "Most businesses are live within 10 minutes. Connect your business details, review a template conversation flow, and activate your phone number.",
  },
  {
    q: "Does the AI handle anything other than bookings?",
    a: "Yes — FAQs, directions, business hours, reservations, complaints, and appointment rescheduling. You control the flows and knowledge the AI uses.",
  },
  {
    q: "What happens on calls the AI can't handle?",
    a: "You define when to escalate. The AI smoothly hands off to your team with full caller context, so nothing gets repeated.",
  },
  {
    q: "Which languages are supported?",
    a: "The AI detects and responds in the caller's language. Multilingual support covers dozens of languages depending on your plan.",
  },
];

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <BellRing className="size-5" />
      </div>
      <span className="text-lg font-bold tracking-tight">AI Front Desk</span>
    </div>
  );
}

function Stars() {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className="size-4 fill-amber-400 text-amber-400" />
      ))}
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="AI Front Desk home">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-7 md:flex">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" className="text-sm font-medium">
                Sign in
              </Button>
            </Link>
            <Link href="/signup">
              <Button className="h-9 text-sm">
                Start free
                <ArrowRight className="size-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_-10%,color-mix(in_oklch,var(--primary)_14%,transparent),transparent)]" />
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 text-xs font-medium text-primary">
              <Sparkles className="size-3.5" />
              Your AI voice receptionist is here
            </div>
            <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-6xl">
              Never miss a call.
              <br />
              <span className="bg-gradient-to-r from-primary to-primary/50 bg-clip-text text-transparent">
                Never miss a booking.
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              AI Front Desk answers every call in seconds, speaks your guests&apos; language, takes
              bookings, resolves questions, and hands off the moments that need a human — all while
              you run the business.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/signup" className="w-full sm:w-auto">
                <Button className="h-11 w-full px-7 text-sm sm:w-auto">
                  Start free — go live in minutes
                  <ArrowRight className="size-4" />
                </Button>
              </Link>
              <Link href="/login" className="w-full sm:w-auto">
                <Button variant="outline" className="h-11 w-full px-7 text-sm sm:w-auto">
                  Try the live demo
                </Button>
              </Link>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              Free 14-day trial · No credit card required · Set up in minutes
            </p>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {stats.map((s) => (
              <div
                key={s.label}
                className="rounded-xl border border-border bg-card p-5 text-center shadow-card"
              >
                <p className="text-2xl font-bold tracking-tight sm:text-3xl">{s.value}</p>
                <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-border/60 bg-card/40 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              The front desk that runs itself
            </h2>
            <p className="mt-4 text-base text-muted-foreground">
              Everything a great receptionist does — faster, in more languages, and without a break.
            </p>
          </div>
          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="group rounded-xl border border-border bg-card p-6 shadow-card transition-colors hover:border-primary/30"
              >
                <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <f.icon className="size-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              From ringing line to booked guest in three steps
            </h2>
          </div>
          <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
            {steps.map((s) => (
              <div key={s.step} className="relative">
                <p className="text-5xl font-bold tracking-tight text-primary/15">{s.step}</p>
                <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-border/60 bg-card/40 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Loved by hospitality teams
            </h2>
          </div>
          <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {testimonials.map((t) => (
              <figure
                key={t.name}
                className="flex flex-col justify-between rounded-xl border border-border bg-card p-6 shadow-card"
              >
                <div>
                  <Stars />
                  <blockquote className="mt-4 text-sm leading-relaxed text-muted-foreground">
                    &ldquo;{t.quote}&rdquo;
                  </blockquote>
                </div>
                <figcaption className="mt-6 flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {t.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Simple pricing that scales with you
            </h2>
            <p className="mt-4 text-base text-muted-foreground">
              Start free. Upgrade when your answering rate pays for itself.
            </p>
          </div>
          <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {plans.map((p) => (
              <div
                key={p.name}
                className={
                  p.highlighted
                    ? "relative rounded-xl border border-primary bg-card p-6 shadow-card lg:-mt-3 lg:mb-[-0.75rem]"
                    : "rounded-xl border border-border bg-card p-6 shadow-card"
                }
              >
                {p.highlighted && (
                  <span className="absolute -top-3 left-6 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                    Most popular
                  </span>
                )}
                <h3 className="text-base font-semibold">{p.name}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{p.description}</p>
                <div className="mt-5 flex items-baseline gap-1.5">
                  <span className="text-3xl font-bold tracking-tight">{p.price}</span>
                  <span className="text-sm text-muted-foreground">{p.period}</span>
                </div>
                <ul className="mt-6 space-y-3">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm">
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span className="text-muted-foreground">{f}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/signup" className="mt-7 block">
                  <Button
                    variant={p.highlighted ? "default" : "outline"}
                    className="w-full"
                  >
                    {p.cta}
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-border/60 bg-card/40 py-20 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Frequently asked questions</h2>
          </div>
          <div className="mt-12 space-y-4">
            {faqs.map((f) => (
              <details
                key={f.q}
                className="group rounded-xl border border-border bg-card shadow-card"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-sm font-semibold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="text-muted-foreground transition-transform group-open:rotate-180">
                    <ArrowRight className="size-4" />
                  </span>
                </summary>
                <p className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-2xl bg-primary p-10 text-center text-primary-foreground sm:p-16">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(255,255,255,0.15),transparent)]" />
            <div className="relative">
              <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
                Ready to hand every call to your AI receptionist?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm text-primary-foreground/80 sm:text-base">
                Go live in minutes. Your first unanswered call costs more than this.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button
                  size="lg"
                  className="h-11 bg-background px-7 text-sm text-foreground hover:bg-background/90"
                >
                  Start your free trial
                  <ArrowRight className="size-4" />
                </Button>
                <Link href="/login">
                  <Button
                    variant="ghost"
                    className="h-11 px-7 text-sm text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                  >
                    Explore the live demo
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/60 bg-card/40 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-8 md:flex-row md:items-start">
            <div className="max-w-xs text-center md:text-left">
              <Logo />
              <p className="mt-3 text-sm text-muted-foreground">
                The 24/7 AI voice receptionist and digital concierge for hospitality.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-10 text-center sm:grid-cols-3 md:text-left">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Product</p>
                <ul className="mt-3 space-y-2 text-sm">
                  <li><Link href="#features" className="text-muted-foreground hover:text-foreground">Features</Link></li>
                  <li><Link href="#pricing" className="text-muted-foreground hover:text-foreground">Pricing</Link></li>
                  <li><Link href="/signup" className="text-muted-foreground hover:text-foreground">Sign up</Link></li>
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Company</p>
                <ul className="mt-3 space-y-2 text-sm">
                  <li><span className="text-muted-foreground">About</span></li>
                  <li><span className="text-muted-foreground">Blog</span></li>
                  <li><span className="text-muted-foreground">Contact</span></li>
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Legal</p>
                <ul className="mt-3 space-y-2 text-sm">
                  <li><span className="text-muted-foreground">Privacy policy</span></li>
                  <li><span className="text-muted-foreground">Terms of service</span></li>
                </ul>
              </div>
            </div>
          </div>
          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row">
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} AI Front Desk. All rights reserved.
            </p>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="size-3.5" /> SOC 2 ready
              </span>
              <span className="flex items-center gap-1.5">
                <Globe className="size-3.5" /> 99.99% uptime
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}