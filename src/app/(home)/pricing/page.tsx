"use client";

import { dark } from "@clerk/themes";
import { PricingTable } from "@clerk/nextjs";

const Page = () => {
  return (
    <div className="flex flex-col max-w-4xl mx-auto w-full pt-10 sm:pt-14 gap-8">
      <section className="space-y-3">
        <span className="inline-flex items-center px-2.5 py-1 rounded text-[11px] font-mono font-bold uppercase tracking-wider bg-[#0A0B0A] text-[#969E90] border border-[#2E322C]">
          Monthly Credit Rack
        </span>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#F2F4EE] leading-tight">
          Build freely. <span className="text-[#C8FF2E]">Never pay</span> for
          failed runs.
        </h1>
        <p className="text-sm sm:text-base text-[#B8BEB2] max-w-xl">
          Every account includes isolated Next.js 15 E2B sandboxes, iterative
          file persistence, and automatic credit refunds whenever an upstream
          build fails.
        </p>
      </section>

      <div className="rounded-xl border border-[#2E322C] bg-[#1A1C19] p-4 sm:p-6">
        <PricingTable
          appearance={{
            baseTheme: dark,
            variables: {
              colorPrimary: "#C8FF2E",
              colorTextOnPrimaryBackground: "#0C0E0A",
              colorBackground: "#1A1C19",
            },
            elements: {
              pricingTableCard:
                "border! border-[#2E322C]! bg-[#121311]! shadow-none! rounded-lg!",
            },
          }}
        />
      </div>
    </div>
  );
};

export default Page;
