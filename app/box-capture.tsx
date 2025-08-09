import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { View, Text, Image, FlatList, StyleSheet, TouchableOpacity, Modal, Pressable, Alert, useWindowDimensions } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter, useNavigation } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import PrimaryButton from '../components/PrimaryButton';
import BottomActionBar from '../components/BottomActionBar';
import { CameraView, useCameraPermissions } from 'expo-camera';

export default function BoxCaptureScreen() {
  const { id, projectId, projectName } = useLocalSearchParams<{ id: string; projectId?: string; projectName?: string }>();
  const router = useRouter();
  const navigation = useNavigation();
  type RecordPhoto = { uri: string; createdAt: number; createdBy: string };
  type Box = { id: string; photos: RecordPhoto[]; submitted: boolean; createdAt?: number; createdBy?: string };
  const [box, setBox] = useState<Box | null>(null);
  const [viewerUri, setViewerUri] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [flashVisible, setFlashVisible] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [replaceIndex, setReplaceIndex] = useState<number | null>(null);
  const { width } = useWindowDimensions();

  useEffect(() => {
    const loadBox = async () => {
      const key = projectId ? `boxes:${projectId}` : 'boxes';
      const stored = await AsyncStorage.getItem(key);
      const listRaw = stored ? (JSON.parse(stored) as any[]) : [];
      const current = listRaw.find((b) => b.id === id) ?? null;
      if (!current) {
        setBox(null);
        return;
      }
      // Migrate photos from string[] to RecordPhoto[] if needed
      let migrated: Box;
      if (current.photos && current.photos.length > 0 && typeof current.photos[0] === 'string') {
        const username = (await AsyncStorage.getItem('username')) || 'unknown';
        const photos: RecordPhoto[] = (current.photos as string[]).map((uri: string) => ({ uri, createdAt: Date.now(), createdBy: username }));
        migrated = { ...current, photos } as Box;
        // write back migration
        const idx = listRaw.findIndex((b) => b.id === id);
        listRaw[idx] = migrated;
        await AsyncStorage.setItem(key, JSON.stringify(listRaw));
      } else {
        migrated = current as Box;
      }
      setBox(migrated);
    };
    loadBox();
  }, [id]);

  const updateBox = async (updated: Box) => {
    const key = projectId ? `boxes:${projectId}` : 'boxes';
    const stored = await AsyncStorage.getItem(key);
    const list: Box[] = stored ? (JSON.parse(stored) as Box[]) : [];
    const idx = list.findIndex((b: Box) => b.id === id);
    list[idx] = updated;
    await AsyncStorage.setItem(key, JSON.stringify(list));
    setBox(updated);
  };

  const openCamera = async () => {
    if (!permission?.granted) {
      await requestPermission();
    }
    setCameraOpen(true);
  };

  const takePhoto = async () => {
    if (!box) return;
    const photo = await cameraRef.current?.takePictureAsync({ quality: 0.5, skipProcessing: true });
    if (photo?.uri) {
      const username = (await AsyncStorage.getItem('username')) || 'unknown';
      let updated: Box;
      if (replaceIndex !== null) {
        const newPhotos = box.photos.map((p, i) => (i === replaceIndex ? { uri: photo.uri, createdAt: Date.now(), createdBy: username } : p));
        updated = { ...box, photos: newPhotos };
        await updateBox(updated);
        setFlashVisible(true);
        setToast(`Record ${replaceIndex + 1} replaced`);
        setTimeout(() => setFlashVisible(false), 120);
        setTimeout(() => setToast(null), 900);
        setReplaceIndex(null);
        setTimeout(() => setCameraOpen(false), 150);
        return;
      } else {
        const newRecord: RecordPhoto = { uri: photo.uri, createdAt: Date.now(), createdBy: username };
        updated = { ...box, photos: [...box.photos, newRecord] };
        await updateBox(updated);
        setFlashVisible(true);
        const nextIndex = updated.photos.length;
        setToast(`Record ${nextIndex} photo taken`);
        setTimeout(() => setFlashVisible(false), 120);
        setTimeout(() => setToast(null), 1000);
      }
    }
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      title: id ?? '',
      headerRight: () => (
        <View style={styles.headerCounter}>
          <Text style={styles.headerCounterText}>{`Photos: ${box?.photos.length ?? 0}`}</Text>
        </View>
      ),
    });
  }, [navigation, id, box?.photos.length]);

  if (!box) return <Text>Loading...</Text>;

  return (
    <SafeAreaView edges={['left','right']} style={styles.container}>
      <View style={styles.content}>
        {box.submitted ? (
          <Text style={styles.locked}>Submitted - locked</Text>
        ) : (
          <PrimaryButton title="Open Camera" onPress={openCamera} />
        )}
        <FlatList
          contentContainerStyle={{ paddingTop: 12, paddingBottom: 8 }}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          numColumns={1}
          data={box.photos}
          keyExtractor={(_, idx) => idx.toString()}
          renderItem={({ item, index }) => (
            <TouchableOpacity
              activeOpacity={0.9}
              style={[styles.recordCard]}
              onPress={() => setViewerUri(item.uri)}
              onLongPress={() => {
                if (box.submitted) return;
                Alert.alert('Photo options', undefined, [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Replace',
                    onPress: async () => {
                      if (!permission?.granted) {
                        await requestPermission();
                      }
                      setReplaceIndex(index);
                      setCameraOpen(true);
                    },
                  },
                  {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                      if (!box) return;
                      const updated: Box = {
                        ...box,
                        photos: box.photos.filter((_, i) => i !== index),
                      };
                      await updateBox(updated);
                    },
                  },
                ]);
              }}
            >
              <View style={styles.recordContentRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.recordTitle}>{`RECORD ${index + 1}`}</Text>
                </View>
                <View style={styles.recordThumbWrap}>
                  <Image source={{ uri: item.uri }} style={styles.recordThumb} />
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      </View>
      <Modal visible={cameraOpen} animationType="slide" onRequestClose={() => setCameraOpen(false)}>
        <View style={styles.cameraRoot}>
          {permission?.granted ? (
            <CameraView ref={cameraRef} style={StyleSheet.absoluteFillObject} facing="back" />
          ) : (
            <View style={[styles.cameraRoot, { alignItems: 'center', justifyContent: 'center' }]}>
              <PrimaryButton title="Grant Camera Permission" onPress={requestPermission} />
            </View>
          )}
          {flashVisible && <View style={styles.flashOverlay} />}
          {toast && (
            <View style={styles.toast}>
              <Text style={styles.toastText}>{toast}</Text>
            </View>
          )}
          <View style={styles.cameraControls}>
            <PrimaryButton variant="ghost" fullWidth={false} title="Close" onPress={() => setCameraOpen(false)} />
            <TouchableOpacity onPress={takePhoto} style={styles.shutter} accessibilityRole="button" />
            <View style={{ width: 80 }} />
          </View>
        </View>
      </Modal>
      <Modal visible={!!viewerUri} transparent animationType="fade" onRequestClose={() => setViewerUri(null)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setViewerUri(null)}>
          {viewerUri ? (
            <Image source={{ uri: viewerUri }} style={styles.modalImage} resizeMode="contain" />
          ) : null}
        </Pressable>
      </Modal>
      <BottomActionBar
        primaryTitle={box.submitted ? 'Unlock Box' : 'Submit Box'}
        primaryOnPress={() =>
          updateBox({ ...box, submitted: !box.submitted })
        }
        secondaryTitle="Back to List"
        secondaryOnPress={() =>
          router.push({ pathname: '/box-list', params: { projectId, projectName } })
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FA', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 28 },
  content: { flex: 1 },
  title: { fontSize: 16, fontWeight: '700', color: '#11181C' },
  subtitle: { marginTop: 4, marginBottom: 10, color: '#57606A' },
  locked: { color: 'green', marginBottom: 10 },
  recordCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E6E8EC',
    padding: 12,
  },
  recordContentRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  recordTitle: { fontSize: 16, fontWeight: '700', color: '#11181C' },
  recordThumbWrap: {
    width: 68,
    height: 68,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E6E8EC',
  },
  recordThumb: { width: '100%', height: '100%' },
  footer: { paddingTop: 12, paddingBottom: 20 },
  cameraRoot: { flex: 1, backgroundColor: '#000' },
  cameraControls: {
    position: 'absolute',
    bottom: 28,
    width: '100%',
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  shutter: {
    width: 72,
    height: 72,
    borderRadius: 999,
    borderWidth: 6,
    borderColor: '#fff',
    backgroundColor: 'rgba(255,255,255,0.2)'
  },
  flashOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#fff',
    opacity: 0.8,
  },
  toast: {
    position: 'absolute',
    top: 50,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  toastText: { color: '#fff', fontWeight: '700' },
  headerCounter: {
    backgroundColor: '#EAF2FF',
    borderColor: '#BFD4FF',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginRight: 8,
  },
  headerCounterText: { color: '#2F80ED', fontWeight: '600', fontSize: 12 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalImage: { width: '100%', height: '100%' },
});
