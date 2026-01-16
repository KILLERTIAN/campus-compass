import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Card } from '../../components/ui/Card';
import { Colors } from '../../constants/Colors';
import { Theme } from '../../constants/Theme';

export default function ProfileScreen() {
  const colors = Colors.light; // Force light mode
  const [accessibilityMode, setAccessibilityMode] = useState(false);
  const [voiceGuidance, setVoiceGuidance] = useState(true);
  const [notifications, setNotifications] = useState(true);

  const SettingItem = ({ 
    icon, 
    title, 
    subtitle, 
    value, 
    onValueChange, 
    type = 'switch' 
  }: {
    icon: string;
    title: string;
    subtitle?: string;
    value?: boolean;
    onValueChange?: (value: boolean) => void;
    type?: 'switch' | 'arrow';
  }) => (
    <TouchableOpacity style={styles.settingItem} activeOpacity={0.7}>
      <View style={styles.settingLeft}>
        <View style={[styles.iconContainer, { backgroundColor: colors.primary }]}>
          <Ionicons name={icon as any} size={20} color="#FFFFFF" />
        </View>
        <View style={styles.settingText}>
          <Text style={[styles.settingTitle, { color: colors.label }]}>
            {title}
          </Text>
          {subtitle && (
            <Text style={[styles.settingSubtitle, { color: colors.secondaryLabel }]}>
              {subtitle}
            </Text>
          )}
        </View>
      </View>
      {type === 'switch' ? (
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ false: colors.systemGray5, true: colors.primary }}
          thumbColor="#FFFFFF"
        />
      ) : (
        <Ionicons name="chevron-forward" size={20} color={colors.systemGray} />
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.systemBackground }]}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.systemBackground} />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.label }]}>
          Profile
        </Text>
        <TouchableOpacity style={styles.editButton}>
          <Ionicons name="create-outline" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* User Info Card */}
        <Card variant="elevated" style={styles.userCard}>
          <View style={styles.userInfo}>
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <Text style={styles.avatarText}>JD</Text>
            </View>
            <View style={styles.userDetails}>
              <Text style={[styles.userName, { color: colors.label }]}>
                John Doe
              </Text>
              <Text style={[styles.userEmail, { color: colors.secondaryLabel }]}>
                john.doe@iitd.ac.in
              </Text>
              <View style={styles.userBadge}>
                <Ionicons name="school" size={14} color={colors.primary} />
                <Text style={[styles.badgeText, { color: colors.primary }]}>
                  Student
                </Text>
              </View>
            </View>
          </View>
        </Card>

        {/* Accessibility Settings */}
        <Card variant="default" style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.label }]}>
            Accessibility
          </Text>
          <SettingItem
            icon="accessibility"
            title="Accessibility Mode"
            subtitle="Enable accessible routes and features"
            value={accessibilityMode}
            onValueChange={setAccessibilityMode}
          />
          <SettingItem
            icon="volume-high"
            title="Voice Guidance"
            subtitle="Spoken navigation instructions"
            value={voiceGuidance}
            onValueChange={setVoiceGuidance}
          />
        </Card>

        {/* App Settings */}
        <Card variant="default" style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.label }]}>
            Preferences
          </Text>
          <SettingItem
            icon="notifications"
            title="Notifications"
            subtitle="Route updates and alerts"
            value={notifications}
            onValueChange={setNotifications}
          />
          <SettingItem
            icon="language"
            title="Language"
            subtitle="English"
            type="arrow"
          />
          <SettingItem
            icon="map"
            title="Map Style"
            subtitle="Standard"
            type="arrow"
          />
        </Card>

        {/* Support */}
        <Card variant="default" style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.label }]}>
            Support
          </Text>
          <SettingItem
            icon="help-circle"
            title="Help & FAQ"
            type="arrow"
          />
          <SettingItem
            icon="bug"
            title="Report Issue"
            type="arrow"
          />
          <SettingItem
            icon="star"
            title="Rate App"
            type="arrow"
          />
        </Card>

        <View style={styles.footer}>
          <Text style={[styles.version, { color: colors.systemGray }]}>
            Smartpath v1.0.0
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  title: {
    ...Theme.typography.largeTitle,
    fontWeight: '700',
  },
  editButton: {
    padding: Theme.spacing.sm,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: Theme.spacing.md,
  },
  userCard: {
    marginTop: Theme.spacing.md,
    marginBottom: Theme.spacing.lg,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Theme.spacing.md,
  },
  avatarText: {
    ...Theme.typography.title2,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    ...Theme.typography.title3,
    fontWeight: '600',
    marginBottom: 2,
  },
  userEmail: {
    ...Theme.typography.subheadline,
    marginBottom: Theme.spacing.sm,
  },
  userBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    paddingHorizontal: Theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  badgeText: {
    ...Theme.typography.caption1,
    fontWeight: '600',
    marginLeft: 4,
  },
  section: {
    marginBottom: Theme.spacing.md,
  },
  sectionTitle: {
    ...Theme.typography.headline,
    fontWeight: '600',
    marginBottom: Theme.spacing.md,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Theme.spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Theme.spacing.md,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    ...Theme.typography.body,
    fontWeight: '500',
  },
  settingSubtitle: {
    ...Theme.typography.footnote,
    marginTop: 2,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: Theme.spacing.xl,
  },
  version: {
    ...Theme.typography.footnote,
  },
});