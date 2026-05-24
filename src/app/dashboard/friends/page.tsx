
"use client";

import { useState, useEffect } from "react";
import { useStreakStore, UserProfile, UserPost } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { 
  Heart, 
  MessageCircle, 
  UserPlus, 
  PlusCircle, 
  MoreHorizontal,
  Camera,
  X,
  Send,
  Loader2
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { playCuteClick } from "@/lib/audio";
import { cn } from "@/lib/utils";
import { collection, query, orderBy, limit, onSnapshot } from "firebase/firestore";
import { initializeFirebase } from "@/firebase";

const { firestore } = initializeFirebase();

export default function Friends() {
  const { user, sendFriendRequest, addPost, getCurrentDayNumber } = useStreakStore();
  const [showAddFriend, setShowAddFriend] = useState(false);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [code, setCode] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [likedPosts, setLikedPosts] = useState<string[]>([]);
  const [livePosts, setLivePosts] = useState<UserPost[]>([]);
  
  const [postImage, setPostImage] = useState<string | null>(null);
  const [postCaption, setPostCaption] = useState("");

  useEffect(() => {
    const q = query(collection(firestore, "posts"), orderBy("timestamp", "desc"), limit(20));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as UserPost[];
      setLivePosts(postsData);
    });
    return () => unsubscribe();
  }, []);

  const handleAddFriend = async () => {
    playCuteClick();
    if (!code.trim()) return;
    
    setIsSearching(true);
    try {
      const success = await sendFriendRequest(code.toUpperCase());
      if (success) {
        toast({ 
          title: "Forespørsel sendt! 🕊️", 
          description: `Vennen din må godkjenne forespørselen i sin profil.` 
        });
        setCode("");
        setShowAddFriend(false);
      } else {
        toast({ 
          title: "Kunne ikke sende forespørsel", 
          description: "Sjekk koden eller om du prøver å legge til deg selv.",
          variant: "destructive" 
        });
      }
    } catch (e) {
      toast({ title: "Noe gikk galt", variant: "destructive" });
    } finally {
      setIsSearching(false);
    }
  };

  const handleCreatePost = async () => {
    playCuteClick();
    if (!postImage) {
      toast({ title: "Velg et bilde først!", variant: "destructive" });
      return;
    }
    await addPost({
      userId: user?.uid || "anonymous",
      userName: user?.displayName || "Deg",
      userPhoto: user?.photoUrl || null,
      image: postImage,
      caption: postCaption,
      dayNumber: getCurrentDayNumber()
    });
    setPostImage(null);
    setPostCaption("");
    setShowCreatePost(false);
    toast({ title: "Delt med venner! ✨" });
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (re) => setPostImage(re.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const toggleLike = (postId: string) => {
    playCuteClick();
    setLikedPosts(prev => 
      prev.includes(postId) ? prev.filter(id => id !== postId) : [...prev, postId]
    );
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 relative overflow-hidden">
      <header className="flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-primary/5">
        <h1 className="text-2xl font-headline text-foreground">Sosialt</h1>
        <div className="flex gap-2">
          <button 
            onClick={() => { playCuteClick(); setShowAddFriend(false); setShowCreatePost(!showCreatePost); }}
            className={cn("p-2 rounded-full transition-colors", showCreatePost ? "bg-primary/10 text-primary" : "hover:bg-primary/5 text-primary")}
          >
            <PlusCircle className="w-6 h-6" />
          </button>
          <button 
            onClick={() => { playCuteClick(); setShowCreatePost(false); setShowAddFriend(!showAddFriend); }}
            className={cn("p-2 rounded-full transition-colors", showAddFriend ? "bg-primary/10 text-primary" : "hover:bg-primary/5 text-primary")}
          >
            <UserPlus className="w-6 h-6" />
          </button>
        </div>
      </header>

      {showAddFriend && (
        <Card className="m-4 p-5 rounded-3xl bg-white border-none shadow-xl animate-in fade-in slide-in-from-top-4 duration-300 z-50">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Send forespørsel</h2>
            <button onClick={() => setShowAddFriend(false)} className="text-muted-foreground"><X className="w-4 h-4" /></button>
          </div>
          <div className="flex gap-2">
            <Input 
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="ABC12345"
              className="clean-input h-12 flex-1 font-mono uppercase"
            />
            <Button onClick={handleAddFriend} disabled={isSearching} className="h-12 w-12 rounded-2xl p-0">
              {isSearching ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            </Button>
          </div>
          <p className="mt-3 text-[10px] text-center text-muted-foreground">Din kode: <strong>{user?.friendCode}</strong></p>
        </Card>
      )}

      {showCreatePost && (
        <Card className="m-4 p-5 rounded-3xl bg-white border-none shadow-xl animate-in fade-in slide-in-from-top-4 duration-300 z-50 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Nytt innlegg</h2>
            <button onClick={() => setShowCreatePost(false)} className="text-muted-foreground"><X className="w-4 h-4" /></button>
          </div>
          
          <div 
            className="aspect-square w-full rounded-2xl bg-primary/5 border-2 border-dashed border-primary/20 flex flex-col items-center justify-center overflow-hidden cursor-pointer hover:bg-primary/10 transition-colors"
            onClick={() => !postImage && document.getElementById('post-photo')?.click()}
          >
            {postImage ? (
              <div className="relative w-full h-full">
                <img src={postImage} alt="Preview" className="w-full h-full object-cover" />
                <button 
                  onClick={(e) => { e.stopPropagation(); setPostImage(null); }}
                  className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded-full"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="text-center space-y-2">
                <Camera className="w-8 h-8 text-primary/40 mx-auto" />
                <p className="text-xs font-bold text-primary/60">Trykk for å velge bilde</p>
              </div>
            )}
            <input id="post-photo" type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
          </div>

          <Textarea 
            placeholder="Hva vil du dele?"
            value={postCaption}
            onChange={(e) => setPostCaption(e.target.value)}
            className="rounded-xl border-none bg-primary/5 resize-none min-h-[80px]"
          />

          <Button onClick={handleCreatePost} className="w-full h-12 rounded-2xl gap-2">
            Del med alle <Send className="w-4 h-4" />
          </Button>
        </Card>
      )}

      <div className="flex-1 overflow-y-auto insta-feed space-y-6 pb-32">
        {livePosts.map((post) => (
          <article key={post.id} className="bg-white border-y border-primary/5 sm:border sm:rounded-3xl sm:mx-4 overflow-hidden shadow-sm">
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Avatar className="w-10 h-10 border-2 border-primary/5">
                  <AvatarImage src={post.userPhoto || ""} />
                  <AvatarFallback className="bg-primary/5 text-primary text-xs font-bold">
                    {post.userName.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-bold leading-none">{post.userName}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">Dag {post.dayNumber} • Streak75</p>
                </div>
              </div>
              <button className="text-muted-foreground p-1"><MoreHorizontal className="w-5 h-5" /></button>
            </div>

            <div className="aspect-square w-full bg-muted relative">
              <img src={post.image} alt="Oppdatering" className="w-full h-full object-cover" />
            </div>

            <div className="p-4 space-y-2">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => toggleLike(post.id)}
                  className={cn(
                    "transition-transform active:scale-125",
                    likedPosts.includes(post.id) ? "text-pink-500 fill-pink-500" : "text-muted-foreground"
                  )}
                >
                  <Heart className="w-6 h-6" />
                </button>
                <button className="text-muted-foreground"><MessageCircle className="w-6 h-6" /></button>
              </div>

              <div className="text-sm">
                <p className="font-bold">{likedPosts.includes(post.id) ? post.likes + 1 : post.likes} likerklikk</p>
                <p className="mt-1 leading-relaxed">
                  <span className="font-bold mr-2">{post.userName}</span>
                  {post.caption}
                </p>
              </div>

              <time className="text-[10px] text-muted-foreground uppercase tracking-widest block pt-2">
                {new Date(post.timestamp).toLocaleDateString('no-NO', { day: 'numeric', month: 'long' })}
              </time>
            </div>
          </article>
        ))}

        {livePosts.length === 0 && (
          <div className="text-center py-20 px-12 space-y-4">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
              <Camera className="w-10 h-10 text-primary/40" />
            </div>
            <h3 className="font-headline text-xl">Ingen oppdateringer ennå</h3>
            <p className="text-sm text-muted-foreground">Vær den første til å inspirere dine venner!</p>
            <Button variant="outline" onClick={() => { playCuteClick(); setShowCreatePost(true); }} className="rounded-2xl">Legg ut noe</Button>
          </div>
        )}
      </div>
    </div>
  );
}
