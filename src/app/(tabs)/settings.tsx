import { PlaceholderScreen } from '@/components/placeholder-screen';

export default function SettingsScreen() {
  return <PlaceholderScreen title="設定" screenId="S4" links={[{ label: 'プロフィール編集', href: '/settings/profile' }, { label: 'ブロック一覧', href: '/settings/blocks' }]} />;
}
