"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Map, PlusCircle, User, Clock, LogOut } from "lucide-react";
import { signOut } from "next-auth/react";

export default function MobileNav() {
  const pathname = usePathname();

  const navItems = [
    { href: "/rides", label: "Find", icon: Map },
    { href: "/offer", label: "Offer", icon: PlusCircle },
    { href: "/history", label: "History", icon: Clock },
    { href: "/profile", label: "Profile", icon: User },
  ];

  return (
    <div className="md:hidden fixed bottom-6 left-6 right-6 z-50">
      <div className="glass-tone rounded-2xl flex items-center justify-around p-2 shadow-ambient border border-border/40">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link key={item.href} href={item.href} className="relative flex-1 py-3 tap-snappy flex flex-col items-center justify-center gap-1 z-10 w-full">
              {isActive && (
                <motion.div
                  layoutId="mobile-nav-active"
                  className="absolute inset-0 bg-background rounded-xl shadow-sm"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <item.icon className={`w-5 h-5 relative z-10 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
              <span className={`text-[10px] font-bold relative z-10 ${isActive ? "text-primary" : "text-muted-foreground"}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="relative flex-1 py-3 tap-snappy flex flex-col items-center justify-center gap-1 z-10 w-full"
        >
          <LogOut className="w-5 h-5 relative z-10 text-muted-foreground" />
          <span className="text-[10px] font-bold relative z-10 text-muted-foreground">
            Logout
          </span>
        </button>
      </div>
    </div>
  );
}
