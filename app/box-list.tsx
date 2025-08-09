import React, { useState, useCallback, useLayoutEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useNavigation, useLocalSearchParams } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import PrimaryButton from '../components/PrimaryButton';
import BottomActionBar from '../components/BottomActionBar';
import { Ionicons } from '@expo/vector-icons';

export default function BoxListScreen() {
  type Box = { id: string; photos: string[]; submitted: boolean; createdAt?: number; createdBy?: string };
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [view, setView] = useState<'pending' | 'submitted'>('pending');
  const router = useRouter();
  const navigation = useNavigation();
  const { projectId, projectName } = useLocalSearchParams<{ projectId?: string; projectName?: string }>();

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        const key = projectId ? `boxes:${projectId}` : 'boxes';
        const stored = await AsyncStorage.getItem(key);
        setBoxes(stored ? JSON.parse(stored) : []);
      };
      loadData();
    }, [])
  );

  const handleAddNewBox = useCallback(async () => {
    const newBox: Box = { id: Date.now().toString(), photos: [], submitted: false };
    const updated = [...boxes, newBox];
    setBoxes(updated);
    const key = projectId ? `boxes:${projectId}` : 'boxes';
    await AsyncStorage.setItem(key, JSON.stringify(updated));
  }, [boxes]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: undefined,
      headerBackVisible: false,
      headerLeft: () => null,
      title: projectName ? `${projectName}` : 'Boxes',
    });
  }, [navigation, projectName]);

  const filtered = boxes.filter(b => b.submitted === (view === 'submitted'));
  const pendingCount = boxes.filter(b => !b.submitted).length;
  const submittedCount = boxes.length - pendingCount;

  

  return (
    <SafeAreaView edges={['left', 'right']} style={styles.container}> 
      <Text style={styles.pageTitle}>Boxes</Text>
      <View style={styles.tabRow}>
        <PrimaryButton
          title={`Pending (${pendingCount})`}
          onPress={() => setView('pending')}
          variant={view === 'pending' ? 'primary' : 'secondary'}
          fullWidth={false}
          style={{ flex: 1 }}
        />
        <PrimaryButton
          title={`Submitted (${submittedCount})`}
          onPress={() => setView('submitted')}
          variant={view === 'submitted' ? 'primary' : 'secondary'}
          fullWidth={false}
          style={{ flex: 1 }}
        />
      </View>
      <FlatList
        style={styles.list}
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingTop: 4, paddingBottom: 8 }}
        ListEmptyComponent={() => (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>{view === 'pending' ? 'No pending boxes' : 'No submitted boxes'}</Text>
            <Text style={styles.emptySubtitle}>
              {view === 'pending'
                ? 'Create a new box to start capturing photos.'
                : 'Submit a box to see it here.'}
            </Text>
            <PrimaryButton
              title="New Box"
              onPress={() => router.push({ pathname: '/box-new', params: { projectId, projectName } })}
              fullWidth={false}
              style={{ alignSelf: 'center', marginTop: 8 }}
            />
          </View>
        )}
        renderItem={({ item }) => {
          const isSubmitted = item.submitted;
          return (
            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.85}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={[styles.box, isSubmitted ? styles.boxSubmitted : styles.boxPending]}
              onPress={() => router.push({ pathname: '/box-capture', params: { id: item.id, projectId, projectName } })}
            >
              <View style={styles.boxHeaderRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={styles.typePill}><Text style={styles.typePillText}>BOX</Text></View>
                  <Text style={styles.boxId}>{item.id}</Text>
                </View>
                <View style={styles.boxHeaderRight}>
                  <View style={[styles.statusPill, isSubmitted ? styles.pillSubmitted : styles.pillPending]}>
                    <Text style={[styles.pillText, isSubmitted ? styles.pillTextSubmitted : styles.pillTextPending]}>
                      {isSubmitted ? 'Submitted' : 'Pending'}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#9AA0A6" />
                </View>
              </View>
              <Text style={styles.boxMeta}>Records: {item.photos.length}</Text>
            </TouchableOpacity>
          );
        }}
      />
      <BottomActionBar
        primaryTitle="New Box"
        primaryOnPress={() => router.push({ pathname: '/box-new', params: { projectId, projectName } })}
        secondaryTitle="Back to Projects"
        secondaryOnPress={() => router.push('/projects')}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FA', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 28 },
  list: { flex: 1 },
  pageTitle: { fontSize: 18, fontWeight: '700', color: '#11181C', marginBottom: 12 },
  tabRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    paddingHorizontal: 12,
  },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: '#11181C' },
  emptySubtitle: { marginTop: 6, color: '#57606A', textAlign: 'center' },
  box: {
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6E8EC',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  boxPending: {
    borderColor: '#D6E4FF',
  },
  boxSubmitted: {
    backgroundColor: '#F0FFF4',
    borderColor: '#C6F6D5',
  },
  boxId: { fontSize: 16, fontWeight: '600', color: '#11181C' },
  boxMeta: { marginTop: 4, color: '#57606A' },
  boxHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  boxHeaderRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  pillPending: { backgroundColor: '#EAF2FF', borderColor: '#BFD4FF' },
  pillSubmitted: { backgroundColor: '#DCFCE7', borderColor: '#86EFAC' },
  pillText: { fontSize: 12, fontWeight: '600' },
  pillTextPending: { color: '#2F80ED' },
  pillTextSubmitted: { color: '#0F9D58' },
  typePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#F4F5F7',
    borderWidth: 1,
    borderColor: '#E6E8EC',
  },
  typePillText: { fontSize: 12, fontWeight: '700', color: '#57606A' },
  headerAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#2F80ED',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    marginRight: 8,
  },
  headerAddText: { color: '#fff', fontWeight: '600' },
  footer: { paddingTop: 12, paddingBottom: 20 },
});
