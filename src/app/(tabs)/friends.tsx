import { PlaceholderScreen } from '@/components/placeholder-screen';

export default function FriendsScreen() {
  return <PlaceholderScreen title="フレンド一覧" screenId="S3" links={[{ label: '追加', href: '/friends/add' }, { label: '申請', href: '/friends/requests' }, { label: 'フレンド詳細（仮）', href: '/friends/sample' }]} />;
}
