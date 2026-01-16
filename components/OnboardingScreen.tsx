import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { Colors } from '../constants/Colors';
import { Theme } from '../constants/Theme';
import { useColorScheme } from '../hooks/use-color-scheme';
import { Button } from './ui/Button';
import { Card } from './ui/Card';

// Removed unused width and height dimensions to fix lint warning
// const { width, height } = Dimensions.get('window');

interface OnboardingScreenProps {
  onComplete: () => void;
}

const onboardingSteps = [
  {
    title: 'Welcome to Smartpath',
    subtitle: 'AI-Powered Indoor Navigation',
    description: 'Navigate IIT Delhi campus buildings with voice commands and accessibility-first routing.',
    icon: '🧭',
  },
  {
    title: 'Voice Navigation',
    subtitle: 'Just Say Where You Want to Go',
    description: 'Say "Hey Campus Compass, find me Room 402 in Admin Block" and we\'ll guide you there.',
    icon: '🎤',
  },
  {
    title: 'Accessibility First',
    subtitle: 'Routes for Everyone',
    description: 'Toggle accessibility mode to find routes that avoid stairs and use elevators.',
    icon: '♿',
  },
  {
    title: 'Real-Time Updates',
    subtitle: 'Crowdsourced Information',
    description: 'Get live updates about broken elevators, construction, and other obstacles.',
    icon: '📍',
  },
];

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onComplete();
    }
  };

  const handleSkip = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onComplete();
  };

  const currentStepData = onboardingSteps[currentStep];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.systemBackground }]}>
      <BlurView
        intensity={100}
        tint={colorScheme === 'dark' ? 'dark' : 'light'}
        style={StyleSheet.absoluteFill}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Progress Indicator */}
        <View style={styles.progressContainer}>
          {onboardingSteps.map((_, index) => (
            <View
              key={index}
              style={[
                styles.progressDot,
                {
                  backgroundColor: index <= currentStep ? colors.primary : colors.systemGray4,
                },
              ]}
            />
          ))}
        </View>

        {/* Main Content */}
        <View style={styles.contentContainer}>
          <Text style={styles.icon}>{currentStepData.icon}</Text>

          <Text style={[styles.title, { color: colors.label, ...Theme.typography.largeTitle }]}>
            {currentStepData.title}
          </Text>

          <Text style={[styles.subtitle, { color: colors.primary, ...Theme.typography.title3 }]}>
            {currentStepData.subtitle}
          </Text>

          <Text style={[styles.description, { color: colors.secondaryLabel, ...Theme.typography.body }]}>
            {currentStepData.description}
          </Text>
        </View>

        {/* Feature Cards */}
        <View style={styles.featuresContainer}>
          {currentStep === 0 && (
            <>
              <Card variant="glass" style={styles.featureCard}>
                <Text style={[styles.featureTitle, { color: colors.label, ...Theme.typography.headline }]}>
                  🗺️ Floor Plans
                </Text>
                <Text style={[styles.featureDescription, { color: colors.secondaryLabel, ...Theme.typography.callout }]}>
                  High-resolution indoor maps with floor switching
                </Text>
              </Card>

              <Card variant="glass" style={styles.featureCard}>
                <Text style={[styles.featureTitle, { color: colors.label, ...Theme.typography.headline }]}>
                  🤖 AI Assistant
                </Text>
                <Text style={[styles.featureDescription, { color: colors.secondaryLabel, ...Theme.typography.callout }]}>
                  Gemini-powered natural language understanding
                </Text>
              </Card>
            </>
          )}

          {currentStep === 1 && (
            <Card variant="glass" style={styles.demoCard}>
              <Text style={[styles.demoTitle, { color: colors.label, ...Theme.typography.headline }]}>
                Try saying:
              </Text>
              <View style={styles.demoCommands}>
                <Text style={[styles.demoCommand, { color: colors.primary, ...Theme.typography.callout }]}>
                  &quot;Navigate to Room 402&quot;
                </Text>
                <Text style={[styles.demoCommand, { color: colors.primary, ...Theme.typography.callout }]}>
                  &quot;Find the nearest restroom&quot;
                </Text>
                <Text style={[styles.demoCommand, { color: colors.primary, ...Theme.typography.callout }]}>
                  &quot;Accessible route to library&quot;
                </Text>
              </View>
            </Card>
          )}

          {currentStep === 2 && (
            <Card variant="glass" style={styles.accessibilityCard}>
              <Text style={[styles.accessibilityTitle, { color: colors.accent, ...Theme.typography.headline }]}>
                Accessibility Features
              </Text>
              <View style={styles.accessibilityFeatures}>
                <Text style={[styles.accessibilityFeature, { color: colors.label, ...Theme.typography.callout }]}>
                  ✓ Elevator-only routes
                </Text>
                <Text style={[styles.accessibilityFeature, { color: colors.label, ...Theme.typography.callout }]}>
                  ✓ Ramp detection
                </Text>
                <Text style={[styles.accessibilityFeature, { color: colors.label, ...Theme.typography.callout }]}>
                  ✓ Voice guidance
                </Text>
                <Text style={[styles.accessibilityFeature, { color: colors.label, ...Theme.typography.callout }]}>
                  ✓ Wide door paths
                </Text>
              </View>
            </Card>
          )}
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <View style={[styles.bottomActions, { backgroundColor: colors.systemBackground }]}>
        <Button
          title="Skip"
          variant="tertiary"
          onPress={handleSkip}
          style={styles.skipButton}
        />

        <Button
          title={currentStep === onboardingSteps.length - 1 ? "Get Started" : "Next"}
          variant="primary"
          onPress={handleNext}
          style={styles.nextButton}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Theme.spacing.lg,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Theme.spacing.xxl,
    marginBottom: Theme.spacing.xl,
    gap: Theme.spacing.sm,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  contentContainer: {
    alignItems: 'center',
    marginBottom: Theme.spacing.xl,
  },
  icon: {
    fontSize: 80,
    marginBottom: Theme.spacing.lg,
  },
  title: {
    textAlign: 'center',
    marginBottom: Theme.spacing.sm,
    fontWeight: '700',
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: Theme.spacing.md,
    fontWeight: '600',
  },
  description: {
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: Theme.spacing.md,
  },
  featuresContainer: {
    gap: Theme.spacing.md,
    marginBottom: Theme.spacing.xl,
  },
  featureCard: {
    alignItems: 'center',
  },
  featureTitle: {
    marginBottom: Theme.spacing.xs,
    fontWeight: '600',
  },
  featureDescription: {
    textAlign: 'center',
  },
  demoCard: {
    alignItems: 'center',
  },
  demoTitle: {
    marginBottom: Theme.spacing.md,
    fontWeight: '600',
  },
  demoCommands: {
    gap: Theme.spacing.sm,
  },
  demoCommand: {
    textAlign: 'center',
    fontStyle: 'italic',
    fontWeight: '500',
  },
  accessibilityCard: {
    alignItems: 'center',
  },
  accessibilityTitle: {
    marginBottom: Theme.spacing.md,
    fontWeight: '600',
  },
  accessibilityFeatures: {
    gap: Theme.spacing.sm,
  },
  accessibilityFeature: {
    textAlign: 'center',
  },
  bottomActions: {
    flexDirection: 'row',
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.lg,
    gap: Theme.spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(0, 0, 0, 0.1)',
  },
  skipButton: {
    flex: 1,
  },
  nextButton: {
    flex: 2,
  },
});