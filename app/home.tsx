import React, { useLayoutEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import PrimaryButton from '../components/PrimaryButton';
import BottomActionBar from '../components/BottomActionBar';
import { useNavigation, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function HomeScreen() {
  const router = useRouter();
  const navigation = useNavigation();

  useLayoutEffect(() => {
    navigation.setOptions({ headerBackVisible: false, headerLeft: () => null });
  }, [navigation]);

  return (
    <SafeAreaView edges={['top','left','right']} style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Box Indexing Demo</Text>
        <PrimaryButton title="Projects" onPress={() => router.push('/projects')} />
        <PrimaryButton variant="secondary" title="Box Search" onPress={() => router.push('/box-search')} />
      </View>
      <BottomActionBar
        secondaryTitle="Logout"
        secondaryOnPress={async () => { await AsyncStorage.removeItem('username'); router.replace('/'); }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FA', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 28 },
  content: { flex: 1, gap: 12 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 12, color: '#11181C' },
  footer: { paddingTop: 12, paddingBottom: 20 },
});


