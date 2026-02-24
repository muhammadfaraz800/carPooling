"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { motion } from "framer-motion";
import { Car, User, LogOut, Map, PlusCircle, Clock } from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { href: "/rides", label: "Find Rides", icon: Map },
    { href: "/offer", label: "Offer a Ride", icon: PlusCircle },
    { href: "/history", label: "Ride History", icon: Clock },
    { href: "/profile", label: "Profile", icon: User },
  ];

  return (
    <nav className="hidden md:flex flex-col w-[260px] h-screen fixed left-0 top-0 bg-surface z-50 p-6 shadow-ambient">
      <Link href="/rides" className="flex items-center gap-3 mb-10 hover:scale-95 transition-transform origin-left w-fit">
        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg">
          <Car className="w-6 h-6 text-primary-foreground" />
        </div>
        <span className="text-2xl font-extrabold tracking-tight">UniRide<span className="text-success-foreground">.</span></span>
      </Link>

      <div className="flex-1 flex flex-col gap-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link key={item.href} href={item.href} className="relative group block">
              {isActive && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute inset-0 bg-background rounded-xl"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
              <div className={`relative z-10 flex items-center gap-3 px-4 py-3.5 rounded-xl font-semibold text-[15px] transition-colors ${isActive ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"}`}>
                <item.icon className={`w-5 h-5 ${isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"}`} />
                {item.label}
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-auto pt-6 border-t border-border/50">
        <button
          onClick={() => signOut({ callbackUrl: window.location.origin })}
          className="tap-snappy flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-[15px] text-muted-foreground hover:bg-destructive hover:text-destructive-foreground transition-all w-full"
        >
          <LogOut className="w-5 h-5" />
          Log Out
        </button>
      </div>
    </nav>
  );
}
