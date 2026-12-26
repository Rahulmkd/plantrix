"use client";

import { useCallback, useState } from "react";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { GlowBackground } from "@/components/shared/GlowBackground";
import { DashboardNavbar } from "./Navbar";
import { Sidebar } from "./Sidebar";

interface DashboardShellProps {
  children: React.ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleMenuClick = useCallback(() => {
    setMobileNavOpen(true);
  }, []);

  const handleMobileClose = useCallback(() => {
    setMobileNavOpen(false);
  }, []);

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#0a0a0f] flex flex-col">
        <GlowBackground />
        <DashboardNavbar onMenuClick={handleMenuClick} />
        <div className="flex flex-1 relative z-10 min-w-0">
          <Sidebar
            mobileOpen={mobileNavOpen}
            onMobileClose={handleMobileClose}
          />
          <main className="flex-1 min-w-0 overflow-auto p-4 sm:p-6">
            {children}
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
