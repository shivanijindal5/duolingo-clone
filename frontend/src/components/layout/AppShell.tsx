"use client";

import React, { useEffect } from "react";
import { useUserStore } from "@/store/userStore";
import { LeftSidebar } from "./LeftSidebar";
import { TopBar } from "./TopBar";
import { RightSidebar } from "./RightSidebar";
import { MobileBottomNav } from "./MobileBottomNav";
import { ToastContainer } from "@/components/ui/Toast";

export function AppShell({
  children,
  showRightSidebar = true,
}: {
  children: React.ReactNode;
  showRightSidebar?: boolean;
}) {
  const fetchMe = useUserStore((s) => s.fetchMe);
  const user = useUserStore((s) => s.user);

  useEffect(() => {
    if (!user) {
      fetchMe();
    }
  }, [user, fetchMe]);

  return (
    <div className="min-h-screen flex bg-white dark:bg-[#131F24] overflow-x-hidden">
      <LeftSidebar />
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-0">
        <TopBar />
        <div className="flex-1 max-w-6xl w-full mx-auto flex gap-6 px-4 min-w-0">
          <main className="flex-1 min-w-0 py-6">{children}</main>
          {showRightSidebar && <RightSidebar />}
        </div>
      </div>
      <MobileBottomNav />
      <ToastContainer />
    </div>
  );
}
