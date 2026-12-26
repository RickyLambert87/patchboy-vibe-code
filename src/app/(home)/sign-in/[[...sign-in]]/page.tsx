"use client";

import { dark } from "@clerk/themes";
import { SignIn } from "@clerk/nextjs";

const Page = () => {
  return (
    <div className="flex flex-col max-w-3xl mx-auto w-full">
      <section className="space-y-6 pt-12 sm:pt-20">
        <div className="flex flex-col items-center">
          <SignIn
            appearance={{
              baseTheme: dark,
              variables: {
                colorPrimary: "#C8FF2E",
                colorTextOnPrimaryBackground: "#0C0E0A",
                colorBackground: "#1A1C19",
              },
              elements: {
                cardBox:
                  "border! border-[#3C423A]! shadow-none! rounded-xl!",
              },
            }}
          />
        </div>
      </section>
    </div>
  );
};

export default Page;
