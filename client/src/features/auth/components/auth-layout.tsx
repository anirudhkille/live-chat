import Link from "next/link";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BrandLogo } from "@/components/brand-logo";

type AuthLayoutProps = {
  title: string;
  description?: string;
  children: React.ReactNode;
};

export default function AuthLayout({
  title,
  description,
  children,
}: AuthLayoutProps) {
  return (
    <main className="bg-background flex min-h-dvh flex-col items-center justify-center gap-6 p-6">
      <Link
        href="/"
        aria-label="Live Chat home"
        className="focus-visible:ring-ring rounded-lg focus-visible:ring-2 focus-visible:outline-none"
      >
        <BrandLogo />
      </Link>
      <Card className="animate-fade-in-up w-full max-w-sm">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent className="space-y-4">{children}</CardContent>
      </Card>
    </main>
  );
}
