import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '@/src/context/AppContext';
import { Colors } from '@/src/constants/colors';
import { LinearGradient } from 'expo-linear-gradient';
import { Ejercicio } from '@/src/types';

export default function PerfilScreen() {
  const { afiliado, updateAfiliado } = useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDia, setSelectedDia] = useState('');
  const [ejercicioNombre, setEjercicioNombre] = useState('');
  const [ejercicioTipo, setEjercicioTipo] = useState<'reps' | 'tiempo'>('reps');
  const [ejercicioProg, setEjercicioProg] = useState('2.5');
  const [ejercicioRM, setEjercicioRM] = useState('100');
  const [ejercicioDesc, setEjercicioDesc] = useState('120');
  
  const [modalDiaVisible, setModalDiaVisible] = useState(false);
  const [nuevoDia, setNuevoDia] = useState('');

  if (!afiliado) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="account-off" size={80} color={Colors.textTertiary} />
          <Text style={styles.emptyTitle}>No hay afiliado</Text>
          <Text style={styles.emptyText}>Selecciona un afiliado en la pestaña Afiliados</Text>
        </View>
      </View>
    );
  }

  const dias = Object.keys(afiliado.plan || {});

  const agregarDia = async () => {
    if (!nuevoDia.trim()) {
      Alert.alert('Error', 'El nombre del día es obligatorio');
      return;
    }

    if (dias.includes(nuevoDia.trim())) {
      Alert.alert('Error', 'Este día ya existe');
      return;
    }

    try {
      const newPlan = { ...afiliado.plan, [nuevoDia.trim()]: [] };
      await updateAfiliado({ plan: newPlan });
      setModalDiaVisible(false);
      setNuevoDia('');
      Alert.alert('Éxito', 'Día agregado correctamente');
    } catch (error) {
      Alert.alert('Error', 'No se pudo agregar el día');
    }
  };

  const agregarEjercicio = async () => {
    if (!ejercicioNombre.trim()) {
      Alert.alert('Error', 'El nombre del ejercicio es obligatorio');
      return;
    }

    try {
      const newEjercicio: Ejercicio = {
        ej: ejercicioNombre.trim(),
        tipo: ejercicioTipo,
        prog: parseFloat(ejercicioProg) || 2.5,
        rm: parseFloat(ejercicioRM) || 100,
        desc: parseInt(ejercicioDesc) || 120,
      };

      const diaEjercicios = afiliado.plan[selectedDia] || [];
      const newPlan = {
        ...afiliado.plan,
        [selectedDia]: [...diaEjercicios, newEjercicio],
      };

      await updateAfiliado({ plan: newPlan });
      setModalVisible(false);
      resetEjercicioForm();
      Alert.alert('Éxito', 'Ejercicio agregado correctamente');
    } catch (error) {
      Alert.alert('Error', 'No se pudo agregar el ejercicio');
    }
  };

  const eliminarEjercicio = async (dia: string, ejIdx: number) => {
    Alert.alert(
      'Confirmar',
      '¿Eliminar este ejercicio?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              const diaEjercicios = afiliado.plan[dia] || [];
              const newEjercicios = diaEjercicios.filter((_, i) => i !== ejIdx);
              const newPlan = { ...afiliado.plan, [dia]: newEjercicios };
              await updateAfiliado({ plan: newPlan });
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el ejercicio');
            }
          },
        },
      ]
    );
  };

  const resetEjercicioForm = () => {
    setEjercicioNombre('');
    setEjercicioTipo('reps');
    setEjercicioProg('2.5');
    setEjercicioRM('100');
    setEjercicioDesc('120');
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.bg1, Colors.bg2]} style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>{afiliado.nombre}</Text>
          <Text style={styles.headerSubtitle}>
            {afiliado.sexo === 'H' ? 'Hombre' : 'Mujer'} · {afiliado.edad} años
          </Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scrollView}>
        {/* Stats Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="account-details" size={20} color={Colors.gold} />
            <Text style={styles.cardTitle}>Datos Físicos</Text>
          </View>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <MaterialCommunityIcons name="weight-kilogram" size={24} color={Colors.gold} />
              <Text style={styles.statLabel}>Peso</Text>
              <Text style={styles.statValue}>{afiliado.peso} kg</Text>
            </View>
            <View style={styles.statItem}>
              <MaterialCommunityIcons name="human-male-height" size={24} color={Colors.gold} />
              <Text style={styles.statLabel}>Altura</Text>
              <Text style={styles.statValue}>{afiliado.altura} cm</Text>
            </View>
          </View>
        </View>

        {/* Plan de Entrenamiento */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Plan de Entrenamiento</Text>
          <TouchableOpacity onPress={() => setModalDiaVisible(true)}>
            <MaterialCommunityIcons name="plus-circle" size={24} color={Colors.gold} />
          </TouchableOpacity>
        </View>

        {dias.length === 0 ? (
          <View style={[styles.card, { alignItems: 'center', padding: 32 }]}>
            <MaterialCommunityIcons name="calendar-blank" size={60} color={Colors.textTertiary} />
            <Text style={[styles.emptyText, { marginTop: 12 }]}>Sin días de entrenamiento</Text>
            <Text style={styles.emptyHint}>Agrega un día para comenzar</Text>
          </View>
        ) : (
          dias.map((dia) => {
            const ejercicios = afiliado.plan[dia] || [];
            return (
              <View key={dia} style={styles.diaCard}>
                <View style={styles.diaHeader}>
                  <Text style={styles.diaNombre}>{dia}</Text>
                  <TouchableOpacity
                    onPress={() => {
                      setSelectedDia(dia);
                      setModalVisible(true);
                    }}
                  >
                    <MaterialCommunityIcons name="plus" size={24} color={Colors.gold} />
                  </TouchableOpacity>
                </View>
                
                {ejercicios.length === 0 ? (
                  <Text style={styles.emptyHint}>Sin ejercicios</Text>
                ) : (
                  ejercicios.map((ej, idx) => (
                    <View key={idx} style={styles.ejercicioItem}>
                      <View style={styles.ejercicioLeft}>
                        <View style={styles.ejercicioNumber}>
                          <Text style={styles.ejercicioNumberText}>{idx + 1}</Text>
                        </View>
                        <View style={styles.ejercicioInfo}>
                          <Text style={styles.ejercicioName}>{ej.ej}</Text>
                          <Text style={styles.ejercicioDetail}>
                            {ej.tipo === 'reps'
                              ? `RM: ${ej.rm}kg · Prog: +${ej.prog}kg`
                              : 'Ejercicio de tiempo'}
                          </Text>
                        </View>
                      </View>
                      <TouchableOpacity onPress={() => eliminarEjercicio(dia, idx)}>
                        <MaterialCommunityIcons name="delete" size={20} color={Colors.red} />
                      </TouchableOpacity>
                    </View>
                  ))
                )}
              </View>
            );
          })
        )}

        <View style={{ height: 80 }} />
      </ScrollView>

      {/* Modal Agregar Día */}
      <Modal
        visible={modalDiaVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalDiaVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nuevo Día</Text>
              <TouchableOpacity onPress={() => setModalDiaVisible(false)}>
                <MaterialCommunityIcons name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Nombre del día *</Text>
            <TextInput
              style={styles.input}
              value={nuevoDia}
              onChangeText={setNuevoDia}
              placeholder="Ej: Lunes, Push, Piernas..."
              placeholderTextColor={Colors.textTertiary}
            />

            <TouchableOpacity style={styles.createButton} onPress={agregarDia}>
              <Text style={styles.createButtonText}>Agregar Día</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal Agregar Ejercicio */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nuevo Ejercicio - {selectedDia}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <MaterialCommunityIcons name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView>
              <Text style={styles.inputLabel}>Nombre del ejercicio *</Text>
              <TextInput
                style={styles.input}
                value={ejercicioNombre}
                onChangeText={setEjercicioNombre}
                placeholder="Ej: Press Banca, Sentadilla..."
                placeholderTextColor={Colors.textTertiary}
              />

              <Text style={styles.inputLabel}>Tipo</Text>
              <View style={styles.tipoContainer}>
                <TouchableOpacity
                  style={[
                    styles.tipoButton,
                    ejercicioTipo === 'reps' && styles.tipoButtonActive,
                  ]}
                  onPress={() => setEjercicioTipo('reps')}
                >
                  <Text
                    style={[
                      styles.tipoText,
                      ejercicioTipo === 'reps' && styles.tipoTextActive,
                    ]}
                  >
                    Repeticiones
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.tipoButton,
                    ejercicioTipo === 'tiempo' && styles.tipoButtonActive,
                  ]}
                  onPress={() => setEjercicioTipo('tiempo')}
                >
                  <Text
                    style={[
                      styles.tipoText,
                      ejercicioTipo === 'tiempo' && styles.tipoTextActive,
                    ]}
                  >
                    Tiempo
                  </Text>
                </TouchableOpacity>
              </View>

              {ejercicioTipo === 'reps' && (
                <>
                  <Text style={styles.inputLabel}>RM Base (kg)</Text>
                  <TextInput
                    style={styles.input}
                    value={ejercicioRM}
                    onChangeText={setEjercicioRM}
                    keyboardType="numeric"
                    placeholder="100"
                    placeholderTextColor={Colors.textTertiary}
                  />

                  <Text style={styles.inputLabel}>Progresión (kg)</Text>
                  <TextInput
                    style={styles.input}
                    value={ejercicioProg}
                    onChangeText={setEjercicioProg}
                    keyboardType="numeric"
                    placeholder="2.5"
                    placeholderTextColor={Colors.textTertiary}
                  />
                </>
              )}

              <Text style={styles.inputLabel}>Descanso (segundos)</Text>
              <TextInput
                style={styles.input}
                value={ejercicioDesc}
                onChangeText={setEjercicioDesc}
                keyboardType="numeric"
                placeholder="120"
                placeholderTextColor={Colors.textTertiary}
              />

              <TouchableOpacity style={styles.createButton} onPress={agregarEjercicio}>
                <Text style={styles.createButtonText}>Agregar Ejercicio</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  card: {
    backgroundColor: Colors.bg2,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginLeft: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    gap: 8,
  },
  statLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 24,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  diaCard: {
    backgroundColor: Colors.bg2,
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  diaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  diaNombre: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.gold,
  },
  ejercicioItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: Colors.bg3,
    marginBottom: 8,
  },
  ejercicioLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  ejercicioNumber: {
    width: 28,
    height: 28,
    borderRadius: 4,
    backgroundColor: Colors.goldAlpha,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  ejercicioNumberText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.gold,
    fontFamily: 'monospace',
  },
  ejercicioInfo: {
    flex: 1,
  },
  ejercicioName: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 2,
  },
  ejercicioDetail: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.bg2,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  inputLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 8,
    marginTop: 16,
    fontWeight: '500',
  },
  input: {
    backgroundColor: Colors.bg3,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 14,
    fontSize: 16,
    color: Colors.text,
  },
  tipoContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  tipoButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.bg3,
    alignItems: 'center',
  },
  tipoButtonActive: {
    backgroundColor: Colors.gold,
    borderColor: Colors.gold,
  },
  tipoText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  tipoTextActive: {
    color: Colors.bg1,
  },
  createButton: {
    backgroundColor: Colors.gold,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 16,
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.bg1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  emptyHint: {
    fontSize: 13,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: 4,
  },
});
