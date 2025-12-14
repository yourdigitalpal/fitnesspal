"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db, googleProvider } from "@/lib/firebase";
import { UserProfile } from "@/types";

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (data: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user && db) {
        const profileDoc = await getDoc(doc(db, "users", user.uid));
        if (profileDoc.exists()) {
          setUserProfile(profileDoc.data() as UserProfile);
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    if (!auth) throw new Error("Firebase not configured");
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signUp = async (email: string, password: string, displayName: string) => {
    if (!auth || !db) throw new Error("Firebase not configured");
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(userCredential.user, { displayName });
    
    const profile: UserProfile = {
      uid: userCredential.user.uid,
      displayName,
      email,
      dailyCalorieGoal: 2000,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    await setDoc(doc(db, "users", userCredential.user.uid), profile);
    setUserProfile(profile);
  };

  const signInWithGoogle = async () => {
    if (!auth || !db || !googleProvider) throw new Error("Firebase not configured");
    const result = await signInWithPopup(auth, googleProvider);
    const profileDoc = await getDoc(doc(db, "users", result.user.uid));
    
    if (!profileDoc.exists()) {
      const profile: UserProfile = {
        uid: result.user.uid,
        displayName: result.user.displayName || "User",
        email: result.user.email || "",
        photoURL: result.user.photoURL || undefined,
        dailyCalorieGoal: 2000,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      await setDoc(doc(db, "users", result.user.uid), profile);
      setUserProfile(profile);
    } else {
      setUserProfile(profileDoc.data() as UserProfile);
    }
  };

  const logout = async () => {
    if (!auth) return;
    await signOut(auth);
    setUserProfile(null);
  };

  const updateUserProfile = async (data: Partial<UserProfile>) => {
    if (!user || !db) return;
    
    const updatedProfile = {
      ...userProfile,
      ...data,
      updatedAt: new Date(),
    };
    
    await setDoc(doc(db, "users", user.uid), updatedProfile, { merge: true });
    setUserProfile(updatedProfile as UserProfile);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        loading,
        signIn,
        signUp,
        signInWithGoogle,
        logout,
        updateUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
