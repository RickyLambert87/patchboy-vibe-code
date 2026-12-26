"use client";

import { Toaster as Sonner, ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="dark"
      className="toaster group"
      style={
        {
          "--normal-bg": "#1A1C19",
          "--normal-text": "#F2F4EE",
          "--normal-border": "#3C423A",
        } as React.CSSProperties
      }
      {...props}
    />
  );
};

export { Toaster };
