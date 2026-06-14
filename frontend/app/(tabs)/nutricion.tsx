import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '@/src/context/AppContext';
import { Colors } from '@/src/constants/colors';
import { calcNutricion, ACT_LABELS, ACT_OPTIONS } from '@/src/utils/fitness';
import { LinearGradient } from 'expo-linear-gradient';

const OBJ_DEFICIT = [-0.25, -0.20, -0.15, -0.10, -0.05];
const OBJ_SUPER = [0, 0.05, 0.10, 0.15, 0.20];

const LABEL_MAP: { [key: string]: string } = {
  '-0.25': 'Máximo', '-0.2': 'Agresivo', '-0.15': 'Moderado',
  '-0.1': 'Suave', '-0.05': 'Recomp.',
  '0': 'Mantenim.', '0.05': 'Limpio', '0.1': 'Volumen',
  '0.15': 'Agresivo', '0.2': 'Máximo',
};

export default function NutricionScreen() {
  const { afiliado, updateAfiliado } = useApp();
  
  const [act, setAct] = useState(1.55);
  const [objPct, setObjPct] = useState(0);
  const [protKg, setProtKg] = useState(2.0);
  const [grasKg, setGrasKg] = useState(0.9);
  const [aguaKg, setAguaKg] = useState(35);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    if (afiliado) {
      setAct(afiliado.actividad || 1.55);
      setObjPct(afiliado.objPct ?? 0);
      setProtKg(afiliado.protKg || 2.0);
      setGrasKg(afiliado.grasKg || 0.9);
      setAguaKg(afiliado.aguaKg || 35);
    }
  }, [afiliado?.id]);

  if (!afiliado) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="account-off" size={80} color={Colors.textTertiary} />
          <Text style={styles.emptyTitle}>No hay afiliado</Text>
          <Text style={styles.emptyText}>Selecciona un afiliado primero</Text>
        </View>
      </View>
    );
  }

  const result = calcNutricion({
    peso: afiliado.peso,
    altura: afiliado.altura,
    edad: afiliado.edad,
    sexo: afiliado.sexo,
    actividad: act,
    objPct,
    protKg,
    grasKg,
    aguaKg,
  });

  const objLabel = objPct === 0
    ? 'Mantenimiento'
    : objPct > 0
    ? `Superávit +${Math.round(objPct * 100)}%`
    : `Déficit ${Math.round(objPct * 100)}%`;

  const pProt = Math.round((result.prot * 4 / result.cal) * 100);
  const pCarbs = Math.round((result.carbs * 4 / result.cal) * 100);
  const pGrasas = 100 - pProt - pCarbs;

  const aplicar = async () => {
    try {
      await updateAfiliado({
        actividad: act,
        objPct,
        protKg,
        grasKg,
        aguaKg,
        calorias: result.cal,
        proteina: result.prot,
        carbs: result.carbs,
        grasas: result.grasas,
        agua: result.agua,
        tmb: result.tmb,
      });
      setApplied(true);
      setTimeout(() => setApplied(false), 2000);
      Alert.alert('Éxito', 'Plan nutricional aplicado al perfil');
    } catch (error) {
      Alert.alert('Error', 'No se pudo aplicar el plan');
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.bg1, Colors.bg2]} style={styles.header}>
        <Text style={styles.headerTitle}>Nutrición</Text>
        <Text style={styles.headerSubtitle}>{afiliado.nombre}</Text>
      </LinearGradient>

      <ScrollView style={styles.scrollView}>
        {/* Resumen Actual */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="chart-pie" size={20} color={Colors.gold} />
            <Text style={styles.cardTitle}>Nutrición Actual</Text>
          </View>
          <View style={styles.macrosGrid}>
            <View style={styles.macroBox}>
              <Text style={styles.macroLabel}>Kcal</Text>
              <Text style={[styles.macroValue, { color: Colors.gold }]}>{afiliado.calorias || '—'}</Text>
            </View>
            <View style={styles.macroBox}>
              <Text style={styles.macroLabel}>Prot</Text>
              <Text style={styles.macroValue}>{afiliado.proteina || 0}g</Text>
            </View>
            <View style={styles.macroBox}>
              <Text style={styles.macroLabel}>Carbs</Text>
              <Text style={styles.macroValue}>{afiliado.carbs || 0}g</Text>
            </View>
            <View style={styles.macroBox}>
              <Text style={styles.macroLabel}>Grasas</Text>
              <Text style={styles.macroValue}>{afiliado.grasas || 0}g</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <Text style={styles.infoText}>
            Agua: {afiliado.agua || 0}L · TMB: {afiliado.tmb || 0} kcal · {objLabel}
          </Text>
        </View>

        {/* Nivel de Actividad */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="run-fast" size={20} color={Colors.gold} />
            <Text style={styles.cardTitle}>Nivel de Actividad</Text>
          </View>
          {ACT_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[styles.actOption, act === opt.value && styles.actOptionActive]}
              onPress={() => setAct(opt.value)}
            >
              <View>
                <Text style={[styles.actLabel, act === opt.value && styles.actLabelActive]}>
                  {opt.label}
                </Text>
                <Text style={styles.actDesc}>{opt.desc}</Text>
              </View>
              {act === opt.value && (
                <MaterialCommunityIcons name="check-circle" size={20} color={Colors.gold} />
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Objetivo Calórico */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="target" size={20} color={Colors.gold} />
            <Text style={styles.cardTitle}>Objetivo Calórico</Text>
          </View>
          
          <Text style={styles.sectionLabel}>Déficit</Text>
          <View style={styles.objGrid}>
            {OBJ_DEFICIT.map((v) => (
              <TouchableOpacity
                key={v}
                style={[styles.objBtn, objPct === v && styles.objBtnActiveDeficit]}
                onPress={() => setObjPct(v)}
              >
                <Text style={[styles.objPct, objPct === v && styles.objPctActive]}>
                  {Math.round(Math.abs(v) * 100)}%
                </Text>
                <Text style={[styles.objSub, objPct === v && styles.objSubActive]}>
                  {LABEL_MAP[String(v)]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.sectionLabel, { marginTop: 16 }]}>Mantenimiento / Superávit</Text>
          <View style={styles.objGrid}>
            {OBJ_SUPER.map((v) => (
              <TouchableOpacity
                key={v}
                style={[styles.objBtn, objPct === v && styles.objBtnActiveSuper]}
                onPress={() => setObjPct(v)}
              >
                <Text style={[styles.objPct, objPct === v && styles.objPctActive]}>
                  +{Math.round(Math.abs(v) * 100)}%
                </Text>
                <Text style={[styles.objSub, objPct === v && styles.objSubActive]}>
                  {LABEL_MAP[String(v)]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Macros por kg */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="weight" size={20} color={Colors.gold} />
            <Text style={styles.cardTitle}>Distribución de Macros</Text>
          </View>
          
          <View style={styles.inputRow}>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Proteína (g/kg)</Text>
              <TextInput
                style={styles.input}
                value={protKg.toString()}
                onChangeText={(t) => setProtKg(parseFloat(t) || 0)}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Grasas (g/kg)</Text>
              <TextInput
                style={styles.input}
                value={grasKg.toString()}
                onChangeText={(t) => setGrasKg(parseFloat(t) || 0)}
                keyboardType="numeric"
              />
            </View>
          </View>
          
          <Text style={[styles.inputLabel, { marginTop: 12 }]}>Agua (ml/kg)</Text>
          <TextInput
            style={styles.input}
            value={aguaKg.toString()}
            onChangeText={(t) => setAguaKg(parseInt(t) || 0)}
            keyboardType="numeric"
          />
        </View>

        {/* Resultado Calculado */}
        <View style={[styles.card, styles.resultCard]}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="calculator" size={20} color={Colors.gold} />
            <Text style={styles.cardTitle}>Resultado Calculado</Text>
          </View>

          <View style={styles.macrosGrid}>
            <View style={styles.macroBox}>
              <Text style={styles.macroLabel}>TMB</Text>
              <Text style={styles.macroValue}>{result.tmb}</Text>
            </View>
            <View style={styles.macroBox}>
              <Text style={styles.macroLabel}>TDEE</Text>
              <Text style={styles.macroValue}>{result.tdee}</Text>
            </View>
            <View style={styles.macroBox}>
              <Text style={styles.macroLabel}>Objetivo</Text>
              <Text style={[styles.macroValue, { color: Colors.gold }]}>{result.cal}</Text>
            </View>
            <View style={styles.macroBox}>
              <Text style={styles.macroLabel}>Agua</Text>
              <Text style={[styles.macroValue, { color: Colors.gold }]}>{result.agua}L</Text>
            </View>
          </View>

          <Text style={styles.objLabel}>
            {objLabel} · {ACT_LABELS[act] || ''}
          </Text>

          {/* Bar de Macros */}
          <View style={styles.macroBar}>
            <View style={[styles.macroBarFill, { backgroundColor: Colors.gold, flex: pProt }]} />
            <View style={[styles.macroBarFill, { backgroundColor: Colors.green, flex: pCarbs }]} />
            <View style={[styles.macroBarFill, { backgroundColor: Colors.amber, flex: pGrasas }]} />
          </View>
          <View style={styles.macroLegend}>
            <Text style={styles.legendText}>Prot {pProt}%</Text>
            <Text style={styles.legendText}>Carbs {pCarbs}%</Text>
            <Text style={styles.legendText}>Grasas {pGrasas}%</Text>
          </View>

          <Text style={[styles.objLabel, { marginTop: 12 }]}>
            P: {result.prot}g · C: {result.carbs}g · G: {result.grasas}g
          </Text>
        </View>

        {/* Aplicar */}
        <TouchableOpacity
          style={[styles.applyButton, applied && styles.applyButtonApplied]}
          onPress={aplicar}
        >
          <MaterialCommunityIcons
            name={applied ? 'check' : 'content-save'}
            size={24}
            color={Colors.bg1}
          />
          <Text style={styles.applyButtonText}>
            {applied ? 'Aplicado ✓' : 'Aplicar al perfil'}
          </Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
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
  card: {
    backgroundColor: Colors.bg2,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  resultCard: {
    borderColor: Colors.gold + '40',
    backgroundColor: Colors.bg2,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: '600', color: Colors.text, marginLeft: 8 },
  macrosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  macroBox: {
    flex: 1,
    minWidth: '22%',
    backgroundColor: Colors.bg3,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  macroLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginBottom: 4,
    fontWeight: '500',
  },
  macroValue: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    fontFamily: 'monospace',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 12,
  },
  infoText: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  actOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: Colors.bg3,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  actOptionActive: {
    backgroundColor: Colors.goldAlpha,
    borderColor: Colors.gold,
  },
  actLabel: { fontSize: 15, fontWeight: '600', color: Colors.text },
  actLabelActive: { color: Colors.gold },
  actDesc: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    letterSpacing: 0.5,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  objGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  objBtn: {
    flex: 1,
    minWidth: '18%',
    padding: 10,
    borderRadius: 6,
    backgroundColor: Colors.bg3,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  objBtnActiveDeficit: {
    backgroundColor: Colors.redAlpha,
    borderColor: Colors.red,
  },
  objBtnActiveSuper: {
    backgroundColor: Colors.greenAlpha,
    borderColor: Colors.green,
  },
  objPct: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
    fontFamily: 'monospace',
  },
  objPctActive: { color: Colors.gold },
  objSub: {
    fontSize: 9,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  objSubActive: { color: Colors.text },
  inputRow: { flexDirection: 'row', gap: 12 },
  inputContainer: { flex: 1 },
  inputLabel: {
    fontSize: 12,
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
    fontSize: 16,
    color: Colors.text,
    fontFamily: 'monospace',
    textAlign: 'center',
  },
  objLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 12,
  },
  macroBar: {
    flexDirection: 'row',
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    marginTop: 16,
    backgroundColor: Colors.bg3,
  },
  macroBarFill: {
    height: '100%',
  },
  macroLegend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 8,
  },
  legendText: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  applyButton: {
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
  applyButtonApplied: { backgroundColor: Colors.green },
  applyButtonText: {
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
});
