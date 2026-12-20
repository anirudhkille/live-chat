import {
  CheckCheck,
  KeyRound,
  Lock,
  Mic,
  PhoneCall,
  PhoneOff,
  Users,
  Video,
} from "lucide-react";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Pill, PreviewAvatar } from "./shared";

function EncryptionVisual() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-3 pt-1">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <span className="text-muted-foreground text-[10px] font-medium">
            What you type
          </span>
          <span className="bg-primary text-primary-foreground rounded-lg px-3 py-2.5 text-xs font-medium">
            See you at 6
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-muted-foreground text-[10px] font-medium">
            What is sent
          </span>
          <span className="bg-muted text-muted-foreground rounded-lg px-3 py-2.5 font-mono text-[10px]">
            x9f2 a7c1 03be d4e8 71aa
          </span>
        </div>
      </div>
      <div className="bg-muted flex items-center justify-between gap-2 rounded-lg px-3 py-2.5">
        <div className="flex items-center gap-2">
          <span className="bg-accent text-accent-foreground flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-semibold">
            You
          </span>
          <span className="text-muted-foreground text-[10px]">Your device</span>
        </div>
        <span className="text-success inline-flex items-center gap-1 text-[10px] font-semibold">
          <Lock className="h-3 w-3" />
          Encrypted
        </span>
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground text-[10px]">
            Their device
          </span>
          <span className="bg-secondary text-secondary-foreground flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-semibold">
            AL
          </span>
        </div>
      </div>
    </div>
  );
}

function CallsVisual() {
  return (
    <div
      aria-hidden="true"
      className="bg-muted rounded-lg px-4 py-5 text-center"
    >
      <span className="bg-secondary text-secondary-foreground mx-auto flex h-9 w-9 items-center justify-center rounded-full text-[11px] font-semibold">
        AL
      </span>
      <p className="text-foreground mt-2 text-xs font-semibold">Ada Lovelace</p>
      <p className="text-success mt-0.5 text-[10px] font-medium">
        Video call · 04:12
      </p>
      <div className="mt-3 flex items-center justify-center gap-2.5">
        <span className="bg-card text-foreground flex h-8 w-8 items-center justify-center rounded-full">
          <Mic className="h-3.5 w-3.5" />
        </span>
        <span className="bg-card text-foreground flex h-8 w-8 items-center justify-center rounded-full">
          <Video className="h-3.5 w-3.5" />
        </span>
        <span className="bg-destructive text-destructive-foreground flex h-8 w-8 items-center justify-center rounded-full">
          <PhoneOff className="h-3.5 w-3.5" />
        </span>
      </div>
    </div>
  );
}

function CodeVisual() {
  return (
    <div
      aria-hidden="true"
      className="bg-muted rounded-lg px-4 py-4 text-center"
    >
      <p className="text-muted-foreground text-[10px] font-medium">
        Code sent to your email
      </p>
      <div className="mt-2.5 flex items-center justify-center gap-1.5">
        {["4", "8", "1", "6", "0", "2"].map((digit) => (
          <span
            key={digit}
            className="bg-card text-foreground flex h-8 w-7 items-center justify-center rounded-md text-xs font-semibold"
          >
            {digit}
          </span>
        ))}
      </div>
    </div>
  );
}

function GroupVisual() {
  return (
    <div aria-hidden="true" className="bg-muted rounded-lg px-4 py-5">
      <div className="flex items-center gap-2">
        <div className="flex -space-x-2">
          <PreviewAvatar
            initials="AL"
            className="bg-accent text-accent-foreground ring-card ring-2"
          />
          <PreviewAvatar
            initials="DT"
            className="bg-secondary text-secondary-foreground ring-card ring-2"
          />
          <PreviewAvatar
            initials="WT"
            className="bg-success/15 text-success ring-card ring-2"
          />
          <PreviewAvatar
            initials="+5"
            className="bg-primary text-primary-foreground ring-card ring-2"
          />
        </div>
        <span className="min-w-0">
          <span className="text-foreground block truncate text-xs font-semibold">
            Design team
          </span>
          <span className="text-muted-foreground block text-[10px]">
            5 members
          </span>
        </span>
      </div>
    </div>
  );
}

function RealtimeVisual() {
  return (
    <div
      aria-hidden="true"
      className="bg-muted flex flex-col gap-2 rounded-lg p-4"
    >
      <p className="bg-primary text-primary-foreground max-w-[85%] self-end rounded-xl px-3 py-2 text-xs leading-5">
        Friday review moved to 3pm
        <span className="text-primary-foreground/80 ml-1 inline-flex items-center gap-0.5 text-[9px]">
          12:21 <CheckCheck className="h-2.5 w-2.5" />
        </span>
      </p>
      <p className="bg-card text-foreground max-w-[85%] self-start rounded-xl px-3 py-2 text-xs leading-5">
        Got it, thanks!
        <span className="text-muted-foreground ml-1 text-[9px]">12:22</span>
      </p>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
  children,
  className,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "bg-card flex flex-col gap-4 rounded-xl p-6 shadow-sm",
        className
      )}
    >
      <div className="flex flex-col gap-3">
        <span className="bg-accent text-primary flex h-10 w-10 items-center justify-center rounded-lg">
          {icon}
        </span>
        <div className="flex flex-col gap-1.5">
          <h3 className="text-foreground text-base font-semibold">{title}</h3>
          <p className="text-muted-foreground text-sm leading-6">
            {description}
          </p>
        </div>
      </div>
      {children}
    </article>
  );
}

export function FeaturesSection() {
  return (
    <section id="features" className="bg-secondary py-20">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-6">
        <div className="mx-auto flex max-w-xl flex-col items-center gap-3 text-center">
          <Pill>Features</Pill>
          <h2 className="text-foreground text-3xl font-semibold tracking-tight sm:text-4xl">
            Everything you need to talk
          </h2>
          <p className="text-muted-foreground text-sm leading-6 sm:text-base">
            Private by default and simple to use, with no passwords to learn.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <FeatureCard
            className="lg:col-span-2"
            icon={<Lock className="h-4 w-4" />}
            title="Encrypted on your device"
            description="Direct messages are encrypted before they leave your phone or browser."
          >
            <EncryptionVisual />
          </FeatureCard>
          <FeatureCard
            icon={<PhoneCall className="h-4 w-4" />}
            title="Calls from any conversation"
            description="Start a voice or video call without leaving the current chat."
          >
            <CallsVisual />
          </FeatureCard>
          <FeatureCard
            icon={<KeyRound className="h-4 w-4" />}
            title="Sign in with a code"
            description="A six-digit code is emailed to you, so there is no password to remember."
          >
            <CodeVisual />
          </FeatureCard>
          <FeatureCard
            icon={<Users className="h-4 w-4" />}
            title="Group chats"
            description="Bring everyone into one conversation and keep it organised."
          >
            <GroupVisual />
          </FeatureCard>
          <FeatureCard
            icon={<CheckCheck className="h-4 w-4" />}
            title="Real-time and read receipts"
            description="See messages arrive instantly and know when they are read."
          >
            <RealtimeVisual />
          </FeatureCard>
        </div>
      </div>
    </section>
  );
}
