import React, { useLayoutEffect, useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import PrimaryButton from '../components/PrimaryButton';
import { useNavigation, useRouter } from 'expo-router';

export default function BoxSearchScreen() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const navigation = useNavigation();

  useLayoutEffect(() => {
    navigation.setOptions({ headerBackVisible: false, headerLeft: () => null });
  }, [navigation]);
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Box Search</Text>
        <TextInput
          placeholder="Search box by ID (placeholder)"
          value={q}
          onChangeText={setQ}
          style={styles.input}
        />
        <View style={styles.footer}>
          <PrimaryButton variant="ghost" title="Back to Home" onPress={() => router.push('/home')} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FA' },
  content: { flex: 1, padding: 20, gap: 12, justifyContent: 'space-between' },
  title: { fontSize: 18, fontWeight: '700', color: '#11181C' },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E6E8EC',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  footer: { paddingTop: 12 },
});


