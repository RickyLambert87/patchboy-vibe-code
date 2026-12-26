"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
  useUser,
} from "@clerk/nextjs";

import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { UserControl } from "@/components/user-control";

export const Navbar = () => {
  const pathname = usePathname();
  const trpc = useTRPC();
  const { user, isLoaded } = useUser();

  const { data: usage } = useQuery({
    ...trpc.usage.status.queryOptions(),
    enabled: Boolean(isLoaded && user),
  });

  const isDeck = pathname === "/";
  const isCredits = pathname.startsWith("/pricing");

  return (
    <header className="fixed top-0 left-0 right-0 z-50 min-h-[58px] px-3 sm:px-5 bg-gradient-to-b from-[#1E211D] to-[#161815] border-b border-[#070807] shadow-[inset_0_-1px_0_#2E322C]">
      <div className="max-w-6xl mx-auto min-h-[58px] flex items-center justify-between gap-3">
        <Link href="/" className="inline-flex items-center gap-2.5 shrink-0">
          <Image src="/logo.svg" alt="PATCHBAY" width={28} height={28} />
          <span className="font-mono text-sm font-bold tracking-[0.14em] text-[#F2F4EE]">
            PATCHBAY
          </span>
          <span className="hidden md:inline-flex items-center gap-1.5 px-2 py-1 rounded bg-[#0A0B0A] border border-[#2E322C] font-mono text-[10px] text-[#858C80]">
            <span className="size-2 rounded-full pb-led-live" aria-hidden="true" />
            NEXT 15 · E2B
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0A0B0A] border border-[#2E322C]"
        >
          <Link
            href="/"
            aria-current={isDeck ? "page" : undefined}
            className={cn(
              "min-h-9 px-3 sm:px-3.5 rounded-[5px] font-mono text-[11px] font-bold uppercase tracking-wider inline-flex items-center transition-colors",
              isDeck
                ? "bg-[#222521] border border-[#3C423A] text-[#F2F4EE] shadow-[inset_0_2px_0_#C8FF2E]"
                : "text-[#858C80] hover:text-[#F2F4EE]",
            )}
          >
            01 Deck
          </Link>
          <Link
            href="/pricing"
            aria-current={isCredits ? "page" : undefined}
            className={cn(
              "min-h-9 px-3 sm:px-3.5 rounded-[5px] font-mono text-[11px] font-bold uppercase tracking-wider inline-flex items-center transition-colors",
              isCredits
                ? "bg-[#222521] border border-[#3C423A] text-[#F2F4EE] shadow-[inset_0_2px_0_#C8FF2E]"
                : "text-[#858C80] hover:text-[#F2F4EE]",
            )}
          >
            02 Credits
          </Link>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <SignedOut>
            <div className="flex items-center gap-2">
              <SignUpButton>
                <button
                  type="button"
                  className="pb-key-chassis min-h-9 px-3 rounded-md font-mono text-[11px] font-bold uppercase tracking-wider"
                >
                  Sign up
                </button>
              </SignUpButton>
              <SignInButton>
                <button
                  type="button"
                  className="pb-key-acid min-h-9 px-3.5 rounded-md font-mono text-[11px] font-bold uppercase tracking-wider"
                >
                  Sign in
                </button>
              </SignInButton>
            </div>
          </SignedOut>
          <SignedIn>
            {typeof usage?.remainingPoints === "number" && (
              <Link
                href="/pricing"
                className="hidden sm:inline-flex items-center px-2.5 py-1 rounded bg-[#0A0B0A] border border-[#2E322C] font-mono text-xs font-bold text-[#C8FF2E] tabular-nums shadow-[inset_0_1px_4px_rgba(0,0,0,0.7)]"
              >
                {usage.remainingPoints} CR
              </Link>
            )}
            <UserControl showName />
          </SignedIn>
        </div>
      </div>
    </header>
  );
};
