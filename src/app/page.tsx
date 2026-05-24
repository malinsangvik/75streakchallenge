"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useStreakStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Sparkles, Heart } from "lucide-react";

export default function Home() {
  const router = useRouter();
  const { user } = useStreakStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (user) {
      router.push("/dashboard");
    }
  }, [user, router]);

  if (!mounted) return null;

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-fade-in-up">
      <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center mb-8">
        <Heart className="w-12 h-12 text-primary fill-primary" />
      </div>
      
      <h1 className="text-4xl font-headline mb-4 tracking-tight text-foreground">
        Streak<span className="text-primary">75</span>
      </h1>
      
      <p className="text-lg text-muted-foreground mb-12 max-w-xs leading-relaxed">
        Din reise mot en renere og bedre versjon av deg selv starter i dag. 75 dager med disiplin, velvære og egenkjærlighet.
      </p>

      <Button 
        onClick={() => router.push("/onboarding")}
        size="lg" 
        className="w-full h-14 rounded-2xl text-lg font-medium shadow-lg hover:scale-105 transition-transform"
      >
        Start min reise
      </Button>

      <p className="mt-8 text-sm text-muted-foreground flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-primary" />
        Bli med tusenvis av andre
      </p>
    </div>
  );
}
