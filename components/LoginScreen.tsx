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
      className="absolute inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#0A0A0A]"
    >
      {/* Orb background */}
      <div className="absolute inset-0 z-0 opacity-60">
        <Orb hoverIntensity={0.5} rotateOnHover={true} hue={0} forceHoverState={false} backgroundColor="#0A0A0A" />
      </div>

      {/* Centered content column */}
      <div
        ref={containerRef}
        className="relative z-10 flex flex-col items-center gap-6 w-full px-4"
      >
        {/* Logo */}
        <div className="w-[220px] h-[110px] flex items-center justify-center pointer-events-none">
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
            minFontSize={60}
          />
        </div>

        {/* Guest Login Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
          className="w-full max-w-[360px] bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-7 flex flex-col gap-5 shadow-2xl"
        >
          <div className="flex flex-col gap-1 text-center">
            <h2 className="text-white font-bold text-base tracking-tight">Enter as Guest</h2>
            <p className="text-white/40 text-xs leading-relaxed">
              Set a temporary username, or jump in anonymously.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div className="relative">
              <UserRound
                size={14}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none"
              />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Your name (optional)"
                maxLength={24}
                className="w-full pl-9 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-white/25 focus:outline-none focus:ring-0 focus:ring-offset-0 focus:border-white/30 transition-all"
              />
            </div>

            <motion.button
              type="submit"
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center justify-center gap-2 w-full py-3.5 bg-white/10 hover:bg-white/15 border border-white/10 text-white font-medium text-sm rounded-xl transition-all shadow-lg"
            >
              <Sparkles size={14} />
              Enter Workspace
            </motion.button>
          </form>
        </motion.div>

        <p className="text-white/20 text-[11px]">No account needed · session is temporary</p>
      </div>
    </motion.div>
  );
}
