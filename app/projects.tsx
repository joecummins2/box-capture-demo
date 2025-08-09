import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, TextInput, Alert, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import PrimaryButton from '../components/PrimaryButton';
import BottomActionBar from '../components/BottomActionBar';
import { useRouter, useNavigation } from 'expo-router';

type Project = { id: string; name: string; createdAt?: number; createdBy?: string };

const STORAGE_KEY = 'projects';

export default function ProjectsScreen() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [newName, setNewName] = useState('');
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [boxCounts, setBoxCounts] = useState<Record<string, number>>({});
  const router = useRouter();
  const navigation = useNavigation();

  const load = useCallback(async () => {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    setProjects(stored ? JSON.parse(stored) : []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const loadCounts = async () => {
      const entries = await Promise.all(
        projects.map(async (p) => {
          const stored = await AsyncStorage.getItem(`boxes:${p.id}`);
          const list = stored ? (JSON.parse(stored) as Array<any>) : [];
          return [p.id, list.length] as const;
        })
      );
      const next: Record<string, number> = {};
      for (const [id, count] of entries) next[id] = count;
      setBoxCounts(next);
    };
    if (projects.length) {
      loadCounts();
    } else {
      setBoxCounts({});
    }
  }, [projects]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: 'Projects',
      headerRight: () => (
        <TouchableOpacity
          accessibilityRole="button"
          style={styles.resetBtn}
          onPress={async () => {
            Alert.alert('Reset local data?', 'This clears all projects and boxes stored on this device.', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Reset',
                style: 'destructive',
                onPress: async () => {
                  const keys = await AsyncStorage.getAllKeys();
                  const toRemove = keys.filter(k => k === 'projects' || k === 'username' || k === 'boxes' || k.startsWith('boxes:'));
                  if (toRemove.length) await AsyncStorage.multiRemove(toRemove);
                  setProjects([]);
                },
              },
            ]);
          }}
        >
          <Text style={styles.resetText}>Reset</Text>
        </TouchableOpacity>
      ),
      headerBackVisible: false,
      headerLeft: () => null,
    });
  }, [navigation]);

  const addProject = useCallback(async () => {
    const name = newName.trim();
    if (!name) return;
    const username = (await AsyncStorage.getItem('username')) || 'unknown';
    const project: Project = { id: Date.now().toString(), name, createdAt: Date.now(), createdBy: username } as any;
    const updated = [...projects, project];
    setProjects(updated);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setNewName('');
    setCreateOpen(false);
  }, [newName, projects]);

  const deleteProject = useCallback(async (id: string) => {
    Alert.alert('Delete project?', 'This will not delete any local photos, only metadata.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const updated = projects.filter(p => p.id !== id);
          setProjects(updated);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        },
      },
    ]);
  }, [projects]);

  const filtered = projects.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <SafeAreaView edges={['left','right']} style={styles.container}>
      <View style={styles.searchRow}>
        <TextInput
          placeholder="Search projects"
          placeholderTextColor="#6B7280"
          selectionColor="#2F80ED"
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.input}
          value={search}
          onChangeText={setSearch}
        />
      </View>
      <FlatList
        data={filtered}
        keyExtractor={p => p.id}
        contentContainerStyle={{ paddingTop: 8, paddingBottom: 8, gap: 12 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push({ pathname: '/box-list', params: { projectId: item.id, projectName: item.name } })}
            onLongPress={() => deleteProject(item.id)}
          >
            <View style={styles.cardHeaderRow}>
              <View style={styles.typePill}><Text style={styles.typePillText}>PROJECT</Text></View>
            </View>
            <View style={styles.cardTopRow}>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <View style={styles.countPill}><Text style={styles.countPillText}>{`Boxes: ${boxCounts[item.id] ?? 0}`}</Text></View>
            </View>
            <Text style={styles.cardMeta}>ID: {item.id}</Text>
          </TouchableOpacity>
        )}
      />
      <BottomActionBar
        primaryTitle="New Project"
        primaryOnPress={() => setCreateOpen(true)}
        secondaryTitle="Back to Home"
        secondaryOnPress={() => router.push('/home')}
      />

      <Modal visible={createOpen} transparent animationType="fade" onRequestClose={() => setCreateOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Create Project</Text>
            <TextInput
              placeholder="Project name"
              value={newName}
              onChangeText={setNewName}
              style={styles.modalInput}
              autoFocus
            />
            <View style={styles.modalActions}>
              <PrimaryButton variant="ghost" title="Cancel" onPress={() => setCreateOpen(false)} fullWidth={false} />
              <PrimaryButton title="Create" onPress={addProject} fullWidth={false} />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FA', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 28 },
  searchRow: { marginBottom: 24 },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E6E8EC',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    minHeight: 50,
    fontSize: 16,
    lineHeight: 22,
    textAlignVertical: 'center',
    color: '#11181C',
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E6E8EC',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#11181C' },
  cardMeta: { marginTop: 4, color: '#57606A' },
  typePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#F4F5F7',
    borderWidth: 1,
    borderColor: '#E6E8EC',
    alignSelf: 'flex-start',
  },
  typePillText: { fontSize: 12, fontWeight: '700', color: '#57606A' },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  countPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#EAF2FF',
    borderWidth: 1,
    borderColor: '#BFD4FF',
  },
  countPillText: { fontSize: 12, fontWeight: '700', color: '#2F80ED' },
  footer: { paddingTop: 12, paddingBottom: 20 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  modalTitle: { fontSize: 16, fontWeight: '700', color: '#11181C' },
  modalInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E6E8EC',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  resetBtn: {
    backgroundColor: '#FFE2E0',
    borderWidth: 1,
    borderColor: '#FFB4AE',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    marginRight: 8,
  },
  resetText: { color: '#B3261E', fontWeight: '700' },
});


