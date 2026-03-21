import React, {useState, useEffect} from 'react';
import {
  StatusBar,
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import notifee, {
  AuthorizationStatus,
  TimestampTrigger,
  TriggerType,
} from '@notifee/react-native';

const PRESETS = [
  {
    label: 'Короткий (30)',
    text: 'Lorem ipsum dolor sit amet.',
  },
  {
    label: 'Средний (80)',
    text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt.',
  },
  {
    label: 'Длинный (150)',
    text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation.',
  },
  {
    label: 'Очень длинный (250)',
    text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit.',
  },
];

function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent() {
  const insets = useSafeAreaInsets();
  const [title, setTitle] = useState('Push Test');
  const [body, setBody] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [delay, setDelay] = useState('3');
  const [permissionGranted, setPermissionGranted] = useState(false);

  useEffect(() => {
    requestPermission();
  }, []);

  async function requestPermission() {
    const settings = await notifee.requestPermission();
    if (settings.authorizationStatus >= AuthorizationStatus.AUTHORIZED) {
      setPermissionGranted(true);
    } else {
      Alert.alert(
        'Разрешение не получено',
        'Включите уведомления в настройках',
      );
    }
  }

  async function sendNotification() {
    if (!body.trim()) {
      Alert.alert('Ошибка', 'Введите текст уведомления');
      return;
    }

    const channelId = await notifee.createChannel({
      id: 'test',
      name: 'Test Channel',
    });

    const notification = {
      title: title || undefined,
      subtitle: subtitle || undefined,
      body: body,
      android: {channelId},
      ios: {
        sound: 'default',
      },
    };

    const delaySec = parseInt(delay, 10) || 0;

    if (delaySec > 0) {
      const trigger: TimestampTrigger = {
        type: TriggerType.TIMESTAMP,
        timestamp: Date.now() + delaySec * 1000,
      };
      await notifee.createTriggerNotification(notification, trigger);
    } else {
      await notifee.displayNotification(notification);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[
          styles.container,
          {paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16},
        ]}>
        <Text style={styles.header}>Push Notification Tester</Text>

        {!permissionGranted && (
          <TouchableOpacity
            style={styles.warningBanner}
            onPress={requestPermission}>
            <Text style={styles.warningText}>
              Уведомления не разрешены. Нажмите для повторного запроса.
            </Text>
          </TouchableOpacity>
        )}

        <Text style={styles.label}>
          Title ({title.length} символов)
        </Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="Заголовок уведомления"
          placeholderTextColor="#999"
        />

        <Text style={styles.label}>
          Subtitle ({subtitle.length} символов)
        </Text>
        <TextInput
          style={styles.input}
          value={subtitle}
          onChangeText={setSubtitle}
          placeholder="Подзаголовок (iOS)"
          placeholderTextColor="#999"
        />

        <Text style={styles.label}>
          Body ({body.length} символов)
        </Text>
        <TextInput
          style={[styles.input, styles.bodyInput]}
          value={body}
          onChangeText={setBody}
          placeholder="Текст уведомления"
          placeholderTextColor="#999"
          multiline
          textAlignVertical="top"
        />

        <Text style={styles.label}>Задержка (сек)</Text>
        <TextInput
          style={[styles.input, styles.delayInput]}
          value={delay}
          onChangeText={setDelay}
          placeholder="0"
          placeholderTextColor="#999"
          keyboardType="number-pad"
        />

        <TouchableOpacity
          style={[styles.sendButton, !body.trim() && styles.sendButtonDisabled]}
          onPress={sendNotification}>
          <Text style={styles.sendButtonText}>
            {parseInt(delay, 10) > 0
              ? `Отправить через ${delay} сек`
              : 'Отправить уведомление'}
          </Text>
        </TouchableOpacity>

        <Text style={styles.presetsHeader}>Пресеты:</Text>
        {PRESETS.map((preset, index) => (
          <TouchableOpacity
            key={index}
            style={styles.presetButton}
            onPress={() => setBody(preset.text)}>
            <Text style={styles.presetLabel}>{preset.label}</Text>
            <Text style={styles.presetPreview} numberOfLines={1}>
              {preset.text}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 16,
    backgroundColor: '#f5f5f5',
    flexGrow: 1,
  },
  header: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 24,
    color: '#333',
  },
  warningBanner: {
    backgroundColor: '#fff3cd',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#ffc107',
  },
  warningText: {
    color: '#856404',
    textAlign: 'center',
    fontSize: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#333',
  },
  bodyInput: {
    minHeight: 100,
    maxHeight: 180,
  },
  delayInput: {
    width: 80,
  },
  sendButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    borderRadius: 10,
    marginTop: 20,
    alignItems: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
  presetsHeader: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 28,
    marginBottom: 8,
    color: '#555',
  },
  presetButton: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  presetLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
    marginBottom: 4,
  },
  presetPreview: {
    fontSize: 13,
    color: '#888',
  },
});

export default App;
