import { PlaceholderScreen } from '@/components/placeholder-screen';

export default function AddFriendScreen() {
  return <PlaceholderScreen title="フレンド追加" screenId="S7" links={[{ label: 'QR を読み取る', href: '/friends/scan' }, { label: 'ユーザー表示（仮）', href: '/u/sample' }]} />;
}
