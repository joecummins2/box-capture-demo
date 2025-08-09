import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import PrimaryButton from '../components/PrimaryButton';

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const router = useRouter();

  const handleLogin = async () => {
    if (!username.trim()) return;
    await AsyncStorage.setItem('username', username);
    router.push('/home');
  };

  return (
    <SafeAreaView edges={['left','right']} style={styles.container}>
      <View style={styles.inner}>
        <Text style={styles.title}>Box Indexing Demo</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your name"
          value={username}
          onChangeText={setUsername}
        />
        <PrimaryButton title="Login" onPress={handleLogin} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FA' },
  inner: { flex: 1, justifyContent: 'center', padding: 20, gap: 12 },
  title: { fontSize: 22, fontWeight: '800', color: '#11181C' },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E6E8EC',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
});
