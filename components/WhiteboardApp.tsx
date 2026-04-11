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

type AppState = 'loading' | 'login' | 'dashboard' | 'board' | 'notebook';

/** Generates a stable guest ID for this browser session */
function getOrCreateGuestId(): string {
  const key = "synq_guest_id";
  let id = sessionStorage.getItem(key);
  if (!id) {
    id = "guest_" + Math.random().toString(36).substring(2, 10);
    sessionStorage.setItem(key, id);
  }
  return id;
}

const generateRoomCode = () => Math.random().toString(36).substring(2, 9).toUpperCase();

export default function WhiteboardApp() {
  useKeyboardShortcuts();

  const [appState, setAppState] = useState<AppState>('loading');

  // Guest user — uid is stable for the session, displayName can be changed any time
  const [user, setUser] = useState<{ uid: string; displayName: string } | null>(null);
  const [roomId, setRoomId] = useState<string | null>(null);

  /** Called from LoginScreen – enter workspace as guest */
  const handleLogin = (username: string) => {
    const uid = getOrCreateGuestId();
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
    // If we already have a guest session, go straight to the dashboard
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
