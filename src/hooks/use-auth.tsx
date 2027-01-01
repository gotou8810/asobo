/**
 * ログイン状態。起動時に、まだアカウントがなければ匿名ログインする（F1-1）。
 */
import { onAuthStateChanged, signInAnonymously, type User } from 'firebase/auth';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

import { auth } from '@/lib/firebase';

type AuthState =
  | { status: 'loading' }
  | { status: 'signedIn'; user: User }
  | { status: 'error'; retry: () => void };

const AuthContext = createContext<AuthState>({ status: 'loading' });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [failed, setFailed] = useState(false);

  const signIn = useCallback(() => {
    setFailed(false);
    signInAnonymously(auth).catch((error) => {
      console.warn('匿名ログインに失敗しました', error);
      setFailed(true);
    });
  }, []);

  useEffect(() => {
    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        if (__DEV__) console.log('ログイン中のアカウント:', nextUser.uid);
      } else {
        // 保存されたアカウントがない（初回起動など）→ 新しく匿名アカウントを作る
        signIn();
      }
    });
  }, [signIn]);

  const state: AuthState = user
    ? { status: 'signedIn', user }
    : failed
      ? { status: 'error', retry: signIn }
      : { status: 'loading' };

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
