'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Lock, Shield, X, KeyRound, Layers } from 'lucide-react';
import PasswordCard from './PasswordCard';
import AddEditModal from './AddEditModal';
import { Category, CATEGORIES, PasswordEntry } from '@/types';
import { encrypt, decrypt } from '@/lib/crypto';

interface Props {
  cryptoKey: CryptoKey;
  onLock: () => void;
}

type SavePayload = {
  title: string;
  username: string | null;
  url: string | null;
  category: Category;
  notes: string | null;
  password: string;
};

export default function PasswordManager({ cryptoKey, onLock }: Props) {
  const [passwords, setPasswords] = useState<PasswordEntry[]>([]);
  const [decryptedMap, setDecryptedMap] = useState<Record<string, string>>({});
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<Category | 'all'>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [editEntry, setEditEntry] = useState<PasswordEntry | null>(null);
  const [editPassword, setEditPassword] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchPasswords = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/passwords');
    if (res.ok) setPasswords(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => { fetchPasswords(); }, [fetchPasswords]);

  const handleReveal = async (id: string) => {
    if (decryptedMap[id] !== undefined) {
      setDecryptedMap(prev => { const n = { ...prev }; delete n[id]; return n; });
      return;
    }
    const entry = passwords.find(p => p.id === id);
    if (!entry) return;
    try {
      const plain = await decrypt(entry.encrypted_password, cryptoKey);
      setDecryptedMap(prev => ({ ...prev, [id]: plain }));
    } catch (e) {
      console.error('Decrypt failed', e);
    }
  };

  const handleCopy = async (id: string) => {
    const entry = passwords.find(p => p.id === id);
    if (!entry) return;
    const pwd = decryptedMap[id] ?? await decrypt(entry.encrypted_password, cryptoKey).catch(() => null);
    if (pwd) await navigator.clipboard.writeText(pwd);
  };

  const handleEdit = async (entry: PasswordEntry) => {
    const plain = await decrypt(entry.encrypted_password, cryptoKey).catch(() => '');
    setEditEntry(entry);
    setEditPassword(plain);
  };

  const handleSave = async (data: SavePayload) => {
    const encryptedPwd = await encrypt(data.password, cryptoKey);
    const body = {
      title: data.title,
      username: data.username,
      encrypted_password: encryptedPwd,
      url: data.url,
      category: data.category,
      notes: data.notes,
    };

    if (editEntry) {
      const res = await fetch(`/api/passwords/${editEntry.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const updated = await res.json();
        setPasswords(prev => prev.map(p => p.id === updated.id ? updated : p));
        setDecryptedMap(prev => { const n = { ...prev }; delete n[updated.id]; return n; });
      }
    } else {
      const res = await fetch('/api/passwords', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const created = await res.json();
        setPasswords(prev => [created, ...prev]);
      }
    }

    setShowAdd(false);
    setEditEntry(null);
    setEditPassword('');
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/passwords/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setPasswords(prev => prev.filter(p => p.id !== id));
      setDecryptedMap(prev => { const n = { ...prev }; delete n[id]; return n; });
    }
    setDeleteId(null);
  };

  const filtered = passwords.filter(p => {
    const q = search.toLowerCase();
    const matchSearch =
      !search ||
      p.title.toLowerCase().includes(q) ||
      (p.username?.toLowerCase().includes(q) ?? false);
    const matchCat = activeCategory === 'all' || p.category === activeCategory;
    return matchSearch && matchCat;
  });

  const counts = passwords.reduce<Record<string, number>>((acc, p) => {
    acc[p.category] = (acc[p.category] ?? 0) + 1;
    return acc;
  }, {});

  const categoriesWithEntries = (Object.keys(CATEGORIES) as Category[]).filter(c => counts[c]);

  return (
    <div className="min-h-screen bg-[#080818]">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-600/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-violet-600/5 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#080818]/90 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-3">
          {/* Logo */}
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/30">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-bold text-base hidden sm:block">
              Password <span className="text-purple-400">Vault</span>
            </span>
          </div>

          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name or username…"
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-8 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500/40 transition-all text-sm"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Add button */}
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 rounded-xl text-white text-sm font-semibold transition-all shadow-lg shadow-purple-500/20 hover:shadow-purple-500/30 hover:scale-[1.02] active:scale-[0.98] flex-shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:block">Add</span>
          </button>

          {/* Lock */}
          <button
            onClick={onLock}
            title="Lock vault"
            className="w-10 h-10 flex items-center justify-center bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-slate-400 hover:text-white transition-all flex-shrink-0"
          >
            <Lock className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        {/* Stats cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="bg-white/[0.04] border border-white/8 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <KeyRound className="w-4 h-4 text-purple-400" />
              <span className="text-slate-500 text-xs">Total</span>
            </div>
            <p className="text-2xl font-bold text-white">{passwords.length}</p>
          </div>
          <div className="bg-white/[0.04] border border-white/8 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Layers className="w-4 h-4 text-blue-400" />
              <span className="text-slate-500 text-xs">Categories</span>
            </div>
            <p className="text-2xl font-bold text-white">{categoriesWithEntries.length}</p>
          </div>
          {categoriesWithEntries.slice(0, 2).map(cat => {
            const c = CATEGORIES[cat];
            return (
              <div key={cat} className={`bg-gradient-to-br ${c.gradient} border ${c.border} rounded-2xl p-4`}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-base leading-none">{c.emoji}</span>
                  <span className={`text-xs ${c.text}`}>{c.label}</span>
                </div>
                <p className="text-2xl font-bold text-white">{counts[cat]}</p>
              </div>
            );
          })}
        </div>

        {/* Category filters */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
          <button
            onClick={() => setActiveCategory('all')}
            className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              activeCategory === 'all'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20'
                : 'bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            All ({passwords.length})
          </button>
          {categoriesWithEntries.map(cat => {
            const c = CATEGORIES[cat];
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? `bg-gradient-to-r ${c.gradient} border ${c.border} ${c.text} ring-1 ${c.ring}`
                    : 'bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                }`}
              >
                <span className="text-sm">{c.emoji}</span>
                {c.label}
                <span className="text-xs opacity-60">({counts[cat]})</span>
              </button>
            );
          })}
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mb-4">
              <Shield className="w-7 h-7 text-slate-600" />
            </div>
            <h3 className="text-slate-300 font-semibold text-lg mb-2">
              {search ? 'No results found' : 'Your vault is empty'}
            </h3>
            <p className="text-slate-600 text-sm max-w-xs">
              {search
                ? `No passwords match "${search}"`
                : 'Add your first password to start securing your accounts'}
            </p>
            {!search && (
              <button
                onClick={() => setShowAdd(true)}
                className="mt-5 flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-violet-600 rounded-xl text-white text-sm font-semibold transition-all hover:shadow-lg hover:shadow-purple-500/20"
              >
                <Plus className="w-4 h-4" />
                Add First Password
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(entry => (
              <PasswordCard
                key={entry.id}
                entry={entry}
                decryptedPassword={decryptedMap[entry.id]}
                onReveal={handleReveal}
                onCopy={handleCopy}
                onEdit={handleEdit}
                onDelete={id => setDeleteId(id)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Add / Edit modal */}
      {(showAdd || editEntry) && (
        <AddEditModal
          entry={editEntry}
          decryptedPassword={editPassword}
          onSave={handleSave}
          onClose={() => {
            setShowAdd(false);
            setEditEntry(null);
            setEditPassword('');
          }}
        />
      )}

      {/* Delete confirm dialog */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-md"
            onClick={() => setDeleteId(null)}
          />
          <div className="relative bg-[#0d0d1e] border border-white/10 rounded-3xl p-6 w-full max-w-sm shadow-2xl">
            <div className="w-12 h-12 bg-red-500/15 border border-red-500/20 rounded-2xl flex items-center justify-center mb-4">
              <Lock className="w-6 h-6 text-red-400" />
            </div>
            <h3 className="text-white font-bold text-lg mb-1">Delete password?</h3>
            <p className="text-slate-500 text-sm mb-5">
              This action is permanent and cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-slate-300 text-sm font-medium transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteId)}
                className="flex-1 px-4 py-2.5 bg-red-600/80 hover:bg-red-600 rounded-xl text-white text-sm font-semibold transition-all"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
