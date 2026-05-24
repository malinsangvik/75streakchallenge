
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStreakStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Camera, User, ArrowRight, Share2, Sparkles, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { initializeFirebase } from "@/firebase";
import { signInAnonymously } from "firebase/auth";
import { toast } from "@/hooks/use-toast";
import { playCuteClick } from "@/lib/audio";

export default function Onboarding() {
  const router = useRouter();
  const { setUser } = useStreakStore();
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const [friendCode] = useState(() => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    return Array.from({ length: 8 }, () => chars.charAt(Math.floor(Math.random() * chars.length))).join("");
  });

  const handleFinishOnboarding = async () => {
    playCuteClick();
    setIsLoading(true);
    
    try {
      const { auth } = initializeFirebase();
      
      // Vi prøver å logge inn, men fortsetter uansett hvis det feiler (f.eks. manglende API-nøkkel)
      let uid = "local-" + Math.random().toString(36).substr(2, 9);
      
      if (auth && process.env.NEXT_PUBLIC_FIREBASE_API_KEY && process.env.NEXT_PUBLIC_FIREBASE_API_KEY !== "placeholder-key") {
        try {
          const userCredential = await signInAnonymously(auth);
          uid = userCredential.user.uid;
        } catch (e) {
          console.warn("Firebase Auth ikke tilgjengelig, bruker lokal profil.");
        }
      }

      const newUser = {
        uid: uid,
        displayName: name,
        photoUrl: photo,
        friendCode: friendCode,
        joinedAt: new Date().toISOString(),
      };

      await setUser(newUser);
      router.push("/journey-selection");
    } catch (e: any) {
      console.error("Onboarding feil:", e);
      // Fallback så brukeren aldri blir stående fast
      await setUser({
        uid: "local-" + Date.now(),
        displayName: name,
        photoUrl: photo,
        friendCode: friendCode,
        joinedAt: new Date().toISOString(),
      });
      router.push("/journey-selection");
    } finally {
      setIsLoading(false);
    }
  };

  const nextStep = () => {
    playCuteClick();
    if (step === 3) {
      handleFinishOnboarding();
    } else {
      setStep(step + 1);
    }
  };

  return (
    <div className="flex-1 p-6 flex flex-col justify-center animate-fade-in-up">
      {step === 1 && (
        <div className="space-y-8">
          <div className="space-y-2">
            <h2 className="text-3xl font-headline text-foreground">Hva skal vi kalle deg?</h2>
            <p className="text-muted-foreground">Slik vil vennene dine se deg.</p>
          </div>
          <Input 
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Skriv inn navnet ditt"
            className="clean-input text-xl h-16"
            autoFocus
          />
          <Button 
            disabled={!name.trim()}
            onClick={nextStep}
            className="w-full h-14 rounded-2xl text-lg interactive-element"
          >
            Neste <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-8 text-center">
          <div className="space-y-2 text-left">
            <h2 className="text-3xl font-headline text-foreground">Ser bra ut, {name}!</h2>
            <p className="text-muted-foreground">Legg til et profilbilde (valgfritt).</p>
          </div>
          
          <div className="relative inline-block mx-auto">
            <Avatar className="w-40 h-40 border-4 border-white shadow-xl bg-muted">
              {photo ? (
                <AvatarImage src={photo} />
              ) : (
                <AvatarFallback className="bg-primary/10">
                  <User className="w-20 h-20 text-primary/40" />
                </AvatarFallback>
              )}
            </Avatar>
            <label className="absolute bottom-0 right-0 p-3 bg-primary text-white rounded-full cursor-pointer shadow-lg hover:scale-110 transition-transform border-2 border-white">
              <Camera className="w-6 h-6" />
              <input 
                type="file" 
                className="hidden" 
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (re) => setPhoto(re.target?.result as string);
                    reader.readAsDataURL(file);
                  }
                }}
              />
            </label>
          </div>

          <Button 
            onClick={nextStep}
            className="w-full h-14 rounded-2xl text-lg interactive-element"
          >
            Fortsett <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-8">
          <div className="space-y-2">
            <h2 className="text-3xl font-headline text-foreground">Din hemmelige kode</h2>
            <p className="text-muted-foreground">Del denne med venner for å starte utfordringen sammen.</p>
          </div>

          <Card className="p-8 rounded-3xl bg-primary/10 border-none flex flex-col items-center justify-center space-y-4 selected-ring">
            <div className="text-4xl font-mono tracking-widest text-primary font-bold">
              {friendCode}
            </div>
            <Button 
              variant="ghost" 
              className="text-primary font-medium hover:bg-primary/10 rounded-xl"
              onClick={() => {
                playCuteClick();
                navigator.clipboard.writeText(friendCode);
                toast({ title: "Kode kopiert! 📋" });
              }}
            >
              <Share2 className="mr-2 w-4 h-4" /> Kopier kode
            </Button>
          </Card>

          <Button 
            onClick={nextStep}
            disabled={isLoading}
            className="w-full h-14 rounded-2xl text-lg bg-accent hover:bg-accent/90 interactive-element"
          >
            {isLoading ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : null}
            Velg min plan <Sparkles className="ml-2 w-5 h-5" />
          </Button>
        </div>
      )}
      
      <div className="mt-12 flex justify-center gap-2">
        {[1, 2, 3].map((s) => (
          <div 
            key={s} 
            className={cn(
              "w-2 h-2 rounded-full transition-all duration-300",
              step === s ? "w-8 bg-primary" : "bg-primary/20"
            )} 
          />
        ))}
      </div>
    </div>
  );
}
