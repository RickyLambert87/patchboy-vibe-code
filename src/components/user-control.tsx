"use client";

import { dark } from "@clerk/themes";
import { UserButton } from "@clerk/nextjs";

interface Props {
  showName?: boolean;
}

export const UserControl = ({ showName }: Props) => {
  return (
    <UserButton
      showName={showName}
      appearance={{
        baseTheme: dark,
        elements: {
          userButtonBox: "rounded-md!",
          userButtonAvatarBox: "rounded-md! size-8! border border-[#3C423A]",
          userButtonTrigger: "rounded-md!",
        },
      }}
    />
  );
};
