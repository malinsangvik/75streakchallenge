
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStreakStore, Goal, Plan } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { 
  Flame, 
  Wind, 
  Coffee, 
  CheckCircle2,
  Plus,
  Trash2,
  ArrowRight,
  UserPlus,
  Loader2
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { playCuteClick } from "@/lib/audio";
import { cn } from "@/lib/utils";
import { collection, query, where, getDocs, getDoc, doc } from "firebase/firestore";
import { initializeFirebase } from "@/firebase";

const PREMADE_PLANS = [
  {
    id: "75-hard",
    title: "75 Dager Hard",
    description: "Den ultimate utfordringen for mental styrke.",
    icon: Flame,
    color: "bg-red-100 text-red-500",
    goals: [
      "Streng diett (ingen juksemåltider)",
      "To 45-min treningsøkter (en ute)",
      "Drikk 4 liter vann",
      "Les 10 sider sakprosa",
      "Ta et fremgangsbilde",
      "Ingen alkohol"
    ]
  },
  {
    id: "75-balanced",
    title: "75 Dager Balansert",
    description: "Bærekraftig helse og mental klarhet.",
    icon: Wind,
    color: "bg-blue-100 text-blue-500",
    goals: [
      "Sunn og balansert diett",
      "En 45-min treningsøkt",
      "Gå en 30-min tur ute",
      "Drikk 3 liter vann",
      "Meditasjon (10 min)",
      "Ta et fremgangsbilde"
    ]
  },
  {
    id: "75-soft",
    title: "75 Dager Myk",
    description: "En skånsom introduksjon til disiplin.",
    icon: Coffee,
    color: "bg-amber-100 text-amber-500",
    goals: [
      "Spis sunt og næringsrikt",
      "30 min bevegelse daglig",
      "Drikk rikelig med vann",
      "Les noe du liker",
      "3 ting du er takknemlig for",
      "Sov minst 7-8 timer"
    ]
  }
];

export default function JourneySelection() {
  const router = useRouter();
  const { setPlan, user, _hasHydrated } = useStreakStore();
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  
  const [isCreatingManual, setIsCreatingManual] = useState(false);
  const [manualTitle, setManualTitle] = useState("");
  const [manualGoals, setManualGoals] = useState([""]);

  const [isJoiningFriend, setIsJoiningFriend] = useState(false);
  const [friendCodeInput, setFriendCodeInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (_hasHydrated && !user) {
      router.push("/onboarding");
    }
  }, [_hasHydrated, user, router]);

  const handleSelect = (planId: string) => {
    playCuteClick();
    setSelectedPlanId(planId);
  };

  const handleStartPremade = async (plan: typeof PREMADE_PLANS[0]) => {
    playCuteClick();
    setIsLoading(true);
    try {
      const goals: Goal[] = plan.goals.map((g, i) => ({
        id: `goal-${i}`,
        name: g
      }));

      await setPlan({
        id: plan.id,
        title: plan.title,
        description: plan.description,
        type: plan.id.split("-")[1] as any,
        goals
      });
      router.push("/dashboard");
    } catch (e: any) {
      toast({ title: "Feil ved oppretting", description: e.message || "Prøv igjen", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartManual = async () => {
    playCuteClick();
    if (!manualTitle || manualGoals.some(g => !g.trim())) {
      toast({ title: "Fyll ut tittel og alle mål", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      const goals: Goal[] = manualGoals.map((g, i) => ({
        id: `manual-goal-${i}`,
        name: g
      }));

      await setPlan({
        id: "manual-custom",
        title: manualTitle,
        description: "Min helt egne skreddersydde utfordring.",
        type: "custom",
        goals
      });
      router.push("/dashboard");
    } catch (e: any) {
      toast({ title: "Feil ved oppretting", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinFriend = async () => {
    playCuteClick();
    if (friendCodeInput.length < 5) {
      toast({ title: "Ugyldig kode", variant: "destructive" });
      return;
    }
    
    setIsLoading(true);
    const { firestore } = initializeFirebase();
    if (!firestore) {
      toast({ title: "Systemet er ikke klart", variant: "destructive" });
      setIsLoading(false);
      return;
    }

    try {
      const q = query(collection(firestore, "users"), where("friendCode", "==", friendCodeInput.toUpperCase()));
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        toast({ title: "Fant ikke vennen", variant: "destructive" });
        setIsLoading(false);
        return;
      }

      const friendData = querySnapshot.docs[0].data();
      if (!friendData.currentPlanId) {
        toast({ title: "Ingen aktiv plan", variant: "destructive" });
        setIsLoading(false);
        return;
      }

      const planDoc = await getDoc(doc(firestore, "plans", friendData.currentPlanId));
      if (planDoc.exists()) {
        const friendPlan = planDoc.data() as Plan;
        await setPlan({
          id: `shared-${friendPlan.id}`,
          title: friendPlan.title,
          description: `Delt reise med ${friendData.displayName}`,
          type: friendPlan.type,
          goals: friendPlan.goals
        });
        router.push("/dashboard");
      }
    } catch (e) {
      toast({ title: "Noe gikk galt", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  if (isCreatingManual) {
    return (
      <div className="flex-1 overflow-y-auto p-6 space-y-8 animate-fade-in">
        <header className="space-y-2">
          <button className="text-primary text-sm font-bold" onClick={() => setIsCreatingManual(false)}>← Tilbake</button>
          <h2 className="text-3xl font-headline text-foreground">Lag din egen plan</h2>
        </header>

        <div className="space-y-6">
          <Input 
            value={manualTitle}
            onChange={(e) => setManualTitle(e.target.value)}
            placeholder="Navn på planen"
            className="clean-input h-14"
          />

          <div className="space-y-4">
            {manualGoals.map((goal, index) => (
              <div key={index} className="flex gap-2">
                <Input 
                  value={goal}
                  onChange={(e) => {
                    const newGoals = [...manualGoals];
                    newGoals[index] = e.target.value;
                    setManualGoals(newGoals);
                  }}
                  placeholder={`Mål #${index + 1}`}
                  className="clean-input h-12 flex-1"
                />
                <button 
                  onClick={() => setManualGoals(manualGoals.filter((_, i) => i !== index))}
                  className="text-destructive p-2"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <Button 
              variant="outline" 
              className="w-full h-12 rounded-2xl border-dashed" 
              onClick={() => setManualGoals([...manualGoals, ""])}
            >
              <Plus className="mr-2 w-4 h-4" /> Legg til et mål
            </Button>
          </div>
        </div>

        <Button 
          className="w-full h-14 rounded-2xl text-lg shadow-xl"
          onClick={handleStartManual}
          disabled={isLoading}
        >
          {isLoading && <Loader2 className="w-5 h-5 animate-spin mr-2" />}
          Start reisen <ArrowRight className="ml-2 w-5 h-5" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-8 animate-fade-in pb-24">
      <div className="space-y-2">
        <h2 className="text-3xl font-headline text-foreground">Velg din reise</h2>
        <p className="text-muted-foreground">Velg en sti som passer deg best.</p>
      </div>

      <div className="space-y-4">
        {PREMADE_PLANS.map((plan) => {
          const isSelected = selectedPlanId === plan.id;
          return (
            <Card 
              key={plan.id}
              onClick={() => handleSelect(plan.id)}
              className={cn(
                "p-5 rounded-3xl cursor-pointer transition-all border-2",
                isSelected ? "border-primary bg-primary/5 selected-ring" : "border-transparent bg-white"
              )}
            >
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-2xl ${plan.color}`}>
                  <plan.icon className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold">{plan.title}</h3>
                  <p className="text-xs text-muted-foreground">{plan.description}</p>
                </div>
                {isSelected && <CheckCircle2 className="text-primary w-6 h-6" />}
              </div>
              
              {isSelected && (
                <div className="mt-4 pt-4 border-t border-primary/10 animate-fade-in">
                  <ul className="space-y-1 mb-4">
                    {plan.goals.map((g, i) => (
                      <li key={i} className="text-xs text-muted-foreground flex items-center gap-2">
                        <div className="w-1 h-1 rounded-full bg-primary" /> {g}
                      </li>
                    ))}
                  </ul>
                  <Button 
                    className="w-full rounded-xl"
                    onClick={() => handleStartPremade(plan)}
                    disabled={isLoading}
                  >
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : "Velg denne"}
                  </Button>
                </div>
              )}
            </Card>
          );
        })}

        <div className="grid grid-cols-2 gap-4">
          <Card 
            onClick={() => setIsCreatingManual(true)}
            className="p-6 rounded-3xl bg-white flex flex-col items-center text-center space-y-2 cursor-pointer hover:scale-105 transition-transform"
          >
            <Plus className="w-6 h-6 text-primary" />
            <p className="font-bold text-sm">Eget opplegg</p>
          </Card>

          <Card 
            onClick={() => setIsJoiningFriend(true)}
            className="p-6 rounded-3xl bg-accent text-white flex flex-col items-center text-center space-y-2 cursor-pointer hover:scale-105 transition-transform"
          >
            <UserPlus className="w-6 h-6" />
            <p className="font-bold text-sm">Bli med venn</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
