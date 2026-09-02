"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Eye, EyeOff, Phone, CalendarCheck, Headphones, BarChart3, Globe, Shield, Sparkles, CircleAlert, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import {
  DEMO_EMAIL,
  DEMO_PASSWORD,
  getRememberedEmail,
  isAuthenticated,
  rememberEmail,
  setAuthenticated,
} from "@/lib/auth";

const benefits = [
  { icon: Phone, text: "24/7 AI call handling — never miss a booking" },
  { icon: CalendarCheck, text: "Instant appointment & reservation scheduling" },
  { icon: Headphones, text: "Multilingual support for every guest" },
  { icon: BarChart3, text: "Real-time analytics & call insights" },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [authError, setAuthError] = useState("");

  // Redirect to dashboard if already signed in
  useEffect(() => {
    if (isAuthenticated()) {
      router.replace("/dashboard");
    }
  }, [router]);

  // Prefill the remembered email once on mount
  useEffect(() => {
    const saved = getRememberedEmail();
    if (saved) {
      setEmail(saved);
      setRemember(true);
    }
  }, []);

  function clearFieldErrors() {
    setEmailError("");
    setPasswordError("");
    setAuthError("");
  }

  function validate(): boolean {
    let ok = true;
    if (!email) {
      setEmailError("Email is required");
      ok = false;
    } else if (!EMAIL_RE.test(email)) {
      setEmailError("Enter a valid email address");
      ok = false;
    }
    if (!password) {
      setPasswordError("Password is required");
      ok = false;
    } else if (password.length < 6) {
      setPasswordError("Password must be at least 6 characters");
      ok = false;
    }
    return ok;
  }

  function fillDemo() {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setRemember(true);
    clearFieldErrors();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    clearFieldErrors();

    if (!validate()) return;

    setLoading(true);
    setTimeout(() => {
      // Demo-mode authentication against the known demo account
      if (email.toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD) {
        setAuthenticated(true);
        if (remember) rememberEmail(email);
        toast.success("Signed in successfully");
        router.push("/dashboard");
      } else {
        setAuthError("Incorrect email or password. Try the demo account.");
        setLoading(false);
      }
    }, 600);
  }

  return (
    <div className="flex min-h-screen">
      {/* Marketing panel — desktop only */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-primary p-12 text-primary-foreground">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary-foreground/15">
              <Globe className="size-5" />
            </div>
            <span className="text-lg font-semibold tracking-tight">AI Front Desk</span>
          </div>
        </div>

        <div className="space-y-8">
          <h1 className="text-3xl font-semibold leading-tight tracking-tight">
            Your 24/7 AI receptionist that never sleeps.
          </h1>
          <p className="text-primary-foreground/70 text-base leading-relaxed max-w-md">
            Handle calls, book reservations, answer FAQs, and delight guests — all automatically.
          </p>
          <ul className="space-y-4">
            {benefits.map((b) => (
              <li key={b.text} className="flex items-start gap-3">
                <b.icon className="mt-0.5 size-5 shrink-0 text-primary-foreground/60" />
                <span className="text-sm text-primary-foreground/80">{b.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-primary-foreground/40">
          © {new Date().getFullYear()} AI Front Desk. All rights reserved.
        </p>
      </div>

      {/* Form panel */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm space-y-8">
          {/* Mobile brand */}
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10">
              <Globe className="size-5 text-primary" />
            </div>
            <span className="text-lg font-semibold tracking-tight">AI Front Desk</span>
          </div>

          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" />
            Back to website
          </Link>

          <div className="space-y-1.5">
            <h2 className="text-xl font-semibold tracking-tight">Welcome back</h2>
            <p className="text-sm text-muted-foreground">
              Sign in to your account to continue.
            </p>
          </div>

          {/* Demo credentials hint */}
          <div className="flex items-start gap-2.5 rounded-lg border border-dashed border-primary/30 bg-primary/5 p-3">
            <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
            <div className="text-xs text-muted-foreground leading-relaxed">
              <p className="font-semibold text-foreground">Demo account</p>
              <p>
                Email: <span className="font-medium text-foreground">{DEMO_EMAIL}</span>
                <br />
                Password: <span className="font-medium text-foreground">{DEMO_PASSWORD}</span>
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@company.com"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError("");
                }}
                aria-invalid={!!emailError}
              />
              {emailError && (
                <p className="flex items-center gap-1.5 text-xs text-destructive">
                  <CircleAlert className="size-3.5" /> {emailError}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (passwordError) setPasswordError("");
                  }}
                  aria-invalid={!!passwordError}
                  className="pr-9"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {passwordError && (
                <p className="flex items-center gap-1.5 text-xs text-destructive">
                  <CircleAlert className="size-3.5" /> {passwordError}
                </p>
              )}
            </div>

            {authError && (
              <div className="flex items-start gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                <CircleAlert className="mt-0.5 size-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <div className="flex items-center gap-2">
              <Checkbox
                id="remember"
                checked={remember}
                onCheckedChange={(v) => setRemember(v === true)}
              />
              <Label htmlFor="remember" className="text-sm font-normal text-muted-foreground">
                Remember me
              </Label>
            </div>

            <Button type="submit" className="w-full h-10" disabled={loading}>
              {loading ? "Signing in…" : "Sign in"}
            </Button>
          </form>

          <Button
            type="button"
            variant="outline"
            className="w-full h-10"
            onClick={fillDemo}
          >
            <Sparkles className="mr-2 size-4 text-primary" />
            Fill demo account
          </Button>

          <div className="relative">
            <Separator />
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-background px-2 text-xs text-muted-foreground">
              or
            </span>
          </div>

          <Button
            variant="outline"
            className="w-full h-10"
            onClick={() => toast.success("Google sign-in coming soon")}
          >
            <svg className="mr-2 size-4" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Continue with Google
          </Button>

          <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <Shield className="size-3.5" />
            <span>Secured with SSO &amp; end-to-end encryption</span>
          </div>

          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="font-medium text-primary hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
