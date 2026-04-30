"use client";

import { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import TopBar        from "./TopBar";
import Canvas        from "./Canvas";
import StatusBar     from "./StatusBar";
import LoadingScreen from "./LoadingScreen";
import LoginScreen   from "./LoginScreen";
import Dashboard     from "./Dashboard";
import Notebook      from "./Notebook";
import { useBoardStore } from "@/store/board";
import { auth } from "@/lib/firebase";
import { signInAnonymously, onAuthStateChanged } from "firebase/auth";

type AppState = 'loading' | 'login' | 'dashboard' | 'board' | 'notebook';

const generateRoomCode = () => Math.random().toString(36).substring(2, 9).toUpperCase();

export default function WhiteboardApp() {
  useKeyboardShortcuts();

  const [appState, setAppState] = useState<AppState>('loading');

  // User — uid comes from Firebase anonymous auth, displayName is managed locally
  const [user, setUser] = useState<{ uid: string; displayName: string } | null>(null);
  const [roomId, setRoomId] = useState<string | null>(null);

  // Sign in anonymously on mount via Firebase Auth
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        // Firebase user already authenticated — restore session
        setUser((prev) => ({
          uid: firebaseUser.uid,
          displayName: prev?.displayName || `Guest-${firebaseUser.uid.slice(-4).toUpperCase()}`,
        }));
      }
    });

    // Trigger anonymous sign-in
    signInAnonymously(auth).catch((err) => {
      console.error("Firebase anonymous auth failed:", err);
    });

    return () => unsubscribe();
  }, []);

  /** Called from LoginScreen – set the display name and enter */
  const handleLogin = (username: string) => {
    const uid = auth.currentUser?.uid || `fallback_${Math.random().toString(36).slice(2, 10)}`;
    const displayName = username.trim() || `Guest-${uid.slice(-4).toUpperCase()}`;
    setUser({ uid, displayName });
    setAppState('dashboard');
  };

  /** Update display name in-place (used by Dashboard / TopBar) */
  const handleRename = (newName: string) => {
    if (!newName.trim()) return;
    setUser((u) => u ? { ...u, displayName: newName.trim() } : u);
  };

  /** "Sign out" just resets the session back to the login screen */
  const handleSignOut = () => {
    setUser(null);
    setRoomId(null);
    useBoardStore.getState().forceWipeBoard();
    setAppState('login');
  };

  const handleLoadingDone = () => {
    // If we already have a user session, go straight to the dashboard
    if (user) {
      setAppState('dashboard');
    } else {
      setAppState('login');
    }
  };

  const handleSolo = () => {
    const { mode, forceWipeBoard } = useBoardStore.getState();
    forceWipeBoard();
    setRoomId(null);
    setAppState(mode === 'notebook' ? 'notebook' : 'board');
  };

  const handleCreateRoom = () => {
    const { mode, forceWipeBoard } = useBoardStore.getState();
    forceWipeBoard();
    const code = generateRoomCode();
    setRoomId(code);
    setAppState(mode === 'notebook' ? 'notebook' : 'board');
  };

  const handleJoinRoom = (code: string) => {
    const { mode, forceWipeBoard } = useBoardStore.getState();
    forceWipeBoard();
    setRoomId(code);
    setAppState(mode === 'notebook' ? 'notebook' : 'board');
  };

  const { theme } = useBoardStore();

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  return (
    <div className={`relative w-full h-screen overflow-hidden bg-[var(--bg-primary)] select-none flex flex-col transition-colors`}>
      <AnimatePresence>
        {appState === 'loading' && <LoadingScreen key="loader" onDone={handleLoadingDone} />}
        {appState === 'login'   && <LoginScreen   key="login"  onLogin={handleLogin} />}
        {appState === 'dashboard' && (
          <Dashboard
            key="dashboard"
            user={user}
            onSignOut={handleSignOut}
            onRename={handleRename}
            onSolo={handleSolo}
            onCreateRoom={handleCreateRoom}
            onJoinRoom={handleJoinRoom}
          />
        )}
      </AnimatePresence>

      {appState === 'board' && (
        <>
          <TopBar
            roomId={roomId}
            user={user}
            onBackToHome={() => {
              useBoardStore.getState().forceWipeBoard();
              setAppState('dashboard');
            }}
            onSignOut={handleSignOut}
            onRename={handleRename}
          />
          <div className="relative flex-1 overflow-hidden">
            <Canvas user={user} roomId={roomId} />
          </div>
          <StatusBar />
        </>
      )}

      {appState === 'notebook' && (
        <>
          <TopBar
            roomId={roomId}
            user={user}
            title="Collaborative Notebook"
            onBackToHome={() => {
              useBoardStore.getState().forceWipeBoard();
              setAppState('dashboard');
            }}
            onSignOut={handleSignOut}
            onRename={handleRename}
          />
          <div className="relative flex-1 overflow-hidden">
            <Notebook user={user} roomId={roomId} />
          </div>
        </>
      )}
    </div>
  );
}
