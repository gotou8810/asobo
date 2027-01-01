import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { AuthGate } from '@/components/auth-gate';
import { Colors } from '@/constants/theme';
import { AuthProvider } from '@/hooks/use-auth';

// v1 はライトモードのみ（design.md 8.1）
const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Colors.accent,
    background: Colors.background,
    card: Colors.background,
    text: Colors.text,
    border: Colors.backgroundElement,
  },
};

export default function RootLayout() {
  return (
    <ThemeProvider value={theme}>
      <StatusBar style="dark" />
      <AuthProvider>
        <AuthGate>
          <Stack
            screenOptions={{
              headerBackButtonDisplayMode: 'minimal',
              headerTintColor: Colors.accent,
            }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="onboarding" options={{ title: 'プロフィール登録' }} />
            <Stack.Screen
              name="invitations/new"
              options={{ title: 'お誘いを作る', presentation: 'modal' }}
            />
            <Stack.Screen name="invitations/[id]" options={{ title: 'お誘い' }} />
            <Stack.Screen name="friends/add" options={{ title: 'フレンド追加' }} />
            <Stack.Screen
              name="friends/scan"
              options={{ title: 'QR 読み取り', presentation: 'modal' }}
            />
            <Stack.Screen name="friends/requests" options={{ title: '届いたフレンド申請' }} />
            <Stack.Screen name="friends/[uid]" options={{ title: 'フレンド' }} />
            <Stack.Screen name="u/[userId]" options={{ title: 'ユーザー' }} />
            <Stack.Screen name="report" options={{ title: '通報', presentation: 'modal' }} />
            <Stack.Screen name="settings/profile" options={{ title: 'プロフィール編集' }} />
            <Stack.Screen name="settings/blocks" options={{ title: 'ブロック一覧' }} />
          </Stack>
        </AuthGate>
      </AuthProvider>
    </ThemeProvider>
  );
}
