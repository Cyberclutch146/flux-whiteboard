"use client";

import { motion } from "framer-motion";
import { UserRound, Sparkles } from "lucide-react";
import TextPressure from "./TextPressure";
import Orb from "./Orb";
import { useRef, useState } from "react";

interface LoginScreenProps {
  onLogin: (username: string) => void;
}

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [username, setUsername] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(username.trim() || "");
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#0A0A0A]"
    >
      <div className="absolute inset-0 z-0 opacity-60">
        <Orb hoverIntensity={0.5} rotateOnHover={true} hue={0} forceHoverState={false} backgroundColor="#0A0A0A" />
      </div>

      <div
        ref={containerRef}
        className="relative z-10 flex flex-col items-center justify-center pointer-events-auto gap-8 w-full max-w-sm px-6"
      >
        {/* Logo */}
        <div className="relative w-[260px] h-[70px] flex items-center justify-center pointer-events-none">
          {/* @ts-ignore */}
          <TextPressure
            text="SYNQ"
            flex
            alpha={false}
            stroke={false}
            width
            weight
            italic
            textColor="#FFFFFF"
            strokeColor="#5227FF"
            minFontSize={70}
          />
        </div>

        {/* Guest Login Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
          className="w-full bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-8 flex flex-col gap-6 shadow-2xl"
        >
          <div className="flex flex-col gap-1 text-center">
            <h2 className="text-white font-bold text-lg tracking-tight">Enter as Guest</h2>
            <p className="text-white/40 text-sm">Set a temporary username, or jump in anonymously.</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="relative">
              <UserRound
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none"
              />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Your name (optional)"
                maxLength={24}
                className="w-full pl-10 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/25 text-sm focus:outline-none focus:border-white/30 focus:bg-white/8 transition-all"
              />
            </div>

            <motion.button
              type="submit"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center justify-center gap-2.5 w-full py-4 bg-white text-black font-extrabold text-sm tracking-widest uppercase rounded-xl shadow-lg hover:shadow-white/20 transition-all"
            >
              <Sparkles size={16} />
              Enter Workspace
            </motion.button>
          </form>
        </motion.div>

        <p className="text-white/20 text-xs text-center">
          No account needed · session is temporary
        </p>
      </div>
    </motion.div>
  );
}
