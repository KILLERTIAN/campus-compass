import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View
} from 'react-native';
import { Colors } from '../../constants/Colors';
import { geminiAIService } from '../../services/GeminiAIService';
import { locationService } from '../../services/LocationService';
import { voiceService } from '../../services/VoiceService';

const { width, height } = Dimensions.get('window');

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  isVoice?: boolean;
}

interface QuickAction {
  id: string;
  title: string;
  icon: string;
  query: string;
  color: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  { id: '1', title: 'Find Library', icon: 'library', query: 'Where is the Central Library?', color: '#007AFF' },
  { id: '2', title: 'CSE Dept', icon: 'desktop', query: 'How do I get to CSE Department?', color: '#30D158' },
  { id: '3', title: 'Find Food', icon: 'restaurant', query: 'Where can I find food on campus?', color: '#FF9500' },
  { id: '4', title: 'Parking', icon: 'car', query: 'Show me parking areas', color: '#FF3B30' },
  { id: '5', title: 'Accessible Routes', icon: 'accessibility', query: 'Show me accessible routes', color: '#AF52DE' },
  { id: '6', title: 'Sports Complex', icon: 'fitness', query: 'Directions to Sports Complex', color: '#5AC8FA' },
];

export default function AIAgentScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';

  // Chat State
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  // Voice State
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isCallActive, setIsCallActive] = useState(false);
  const [callDuration, setCallDuration] = useState(0);

  // Animation
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const voiceButtonScale = useRef(new Animated.Value(1)).current;

  // Refs
  const flatListRef = useRef<FlatList>(null);
  const callIntervalRef = useRef<any>(null);

  useEffect(() => {
    initializeAI();
    loadSuggestions();

    return () => {
      if (callIntervalRef.current) {
        clearInterval(callIntervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isListening) {
      startPulseAnimation();
    } else {
      stopPulseAnimation();
    }
  }, [isListening]);

  const initializeAI = () => {
    const welcomeMessage: Message = {
      id: Date.now().toString(),
      text: "Hi! I'm SmartPath AI, your campus navigation assistant. I can help you find rooms, get directions, and navigate IIT Delhi campus. How can I assist you today?",
      isUser: false,
      timestamp: new Date(),
    };
    setMessages([welcomeMessage]);
  };

  const loadSuggestions = async () => {
    try {
      const uLoc = await locationService.getCurrentLocation();
      const contextualSuggestions = uLoc
        ? geminiAIService.getContextualSuggestions(uLoc)
        : geminiAIService.getQuickSuggestions();
      setSuggestions(contextualSuggestions);
    } catch (error) {
      setSuggestions(geminiAIService.getQuickSuggestions());
    }
  };

  const startPulseAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const stopPulseAnimation = () => {
    pulseAnim.stopAnimation();
    Animated.timing(pulseAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const sendMessage = async (text: string, isVoice = false) => {
    if (!text.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: text.trim(),
      isUser: true,
      timestamp: new Date(),
      isVoice,
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const userLocation = await locationService.getCurrentLocation();
      const context = {
        userLocation,
        isVoiceMode: isVoice,
        timestamp: new Date().toISOString(),
      };

      const response = isVoice
        ? await geminiAIService.generateVoiceResponse(text, context)
        : await geminiAIService.generateResponse(text, context);

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: response,
        isUser: false,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiMessage]);

      // Speak response if in voice mode
      if (isVoice || isCallActive) {
        voiceService.speak(response);
      }

      // Check if response contains navigation intent
      const intent = geminiAIService.extractLocationIntent(text);
      if (intent.intent === 'navigate' && intent.locations.length > 0) {
        setTimeout(() => {
          Alert.alert(
            'Start Navigation?',
            `Would you like to start navigation to ${intent.locations[0]}?`,
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Navigate',
                onPress: () => {
                  router.push({
                    pathname: '/(tabs)',
                    params: { destination: intent.locations[0] }
                  });
                }
              },
            ]
          );
        }, 1000);
      }

    } catch (error) {
      console.error('Error getting AI response:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "I'm having trouble connecting right now. Please try again or use the quick actions below.",
        isUser: false,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAction = (action: QuickAction) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    sendMessage(action.query);
  };

  const startVoiceInput = async () => {
    try {
      setIsListening(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

      // Animate voice button
      Animated.sequence([
        Animated.timing(voiceButtonScale, {
          toValue: 0.9,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(voiceButtonScale, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start();

      await voiceService.startListening();

      // Simulate voice recognition (in real app, you'd use actual speech recognition)
      setTimeout(() => {
        setIsListening(false);
        // For demo, we'll use a sample voice input
        const sampleVoiceInput = "Where is the computer science department?";
        sendMessage(sampleVoiceInput, true);
      }, 3000);

    } catch (error) {
      console.error('Error starting voice input:', error);
      setIsListening(false);
      Alert.alert('Voice Error', 'Unable to start voice recognition. Please try again.');
    }
  };

  const startAICall = () => {
    setIsCallActive(true);
    setCallDuration(0);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    voiceService.speak("Hello! I'm SmartPath AI. How can I help you navigate the campus today?");

    callIntervalRef.current = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);
  };

  const endAICall = () => {
    setIsCallActive(false);
    setCallDuration(0);
    voiceService.stopSpeaking();

    if (callIntervalRef.current) {
      clearInterval(callIntervalRef.current);
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const formatCallDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View style={[
      styles.messageContainer,
      item.isUser ? styles.userMessage : styles.aiMessage
    ]}>
      {!item.isUser && (
        <View style={styles.aiAvatar}>
          <Ionicons name="sparkles" size={16} color={colors.primary} />
        </View>
      )}

      <View style={[
        styles.messageBubble,
        item.isUser ? styles.userBubble : styles.aiBubble,
        { backgroundColor: item.isUser ? colors.primary : colors.systemGray6 }
      ]}>
        <Text style={[
          styles.messageText,
          { color: item.isUser ? 'white' : colors.label }
        ]}>
          {item.text}
        </Text>

        {item.isVoice && (
          <View style={styles.voiceIndicator}>
            <Ionicons name="mic" size={12} color={item.isUser ? 'white' : colors.systemGray} />
          </View>
        )}
      </View>

      <Text style={[styles.timestamp, { color: colors.systemGray }]}>
        {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </Text>
    </View>
  );

  const renderSuggestion = (suggestion: string, index: number) => (
    <TouchableOpacity
      key={index}
      style={[styles.suggestionChip, { backgroundColor: colors.systemGray6 }]}
      onPress={() => sendMessage(suggestion)}
    >
      <Text style={[styles.suggestionText, { color: colors.label }]}>
        {suggestion}
      </Text>
    </TouchableOpacity>
  );

  if (isCallActive) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.systemBackground }]}>
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

        {/* Call Interface */}
        <View style={styles.callContainer}>
          <View style={styles.callHeader}>
            <Text style={[styles.callTitle, { color: colors.label }]}>
              SmartPath AI Call
            </Text>
            <Text style={[styles.callDuration, { color: colors.systemGray }]}>
              {formatCallDuration(callDuration)}
            </Text>
          </View>

          <View style={styles.callAvatar}>
            <View style={[styles.aiCallIcon, { backgroundColor: colors.primary }]}>
              <Ionicons name="sparkles" size={48} color="white" />
            </View>
            <Text style={[styles.callLabel, { color: colors.label }]}>
              SmartPath AI
            </Text>
            <Text style={[styles.callStatus, { color: colors.systemGray }]}>
              Listening...
            </Text>
          </View>

          <View style={styles.callControls}>
            <TouchableOpacity
              style={[styles.callButton, styles.muteButton, { backgroundColor: colors.systemGray5 }]}
              onPress={() => {
                // Toggle mute
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
            >
              <Ionicons name="mic-off" size={24} color={colors.systemGray} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.callButton, styles.endCallButton]}
              onPress={endAICall}
            >
              <Ionicons name="call" size={24} color="white" />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.callButton, styles.speakerButton, { backgroundColor: colors.systemGray5 }]}
              onPress={() => {
                // Toggle speaker
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
            >
              <Ionicons name="volume-high" size={24} color={colors.systemGray} />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.systemBackground }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      {/* Header */}
      <BlurView intensity={100} tint={isDark ? "dark" : "light"} style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <View style={[styles.aiHeaderIcon, { backgroundColor: colors.primary }]}>
              <Ionicons name="sparkles" size={20} color="white" />
            </View>
            <View>
              <Text style={[styles.headerTitle, { color: colors.label }]}>
                SmartPath AI
              </Text>
              <Text style={[styles.headerSubtitle, { color: colors.systemGray }]}>
                Campus Navigation Assistant
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.callButton, { backgroundColor: colors.primary }]}
            onPress={startAICall}
          >
            <Ionicons name="call" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </BlurView>

      {/* Quick Actions */}
      {messages.length <= 1 && (
        <View style={styles.quickActionsContainer}>
          <Text style={[styles.quickActionsTitle, { color: colors.label }]}>
            Quick Actions
          </Text>
          <View style={styles.quickActionsGrid}>
            {QUICK_ACTIONS.map((action) => (
              <TouchableOpacity
                key={action.id}
                style={[styles.quickActionCard, { backgroundColor: colors.systemGray6 }]}
                onPress={() => handleQuickAction(action)}
              >
                <View style={[styles.quickActionIcon, { backgroundColor: action.color }]}>
                  <Ionicons name={action.icon as any} size={20} color="white" />
                </View>
                <Text style={[styles.quickActionTitle, { color: colors.label }]}>
                  {action.title}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        style={styles.messagesList}
        contentContainerStyle={styles.messagesContent}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
        showsVerticalScrollIndicator={false}
      />

      {/* Loading Indicator */}
      {isLoading && (
        <View style={styles.loadingContainer}>
          <View style={[styles.loadingBubble, { backgroundColor: colors.systemGray6 }]}>
            <View style={styles.typingIndicator}>
              <View style={[styles.typingDot, { backgroundColor: colors.systemGray }]} />
              <View style={[styles.typingDot, { backgroundColor: colors.systemGray }]} />
              <View style={[styles.typingDot, { backgroundColor: colors.systemGray }]} />
            </View>
          </View>
        </View>
      )}

      {/* Suggestions */}
      {suggestions.length > 0 && messages.length <= 1 && (
        <View style={styles.suggestionsContainer}>
          <Text style={[styles.suggestionsTitle, { color: colors.systemGray }]}>
            Try asking:
          </Text>
          <View style={styles.suggestionsRow}>
            {suggestions.slice(0, 3).map(renderSuggestion)}
          </View>
        </View>
      )}

      {/* Input Area */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.inputContainer}
      >
        <BlurView intensity={100} tint={isDark ? "dark" : "light"} style={styles.inputBlur}>
          <View style={styles.inputRow}>
            <View style={[styles.textInputContainer, { backgroundColor: colors.systemGray6 }]}>
              <TextInput
                style={[styles.textInput, { color: colors.label }]}
                placeholder="Ask about campus locations..."
                placeholderTextColor={colors.systemGray}
                value={inputText}
                onChangeText={setInputText}
                multiline
                maxLength={500}
                onSubmitEditing={() => sendMessage(inputText)}
                blurOnSubmit={false}
              />

              <TouchableOpacity
                style={styles.sendButton}
                onPress={() => sendMessage(inputText)}
                disabled={!inputText.trim() || isLoading}
              >
                <Ionicons
                  name="send"
                  size={20}
                  color={inputText.trim() && !isLoading ? colors.primary : colors.systemGray}
                />
              </TouchableOpacity>
            </View>

            <Animated.View style={{ transform: [{ scale: voiceButtonScale }] }}>
              <TouchableOpacity
                style={[
                  styles.voiceButton,
                  { backgroundColor: isListening ? colors.systemRed : colors.primary }
                ]}
                onPress={startVoiceInput}
                disabled={isLoading}
              >
                <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                  <Ionicons
                    name={isListening ? "stop" : "mic"}
                    size={20}
                    color="white"
                  />
                </Animated.View>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </BlurView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  // Header Styles
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  aiHeaderIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 12,
    fontWeight: '500',
  },

  // Quick Actions
  quickActionsContainer: {
    padding: 16,
  },
  quickActionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  quickActionCard: {
    flex: 1,
    minWidth: '30%',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    gap: 8,
  },
  quickActionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionTitle: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },

  // Messages
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    paddingBottom: 100,
  },
  messageContainer: {
    marginBottom: 16,
    alignItems: 'flex-end',
  },
  userMessage: {
    alignItems: 'flex-end',
  },
  aiMessage: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 8,
  },
  aiAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 16,
    position: 'relative',
  },
  userBubble: {
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  voiceIndicator: {
    position: 'absolute',
    bottom: 4,
    right: 8,
  },
  timestamp: {
    fontSize: 11,
    marginTop: 4,
    marginHorizontal: 8,
  },

  // Loading
  loadingContainer: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  loadingBubble: {
    alignSelf: 'flex-start',
    padding: 12,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    marginLeft: 36,
  },
  typingIndicator: {
    flexDirection: 'row',
    gap: 4,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  // Suggestions
  suggestionsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  suggestionsTitle: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 8,
  },
  suggestionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  suggestionChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  suggestionText: {
    fontSize: 12,
    fontWeight: '500',
  },

  // Input
  inputContainer: {
    position: 'absolute',
    bottom: 90,
    left: 0,
    right: 0,
  },
  inputBlur: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 20,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  textInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    minHeight: 40,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    maxHeight: 100,
    paddingVertical: 4,
  },
  sendButton: {
    padding: 4,
    marginLeft: 8,
  },
  voiceButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Call Interface
  callContainer: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 40,
  },
  callHeader: {
    alignItems: 'center',
    paddingTop: 20,
  },
  callTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  callDuration: {
    fontSize: 16,
    marginTop: 4,
  },
  callAvatar: {
    alignItems: 'center',
    gap: 16,
  },
  aiCallIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callLabel: {
    fontSize: 24,
    fontWeight: '700',
  },
  callStatus: {
    fontSize: 16,
  },
  callControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 40,
    paddingBottom: 40,
  },
  callButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  muteButton: {
    // Styles handled by backgroundColor prop
  },
  endCallButton: {
    backgroundColor: '#FF3B30',
  },
  speakerButton: {
    // Styles handled by backgroundColor prop
  },
});