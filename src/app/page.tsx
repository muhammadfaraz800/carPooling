import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import LandingPageClient from "./LandingPageClient";

export default async function LandingPage() {
  const session = await auth();
  const isAuthenticated = !!session?.user;

  return <LandingPageClient isAuthenticated={isAuthenticated} />;
}
