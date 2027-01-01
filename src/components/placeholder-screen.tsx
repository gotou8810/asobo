import { Link, type Href } from 'expo-router';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

type Props = {
  /** 画面名（例：お誘い一覧） */
  title: string;
  /** design.md の画面番号（例：S2） */
  screenId: string;
  /** 動作確認用に、ほかの画面へのリンクを並べる */
  links?: { label: string; href: Href }[];
};

/** 中身を作る前の仮の画面。各タスクで本物の画面に置き換える。 */
export function PlaceholderScreen({ title, screenId, links = [] }: Props) {
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <ThemedText type="subtitle">{title}</ThemedText>
        <ThemedText themeColor="textSecondary">{screenId}（準備中）</ThemedText>
        {links.map((link) => (
          <Link key={link.label} href={link.href}>
            <ThemedText type="linkPrimary">{link.label} →</ThemedText>
          </Link>
        ))}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    padding: Spacing.four,
  },
});
