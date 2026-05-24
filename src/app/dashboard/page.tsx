
"use client";

import { useStreakStore } from "@/lib/store";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useRouter } from "next/navigation";
import { 
  Trophy, 
  Flame, 
  Calendar,
  Sparkles,
  Heart,
  ChevronRight,
  Camera,
  Share2
} from "lucide-react";
import { playCuteClick } from "@/lib/audio";

export default function Dashboard() {
  const router = useRouter();
  const { user, currentPlan, progress, posts } = useStreakStore();

  const currentDay = progress.length > 0 ? Math.max(...progress.map(p => p.dayNumber)) : 1;
  const totalGoals = currentPlan?.goals.length || 0;
  const todayProgress = progress.find(p => p.dayNumber === currentDay);
  const completedToday = todayProgress?.completedGoals.length || 0;
  const progressPercent = Math.round((currentDay / 75) * 100);

  const myPosts = posts.filter(p => p.userId === user?.uid).slice(0, 3);

  return (
    <div className="p-6 space-y-8 animate-fade-in">
      <header className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">Velkommen tilbake,</p>
          <h1 className="text-2xl font-headline tracking-tight">{user?.displayName} ✨</h1>
        </div>
        <Avatar className="w-12 h-12 border-2 border-white shadow-sm ring-2 ring-primary/10">
          <AvatarImage src={user?.photoUrl || ""} />
          <AvatarFallback className="bg-primary/10 text-primary font-bold">
            {user?.displayName?.charAt(0)}
          </AvatarFallback>
        </Avatar>
      </header>

      <Card className="p-6 rounded-3xl bg-gradient-to-br from-primary to-primary/80 text-white border-none shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Sparkles className="w-24 h-24" />
        </div>
        
        <div className="flex justify-between items-start mb-6">
          <div className="bg-white/20 px-3 py-1 rounded-full text-xs font-medium backdrop-blur-sm">
            Dag {currentDay} av 75
          </div>
          <Trophy className="w-6 h-6 text-white/50" />
        </div>

        <div className="space-y-4">
          <div className="flex items-end gap-2">
            <span className="text-5xl font-bold">{progressPercent}%</span>
            <span className="text-sm opacity-80 mb-1">gjennomført</span>
          </div>
          <Progress value={progressPercent} className="h-2 bg-white/20" />
          <p className="text-xs opacity-90 italic">
            "{currentPlan?.description}"
          </p>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        <Card className="p-5 rounded-3xl bg-white border-none shadow-sm flex flex-col items-center text-center space-y-2 hover:scale-[1.02] transition-transform selected-ring">
          <div className="p-3 bg-orange-50 rounded-2xl">
            <Flame className="w-6 h-6 text-orange-400 fill-orange-400" />
          </div>
          <p className="text-2xl font-bold">{progress.length}</p>
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Dager Streak</p>
        </Card>
        
        <Card className="p-5 rounded-3xl bg-white border-none shadow-sm flex flex-col items-center text-center space-y-2 hover:scale-[1.02] transition-transform selected-ring">
          <div className="p-3 bg-pink-50 rounded-2xl">
            <Heart className="w-6 h-6 text-pink-400 fill-pink-400" />
          </div>
          <p className="text-2xl font-bold">{completedToday}/{totalGoals}</p>
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Mål i dag</p>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-headline">Mine innlegg</h2>
          <button className="text-xs text-primary font-bold" onClick={() => { playCuteClick(); router.push('/dashboard/friends'); }}>Se alle</button>
        </div>

        <div className="space-y-3">
          {myPosts.length === 0 ? (
            <Card className="p-8 text-center rounded-3xl border-dashed border-2 bg-primary/5 space-y-3">
              <Share2 className="w-10 h-10 text-primary/20 mx-auto" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                Du har ikke delt noen innlegg med venner ennå. Del et bilde fra reisen din!
              </p>
              <button 
                className="px-6 py-2 bg-primary text-white rounded-xl text-xs font-bold shadow-md active:scale-95 transition-transform"
                onClick={() => { playCuteClick(); router.push('/dashboard/friends'); }}
              >
                Del mitt første innlegg
              </button>
            </Card>
          ) : (
            myPosts.map((p) => (
              <Card 
                key={p.id} 
                className="p-3 rounded-2xl border-none shadow-sm flex items-center gap-4 cursor-pointer hover:bg-primary/5 transition-all active:scale-95 selected-ring"
                onClick={() => { playCuteClick(); router.push('/dashboard/friends'); }}
              >
                <div className="w-14 h-14 rounded-xl bg-muted overflow-hidden">
                  <img src={p.image} alt="Post" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold">Dag {p.dayNumber} Innlegg</p>
                  <p className="text-[10px] text-muted-foreground line-clamp-1">{p.caption || "Ingen bildetekst"}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
