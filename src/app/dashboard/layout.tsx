"use client";

import { usePathname, useRouter } from "next/navigation";
import { useStreakStore } from "@/lib/store";
import { useEffect, useState } from "react";
import { 
  Home, 
  CheckSquare, 
  Users, 
  User 
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, currentPlan } = useStreakStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!user) {
      router.push("/");
    } else if (!currentPlan) {
      router.push("/journey-selection");
    }
  }, [user, currentPlan, router]);

  if (!mounted || !user) return null;

  const navItems = [
    { label: "Hjem", icon: Home, path: "/dashboard" },
    { label: "Innsjekk", icon: CheckSquare, path: "/dashboard/check-in" },
    { label: "Sosialt", icon: Users, path: "/dashboard/friends" },
    { label: "Profil", icon: User, path: "/dashboard/profile" },
  ];

  return (
    <div className="flex-1 flex flex-col h-full bg-background overflow-hidden">
      <div className="flex-1 overflow-y-auto pb-24">
        {children}
      </div>

      <nav className="absolute bottom-0 left-0 right-0 glass-card h-20 px-4 flex items-center justify-around rounded-t-3xl shadow-2xl z-50">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => router.push(item.path)}
              className={cn(
                "flex flex-col items-center gap-1 transition-all",
                isActive ? "text-primary scale-110" : "text-muted-foreground"
              )}
            >
              <Icon className={cn("w-6 h-6", isActive && "fill-primary/20")} />
              <span className="text-[10px] font-medium">{item.label}</span>
              {isActive && (
                <div className="w-1 h-1 bg-primary rounded-full" />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
