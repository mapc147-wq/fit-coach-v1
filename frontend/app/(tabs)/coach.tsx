import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '@/src/context/AppContext';
import { Colors } from '@/src/constants/colors';
import { api } from '@/src/services/api';
import { LinearGradient } from 'expo-linear-gradient';
import { diasSinSesion } from '@/src/utils/fitness';

export default function CoachScreen() {
  const { afiliados, loadAfiliados, setAfiliadoIdx, afiliadoIdx, loading } = useApp();
  const router = useRouter();
  const [modalVisible, setModalVisible] = useState(false);
  const [nombre, setNombre] = useState('');
  const [sexo, setSexo] = useState<'H' | 'M'>('H');
  const [edad, setEdad] = useState('25');
  const [peso, setPeso] = useState('70');
  const [altura, setAltura] = useState('170');
  const [objetivo, setObjetivo] = useState('Hipertrofia');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadAfiliados();
  }, []);

  const crearAfiliado = async () => {
    if (!nombre.trim()) {
      Alert.alert('Error', 'El nombre es obligatorio');
      return;
    }

    setCreating(true);
    try {
      await api.createAfiliado({
        nombre: nombre.trim(),
        sexo,
        edad: parseInt(edad) || 25,
        peso: parseFloat(peso) || 70,
        altura: parseInt(altura) || 170,
        objetivo,
      });
      
      await loadAfiliados();
      setModalVisible(false);
      resetForm();
      Alert.alert('Éxito', 'Cliente creado correctamente');
    } catch (error) {
      Alert.alert('Error', 'No se pudo crear el cliente');
    } finally {
      setCreating(false);
    }
  };

  const eliminar = async (id: string, nombre: string) => {
    Alert.alert(
      'Confirmar',
      `¿Eliminar a ${nombre}? Esta acción no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.deleteAfiliado(id);
              await loadAfiliados();
              Alert.alert('Éxito', 'Cliente eliminado');
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar');
            }
          },
        },
      ]
    );
  };

  const resetForm = () => {
    setNombre('');
    setSexo('H');
    setEdad('25');
    setPeso('70');
    setAltura('170');
    setObjetivo('Hipertrofia');
  };

  const seleccionar = (idx: number) => {
    setAfiliadoIdx(idx);
    Alert.alert('✓', `Trabajando con ${afiliados[idx].nombre}`);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Colors.gold} />
      </View>
    );
  }

  // Stats globales
  const totalSesiones = afiliados.reduce((acc, a) => acc + (a.sesiones?.length || 0), 0);
  const totalActivos = afiliados.filter((a) => {
    const dias = diasSinSesion(a.sesiones || []);
    return dias <= 7;
  }).length;

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.bg1, Colors.bg2]} style={styles.header}>
        <Text style={styles.headerTitle}>Coach</Text>
        <Text style={styles.headerSubtitle}>Panel de control</Text>
      </LinearGradient>

      <ScrollView style={styles.scrollView}>
        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="account-group" size={28} color={Colors.gold} />
            <Text style={styles.statValue}>{afiliados.length}</Text>
            <Text style={styles.statLabel}>Clientes</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="account-check" size={28} color={Colors.green} />
            <Text style={styles.statValue}>{totalActivos}</Text>
            <Text style={styles.statLabel}>Activos</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="dumbbell" size={28} color={Colors.amber} />
            <Text style={styles.statValue}>{totalSesiones}</Text>
            <Text style={styles.statLabel}>Sesiones</Text>
          </View>
        </View>

        {/* Lista de Clientes */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Mis Clientes</Text>
            <Text style={styles.sectionCount}>{afiliados.length}</Text>
          </View>

          {afiliados.length === 0 ? (
            <View style={styles.emptyCard}>
              <MaterialCommunityIcons name="account-off" size={60} color={Colors.textTertiary} />
              <Text style={styles.emptyText}>Sin clientes</Text>
              <Text style={styles.emptyHint}>Agrega tu primer cliente</Text>
            </View>
          ) : (
            afiliados.map((af, idx) => {
              const dias = diasSinSesion(af.sesiones || []);
              const activo = dias <= 7;
              const isSelected = idx === afiliadoIdx;

              return (
                <TouchableOpacity
                  key={af.id}
                  style={[styles.clienteCard, isSelected && styles.clienteCardSelected]}
                  onPress={() => seleccionar(idx)}
                >
                  <View style={styles.clienteLeft}>
                    <View style={[
                      styles.avatar,
                      { backgroundColor: af.sexo === 'H' ? Colors.goldAlpha : Colors.amberAlpha }
                    ]}>
                      <MaterialCommunityIcons
                        name={af.sexo === 'H' ? 'account' : 'account-outline'}
                        size={28}
                        color={af.sexo === 'H' ? Colors.gold : Colors.amber}
                      />
                    </View>
                    <View style={styles.clienteInfo}>
                      <View style={styles.clienteNameRow}>
                        <Text style={styles.clienteNombre}>{af.nombre}</Text>
                        {isSelected && (
                          <MaterialCommunityIcons name="star" size={14} color={Colors.gold} />
                        )}
                      </View>
                      <Text style={styles.clienteMeta}>
                        {af.objetivo || 'Sin objetivo'} · {af.edad} años
                      </Text>
                      <View style={styles.clienteBadges}>
                        <View style={[
                          styles.badge,
                          { backgroundColor: activo ? Colors.greenAlpha : Colors.redAlpha }
                        ]}>
                          <View style={[
                            styles.badgeDot,
                            { backgroundColor: activo ? Colors.green : Colors.red }
                          ]} />
                          <Text style={[
                            styles.badgeText,
                            { color: activo ? Colors.green : Colors.red }
                          ]}>
                            {dias === 999 ? 'Sin entrenar' : `${dias}d sin entrenar`}
                          </Text>
                        </View>
                        <View style={styles.statBadge}>
                          <MaterialCommunityIcons name="dumbbell" size={11} color={Colors.textSecondary} />
                          <Text style={styles.statBadgeText}>{af.sesiones?.length || 0}</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => eliminar(af.id, af.nombre)}
                    style={styles.deleteBtn}
                  >
                    <MaterialCommunityIcons name="delete-outline" size={20} color={Colors.red} />
                  </TouchableOpacity>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <LinearGradient colors={[Colors.gold, Colors.goldDark]} style={styles.fabGradient}>
          <MaterialCommunityIcons name="account-plus" size={28} color={Colors.bg1} />
        </LinearGradient>
      </TouchableOpacity>

      {/* Modal Nuevo Cliente */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nuevo Cliente</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <MaterialCommunityIcons name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView>
              <Text style={styles.inputLabel}>Nombre completo *</Text>
              <TextInput
                style={styles.input}
                value={nombre}
                onChangeText={setNombre}
                placeholder="Ej: Juan Pérez"
                placeholderTextColor={Colors.textTertiary}
              />

              <Text style={styles.inputLabel}>Sexo</Text>
              <View style={styles.toggleContainer}>
                <TouchableOpacity
                  style={[styles.toggleBtn, sexo === 'H' && styles.toggleBtnActive]}
                  onPress={() => setSexo('H')}
                >
                  <MaterialCommunityIcons
                    name="gender-male"
                    size={22}
                    color={sexo === 'H' ? Colors.bg1 : Colors.text}
                  />
                  <Text style={[styles.toggleText, sexo === 'H' && styles.toggleTextActive]}>
                    Hombre
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.toggleBtn, sexo === 'M' && styles.toggleBtnActive]}
                  onPress={() => setSexo('M')}
                >
                  <MaterialCommunityIcons
                    name="gender-female"
                    size={22}
                    color={sexo === 'M' ? Colors.bg1 : Colors.text}
                  />
                  <Text style={[styles.toggleText, sexo === 'M' && styles.toggleTextActive]}>
                    Mujer
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.inputLabel}>Objetivo</Text>
              <TextInput
                style={styles.input}
                value={objetivo}
                onChangeText={setObjetivo}
                placeholder="Hipertrofia, Pérdida grasa, Fuerza..."
                placeholderTextColor={Colors.textTertiary}
              />

              <View style={styles.inputRow}>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Edad</Text>
                  <TextInput
                    style={styles.input}
                    value={edad}
                    onChangeText={setEdad}
                    keyboardType="numeric"
                    placeholderTextColor={Colors.textTertiary}
                  />
                </View>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Peso (kg)</Text>
                  <TextInput
                    style={styles.input}
                    value={peso}
                    onChangeText={setPeso}
                    keyboardType="numeric"
                    placeholderTextColor={Colors.textTertiary}
                  />
                </View>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Altura (cm)</Text>
                  <TextInput
                    style={styles.input}
                    value={altura}
                    onChangeText={setAltura}
                    keyboardType="numeric"
                    placeholderTextColor={Colors.textTertiary}
                  />
                </View>
              </View>

              <TouchableOpacity
                style={[styles.createBtn, creating && styles.createBtnDisabled]}
                onPress={crearAfiliado}
                disabled={creating}
              >
                {creating ? (
                  <ActivityIndicator color={Colors.bg1} />
                ) : (
                  <>
                    <MaterialCommunityIcons name="account-plus" size={20} color={Colors.bg1} />
                    <Text style={styles.createBtnText}>Crear Cliente</Text>
                  </>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg1 },
  scrollView: { flex: 1 },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: { fontSize: 28, fontWeight: '700', color: Colors.text, marginBottom: 4 },
  headerSubtitle: { fontSize: 14, color: Colors.textSecondary },
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 16,
    gap: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.bg2,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 6,
    fontFamily: 'monospace',
  },
  statLabel: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    flex: 1,
  },
  sectionCount: {
    fontSize: 14,
    color: Colors.gold,
    fontWeight: '600',
  },
  clienteCard: {
    backgroundColor: Colors.bg2,
    marginBottom: 10,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    flexDirection: 'row',
    alignItems: 'center',
  },
  clienteCardSelected: {
    borderColor: Colors.gold,
    backgroundColor: Colors.goldAlpha,
  },
  clienteLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  clienteInfo: { flex: 1 },
  clienteNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  clienteNombre: { fontSize: 16, fontWeight: '600', color: Colors.text },
  clienteMeta: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  clienteBadges: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 6,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    backgroundColor: Colors.bg3,
  },
  statBadgeText: {
    fontSize: 10,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  deleteBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.redAlpha,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyCard: {
    backgroundColor: Colors.bg2,
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginTop: 12,
    fontWeight: '500',
  },
  emptyHint: {
    fontSize: 13,
    color: Colors.textTertiary,
    marginTop: 4,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    borderRadius: 28,
    elevation: 8,
  },
  fabGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.bg2,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: { fontSize: 22, fontWeight: '700', color: Colors.text },
  inputLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 6,
    marginTop: 14,
    fontWeight: '500',
  },
  input: {
    backgroundColor: Colors.bg3,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: Colors.text,
  },
  inputRow: { flexDirection: 'row', gap: 8 },
  inputContainer: { flex: 1 },
  toggleContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  toggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    backgroundColor: Colors.bg3,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 6,
  },
  toggleBtnActive: {
    backgroundColor: Colors.gold,
    borderColor: Colors.gold,
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  toggleTextActive: { color: Colors.bg1 },
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.gold,
    padding: 16,
    borderRadius: 12,
    marginTop: 24,
    marginBottom: 16,
    gap: 8,
  },
  createBtnDisabled: { opacity: 0.5 },
  createBtnText: { fontSize: 16, fontWeight: '700', color: Colors.bg1 },
});
