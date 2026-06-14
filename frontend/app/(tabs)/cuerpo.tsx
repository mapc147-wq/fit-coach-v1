import React, { useState, useEffect } from 'react';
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
import { calcFFMI, calcUSNavy, nivelFFMI, today, fmtDate } from '@/src/utils/fitness';
import { api } from '@/src/services/api';
import { LinearGradient } from 'expo-linear-gradient';

export default function CuerpoScreen() {
  const { afiliado, refreshAfiliado, updateAfiliado } = useApp();
  const [modalVisible, setModalVisible] = useState(false);
  
  const [fecha, setFecha] = useState(today());
  const [peso, setPeso] = useState('');
  const [altura, setAltura] = useState('');
  const [grasa, setGrasa] = useState('');
  const [cuello, setCuello] = useState('');
  const [cintura, setCintura] = useState('');
  const [cadera, setCadera] = useState('');
  const [torax, setTorax] = useState('');
  const [brazo, setBrazo] = useState('');
  const [pierna, setPierna] = useState('');
  const [pant, setPant] = useState('');

  useEffect(() => {
    if (afiliado) {
      setAltura(afiliado.altura.toString());
    }
  }, [afiliado?.id]);

  if (!afiliado) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="account-off" size={80} color={Colors.textTertiary} />
          <Text style={styles.emptyTitle}>No hay afiliado</Text>
        </View>
      </View>
    );
  }

  const med = afiliado.antro || [];
  const last = med.length ? med[med.length - 1] : null;
  const prev = med.length > 1 ? med[med.length - 2] : null;

  const calcular = () => {
    const p = parseFloat(peso);
    const a = parseFloat(altura);
    if (!p || !a) return null;

    let g = 0;
    if (parseFloat(grasa) > 0) {
      g = parseFloat(grasa);
    } else if (parseFloat(cuello) > 0 && parseFloat(cintura) > 0 && (afiliado.sexo === 'H' || parseFloat(cadera) > 0)) {
      g = calcUSNavy(p, a, parseFloat(cuello), parseFloat(cintura), parseFloat(cadera) || 0, afiliado.sexo);
    } else {
      return null;
    }

    const kgGrasa = p * g / 100;
    const magra = p - kgGrasa;
    const ffmi = calcFFMI(p, a, magra);

    return {
      grasa: parseFloat(g.toFixed(1)),
      kgGrasa: parseFloat(kgGrasa.toFixed(1)),
      magra: parseFloat(magra.toFixed(1)),
      ffmi: parseFloat(ffmi.toFixed(2)),
    };
  };

  const result = calcular();

  const guardar = async () => {
    const p = parseFloat(peso);
    if (!p) {
      Alert.alert('Error', 'El peso es obligatorio');
      return;
    }

    const r = result || { grasa: 0, kgGrasa: 0, magra: 0, ffmi: 0 };

    try {
      await api.addAntropometria(afiliado.id, {
        fecha: fecha || today(),
        peso: p,
        grasa: r.grasa,
        magra: r.magra,
        kgGrasa: r.kgGrasa,
        ffmi: r.ffmi,
        cuello: parseFloat(cuello) || 0,
        torax: parseFloat(torax) || 0,
        brazo: parseFloat(brazo) || 0,
        cintura: parseFloat(cintura) || 0,
        cadera: parseFloat(cadera) || 0,
        pierna: parseFloat(pierna) || 0,
        pant: parseFloat(pant) || 0,
      });

      // Actualizar datos calculados del afiliado
      if (r.ffmi) {
        await updateAfiliado({
          ffmi: r.ffmi,
          pctGrasa: r.grasa,
          masaMagra: r.magra,
          kgGrasa: r.kgGrasa,
          nivel: nivelFFMI(r.ffmi),
        });
      }

      await refreshAfiliado();
      setModalVisible(false);
      resetForm();
      Alert.alert('Éxito', 'Medición guardada correctamente');
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'No se pudo guardar la medición');
    }
  };

  const resetForm = () => {
    setFecha(today());
    setPeso('');
    setGrasa('');
    setCuello('');
    setCintura('');
    setCadera('');
    setTorax('');
    setBrazo('');
    setPierna('');
    setPant('');
  };

  const delta = (field: string) => {
    if (!last || !prev || !(prev as any)[field]) return null;
    const v = (last as any)[field] - (prev as any)[field];
    return { v: v.toFixed(1), pos: v > 0 };
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.bg1, Colors.bg2]} style={styles.header}>
        <Text style={styles.headerTitle}>Composición Corporal</Text>
        <Text style={styles.headerSubtitle}>{afiliado.nombre}</Text>
      </LinearGradient>

      <ScrollView style={styles.scrollView}>
        {!last ? (
          <View style={[styles.card, { alignItems: 'center', padding: 32 }]}>
            <MaterialCommunityIcons name="human-handsdown" size={60} color={Colors.textTertiary} />
            <Text style={[styles.emptyText, { marginTop: 12 }]}>Sin mediciones</Text>
            <Text style={styles.emptyHint}>Agrega tu primera medición</Text>
          </View>
        ) : (
          <>
            {/* Última Medición */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <MaterialCommunityIcons name="ruler" size={20} color={Colors.gold} />
                <Text style={styles.cardTitle}>Última medición · {fmtDate(last.fecha)}</Text>
              </View>

              <View style={styles.statsGrid}>
                {[
                  { l: 'Peso', v: last.peso, u: 'kg', f: 'peso' },
                  { l: '% Grasa', v: last.grasa, u: '%', f: 'grasa', g: true },
                  { l: 'M. Magra', v: last.magra, u: 'kg', f: 'magra' },
                  { l: 'FFMI', v: last.ffmi, u: '', f: 'ffmi', g: true },
                ].map(({ l, v, u, f, g }) => {
                  const d = delta(f);
                  return (
                    <View key={l} style={styles.statBox}>
                      <Text style={styles.statLabel}>{l}</Text>
                      <Text style={[styles.statValue, g && { color: Colors.gold }]}>
                        {v}{u}
                      </Text>
                      {d && (
                        <Text style={[styles.deltaText, { color: d.pos ? Colors.green : Colors.red }]}>
                          {d.pos ? '+' : ''}{d.v}
                        </Text>
                      )}
                    </View>
                  );
                })}
              </View>

              <View style={styles.divider} />

              <View style={styles.statsRow}>
                <View>
                  <Text style={styles.smallLabel}>Kg grasa</Text>
                  <Text style={styles.smallValue}>{last.kgGrasa}kg</Text>
                </View>
                <View>
                  <Text style={styles.smallLabel}>Nivel</Text>
                  <Text style={[styles.smallValue, { color: Colors.gold }]}>
                    {nivelFFMI(last.ffmi)}
                  </Text>
                </View>
              </View>

              {/* Perímetros */}
              <View style={[styles.divider, { marginTop: 12 }]} />
              <Text style={styles.sectionLabel}>Perímetros</Text>
              <View style={styles.perimetrosGrid}>
                {[
                  ['Cuello', 'cuello'],
                  ['Tórax', 'torax'],
                  ['Brazo', 'brazo'],
                  ['Cintura', 'cintura'],
                  ['Cadera', 'cadera'],
                  ['Pierna', 'pierna'],
                  ['Pant.', 'pant'],
                ].map(([label, key]) => {
                  const val = (last as any)[key];
                  if (!val) return null;
                  return (
                    <View key={key} style={styles.perimBox}>
                      <Text style={styles.perimLabel}>{label}</Text>
                      <Text style={styles.perimValue}>{val}cm</Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Historial */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <MaterialCommunityIcons name="chart-line" size={20} color={Colors.gold} />
                <Text style={styles.cardTitle}>Historial</Text>
              </View>
              {[...med].reverse().map((m, i) => (
                <View key={i} style={styles.historialItem}>
                  <View>
                    <Text style={styles.histDate}>{fmtDate(m.fecha)}</Text>
                    <Text style={styles.histDetails}>
                      {m.peso}kg · {m.grasa}% · FFMI {m.ffmi}
                    </Text>
                  </View>
                  <Text style={styles.histGrasa}>{m.kgGrasa}kg grasa</Text>
                </View>
              ))}
            </View>
          </>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <LinearGradient colors={[Colors.gold, Colors.goldDark]} style={styles.fabGradient}>
          <MaterialCommunityIcons name="plus" size={28} color={Colors.bg1} />
        </LinearGradient>
      </TouchableOpacity>

      {/* Modal Nueva Medición */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nueva medición</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <MaterialCommunityIcons name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView>
              <Text style={styles.inputLabel}>Fecha</Text>
              <TextInput
                style={styles.input}
                value={fecha}
                onChangeText={setFecha}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={Colors.textTertiary}
              />

              <Text style={styles.inputLabel}>Peso (kg) *</Text>
              <TextInput
                style={styles.input}
                value={peso}
                onChangeText={setPeso}
                keyboardType="numeric"
                placeholder="0.0"
                placeholderTextColor={Colors.textTertiary}
              />

              <Text style={styles.inputLabel}>Altura (cm)</Text>
              <TextInput
                style={styles.input}
                value={altura}
                onChangeText={setAltura}
                keyboardType="numeric"
                placeholderTextColor={Colors.textTertiary}
              />

              <Text style={styles.sectionLabel}>Opción A: % Grasa directo</Text>
              <Text style={styles.inputLabel}>% Grasa corporal</Text>
              <TextInput
                style={styles.input}
                value={grasa}
                onChangeText={setGrasa}
                keyboardType="numeric"
                placeholder="15.0"
                placeholderTextColor={Colors.textTertiary}
              />

              <Text style={styles.sectionLabel}>Opción B: Fórmula US Navy</Text>
              <View style={styles.inputRow}>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Cuello (cm)</Text>
                  <TextInput
                    style={styles.input}
                    value={cuello}
                    onChangeText={setCuello}
                    keyboardType="numeric"
                    placeholderTextColor={Colors.textTertiary}
                  />
                </View>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Cintura (cm)</Text>
                  <TextInput
                    style={styles.input}
                    value={cintura}
                    onChangeText={setCintura}
                    keyboardType="numeric"
                    placeholderTextColor={Colors.textTertiary}
                  />
                </View>
              </View>

              {afiliado.sexo === 'M' && (
                <>
                  <Text style={styles.inputLabel}>Cadera (cm)</Text>
                  <TextInput
                    style={styles.input}
                    value={cadera}
                    onChangeText={setCadera}
                    keyboardType="numeric"
                    placeholderTextColor={Colors.textTertiary}
                  />
                </>
              )}

              {result && (
                <View style={styles.resultBox}>
                  <View style={styles.statsGrid}>
                    <View style={styles.statBox}>
                      <Text style={styles.statLabel}>% Grasa</Text>
                      <Text style={[styles.statValue, { color: Colors.gold }]}>{result.grasa}%</Text>
                    </View>
                    <View style={styles.statBox}>
                      <Text style={styles.statLabel}>M. Magra</Text>
                      <Text style={styles.statValue}>{result.magra}kg</Text>
                    </View>
                    <View style={styles.statBox}>
                      <Text style={styles.statLabel}>Kg grasa</Text>
                      <Text style={styles.statValue}>{result.kgGrasa}kg</Text>
                    </View>
                    <View style={styles.statBox}>
                      <Text style={styles.statLabel}>FFMI</Text>
                      <Text style={[styles.statValue, { color: Colors.gold }]}>{result.ffmi}</Text>
                    </View>
                  </View>
                </View>
              )}

              <Text style={styles.sectionLabel}>Otros perímetros (cm)</Text>
              <View style={styles.inputRow}>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Tórax</Text>
                  <TextInput
                    style={styles.input}
                    value={torax}
                    onChangeText={setTorax}
                    keyboardType="numeric"
                    placeholderTextColor={Colors.textTertiary}
                  />
                </View>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Brazo</Text>
                  <TextInput
                    style={styles.input}
                    value={brazo}
                    onChangeText={setBrazo}
                    keyboardType="numeric"
                    placeholderTextColor={Colors.textTertiary}
                  />
                </View>
              </View>
              <View style={styles.inputRow}>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Pierna</Text>
                  <TextInput
                    style={styles.input}
                    value={pierna}
                    onChangeText={setPierna}
                    keyboardType="numeric"
                    placeholderTextColor={Colors.textTertiary}
                  />
                </View>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Pantorrilla</Text>
                  <TextInput
                    style={styles.input}
                    value={pant}
                    onChangeText={setPant}
                    keyboardType="numeric"
                    placeholderTextColor={Colors.textTertiary}
                  />
                </View>
              </View>

              <TouchableOpacity style={styles.saveButton} onPress={guardar}>
                <Text style={styles.saveButtonText}>Guardar Medición</Text>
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
  headerTitle: { fontSize: 24, fontWeight: '700', color: Colors.text, marginBottom: 4 },
  headerSubtitle: { fontSize: 14, color: Colors.textSecondary },
  card: {
    backgroundColor: Colors.bg2,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: '600', color: Colors.text, marginLeft: 8 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statBox: {
    flex: 1,
    minWidth: '22%',
    backgroundColor: Colors.bg3,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statLabel: { fontSize: 11, color: Colors.textSecondary, marginBottom: 4 },
  statValue: { fontSize: 16, fontWeight: '700', color: Colors.text, fontFamily: 'monospace' },
  deltaText: { fontSize: 10, fontWeight: '600', marginTop: 2 },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: 12 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  smallLabel: { fontSize: 11, color: Colors.textSecondary, marginBottom: 2 },
  smallValue: { fontSize: 14, fontWeight: '700', color: Colors.text },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    letterSpacing: 0.5,
    marginVertical: 8,
    textTransform: 'uppercase',
  },
  perimetrosGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  perimBox: {
    backgroundColor: Colors.bg3,
    padding: 8,
    borderRadius: 6,
    minWidth: 70,
    alignItems: 'center',
  },
  perimLabel: { fontSize: 10, color: Colors.textSecondary },
  perimValue: { fontSize: 13, fontWeight: '600', color: Colors.text, fontFamily: 'monospace' },
  historialItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  histDate: { fontSize: 14, fontWeight: '600', color: Colors.text },
  histDetails: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  histGrasa: { fontSize: 12, color: Colors.gold, fontWeight: '500' },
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
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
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
    marginBottom: 16,
  },
  modalTitle: { fontSize: 20, fontWeight: '700', color: Colors.text },
  inputLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 6,
    marginTop: 12,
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
  inputRow: { flexDirection: 'row', gap: 12 },
  inputContainer: { flex: 1 },
  resultBox: {
    backgroundColor: Colors.goldAlpha,
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
    borderWidth: 1,
    borderColor: Colors.gold + '40',
  },
  saveButton: {
    backgroundColor: Colors.gold,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 16,
  },
  saveButtonText: { fontSize: 16, fontWeight: '700', color: Colors.bg1 },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  emptyTitle: { fontSize: 24, fontWeight: '700', color: Colors.text, marginTop: 16 },
  emptyText: { fontSize: 16, color: Colors.textSecondary, textAlign: 'center' },
  emptyHint: { fontSize: 13, color: Colors.textTertiary, marginTop: 4 },
});
