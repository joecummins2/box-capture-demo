import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import PrimaryButton from '../components/PrimaryButton';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';

export default function NewBoxScreen() {
  const router = useRouter();
  const { projectId, projectName } = useLocalSearchParams<{ projectId?: string; projectName?: string }>();
  const [boxId, setBoxId] = useState('');
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);

  const onCreate = useCallback(async () => {
    const id = boxId.trim();
    if (!id) return;
    const key = projectId ? `boxes:${projectId}` : 'boxes';
    const stored = await AsyncStorage.getItem(key);
    const list: Array<{ id: string; photos: string[]; submitted: boolean }> = stored ? JSON.parse(stored) : [];
    if (list.some(b => b.id === id)) {
      // replace existing pending if matches? Keep simple: just navigate to capture for existing
      router.push({ pathname: '/box-capture', params: { id, projectId, projectName } });
      return;
    }
    const username = (await AsyncStorage.getItem('username')) || 'unknown';
    const newBox = { id, photos: [], submitted: false, createdAt: Date.now(), createdBy: username } as any;
    const updated = [...list, newBox];
    await AsyncStorage.setItem(key, JSON.stringify(updated));
    router.push({ pathname: '/box-capture', params: { id, projectId, projectName } });
  }, [boxId, router]);

  const handleScanned = useCallback(({ data }: { type: string; data: string }) => {
    setScanning(false);
    setBoxId(data);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.select({ ios: 'padding', android: undefined })} style={styles.content}>
        <Text style={styles.title}>Enter or scan a Box ID</Text>
        {scanning ? (
          permission?.granted ? (
            <View style={styles.scannerContainer}>
              <CameraView
                style={StyleSheet.absoluteFillObject}
                facing="back"
                barcodeScannerSettings={{ barcodeTypes: ['qr', 'ean13', 'code128', 'code39', 'upc_a'] }}
                onBarcodeScanned={handleScanned}
              />
            </View>
          ) : (
            <PrimaryButton title="Grant Camera Permission" onPress={requestPermission} />
          )
        ) : null}
        <TextInput
          placeholder="Box ID"
          value={boxId}
          onChangeText={setBoxId}
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.input}
        />
        <View style={styles.actions}>
          <PrimaryButton title="Create" onPress={onCreate} disabled={!boxId.trim()} />
          <PrimaryButton
            variant="secondary"
            title={scanning ? 'Stop Scanning' : 'Scan Barcode'}
            onPress={async () => {
              if (!permission?.granted) {
                await requestPermission();
              }
              setScanning(prev => !prev);
            }}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FA' },
  content: { flex: 1, padding: 20, gap: 16 },
  title: { fontSize: 18, fontWeight: '700', color: '#11181C' },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6E8EC',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  scannerContainer: {
    height: 220,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  actions: {
    marginTop: 'auto',
    gap: 12,
  },
});


