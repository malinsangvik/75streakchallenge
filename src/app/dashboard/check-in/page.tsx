
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStreakStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Camera, Check, X, PartyPopper, ArrowRight, Sparkles, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { playCuteClick } from "@/lib/audio";

export default function CheckIn() {
  const router = useRouter();
  const { currentPlan, progress, checkIn, getCurrentDayNumber } = useStreakStore();
  const [showCelebration, setShowCelebration] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const dayNumber = getCurrentDayNumber();
  const currentDayProgress = progress.find(p => p.dayNumber === dayNumber);
  const completedGoals = currentDayProgress?.completedGoals || [];
  const goalDetails = currentDayProgress?.goalDetails || {};

  const handlePhotoUpload = (goalId: string, file: File | null) => {
    playCuteClick();
    if (!file) {
      checkIn(dayNumber, goalId, { photoUrl: "" });
      return;
    }

    const reader = new FileReader();
    reader.onload = (re) => {
      checkIn(dayNumber, goalId, { photoUrl: re.target?.result as string });
      toast({ title: "Fremgang fanget! ✨" });
    };
    reader.readAsDataURL(file);
  };

  const handleNoteChange = (goalId: string, note: string) => {
    checkIn(dayNumber, goalId, { note });
  };

  const toggleGoal = (goalId: string) => {
    playCuteClick();
    checkIn(dayNumber, goalId);
  };

  const handleFinishDay = () => {
    playCuteClick();
    setShowCelebration(true);
  };

  if (showCelebration) {
    return (
      <div className="fixed inset-0 z-[100] bg-background flex flex-col items-center justify-center p-8 text-center animate-in fade-in zoom-in duration-500">
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-3xl animate-pulse" />
          <div className="w-32 h-32 bg-primary/20 rounded-full flex items-center justify-center relative">
            <PartyPopper className="w-16 h-16 text-primary animate-bounce" />
          </div>
          <Sparkles className="absolute -top-4 -right-4 w-8 h-8 text-accent animate-spin" />
        </div>
        
        <h1 className="text-4xl font-headline mb-4 tracking-tight">HURRA! 🎉</h1>
        <p className="text-xl font-bold text-foreground mb-2">Dag {dayNumber} er komplett!</p>
        <p className="text-muted-foreground mb-12 max-w-xs leading-relaxed">
          Du har vist disiplin og styrke i dag. Loggen din er fylt med bevis på din reise. Fortsett slik!
        </p>

        <Button 
          onClick={() => { playCuteClick(); router.push("/dashboard"); }}
          size="lg" 
          className="w-full h-14 rounded-2xl text-lg font-medium shadow-lg hover:scale-105 transition-transform bg-accent hover:bg-accent/90"
        >
          Tilbake til oversikt <ArrowRight className="ml-2 w-5 h-5" />
        </Button>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 animate-fade-in pb-32">
      <header className="space-y-2">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-headline text-foreground">Dag {dayNumber} Innsjekk</h1>
          <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold">
            IDAG
          </div>
        </div>
        <p className="text-muted-foreground italic">"Din disiplin er din frihet."</p>
      </header>

      <div className="space-y-6">
        {currentPlan?.goals.map((goal) => {
          const isChecked = completedGoals.includes(goal.id);
          const details = goalDetails[goal.id] || { photoUrl: "", note: "" };
          
          return (
            <Card 
              key={goal.id} 
              className={cn(
                "overflow-hidden rounded-3xl border-none shadow-sm transition-all bg-white",
                isChecked && "selected-ring"
              )}
            >
              <div className="p-5 space-y-4">
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => toggleGoal(goal.id)}
                    className={cn(
                      "w-7 h-7 rounded-xl flex items-center justify-center border-2 transition-all shrink-0",
                      isChecked ? "bg-primary border-primary text-white" : "border-muted text-transparent"
                    )}
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <span className={cn(
                    "text-sm font-bold leading-tight",
                    isChecked && "text-muted-foreground line-through decoration-primary/30"
                  )}>
                    {goal.name}
                  </span>
                </div>

                {/* Photo Upload Area */}
                <div 
                  className={cn(
                    "relative aspect-[16/9] w-full rounded-2xl border-2 border-dashed flex flex-col items-center justify-center overflow-hidden transition-all group interactive-element",
                    details.photoUrl ? "border-transparent bg-muted" : "border-primary/10 bg-primary/5 cursor-pointer hover:bg-primary/10"
                  )}
                  onClick={() => {
                    if (!details.photoUrl) {
                      document.getElementById(`file-${goal.id}`)?.click();
                    }
                  }}
                >
                  {details.photoUrl ? (
                    <>
                      <img src={details.photoUrl} alt={goal.name} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Button 
                          variant="destructive" 
                          size="sm" 
                          className="rounded-full h-8 w-8 p-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePhotoUpload(goal.id, null);
                          }}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="text-center space-y-1">
                      <Camera className="w-6 h-6 text-primary/40 mx-auto" />
                      <p className="text-[10px] font-bold text-primary/60 uppercase tracking-wider">Bildebevis</p>
                    </div>
                  )}
                  <input 
                    id={`file-${goal.id}`}
                    type="file" 
                    className="hidden" 
                    accept="image/*" 
                    onChange={(e) => handlePhotoUpload(goal.id, e.target.files?.[0] || null)}
                  />
                </div>

                {/* Details/Notes Area */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-primary/60">
                    <MessageCircle className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Detaljer / Notater</span>
                  </div>
                  <Textarea 
                    placeholder="Hva gjorde du? (f.eks. Trente styrke)"
                    value={details.note}
                    onChange={(e) => handleNoteChange(goal.id, e.target.value)}
                    className="min-h-[60px] rounded-xl border-none bg-primary/5 text-sm resize-none focus-visible:ring-primary/20"
                  />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="pt-4">
        <Button 
          className="w-full h-14 rounded-2xl text-lg shadow-lg interactive-element"
          disabled={completedGoals.length < (currentPlan?.goals.length || 0)}
          onClick={handleFinishDay}
        >
          {completedGoals.length === (currentPlan?.goals.length || 0) 
            ? "Fullfør dagen ✨" 
            : `Gjør ${currentPlan?.goals.length! - completedGoals.length} flere mål`}
        </Button>
      </div>
    </div>
  );
}
