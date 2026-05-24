
"use client";

import { useState, useEffect } from "react";
import { useStreakStore, UserProfile, FriendRequest } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/hooks/use-toast";
import { playCuteClick } from "@/lib/audio";
import { 
  Settings, 
  ChevronRight, 
  LogOut, 
  Edit3, 
  Shield, 
  Bell, 
  HelpCircle,
  Award,
  Trash2,
  Share2,
  Users,
  Check,
  X,
  UserCheck
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function Profile() {
  const { 
    user, 
    stopPlan, 
    notificationsEnabled, 
    setNotificationsEnabled,
    friends,
    friendRequests,
    fetchRequests,
    acceptFriendRequest,
    declineFriendRequest
  } = useStreakStore();

  const [activeTab, setActiveTab] = useState<'settings' | 'friends'>('settings');

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleLogout = () => {
    playCuteClick();
    localStorage.removeItem("streak75-storage-v8");
    window.location.href = "/";
  };

  const handleStopPlan = () => {
    playCuteClick();
    stopPlan();
    toast({ title: "Utfordring avsluttet 🛑" });
  };

  const handleToggleNotifications = (checked: boolean) => {
    playCuteClick();
    setNotificationsEnabled(checked);
    toast({ 
      title: checked ? "Varslinger aktivert 🔔" : "Varslinger deaktivert 🔕",
      variant: checked ? "default" : "destructive"
    });
  };

  const handleShare = async () => {
    playCuteClick();
    const shareText = `Bli med på min 75-dagers utfordring! Min kode er: ${user?.friendCode}`;
    const url = window.location.origin;
    
    const copyToClipboard = () => {
      navigator.clipboard.writeText(`${shareText} - ${url}`);
      toast({ title: "Kode og link kopiert til utklippstavlen! 📋" });
    };

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Streak75',
          text: shareText,
          url: url,
        });
      } catch (e) {
        // Hvis brukeren avbryter eller rettighetene nektes, kopierer vi til utklippstavlen i stedet
        copyToClipboard();
      }
    } else {
      copyToClipboard();
    }
  };

  return (
    <div className="p-6 space-y-8 animate-fade-in pb-32">
      <header className="flex items-center justify-between">
        <h1 className="text-3xl font-headline">Min Profil</h1>
        <button className="p-2 bg-white rounded-full shadow-sm">
          <Settings className="w-5 h-5 text-muted-foreground" />
        </button>
      </header>

      <div className="text-center space-y-4">
        <div className="relative inline-block">
          <Avatar className="w-32 h-32 border-4 border-white shadow-xl mx-auto">
            <AvatarImage src={user?.photoUrl || ""} />
            <AvatarFallback className="bg-primary/10 text-primary text-4xl font-headline">
              {user?.displayName?.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className="absolute bottom-0 right-0 p-2 bg-primary text-white rounded-full shadow-lg border-2 border-white">
            <Edit3 className="w-4 h-4" />
          </div>
        </div>
        <div className="space-y-1">
          <h2 className="text-2xl font-bold">{user?.displayName}</h2>
          <p className="text-sm text-muted-foreground">Medlem siden {new Date(user?.joinedAt || "").toLocaleDateString('no-NO')}</p>
          <div className="mt-2 flex justify-center">
            <div className="bg-primary/10 px-4 py-1.5 rounded-full flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-primary">{user?.friendCode}</span>
              <button onClick={handleShare} className="text-primary hover:scale-110 transition-transform">
                <Share2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex bg-primary/5 p-1 rounded-2xl">
        <button 
          onClick={() => { playCuteClick(); setActiveTab('settings'); }}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${activeTab === 'settings' ? 'bg-white shadow-sm text-primary' : 'text-muted-foreground'}`}
        >
          Innstillinger
        </button>
        <button 
          onClick={() => { playCuteClick(); setActiveTab('friends'); }}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'friends' ? 'bg-white shadow-sm text-primary' : 'text-muted-foreground'}`}
        >
          Venner {friendRequests.length > 0 && <span className="w-2 h-2 bg-accent rounded-full animate-pulse" />}
        </button>
      </div>

      {activeTab === 'settings' ? (
        <div className="space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground px-2">Konto</h3>
          
          <Card className="rounded-3xl border-none shadow-sm overflow-hidden bg-white">
            <div className="divide-y divide-primary/5">
              <div className="flex items-center gap-4 p-5">
                <div className="p-2.5 bg-primary/5 rounded-xl text-primary">
                  <Bell className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-foreground">Varslinger</p>
                  <p className="text-[10px] text-muted-foreground uppercase">{notificationsEnabled ? "På" : "Av"}</p>
                </div>
                <Switch 
                  checked={notificationsEnabled} 
                  onCheckedChange={handleToggleNotifications}
                />
              </div>
              
              <button onClick={handleShare} className="w-full flex items-center gap-4 p-5 hover:bg-primary/5 transition-colors text-left">
                <div className="p-2.5 bg-primary/5 rounded-xl text-primary">
                  <Share2 className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-foreground">Del min profil</p>
                  <p className="text-[10px] text-muted-foreground uppercase">Inviter venner</p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>

              {[
                { label: "Privatliv", icon: Shield, detail: "Venner" },
                { label: "Hjelp", icon: HelpCircle, detail: "" },
              ].map((item, i) => (
                <button key={i} className="w-full flex items-center gap-4 p-5 hover:bg-primary/5 transition-colors text-left">
                  <div className="p-2.5 bg-primary/5 rounded-xl text-primary">
                    <item.icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-foreground">{item.label}</p>
                    {item.detail && <p className="text-[10px] text-muted-foreground uppercase">{item.detail}</p>}
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </button>
              ))}
            </div>
          </Card>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button 
                variant="ghost" 
                className="w-full text-destructive hover:bg-destructive/5 rounded-2xl h-14 justify-start px-6 gap-4 font-bold"
              >
                <Trash2 className="w-5 h-5" />
                Avslutt nåværende utfordring
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-3xl">
              <AlertDialogHeader>
                <AlertDialogTitle>Er du helt sikker?</AlertDialogTitle>
                <AlertDialogDescription>
                  Dette vil slette all fremgang for din nåværende plan. Du kan ikke angre dette.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="rounded-xl">Avbryt</AlertDialogCancel>
                <AlertDialogAction onClick={handleStopPlan} className="bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-xl">
                  Ja, slett og bytt plan
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <Button 
            variant="ghost" 
            onClick={handleLogout}
            className="w-full text-muted-foreground hover:bg-muted/5 rounded-2xl h-14 justify-start px-6 gap-4 font-bold"
          >
            <LogOut className="w-5 h-5" />
            Logg ut
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {friendRequests.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground px-2">Forespørsler</h3>
              <div className="space-y-2">
                {friendRequests.map((req) => (
                  <Card key={req.id} className="p-4 rounded-2xl border-none shadow-sm flex items-center gap-4 bg-white">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={req.fromPhoto || ""} />
                      <AvatarFallback className="bg-primary/10 text-primary">{req.fromName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="text-sm font-bold">{req.fromName}</p>
                      <p className="text-[10px] text-muted-foreground">Ønsker å bli din venn</p>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        onClick={() => { playCuteClick(); declineFriendRequest(req.id); }}
                        className="h-9 w-9 rounded-xl text-destructive hover:bg-destructive/5"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                      <Button 
                        size="icon" 
                        onClick={() => { playCuteClick(); acceptFriendRequest(req); toast({ title: "Venn lagt til! 🎀" }); }}
                        className="h-9 w-9 rounded-xl"
                      >
                        <Check className="w-4 h-4" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground px-2">Dine Venner</h3>
            <div className="space-y-2">
              {friends.length === 0 ? (
                <div className="text-center py-10 space-y-3 bg-white rounded-3xl border-none shadow-sm">
                  <Users className="w-10 h-10 text-muted-foreground/20 mx-auto" />
                  <p className="text-xs text-muted-foreground">Du har ikke lagt til noen venner ennå.</p>
                </div>
              ) : (
                friends.map((friend) => (
                  <Card key={friend.uid} className="p-4 rounded-2xl border-none shadow-sm flex items-center gap-4 bg-white">
                    <Avatar className="w-10 h-10 border-2 border-primary/5">
                      <AvatarImage src={friend.photoUrl || ""} />
                      <AvatarFallback className="bg-primary/10 text-primary">{friend.displayName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="text-sm font-bold">{friend.displayName}</p>
                      <p className="text-[10px] text-muted-foreground">Følger {friend.currentPlanId ? "en plan" : "ingen plan"}</p>
                    </div>
                    <UserCheck className="w-4 h-4 text-primary/40" />
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <div className="text-center pt-4 pb-8">
        <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Streak75 v2.0.0 • Ekte Disiplin</p>
      </div>
    </div>
  );
}
