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
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '@/src/context/AppContext';
import { Colors } from '@/src/constants/colors';
import { api } from '@/src/services/api';
import { LinearGradient } from 'expo-linear-gradient';

export default function AfiliadosScreen() {
  const { afiliados, loadAfiliados, setAfiliadoIdx, loading } = useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [nombre, setNombre] = useState('');
  const [sexo, setSexo] = useState<'H' | 'M'>('H');
  const [edad, setEdad] = useState('25');
  const [peso, setPeso] = useState('70');
  const [altura, setAltura] = useState('170');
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
      });
      
      await loadAfiliados();
      setModalVisible(false);
      resetForm();
      Alert.alert('Éxito', 'Afiliado creado correctamente');
    } catch (error) {
      console.error('Error creando afiliado:', error);
      Alert.alert('Error', 'No se pudo crear el afiliado');
    } finally {
      setCreating(false);
    }
  };

  const resetForm = () => {
    setNombre('');
    setSexo('H');
    setEdad('25');
    setPeso('70');
    setAltura('170');
  };

  const seleccionarAfiliado = (idx: number) => {
    setAfiliadoIdx(idx);
    Alert.alert('Afiliado seleccionado', `Ahora estás trabajando con ${afiliados[idx].nombre}`);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Colors.gold} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.bg1, Colors.bg2]} style={styles.header}>
        <Text style={styles.headerTitle}>Afiliados</Text>
        <Text style={styles.headerSubtitle}>{afiliados.length} cliente{afiliados.length !== 1 ? 's' : ''}</Text>
      </LinearGradient>

      <ScrollView style={styles.scrollView}>
        {afiliados.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="account-off" size={80} color={Colors.textTertiary} />
            <Text style={styles.emptyTitle}>Sin afiliados</Text>
            <Text style={styles.emptyText}>Crea tu primer afiliado para comenzar</Text>
          </View>
        ) : (
          afiliados.map((afiliado, idx) => (
            <TouchableOpacity
              key={afiliado.id}
              style={styles.afiliadoCard}
              onPress={() => seleccionarAfiliado(idx)}
            >
              <View style={styles.afiliadoHeader}>
                <View style={styles.afiliadoIcon}>
                  <MaterialCommunityIcons
                    name={afiliado.sexo === 'H' ? 'account' : 'account-outline'}
                    size={32}
                    color={Colors.gold}
                  />
                </View>
                <View style={styles.afiliadoInfo}>
                  <Text style={styles.afiliadoNombre}>{afiliado.nombre}</Text>
                  <Text style={styles.afiliadoMeta}>
                    {afiliado.sexo === 'H' ? 'Hombre' : 'Mujer'} · {afiliado.edad} años
                  </Text>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={24} color={Colors.textSecondary} />
              </View>

              <View style={styles.afiliadoStats}>
                <View style={styles.afiliadoStat}>
                  <MaterialCommunityIcons name="weight-kilogram" size={18} color={Colors.gold} />
                  <Text style={styles.afiliadoStatText}>{afiliado.peso} kg</Text>
                </View>
                <View style={styles.afiliadoStat}>
                  <MaterialCommunityIcons name="human-male-height" size={18} color={Colors.gold} />
                  <Text style={styles.afiliadoStatText}>{afiliado.altura} cm</Text>
                </View>
                <View style={styles.afiliadoStat}>
                  <MaterialCommunityIcons name="calendar-check" size={18} color={Colors.gold} />
                  <Text style={styles.afiliadoStatText}>{afiliado.sesiones?.length || 0} sesiones</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}
      >
        <LinearGradient
          colors={[Colors.gold, Colors.goldDark]}
          style={styles.fabGradient}
        >
          <MaterialCommunityIcons name="plus" size={28} color={Colors.bg1} />
        </LinearGradient>
      </TouchableOpacity>

      {/* Modal Crear Afiliado */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nuevo Afiliado</Text>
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
              <View style={styles.sexoContainer}>
                <TouchableOpacity
                  style={[styles.sexoButton, sexo === 'H' && styles.sexoButtonActive]}
                  onPress={() => setSexo('H')}
                >
                  <MaterialCommunityIcons
                    name="gender-male"
                    size={24}
                    color={sexo === 'H' ? Colors.bg1 : Colors.text}
                  />
                  <Text style={[styles.sexoText, sexo === 'H' && styles.sexoTextActive]}>
                    Hombre
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.sexoButton, sexo === 'M' && styles.sexoButtonActive]}
                  onPress={() => setSexo('M')}
                >
                  <MaterialCommunityIcons
                    name="gender-female"
                    size={24}
                    color={sexo === 'M' ? Colors.bg1 : Colors.text}
                  />
                  <Text style={[styles.sexoText, sexo === 'M' && styles.sexoTextActive]}>
                    Mujer
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.inputLabel}>Edad</Text>
              <TextInput
                style={styles.input}
                value={edad}
                onChangeText={setEdad}
                keyboardType="numeric"
                placeholder="25"
                placeholderTextColor={Colors.textTertiary}
              />

              <Text style={styles.inputLabel}>Peso (kg)</Text>
              <TextInput
                style={styles.input}
                value={peso}
                onChangeText={setPeso}
                keyboardType="numeric"
                placeholder="70"
                placeholderTextColor={Colors.textTertiary}
              />

              <Text style={styles.inputLabel}>Altura (cm)</Text>
              <TextInput
                style={styles.input}
                value={altura}
                onChangeText={setAltura}
                keyboardType="numeric"
                placeholder="170"
                placeholderTextColor={Colors.textTertiary}
              />

              <TouchableOpacity
                style={[styles.createButton, creating && styles.createButtonDisabled]}
                onPress={crearAfiliado}
                disabled={creating}
              >
                {creating ? (
                  <ActivityIndicator color={Colors.bg1} />
                ) : (
                  <Text style={styles.createButtonText}>Crear Afiliado</Text>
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
  afiliadoCard: {
    backgroundColor: Colors.bg2,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  afiliadoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  afiliadoIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.goldAlpha,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  afiliadoInfo: {
    flex: 1,
  },
  afiliadoNombre: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  afiliadoMeta: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  afiliadoStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  afiliadoStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  afiliadoStatText: {
    fontSize: 13,
    color: Colors.text,
    fontWeight: '500',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    borderRadius: 28,
    elevation: 8,
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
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
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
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
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 24,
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
  sexoContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  sexoButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.bg3,
    gap: 8,
  },
  sexoButtonActive: {
    backgroundColor: Colors.gold,
    borderColor: Colors.gold,
  },
  sexoText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  sexoTextActive: {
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
  createButtonDisabled: {
    opacity: 0.5,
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
    marginTop: 100,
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
});
