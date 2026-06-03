'use client';

import { useState, useEffect } from 'react';
import LockScreen from '@/components/LockScreen';
import PasswordManager from '@/components/PasswordManager';
import { deriveKey } from '@/lib/crypto';

type AuthStatus = 'loading' | 'setup' | 'locked' | 'unlocked';

export default function Home() {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [cryptoKey, setCryptoKey] = useState<CryptoKey | null>(null);

  useEffect(() => {
    const init = async () => {
      const sessionPassword = sessionStorage.getItem('vaultPassword');
      const sessionSalt = sessionStorage.getItem('vaultSalt');

      if (sessionPassword && sessionSalt) {
        try {
          const key = await deriveKey(sessionPassword, sessionSalt);
          setCryptoKey(key);
          setStatus('unlocked');
          return;
        } catch {
          sessionStorage.removeItem('vaultPassword');
          sessionStorage.removeItem('vaultSalt');
        }
      }

      const res = await fetch('/api/auth/status');
      const data = await res.json();
      setStatus(data.isSetup ? 'locked' : 'setup');
    };

    init();
  }, []);

  const handleUnlock = async (password: string, salt: string) => {
    const key = await deriveKey(password, salt);
    setCryptoKey(key);
    sessionStorage.setItem('vaultPassword', password);
    sessionStorage.setItem('vaultSalt', salt);
    setStatus('unlocked');
  };

  const handleLock = () => {
    sessionStorage.removeItem('vaultPassword');
    sessionStorage.removeItem('vaultSalt');
    setCryptoKey(null);
    setStatus('locked');
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (status === 'unlocked' && cryptoKey) {
    return <PasswordManager cryptoKey={cryptoKey} onLock={handleLock} />;
  }

  return (
    <LockScreen isSetup={status === 'locked'} onUnlock={handleUnlock} />
  );
}
