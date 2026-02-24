import { ReactNode } from "react";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AuthLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (session?.user) {
    redirect("/rides");
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-background">
      {/* Left Branding Panel */}
      <div className="w-full lg:w-5/12 bg-primary text-primary-foreground p-8 md:p-12 lg:p-20 flex flex-col justify-between relative overflow-hidden">
        {/* Decorative Grid */}
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(to right, #ffffff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        
        <Link href="/" className="relative z-10 text-2xl font-bold tracking-tight inline-block hover:scale-95 transition-transform origin-left w-fit">
          UniRide<span className="text-success-foreground">.</span>
        </Link>
        
        <div className="relative z-10 my-16 lg:my-0">
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-extrabold tracking-tighter leading-[1.1] mb-6">
            Student<br />
            Commute,<br />
            <span className="text-muted-foreground/40">Redefined.</span>
          </h1>
          <p className="text-lg text-primary-foreground/70 max-w-sm font-medium">
            The exclusive carpooling network. Safe, affordable, and incredibly fast.
          </p>
        </div>
        
        <div className="relative z-10 text-sm font-medium text-primary-foreground/40">
          © {new Date().getFullYear()} UniRide
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="w-full lg:w-7/12 flex items-center justify-center p-6 sm:p-12 lg:p-24 relative overflow-hidden">
        {/* Ambient Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-success-foreground/5 blur-[120px] pointer-events-none" />
        
        <div className="w-full max-w-md z-10">
          {children}
        </div>
      </div>
    </div>
  );
}
