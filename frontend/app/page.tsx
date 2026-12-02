import Link from "next/link";
import {
  CheckCircle2,
  ListTodo,
  ShieldCheck,
  Zap,
  ArrowRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const features = [
  {
    icon: ListTodo,
    title: "Organize everything",
    description:
      "Capture tasks in seconds and keep your day structured with a clean, focused list.",
  },
  {
    icon: CheckCircle2,
    title: "Track your progress",
    description:
      "Mark todos complete, edit on the fly, and watch your productivity grow.",
  },
  {
    icon: ShieldCheck,
    title: "Secure by default",
    description:
      "Your account is protected with encrypted passwords and secure sessions.",
  },
  {
    icon: Zap,
    title: "Fast & simple",
    description:
      "No clutter, no distractions. Just you and the things that matter.",
  },
];

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-background text-foreground">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur">
        <nav className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <ListTodo className="size-5 text-primary" />
            <span>TodoApp</span>
          </Link>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<Link href="/login" />}
            >
              Log in
            </Button>
            <Button
              size="sm"
              nativeButton={false}
              render={<Link href="/register" />}
            >
              Sign up
            </Button>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="mx-auto flex w-full max-w-6xl flex-col items-center gap-6 px-6 py-24 text-center sm:py-32">
        <Badge variant="secondary" className="rounded-full px-3 py-1">
          A simpler way to plan your day
        </Badge>
        <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-6xl">
          Make space for{" "}
          <span className="text-primary">what matters.</span>
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground">
          Capture your tasks, choose what comes next, and make steady progress - one thing at a time.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            size="lg"
            nativeButton={false}
            render={<Link href="/register" />}
          >
            Get Started
            <ArrowRight className="ml-1" />
          </Button>
          <Button
            variant="outline"
            size="lg"
            nativeButton={false}
            render={<Link href="/login" />}
          >
            Log in
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-border/60 bg-muted/30">
        <div className="mx-auto w-full max-w-6xl px-6 py-20">
          <h2 className="text-center text-3xl font-semibold tracking-tight">
            Everything you need to stay organized
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-muted-foreground">
            Built to be simple yet powerful enough to keep your day on track.
          </p>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-border/60 bg-background p-6 transition-colors hover:border-primary/40"
              >
                <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <feature.icon className="size-5" />
                </div>
                <h3 className="mt-4 font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto w-full max-w-6xl px-6 py-24 text-center">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Ready to be productive?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
          Create your free account and start organizing your tasks today.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button
            size="lg"
            nativeButton={false}
            render={<Link href="/register" />}
          >
            Create an account
            <ArrowRight className="ml-1" />
          </Button>
          <Button
            variant="outline"
            size="lg"
            nativeButton={false}
            render={<Link href="/login" />}
          >
            Log in
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/60">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-6 py-8 text-sm text-muted-foreground sm:flex-row">
          <p>© 2026 TodoApp. All rights reserved.</p>
          <p>Developed by Brijesh Shah</p>
        </div>
      </footer>
    </div>
  );
}