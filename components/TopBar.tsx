"use client";

import {
  FileImage, FolderOpen, Save, FileDown,
  Undo2, Redo2,
  MousePointer2, Pencil, Minus, Square, Circle, Type, Hand,
  X, Plus, Eraser, Trash2, Sun, Moon, Home, LogOut, User, Copy, Check, PencilLine
} from "lucide-react";
import { useBoardStore } from "@/store/board";
import clsx from "clsx";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

function ToolBtn({ icon: Icon, active, onClick, title, color = "text-[var(--text-secondary)]", activeColor = "text-[var(--inverted-text)] bg-[var(--inverted-bg)]" }: any) {
  return (
    <motion.button
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      title={title}
      className={clsx(
        "w-10 h-10 flex items-center justify-center rounded-lg transition-colors shrink-0",
        active
          ? activeColor
          : `${color} hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]`
      )}
    >
      <Icon size={18} />
    </motion.button>
  );
}

function Sep() {
  return <div className="w-px h-8 bg-[var(--border-secondary)] mx-3 shrink-0" />;
}

export default function TopBar({ roomId, user, title, onBackToHome, onSignOut, onRename }: { roomId: string | null; user: any; title?: string; onBackToHome: () => void; onSignOut: () => void; onRename: (name: string) => void }) {
  const [copied, setCopied] = useState(false);
  const [clickCount, setClickCount] = useState(0);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(user?.displayName || "");
  const {
    selectedTool, setSelectedTool,
    undo, redo, historyIndex, historyLength,
    currentColor, setCurrentColor,
    currentWidth, setCurrentWidth,
    clearBoard,
    theme, toggleTheme
  } = useBoardStore();

  const handleCopyRoom = () => {
    if (roomId) {
      navigator.clipboard.writeText(roomId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < historyLength;

  return (
    <header className="flex-shrink-0 w-full bg-[var(--bg-secondary)] border-b border-[var(--border-primary)] flex flex-col z-50">
      {/* Tabs Row */}
      <div className="flex items-center h-12 bg-[var(--bg-tertiary)] px-2 border-b border-[var(--border-secondary)] overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-2 h-full">
          <button onClick={onBackToHome} className="h-8 px-3 rounded-md hover:bg-[var(--bg-secondary)] flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors ml-2">
            <Home size={16} /> <span className="text-sm font-medium">Home</span>
          </button>

          <div className="flex items-center h-full text-[var(--text-primary)] text-[13px] font-medium border-l border-[var(--border-secondary)] ml-2">
            {title ? (
              <span
                className={`px-4 font-bold tracking-wide cursor-pointer transition-transform active:scale-95 select-none ${title.includes('Notebook')
                    ? 'bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-orange-600 drop-shadow-sm'
                    : title.includes('Whiteboard')
                      ? 'bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-teal-600 drop-shadow-sm'
                      : 'text-[var(--text-primary)]'
                  }`}
                onClick={() => {
                  const newCount = clickCount + 1;
                  setClickCount(newCount);
                  if (newCount === 5) {
                    alert("🐇 THE WHITE RABBIT HAS BEEN FOUND 🐇\nSYNQ SUPREME OVERRIDE ENABLED");
                    document.body.style.filter = 'invert(1) hue-rotate(180deg)';
                    document.body.style.transition = 'filter 1s ease-in-out';
                    setTimeout(() => { document.body.style.filter = 'none'; }, 4000);
                    setClickCount(0);
                  }
                }}
              >
                {title}
              </span>
            ) : roomId ? (
              <button
                onClick={handleCopyRoom}
                className="flex items-center gap-2 px-4 hover:bg-[var(--bg-secondary)] h-full transition-colors group"
                title="Copy Room ID"
              >
                Room: <span className="font-mono font-bold tracking-wider">{roomId}</span>
                {copied ? <Check size={14} className="text-[#2ecc71]" /> : <Copy size={14} className="text-[var(--text-muted)] group-hover:text-[var(--text-primary)] transition-colors" />}
              </button>
            ) : (
              <span className="px-4 text-[var(--text-muted)]">Solo Session</span>
            )}
            {title && roomId && (
              <button
                onClick={handleCopyRoom}
                className="flex items-center gap-2 px-4 border-l border-[var(--border-secondary)] hover:bg-[var(--bg-secondary)] h-full transition-colors group"
                title="Copy Room ID"
              >
                Room: <span className="font-mono font-bold tracking-wider">{roomId}</span>
                {copied ? <Check size={14} className="text-[#2ecc71]" /> : <Copy size={14} className="text-[var(--text-muted)] group-hover:text-[var(--text-primary)] transition-colors" />}
              </button>
            )}
          </div>
        </div>

        <div className="ml-auto px-4 flex items-center gap-4">

          {title === "Collaborative Notebook" && (
            <div className="flex items-center gap-2 mr-4">
              <button
                className="px-3 py-1.5 flex items-center gap-2 text-sm font-semibold rounded-lg bg-[var(--bg-secondary)] hover:bg-[var(--border-secondary)] text-[var(--text-primary)] transition-all border border-[var(--border-primary)] shadow-sm hover:shadow"
                onClick={() => {
                  window.print();
                }}
                title="Export as PDF"
              >
                <FileDown size={14} className="text-red-500" /> PDF
              </button>

              <button
                className="px-3 py-1.5 flex items-center gap-2 text-sm font-semibold rounded-lg bg-[var(--bg-secondary)] hover:bg-[var(--border-secondary)] text-[var(--text-primary)] transition-all border border-[var(--border-primary)] shadow-sm hover:shadow"
                onClick={() => {
                  const text = document.querySelector('.ql-editor')?.textContent || '';
                  const blob = new Blob([text], { type: "text/plain" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "notebook.txt";
                  a.click();
                }}
                title="Export as Plain Text"
              >
                <Save size={14} className="text-orange-500" /> TXT
              </button>

              <button
                className="px-3 py-1.5 flex items-center gap-2 text-sm font-semibold rounded-lg bg-[var(--bg-secondary)] hover:bg-[var(--border-secondary)] text-[var(--text-primary)] transition-all border border-[var(--border-primary)] shadow-sm hover:shadow"
                onClick={() => {
                  const html = document.querySelector('.ql-editor')?.innerHTML || '';
                  const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'></head><body>";
                  const footer = "</body></html>";
                  const sourceHTML = header + html + footer;
                  const blob = new Blob(['\ufeff', sourceHTML], { type: 'application/msword' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "notebook.doc";
                  a.click();
                }}
                title="Export as MS Word"
              >
                <FileImage size={14} className="text-blue-500" /> DOCX
              </button>
            </div>
          )}

          <button onClick={toggleTheme} className="text-[var(--text-primary)] hover:scale-110 hover:text-blue-500 transition-all ml-1 mr-3" title="Toggle Theme">
            {theme === 'light' ? <Moon size={24} /> : <Sun size={24} />}
          </button>

          <div className="w-px h-6 bg-[var(--border-secondary)]" />

          {/* User Pill with rename + leave */}
          <div className="relative">
            <button
              onClick={() => { setUserMenuOpen(!userMenuOpen); setNameInput(user?.displayName || ''); setEditingName(false); }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--bg-primary)] border border-[var(--border-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-all text-xs font-semibold"
              title="User options"
            >
              <User size={13} />
              <span className="max-w-[80px] truncate">{user?.displayName || 'Guest'}</span>
            </button>

            <AnimatePresence>
              {userMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.95 }}
                  className="absolute top-10 right-0 w-52 bg-[var(--bg-primary)]/95 backdrop-blur-xl border border-[var(--border-secondary)] shadow-2xl rounded-2xl p-2 flex flex-col gap-1 z-[999]"
                >
                  {editingName ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (nameInput.trim()) { onRename(nameInput.trim()); }
                        setEditingName(false);
                        setUserMenuOpen(false);
                      }}
                      className="flex items-center gap-2 px-3 py-2"
                    >
                      <input
                        autoFocus
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        maxLength={24}
                        placeholder="New name…"
                        className="flex-1 bg-[var(--bg-secondary)] border border-[var(--border-secondary)] rounded-lg px-2 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none w-0"
                      />
                      <button type="submit" className="text-[#2ecc71] hover:scale-110 transition-transform shrink-0">
                        <Check size={14} />
                      </button>
                    </form>
                  ) : (
                    <button
                      onClick={() => setEditingName(true)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[var(--bg-secondary)] text-xs font-semibold text-[var(--text-primary)] transition-colors"
                    >
                      <PencilLine size={13} className="opacity-60" />
                      Set Username
                    </button>
                  )}

                  <div className="mx-3 my-0.5 h-px bg-[var(--border-secondary)]" />

                  <button
                    onClick={() => { setUserMenuOpen(false); onSignOut(); }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#e74c3c]/10 text-xs font-bold text-[#e74c3c] transition-colors"
                  >
                    <LogOut size={13} />
                    Leave Session
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Ribbon Row */}
      {title !== "Collaborative Notebook" && (
        <div className="flex items-center h-16 px-4 gap-1 overflow-x-auto no-scrollbar border-b border-[var(--border-primary)] bg-[var(--bg-secondary)]">
          <>
            {/* File Tools */}
            <div className="relative">
              <input
                type="file"
                accept="image/*"
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                title="Import Image"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                      if (ev.target?.result) {
                        window.dispatchEvent(new CustomEvent('import-image', { detail: ev.target.result }));
                      }
                    };
                    reader.readAsDataURL(e.target.files[0]);
                  }
                  e.target.value = '';
                }}
              />
              <ToolBtn icon={FileImage} active={false} title="Import Image" />
            </div>
            <ToolBtn icon={Save} title="Save to Cloud" />
            <ToolBtn icon={FileImage} title="Export PNG" onClick={() => window.dispatchEvent(new CustomEvent('export-board', { detail: 'png' }))} />
            <ToolBtn icon={FileDown} title="Export PDF" onClick={() => window.dispatchEvent(new CustomEvent('export-board', { detail: 'pdf' }))} />

            <Sep />

            <ToolBtn icon={Undo2} title="Undo" onClick={undo} color={canUndo ? "text-[var(--text-secondary)]" : "text-[var(--border-secondary)]"} />
            <ToolBtn icon={Redo2} title="Redo" onClick={redo} color={canRedo ? "text-[var(--text-secondary)]" : "text-[var(--border-secondary)]"} />


            {/* Draw Tools */}
            <ToolBtn icon={MousePointer2} active={selectedTool === "select"} onClick={() => setSelectedTool("select")} title="Select" />
            <ToolBtn icon={Hand} active={selectedTool === "hand"} onClick={() => setSelectedTool("hand")} title="Pan/Move Screen" />
            <ToolBtn icon={Pencil} active={selectedTool === "pencil"} onClick={() => setSelectedTool("pencil")} title="Pencil" />
            <ToolBtn icon={Minus} active={selectedTool === "line"} onClick={() => setSelectedTool("line")} title="Line" />
            <ToolBtn icon={Square} active={selectedTool === "rect"} onClick={() => setSelectedTool("rect")} title="Rectangle" />
            <ToolBtn icon={Circle} active={selectedTool === "circle"} onClick={() => setSelectedTool("circle")} title="Circle" />
            <ToolBtn icon={Type} active={selectedTool === "text"} onClick={() => setSelectedTool("text")} title="Text" />
            <ToolBtn icon={Eraser} active={selectedTool === "eraser"} onClick={() => setSelectedTool("eraser")} title="Eraser" />

            <Sep />

            {/* Color and Width */}
            <div className="flex items-center gap-4 px-2 shrink-0">
              <div className="flex items-center gap-2 border border-[var(--border-secondary)] p-1.5 rounded-lg bg-[var(--bg-primary)]">
                {["#111111", "#e74c3c", "#3498db", "#2ecc71", "#f1c40f"].map(c => (
                  <button
                    key={c}
                    onClick={() => setCurrentColor(c)}
                    className={clsx(
                      "w-6 h-6 rounded-full border flex items-center justify-center transition-transform",
                      currentColor === c ? "border-[var(--text-primary)] scale-110 shadow-sm" : "border-transparent"
                    )}
                  >
                    <div className="w-5 h-5 rounded-full" style={{ background: c }} />
                  </button>
                ))}
                <input
                  type="color"
                  value={currentColor}
                  onChange={(e) => setCurrentColor(e.target.value)}
                  className="w-6 h-6 p-0 border-0 bg-transparent rounded cursor-pointer ml-1"
                />
              </div>

              <div className="flex items-center gap-3 border border-[var(--border-secondary)] px-4 py-2 rounded-lg bg-[var(--bg-primary)] min-w-[160px]">
                <span className="text-[var(--text-secondary)] text-[12px] font-medium w-5 text-center">{currentWidth}</span>
                <input
                  type="range" min="1" max="50"
                  value={currentWidth}
                  onChange={(e) => setCurrentWidth(parseInt(e.target.value))}
                  className="w-28 accent-[var(--text-muted)]"
                />
              </div>
            </div>

            <Sep />

            {/* Erase Board explicitly */}
            <ToolBtn icon={Trash2} active={false} onClick={() => window.dispatchEvent(new Event('clear-board'))} title="Erase Board" color="text-[#e74c3c]" />
          </>
        </div>
      )}
    </header>
  );
}
