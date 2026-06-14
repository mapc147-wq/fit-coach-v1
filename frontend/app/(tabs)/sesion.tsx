import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '@/src/context/AppContext';
import { Colors } from '@/src/constants/colors';
import { today, calcRM1 } from '@/src/utils/fitness';
import { api } from '@/src/services/api';
import { Ejercicio, Serie } from '@/src/types';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle } from 'react-native-svg';

export default function SesionScreen() {
  const { afiliado, refreshAfiliado } = useApp();
  const [fecha, setFecha] = useState(today());
  const [dia, setDia] = useState('');
  const [repsMin, setRepsMin] = useState(6);
  const [repsMax, setRepsMax] = useState(10);
  const [notasGenerales, setNotasGenerales] = useState('');
  const [seriesData, setSeriesData] = useState<{ [key: number]: Serie[] }>({});
  const [openEj, setOpenEj] = useState<{ [key: number]: boolean }>({});
  const [loading, setLoading] = useState(false);
  
  // Timer
  const [timerSeg, setTimerSeg] = useState(120);
  const [timerMax, setTimerMax] = useState(120);
  const [timerRunning, setTimerRunning] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const dias = afiliado?.plan ? Object.keys(afiliado.plan) : [];
  const ejercicios: Ejercicio[] = (afiliado && dia) ? (afiliado.plan[dia] || []) : [];

  useEffect(() => {
    if (dias.length > 0 && !dia) {
      setDia(dias[0]);
    }
  }, [afiliado]);

  useEffect(() => {
    initSeries();
  }, [dia, afiliado]);

  useEffect(() => {
    if (timerRunning) {
      timerRef.current = setInterval(() => {
        setTimerSeg(s => {
          if (s <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            setTimerRunning(false);
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerRunning]);

  const initSeries = async () => {
    if (!afiliado || !dia || ejercicios.length === 0) return;

    const init: { [key: number]: Serie[] } = {};
    
    for (let idx = 0; idx < ejercicios.length; idx++) {
      const e = ejercicios[idx];
      let pSug = 0;
      let rSug = Math.round((repsMin + repsMax) / 2);

      if (e.tipo === 'reps') {
        try {
          pSug = await api.calcPesoSugerido(
            afiliado.id,
            e.ej,
            dia,
            repsMin,
            repsMax,
            e.prog,
            e.rm
          );
          rSug = await api.calcRepsSugeridas(
            afiliado.id,
            e.ej,
            dia,
            repsMin,
            repsMax
          );
        } catch (error) {
          console.error('Error calculando sugerencias:', error);
        }
      }

      init[idx] = [
        { peso: pSug, reps: rSug, notas: '' },
        { peso: pSug, reps: rSug, notas: '' },
        { peso: pSug, reps: rSug, notas: '' },
      ];
    }

    setSeriesData(init);
    setOpenEj({});

    if (ejercicios.length > 0) {
      const seg = (parseInt(ejercicios[0].desc?.toString() || '2') || 2) * 60;
      setTimerSeg(seg);
      setTimerMax(seg);
    }
  };

  const toggleEj = (idx: number) => {
    setOpenEj(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const updateSerie = (ejIdx: number, sIdx: number, field: keyof Serie, val: any) => {
    setSeriesData(prev => {
      const copy = { ...prev };
      copy[ejIdx] = copy[ejIdx].map((s, i) => i === sIdx ? { ...s, [field]: val } : s);
      return copy;
    });
  };

  const addSerie = async (ejIdx: number) => {
    if (!afiliado) return;
    
    const e = ejercicios[ejIdx];
    let pSug = 0;
    let rSug = Math.round((repsMin + repsMax) / 2);

    if (e.tipo === 'reps') {
      try {
        pSug = await api.calcPesoSugerido(
          afiliado.id,
          e.ej,
          dia,
          repsMin,
          repsMax,
          e.prog,
          e.rm
        );
        rSug = await api.calcRepsSugeridas(
          afiliado.id,
          e.ej,
          dia,
          repsMin,
          repsMax
        );
      } catch (error) {
        console.error('Error calculando sugerencias:', error);
      }
    }

    setSeriesData(prev => ({
      ...prev,
      [ejIdx]: [...(prev[ejIdx] || []), { peso: pSug, reps: rSug, notas: '' }]
    }));
  };

  const guardarSesion = async () => {
    if (!afiliado) {
      Alert.alert('Error', 'No hay afiliado seleccionado');
      return;
    }

    const ejerciciosSesion = ejercicios
      .map((e, idx) => ({
        nombre: e.ej,
        tipo: e.tipo || 'reps',
        series: (seriesData[idx] || []).filter(s => s.reps > 0 || s.peso > 0),
      }))
      .filter(e => e.series.length > 0);

    if (ejerciciosSesion.length === 0) {
      Alert.alert('Error', 'Debes completar al menos un ejercicio');
      return;
    }

    setLoading(true);
    try {
      await api.addSesion(afiliado.id, {
        fecha,
        dia,
        ejercicios: ejerciciosSesion,
        notas: notasGenerales,
      });
      
      await refreshAfiliado();
      setNotasGenerales('');
      initSeries();
      Alert.alert('Éxito', 'Sesión guardada correctamente');
    } catch (error) {
      console.error('Error guardando sesión:', error);
      Alert.alert('Error', 'No se pudo guardar la sesión');
    } finally {
      setLoading(false);
    }
  };

  const timerM = Math.floor(timerSeg / 60);
  const timerS = timerSeg % 60;
  const timerPct = timerMax > 0 ? timerSeg / timerMax : 0;
  const timerColor = timerSeg <= 10 ? Colors.red : timerSeg <= 30 ? Colors.amber : Colors.gold;
  const circumference = 2 * Math.PI * 37;
  const arcOffset = circumference * (1 - timerPct);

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

  if (dias.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="calendar-blank" size={80} color={Colors.textTertiary} />
          <Text style={styles.emptyTitle}>Sin plan de entrenamiento</Text>
          <Text style={styles.emptyText}>Configura un plan en la pestaña Perfil</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.bg1, Colors.bg2]} style={styles.header}>
        <Text style={styles.headerTitle}>Sesión de Entrenamiento</Text>
        <Text style={styles.headerSubtitle}>{afiliado.nombre}</Text>
      </LinearGradient>

      <ScrollView style={styles.scrollView}>
        {/* Config Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="calendar" size={20} color={Colors.gold} />
            <Text style={styles.cardTitle}>Configuración</Text>
          </View>

          <View style={styles.inputRow}>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Fecha</Text>
              <TextInput
                style={styles.input}
                value={fecha}
                onChangeText={setFecha}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={Colors.textTertiary}
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Día</Text>
              <View style={styles.pickerContainer}>
                <Text style={styles.pickerText}>{dia}</Text>
              </View>
            </View>
          </View>

          <View style={styles.rangeContainer}>
            <Text style={styles.rangeTitle}>RANGO DE PROGRESIÓN</Text>
            <View style={styles.rangeRow}>
              <Text style={styles.rangeLabel}>Mín. reps: {repsMin}</Text>
              <View style={styles.rangeButtons}>
                <TouchableOpacity
                  style={styles.rangeButton}
                  onPress={() => setRepsMin(Math.max(3, repsMin - 1))}
                >
                  <MaterialCommunityIcons name="minus" size={20} color={Colors.text} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.rangeButton}
                  onPress={() => setRepsMin(Math.min(12, repsMin + 1))}
                >
                  <MaterialCommunityIcons name="plus" size={20} color={Colors.text} />
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.rangeRow}>
              <Text style={styles.rangeLabel}>Máx. reps: {repsMax}</Text>
              <View style={styles.rangeButtons}>
                <TouchableOpacity
                  style={styles.rangeButton}
                  onPress={() => setRepsMax(Math.max(4, repsMax - 1))}
                >
                  <MaterialCommunityIcons name="minus" size={20} color={Colors.text} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.rangeButton}
                  onPress={() => setRepsMax(Math.min(20, repsMax + 1))}
                >
                  <MaterialCommunityIcons name="plus" size={20} color={Colors.text} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {/* Timer Card */}
        {ejercicios.length > 0 && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <MaterialCommunityIcons name="timer" size={20} color={Colors.gold} />
              <Text style={styles.cardTitle}>Descanso</Text>
            </View>
            <View style={styles.timerContent}>
              <Svg width={90} height={90} viewBox="0 0 90 90">
                <Circle
                  cx={45}
                  cy={45}
                  r={37}
                  fill="none"
                  stroke={Colors.bg4}
                  strokeWidth={5}
                />
                <Circle
                  cx={45}
                  cy={45}
                  r={37}
                  fill="none"
                  stroke={timerColor}
                  strokeWidth={5}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={arcOffset}
                  rotation="-90"
                  origin="45, 45"
                />
              </Svg>
              <View style={styles.timerTextContainer}>
                <Text style={styles.timerText}>
                  {timerM}:{String(timerS).padStart(2, '0')}
                </Text>
              </View>
              <View style={styles.timerButtons}>
                <TouchableOpacity
                  style={styles.timerButton}
                  onPress={() => setTimerRunning(r => !r)}
                >
                  <Text style={styles.timerButtonText}>
                    {timerRunning ? 'Pausar' : timerSeg === 0 ? 'Iniciar' : 'Continuar'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.timerButton, styles.timerButtonSecondary]}
                  onPress={() => {
                    if (timerRef.current) clearInterval(timerRef.current);
                    setTimerRunning(false);
                    setTimerSeg(timerMax);
                  }}
                >
                  <Text style={styles.timerButtonTextSecondary}>Reset</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {/* Ejercicios */}
        {ejercicios.map((ej, ejIdx) => (
          <EjercicioCard
            key={ejIdx}
            ejercicio={ej}
            ejIdx={ejIdx}
            series={seriesData[ejIdx] || []}
            open={openEj[ejIdx] || false}
            onToggle={() => toggleEj(ejIdx)}
            onUpdateSerie={updateSerie}
            onAddSerie={() => addSerie(ejIdx)}
            repsMin={repsMin}
            repsMax={repsMax}
            afiliado={afiliado}
            dia={dia}
          />
        ))}

        {/* Notas */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="note-text" size={20} color={Colors.gold} />
            <Text style={styles.cardTitle}>Notas Generales</Text>
          </View>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={notasGenerales}
            onChangeText={setNotasGenerales}
            placeholder="Observaciones de la sesión..."
            placeholderTextColor={Colors.textTertiary}
            multiline
            numberOfLines={4}
          />
        </View>

        {/* Guardar Button */}
        <TouchableOpacity
          style={[styles.saveButton, loading && styles.saveButtonDisabled]}
          onPress={guardarSesion}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={Colors.bg1} />
          ) : (
            <>
              <MaterialCommunityIcons name="content-save" size={24} color={Colors.bg1} />
              <Text style={styles.saveButtonText}>Guardar Sesión</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

interface EjercicioCardProps {
  ejercicio: Ejercicio;
  ejIdx: number;
  series: Serie[];
  open: boolean;
  onToggle: () => void;
  onUpdateSerie: (ejIdx: number, sIdx: number, field: keyof Serie, val: any) => void;
  onAddSerie: () => void;
  repsMin: number;
  repsMax: number;
  afiliado: any;
  dia: string;
}

function EjercicioCard({
  ejercicio,
  ejIdx,
  series,
  open,
  onToggle,
  onUpdateSerie,
  onAddSerie,
  repsMin,
  repsMax,
}: EjercicioCardProps) {
  const esTiempo = ejercicio.tipo === 'tiempo';

  return (
    <View style={styles.ejercicioCard}>
      <TouchableOpacity style={styles.ejercicioHeader} onPress={onToggle}>
        <View style={styles.ejercicioHeaderLeft}>
          <View style={styles.ejercicioNumber}>
            <Text style={styles.ejercicioNumberText}>{ejIdx + 1}</Text>
          </View>
          <Text style={styles.ejercicioNombre}>{ejercicio.ej}</Text>
        </View>
        <MaterialCommunityIcons
          name={open ? 'chevron-up' : 'chevron-down'}
          size={24}
          color={Colors.gold}
        />
      </TouchableOpacity>

      {open && (
        <View style={styles.ejercicioContent}>
          {series.map((serie, sIdx) => (
            <SerieRow
              key={sIdx}
              serie={serie}
              sIdx={sIdx}
              ejIdx={ejIdx}
              esTiempo={esTiempo}
              repsMin={repsMin}
              repsMax={repsMax}
              onUpdateSerie={onUpdateSerie}
              prog={ejercicio.prog}
            />
          ))}
          <TouchableOpacity style={styles.addSerieButton} onPress={onAddSerie}>
            <MaterialCommunityIcons name="plus-circle" size={20} color={Colors.gold} />
            <Text style={styles.addSerieText}>Agregar Serie</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

interface SerieRowProps {
  serie: Serie;
  sIdx: number;
  ejIdx: number;
  esTiempo: boolean;
  repsMin: number;
  repsMax: number;
  onUpdateSerie: (ejIdx: number, sIdx: number, field: keyof Serie, val: any) => void;
  prog: number;
}

function SerieRow({
  serie,
  sIdx,
  ejIdx,
  esTiempo,
  repsMin,
  repsMax,
  onUpdateSerie,
  prog,
}: SerieRowProps) {
  const rm1 = calcRM1(serie.peso, serie.reps);
  const sobre = serie.reps > repsMax;
  const bajo = serie.reps < repsMin;
  const col = sobre ? Colors.green : bajo ? Colors.amber : Colors.gold;
  const next = sobre ? (serie.peso + prog).toFixed(1) : serie.peso.toFixed(1);
  const nReps = sobre ? repsMin : Math.min(serie.reps + 1, repsMax);

  return (
    <View style={styles.serieContainer}>
      <View style={styles.serieHeader}>
        <View style={styles.serieNumber}>
          <Text style={styles.serieNumberText}>{sIdx + 1}</Text>
        </View>
        {!esTiempo && serie.peso > 0 && serie.reps > 0 && (
          <View style={[styles.badge, { backgroundColor: sobre ? Colors.greenAlpha : bajo ? Colors.amberAlpha : Colors.goldAlpha }]}>
            <Text style={[styles.badgeText, { color: col }]}>
              {sobre ? '↑ SUBE' : bajo ? '= MANTÉN' : '✓ RANGO'}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.serieInputs}>
        <View style={styles.serieInput}>
          <Text style={styles.serieLabel}>{esTiempo ? 'Tiempo (s)' : 'Peso (kg)'}</Text>
          <TextInput
            style={styles.serieTextInput}
            value={serie.peso > 0 ? serie.peso.toString() : ''}
            onChangeText={t => onUpdateSerie(ejIdx, sIdx, 'peso', parseFloat(t) || 0)}
            keyboardType="numeric"
            placeholder="0"
            placeholderTextColor={Colors.textTertiary}
          />
        </View>
        <View style={styles.serieInput}>
          <Text style={styles.serieLabel}>{esTiempo ? 'Reps' : 'Reps'}</Text>
          <TextInput
            style={styles.serieTextInput}
            value={serie.reps > 0 ? serie.reps.toString() : ''}
            onChangeText={t => onUpdateSerie(ejIdx, sIdx, 'reps', parseInt(t) || 0)}
            keyboardType="numeric"
            placeholder="0"
            placeholderTextColor={Colors.textTertiary}
          />
        </View>
      </View>

      {!esTiempo && serie.peso > 0 && serie.reps > 0 && (
        <View style={[styles.infoBox, { borderLeftColor: col }]}>
          <View style={styles.infoRow}>
            <View>
              <Text style={styles.infoLabel}>1RM est.</Text>
              <Text style={[styles.infoValue, { color: col }]}>{rm1.toFixed(1)} kg</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.infoLabel}>Próxima</Text>
              <Text style={[styles.infoValue, { color: col }]}>{next} kg × {nReps}r</Text>
            </View>
          </View>
          <Text style={styles.infoHint}>
            {sobre ? `>${repsMax}r → +${prog}kg próx.` : bajo ? `<${repsMin}r → mantén peso` : `${serie.reps}r en rango ${repsMin}–${repsMax}`}
          </Text>
        </View>
      )}

      <TextInput
        style={[styles.input, { marginTop: 8 }]}
        value={serie.notas}
        onChangeText={t => onUpdateSerie(ejIdx, sIdx, 'notas', t)}
        placeholder="Notas de esta serie..."
        placeholderTextColor={Colors.textTertiary}
      />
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
    fontSize: 24,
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
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginLeft: 8,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  inputContainer: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 6,
    fontWeight: '500',
  },
  input: {
    backgroundColor: Colors.bg3,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: Colors.text,
  },
  pickerContainer: {
    backgroundColor: Colors.bg3,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 12,
  },
  pickerText: {
    fontSize: 14,
    color: Colors.text,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  rangeContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: Colors.greenAlpha,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.green + '30',
  },
  rangeTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.green,
    letterSpacing: 1,
    marginBottom: 12,
  },
  rangeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  rangeLabel: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '500',
  },
  rangeButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  rangeButton: {
    width: 36,
    height: 36,
    backgroundColor: Colors.bg3,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerContent: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  timerTextContainer: {
    position: 'absolute',
    top: 35,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  timerText: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
    fontFamily: 'monospace',
  },
  timerButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  timerButton: {
    backgroundColor: Colors.gold,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  timerButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.bg1,
  },
  timerButtonSecondary: {
    backgroundColor: Colors.bg3,
  },
  timerButtonTextSecondary: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  ejercicioCard: {
    backgroundColor: Colors.bg2,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  ejercicioHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  ejercicioHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  ejercicioNumber: {
    width: 28,
    height: 28,
    borderRadius: 4,
    backgroundColor: Colors.goldAlpha,
    borderWidth: 1,
    borderColor: Colors.gold + '40',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  ejercicioNumberText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.gold,
    fontFamily: 'monospace',
  },
  ejercicioNombre: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    flex: 1,
  },
  ejercicioContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  serieContainer: {
    backgroundColor: Colors.bg3,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  serieHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  serieNumber: {
    width: 24,
    height: 24,
    borderRadius: 4,
    backgroundColor: Colors.bg1,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  serieNumberText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.gold,
    fontFamily: 'monospace',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  serieInputs: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  serieInput: {
    flex: 1,
  },
  serieLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 6,
    fontWeight: '500',
  },
  serieTextInput: {
    backgroundColor: Colors.bg2,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 6,
    padding: 10,
    fontSize: 16,
    color: Colors.text,
    fontWeight: '600',
    textAlign: 'center',
    fontFamily: 'monospace',
  },
  infoBox: {
    padding: 10,
    borderRadius: 6,
    backgroundColor: Colors.bg1,
    borderLeftWidth: 2,
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  infoLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  infoHint: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  addSerieButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    backgroundColor: Colors.goldAlpha,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.gold + '30',
    marginTop: 4,
  },
  addSerieText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.gold,
    marginLeft: 8,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.gold,
    marginHorizontal: 16,
    marginTop: 24,
    padding: 18,
    borderRadius: 12,
    gap: 12,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    fontSize: 18,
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
});
