import { Icon, Label, NativeTabs } from 'expo-router/unstable-native-tabs';
import { Colors } from '../../constants/Colors';

export default function TabLayout() {
  const tint = Colors.light.primary; // Rich Violet: #7C3AED

  return (
    <NativeTabs
      {...({
        accentColor: tint,
        tintColor: tint,
        activeTintColor: tint
      } as any)}
    >
      <NativeTabs.Trigger name="explore">
        <Label>Explore</Label>
        <Icon
          sf={{ default: 'house', selected: 'house.fill' }}
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="index">
        <Label>Navigate</Label>
        <Icon
          sf={{ default: 'map', selected: 'map.fill' }}
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="ai-agent">
        <Label>AI Assistant</Label>
        <Icon
          sf={{ default: 'sparkles', selected: 'sparkles' }}
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="profile">
        <Label>Profile</Label>
        <Icon
          sf={{ default: 'person.crop.circle', selected: 'person.crop.circle.fill' }}
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
