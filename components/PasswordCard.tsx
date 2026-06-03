'use client';

import { useState } from 'react';
import { Copy, Edit2, Eye, EyeOff, ExternalLink, MoreVertical, Trash2, Check } from 'lucide-react';
import { PasswordEntry, CATEGORIES } from '@/types';

interface Props {
  entry: PasswordEntry;
  decryptedPassword?: string;
  onReveal: (id: string) => void;
  onCopy: (id: string) => void;
  onEdit: (entry: PasswordEntry) => void;
  onDelete: (id: string) => void;
}

export default function PasswordCard({
  entry,
  decryptedPassword,
  onReveal,
  onCopy,
  onEdit,
  onDelete,
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const cat = CATEGORIES[entry.category] ?? CATEGORIES.other;

  const handleCopy = async () => {
    await onCopy(entry.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isRevealed = decryptedPassword !== undefined;

  return (
    <div
      className={`relative bg-gradient-to-br ${cat.gradient} border ${cat.border} rounded-2xl p-5 hover:scale-[1.02] hover:shadow-xl hover:shadow-black/20 transition-all duration-200 group flex flex-col gap-3`}
    >
      {/* Top row: category + menu */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl leading-none">{cat.emoji}</span>
          <span
            className={`text-[11px] font-semibold ${cat.text} uppercase tracking-wider`}
          >
            {cat.label}
          </span>
        </div>

        <div className="relative">
          <button
            onClick={() => setMenuOpen(v => !v)}
            className="w-7 h-7 rounded-lg bg-black/20 hover:bg-black/40 flex items-center justify-center text-slate-400 hover:text-white transition-all opacity-0 group-hover:opacity-100"
          >
            <MoreVertical className="w-3.5 h-3.5" />
          </button>

          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setMenuOpen(false)}
              />
              <div className="absolute right-0 top-9 z-20 bg-slate-900 border border-white/10 rounded-xl shadow-2xl overflow-hidden w-36">
                <button
                  onClick={() => { onEdit(entry); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  onClick={() => { onDelete(entry.id); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Title */}
      <div>
        <h3 className="text-white font-bold text-lg leading-snug">{entry.title}</h3>
        {entry.username && (
          <p className="text-slate-400 text-sm mt-0.5 truncate">{entry.username}</p>
        )}
        {entry.url && (
          <a
            href={entry.url.startsWith('http') ? entry.url : `https://${entry.url}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-slate-500 hover:text-slate-300 text-xs mt-1 transition-colors w-fit"
          >
            <ExternalLink className="w-3 h-3" />
            <span className="truncate max-w-[180px]">
              {entry.url.replace(/^https?:\/\//, '')}
            </span>
          </a>
        )}
      </div>

      {/* Password row */}
      <div className="bg-black/30 rounded-xl px-3 py-2.5 flex items-center gap-2">
        <span className="flex-1 text-sm font-mono text-slate-200 truncate select-none">
          {isRevealed ? decryptedPassword : '••••••••••••'}
        </span>
        <button
          onClick={() => onReveal(entry.id)}
          className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/15 flex items-center justify-center text-slate-400 hover:text-white transition-all flex-shrink-0"
          title={isRevealed ? 'Hide' : 'Reveal'}
        >
          {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
        </button>
        <button
          onClick={handleCopy}
          className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/15 flex items-center justify-center text-slate-400 hover:text-white transition-all flex-shrink-0"
          title="Copy password"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-green-400" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* Notes */}
      {entry.notes && (
        <p className="text-slate-500 text-xs leading-relaxed line-clamp-2">{entry.notes}</p>
      )}
    </div>
  );
}
