import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import Sidebar from "@/components/layout/Navbar";
import MobileNav from "@/components/layout/MobileNav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      {/* Desktop Sidebar (Hidden on Mobile) */}
      <Sidebar />

      {/* Main Content Wrapper */}
      <main className="flex-1 min-w-0 md:ml-[260px] pb-32 md:pb-0 relative min-h-screen">
        {children}
      </main>

      {/* Mobile Bottom Navigation (Hidden on Desktop) */}
      <MobileNav />
    </div>
  );
}
