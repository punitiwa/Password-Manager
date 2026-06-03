export type Category =
  | 'banking'
  | 'social'
  | 'email'
  | 'shopping'
  | 'entertainment'
  | 'work'
  | 'other';

export interface PasswordEntry {
  id: string;
  title: string;
  username: string | null;
  encrypted_password: string;
  url: string | null;
  category: Category;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface CategoryConfig {
  label: string;
  emoji: string;
  gradient: string;
  border: string;
  text: string;
  ring: string;
}

export const CATEGORIES: Record<Category, CategoryConfig> = {
  banking: {
    label: 'Banking',
    emoji: '🏦',
    gradient: 'from-yellow-500/20 to-amber-600/20',
    border: 'border-yellow-500/30',
    text: 'text-yellow-400',
    ring: 'ring-yellow-500/40',
  },
  social: {
    label: 'Social',
    emoji: '📱',
    gradient: 'from-pink-500/20 to-rose-600/20',
    border: 'border-pink-500/30',
    text: 'text-pink-400',
    ring: 'ring-pink-500/40',
  },
  email: {
    label: 'Email',
    emoji: '📧',
    gradient: 'from-blue-500/20 to-sky-600/20',
    border: 'border-blue-500/30',
    text: 'text-blue-400',
    ring: 'ring-blue-500/40',
  },
  shopping: {
    label: 'Shopping',
    emoji: '🛍️',
    gradient: 'from-emerald-500/20 to-green-600/20',
    border: 'border-emerald-500/30',
    text: 'text-emerald-400',
    ring: 'ring-emerald-500/40',
  },
  entertainment: {
    label: 'Entertainment',
    emoji: '🎬',
    gradient: 'from-purple-500/20 to-violet-600/20',
    border: 'border-purple-500/30',
    text: 'text-purple-400',
    ring: 'ring-purple-500/40',
  },
  work: {
    label: 'Work',
    emoji: '💼',
    gradient: 'from-orange-500/20 to-red-600/20',
    border: 'border-orange-500/30',
    text: 'text-orange-400',
    ring: 'ring-orange-500/40',
  },
  other: {
    label: 'Other',
    emoji: '🔑',
    gradient: 'from-slate-500/20 to-gray-600/20',
    border: 'border-slate-500/30',
    text: 'text-slate-400',
    ring: 'ring-slate-500/40',
  },
};
