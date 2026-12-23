"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "./CartDrawer";
import { CartProvider } from "./CartProvider";
import { FestiveProvider } from "./Festive";
import { StoreFooter } from "./StoreFooter";
import { StoreHeader } from "./StoreHeader";
import { StoreTabBar } from "./StoreTabBar";
import { WhatsAppButton } from "./WhatsAppButton";

const studioPrefixes = ["/tools", "/admin", "/beta", "/feedback", "/legal", "/checkout"];

export function AppChrome({ children, festive = false }: { children: ReactNode; festive?: boolean }) {
  const pathname = usePathname();
  const studio = studioPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  return (
    <FestiveProvider initial={festive}>
    <CartProvider>
      {studio ? (
        <>
          <Navbar />
          {children}
          <Footer />
        </>
      ) : (
        <div className="bg-white text-neutral-950">
          {/* display:contents keeps the sticky header working; print hides the chrome so quotes print clean */}
          <div className="contents print:hidden"><StoreHeader /></div>
          {children}
          <div className="contents print:hidden">
            <StoreFooter />
            <StoreTabBar />
            <CartDrawer />
            <WhatsAppButton />
          </div>
        </div>
      )}
    </CartProvider>
    </FestiveProvider>
  );
}
