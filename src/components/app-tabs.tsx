import { NativeTabs } from 'expo-router/native-tabs';

import { Colors } from '@/constants/theme';

/** 下のタブ：お誘い / フレンド / 設定 */
export default function AppTabs() {
  return (
    <NativeTabs
      backgroundColor={Colors.background}
      iconColor={{ default: Colors.textSecondary, selected: Colors.accent }}
      labelStyle={{
        default: { color: Colors.textSecondary },
        selected: { color: Colors.accent },
      }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>お誘い</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'envelope', selected: 'envelope.fill' }} />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="friends">
        <NativeTabs.Trigger.Label>フレンド</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'person.2', selected: 'person.2.fill' }} />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>設定</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'gearshape', selected: 'gearshape.fill' }} />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
