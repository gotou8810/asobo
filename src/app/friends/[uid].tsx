import { PlaceholderScreen } from '@/components/placeholder-screen';

export default function FriendDetailScreen() {
  return <PlaceholderScreen title="フレンド詳細" screenId="S11" links={[{ label: 'このフレンドを誘う', href: '/invitations/new' }, { label: '通報', href: '/report' }]} />;
}
