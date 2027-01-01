import { PlaceholderScreen } from '@/components/placeholder-screen';

export default function InvitationsScreen() {
  return <PlaceholderScreen title="お誘い一覧" screenId="S2" links={[{ label: '誘う', href: '/invitations/new' }, { label: 'お誘い詳細（仮）', href: '/invitations/sample' }, { label: 'プロフィール登録', href: '/onboarding' }]} />;
}
