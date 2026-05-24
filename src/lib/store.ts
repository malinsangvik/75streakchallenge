
"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  collection, 
  query, 
  where,
  addDoc,
  updateDoc
} from "firebase/firestore";
import { initializeFirebase } from "@/firebase";

export interface UserProfile {
  uid: string;
  displayName: string;
  photoUrl: string | null;
  friendCode: string;
  joinedAt: string;
  currentPlanId?: string | null;
}

export interface Goal {
  id: string;
  name: string;
}

export interface Plan {
  id: string;
  title: string;
  description: string;
  type: "hard" | "balanced" | "soft" | "custom";
  goals: Goal[];
  startDate: string;
  isActive: boolean;
  ownerId?: string;
}

export interface GoalDetail {
  photoUrl: string;
  note: string;
}

export interface ProgressDay {
  dayNumber: number;
  completedGoals: string[];
  goalDetails: Record<string, GoalDetail>;
  timestamp: string;
}

export interface UserPost {
  id: string;
  userId: string;
  userName: string;
  userPhoto: string | null;
  image: string;
  caption: string;
  dayNumber: number;
  timestamp: string;
  likes: number;
}

export interface FriendRequest {
  id: string;
  fromUid: string;
  fromName: string;
  fromPhoto: string | null;
  toUid: string;
  status: "pending" | "accepted" | "declined";
  timestamp: string;
}

interface StreakStore {
  user: UserProfile | null;
  currentPlan: Plan | null;
  progress: ProgressDay[];
  friends: UserProfile[];
  friendRequests: FriendRequest[];
  posts: UserPost[];
  notificationsEnabled: boolean;
  _hasHydrated: boolean;
  
  setHasHydrated: (state: boolean) => void;
  setUser: (user: UserProfile) => Promise<void>;
  setPlan: (planData: Omit<Plan, 'isActive' | 'startDate'>) => Promise<void>;
  stopPlan: () => Promise<void>;
  checkIn: (dayNumber: number, goalId: string, details?: Partial<GoalDetail>) => void;
  
  sendFriendRequest: (code: string) => Promise<boolean>;
  acceptFriendRequest: (request: FriendRequest) => Promise<void>;
  declineFriendRequest: (requestId: string) => Promise<void>;
  setNotificationsEnabled: (enabled: boolean) => void;
  addPost: (post: Omit<UserPost, 'id' | 'timestamp' | 'likes'>) => Promise<void>;
  
  getCurrentDayNumber: () => number;
  fetchRequests: () => Promise<void>;
}

export const useStreakStore = create<StreakStore>()(
  persist(
    (set, get) => ({
      user: null,
      currentPlan: null,
      progress: [],
      friends: [],
      friendRequests: [],
      posts: [],
      notificationsEnabled: true,
      _hasHydrated: false,

      setHasHydrated: (state) => set({ _hasHydrated: state }),

      setUser: async (user) => {
        set({ user });
        const { firestore } = initializeFirebase();
        if (firestore && user.uid && !user.uid.startsWith('local-')) {
          setDoc(doc(firestore, "users", user.uid), user, { merge: true }).catch(() => {});
        }
      },
      
      setNotificationsEnabled: (enabled) => set({ notificationsEnabled: enabled }),

      setPlan: async (planData) => {
        const state = get();
        const now = new Date();
        const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
        const planId = planData.id === "manual-custom" || planData.id.startsWith("shared-") ? crypto.randomUUID() : planData.id;
        
        const fullPlan: Plan = { 
          ...planData, 
          id: planId,
          startDate, 
          isActive: true,
          ownerId: state.user?.uid || "anonymous"
        };

        const { firestore } = initializeFirebase();
        if (firestore && state.user && !state.user.uid.startsWith('local-')) {
          setDoc(doc(firestore, "plans", planId), fullPlan).catch(() => {});
          updateDoc(doc(firestore, "users", state.user.uid), { currentPlanId: planId }).catch(() => {});
        }

        set({ 
          currentPlan: fullPlan, 
          progress: [] 
        });
      },
      
      stopPlan: async () => {
        const state = get();
        const { firestore } = initializeFirebase();
        if (state.user && firestore && !state.user.uid.startsWith('local-')) {
          updateDoc(doc(firestore, "users", state.user.uid), { currentPlanId: null }).catch(() => {});
        }
        set({ currentPlan: null, progress: [] });
      },

      getCurrentDayNumber: () => {
        const state = get();
        if (!state.currentPlan) return 1;
        const start = new Date(state.currentPlan.startDate);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - start.getTime());
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        return Math.max(1, diffDays + 1);
      },

      checkIn: (dayNumber, goalId, details) => set((state) => {
        const existingDayIdx = state.progress.findIndex(p => p.dayNumber === dayNumber);
        const newProgress = [...state.progress];
        let targetDay: ProgressDay;
        
        if (existingDayIdx > -1) {
          targetDay = { ...newProgress[existingDayIdx] };
          if (!targetDay.completedGoals.includes(goalId)) {
            targetDay.completedGoals = [...targetDay.completedGoals, goalId];
          }
          if (details) {
            targetDay.goalDetails = {
              ...targetDay.goalDetails,
              [goalId]: {
                ...(targetDay.goalDetails[goalId] || { photoUrl: "", note: "" }),
                ...details
              }
            };
          }
          newProgress[existingDayIdx] = targetDay;
        } else {
          targetDay = {
            dayNumber,
            completedGoals: [goalId],
            goalDetails: details ? { [goalId]: { photoUrl: "", note: "", ...details } } : {},
            timestamp: new Date().toISOString()
          };
          newProgress.push(targetDay);
        }

        const { firestore } = initializeFirebase();
        if (firestore && state.user && !state.user.uid.startsWith('local-')) {
          const checkinId = `${state.user.uid}_${dayNumber}`;
          setDoc(doc(firestore, "checkins", checkinId), {
            userId: state.user.uid,
            dayNumber,
            date: new Date().toISOString().split('T')[0],
            completedGoalIds: targetDay.completedGoals,
            goalDetails: targetDay.goalDetails
          }, { merge: true }).catch(() => {});
        }

        return { progress: newProgress };
      }),

      sendFriendRequest: async (code) => {
        const state = get();
        const { firestore } = initializeFirebase();
        if (!state.user || !firestore || state.user.uid.startsWith('local-')) return false;

        const q = query(collection(firestore, "users"), where("friendCode", "==", code.toUpperCase()));
        
        try {
          const querySnapshot = await getDocs(q);
          if (!querySnapshot.empty) {
            const targetUser = querySnapshot.docs[0].data() as UserProfile;
            if (targetUser.uid === state.user.uid) return false;

            await addDoc(collection(firestore, "friendRequests"), {
              fromUid: state.user.uid,
              fromName: state.user.displayName,
              fromPhoto: state.user.photoUrl,
              toUid: targetUser.uid,
              status: "pending",
              timestamp: new Date().toISOString()
            });
            return true;
          }
        } catch (e) {
          console.error(e);
        }
        return false;
      },

      fetchRequests: async () => {
        const state = get();
        const { firestore } = initializeFirebase();
        if (!state.user || !firestore || state.user.uid.startsWith('local-')) return;

        const q = query(
          collection(firestore, "friendRequests"), 
          where("toUid", "==", state.user.uid), 
          where("status", "==", "pending")
        );
        
        try {
          const snapshot = await getDocs(q);
          const reqs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FriendRequest));
          set({ friendRequests: reqs });
        } catch (e) {
          console.error(e);
        }
      },

      acceptFriendRequest: async (request) => {
        const state = get();
        const { firestore } = initializeFirebase();
        if (!state.user || !firestore) return;

        try {
          await updateDoc(doc(firestore, "friendRequests", request.id), { status: "accepted" });
          const fromDoc = await getDoc(doc(firestore, "users", request.fromUid));
          if (fromDoc.exists()) {
            const friendProfile = fromDoc.data() as UserProfile;
            set((state) => ({
              friends: [...state.friends.filter(f => f.uid !== friendProfile.uid), friendProfile],
              friendRequests: state.friendRequests.filter(r => r.id !== request.id)
            }));
          }
        } catch (e) {
          console.error(e);
        }
      },

      declineFriendRequest: async (requestId) => {
        const { firestore } = initializeFirebase();
        if (firestore) {
          await updateDoc(doc(firestore, "friendRequests", requestId), { status: "declined" }).catch(() => {});
        }
        set((state) => ({
          friendRequests: state.friendRequests.filter(r => r.id !== requestId)
        }));
      },

      addPost: async (postData) => {
        const { firestore } = initializeFirebase();
        if (firestore && !get().user?.uid.startsWith('local-')) {
          const postRef = await addDoc(collection(firestore, "posts"), {
            ...postData,
            timestamp: new Date().toISOString(),
            likes: 0
          });
          set((state) => ({
            posts: [{ ...postData, id: postRef.id, timestamp: new Date().toISOString(), likes: 0 }, ...state.posts]
          }));
        } else {
          // Lokal fallback hvis ikke koblet til Firebase
          set((state) => ({
            posts: [{ ...postData, id: "local-" + Date.now(), timestamp: new Date().toISOString(), likes: 0 }, ...state.posts]
          }));
        }
      }
    }),
    {
      name: "streak75-storage-v8",
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      }
    }
  )
);
