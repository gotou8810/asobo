import * as SplashScreen from 'expo-splash-screen';
import { useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';

SplashScreen.preventAutoHideAsync();

/** ログインが終わるまでスプラッシュ画面を出し、失敗したらやり直しボタンを出す */
export function AuthGate({ children }: { children: ReactNode }) {
  const state = useAuth();

  useEffect(() => {
    if (state.status !== 'loading') {
      SplashScreen.hideAsync();
    }
  }, [state.status]);

  if (state.status === 'loading') return null;

  if (state.status === 'error') {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>接続できませんでした。</ThemedText>
        <ThemedText themeColor="textSecondary">通信状況を確認して、もう一度お試しください。</ThemedText>
        <Pressable
          onPress={state.retry}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
          <ThemedText style={styles.buttonText}>もう一度試す</ThemedText>
        </Pressable>
      </ThemedView>
    );
  }

  return children;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    padding: Spacing.four,
  },
  button: {
    marginTop: Spacing.three,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
    borderRadius: Spacing.five,
    backgroundColor: Colors.accent,
  },
  buttonText: {
    color: Colors.background,
    fontWeight: 700,
  },
  pressed: {
    opacity: 0.7,
  },
});
