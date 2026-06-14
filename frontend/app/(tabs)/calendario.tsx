import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '@/src/context/AppContext';
import { Colors } from '@/src/constants/colors';
import { LinearGradient } from 'expo-linear-gradient';

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const DIAS_SEMANA = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

export default function CalendarioScreen() {
  const { afiliado } = useApp();
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  // Fechas con sesión
  const sesionesPorFecha = useMemo(() => {
    if (!afiliado) return new Map();
    const map = new Map();
    (afiliado.sesiones || []).forEach((s) => {
      const fechaList = map.get(s.fecha) || [];
      fechaList.push(s);
      map.set(s.fecha, fechaList);
    });
    return map;
  }, [afiliado]);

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

  // Calcular días del mes
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startWeekDay = (firstDay.getDay() + 6) % 7; // Lunes = 0

  const days: (number | null)[] = [];
  for (let i = 0; i < startWeekDay; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  // Stats del mes
  const sesionesDelMes = (afiliado.sesiones || []).filter((s) => {
    const [y, m] = s.fecha.split('-');
    return parseInt(y) === year && parseInt(m) === month + 1;
  });

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
  };

  const formatFecha = (d: number) => {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  };

  const isToday = (d: number) => {
    return today.getFullYear() === year && today.getMonth() === month && today.getDate() === d;
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.bg1, Colors.bg2]} style={styles.header}>
        <Text style={styles.headerTitle}>Calendario</Text>
        <Text style={styles.headerSubtitle}>{afiliado.nombre}</Text>
      </LinearGradient>

      <ScrollView style={styles.scrollView}>
        {/* Navigation */}
        <View style={styles.monthNav}>
          <TouchableOpacity onPress={prevMonth} style={styles.navButton}>
            <MaterialCommunityIcons name="chevron-left" size={28} color={Colors.gold} />
          </TouchableOpacity>
          <View style={styles.monthTitle}>
            <Text style={styles.monthName}>{MESES[month]}</Text>
            <Text style={styles.yearText}>{year}</Text>
          </View>
          <TouchableOpacity onPress={nextMonth} style={styles.navButton}>
            <MaterialCommunityIcons name="chevron-right" size={28} color={Colors.gold} />
          </TouchableOpacity>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="dumbbell" size={24} color={Colors.gold} />
            <Text style={styles.statValue}>{sesionesDelMes.length}</Text>
            <Text style={styles.statLabel}>Sesiones</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="fire" size={24} color={Colors.amber} />
            <Text style={styles.statValue}>
              {sesionesDelMes.reduce((acc, s) => acc + (s.ejercicios?.length || 0), 0)}
            </Text>
            <Text style={styles.statLabel}>Ejercicios</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="chart-line" size={24} color={Colors.green} />
            <Text style={styles.statValue}>
              {sesionesDelMes.reduce((acc, s) => {
                const totalSeries = (s.ejercicios || []).reduce(
                  (a, e) => a + (e.series?.length || 0),
                  0
                );
                return acc + totalSeries;
              }, 0)}
            </Text>
            <Text style={styles.statLabel}>Series</Text>
          </View>
        </View>

        {/* Calendar */}
        <View style={styles.calendarCard}>
          {/* Días de la semana */}
          <View style={styles.weekRow}>
            {DIAS_SEMANA.map((d, i) => (
              <Text key={i} style={styles.weekDay}>
                {d}
              </Text>
            ))}
          </View>

          {/* Días */}
          <View style={styles.daysGrid}>
            {days.map((d, i) => {
              if (d === null) {
                return <View key={i} style={styles.dayBox} />;
              }
              const fecha = formatFecha(d);
              const sesion = sesionesPorFecha.get(fecha);
              const hasSession = !!sesion;
              const today_ = isToday(d);

              return (
                <View
                  key={i}
                  style={[
                    styles.dayBox,
                    hasSession && styles.dayBoxActive,
                    today_ && styles.dayBoxToday,
                  ]}
                >
                  <Text style={[
                    styles.dayText,
                    hasSession && styles.dayTextActive,
                    today_ && styles.dayTextToday,
                  ]}>
                    {d}
                  </Text>
                  {hasSession && (
                    <View style={styles.dotContainer}>
                      <View style={styles.dot} />
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </View>

        {/* Lista de sesiones del mes */}
        {sesionesDelMes.length > 0 && (
          <View style={styles.sesionesCard}>
            <Text style={styles.cardTitle}>Sesiones del mes</Text>
            {sesionesDelMes.map((s, i) => (
              <View key={i} style={styles.sesionItem}>
                <View style={styles.sesionLeft}>
                  <View style={styles.sesionDate}>
                    <Text style={styles.sesionDateNum}>{s.fecha.split('-')[2]}</Text>
                    <Text style={styles.sesionDateMonth}>{MESES[parseInt(s.fecha.split('-')[1]) - 1].substring(0, 3)}</Text>
                  </View>
                  <View>
                    <Text style={styles.sesionDia}>{s.dia}</Text>
                    <Text style={styles.sesionEjs}>{s.ejercicios?.length || 0} ejercicios</Text>
                  </View>
                </View>
                <MaterialCommunityIcons name="check-circle" size={24} color={Colors.green} />
              </View>
            ))}
          </View>
        )}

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
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.bg2,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  navButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.bg3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthTitle: { alignItems: 'center' },
  monthName: { fontSize: 20, fontWeight: '700', color: Colors.text },
  yearText: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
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
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 4,
    fontFamily: 'monospace',
  },
  statLabel: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  calendarCard: {
    backgroundColor: Colors.bg2,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  weekDay: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: Colors.gold,
    textAlign: 'center',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayBox: {
    width: '14.28%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 4,
  },
  dayBoxActive: {
    backgroundColor: Colors.goldAlpha,
    borderRadius: 6,
  },
  dayBoxToday: {
    borderWidth: 1.5,
    borderColor: Colors.gold,
    borderRadius: 6,
  },
  dayText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  dayTextActive: {
    color: Colors.gold,
    fontWeight: '700',
  },
  dayTextToday: {
    color: Colors.text,
    fontWeight: '700',
  },
  dotContainer: {
    position: 'absolute',
    bottom: 4,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.gold,
  },
  sesionesCard: {
    backgroundColor: Colors.bg2,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  sesionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sesionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  sesionDate: {
    width: 48,
    alignItems: 'center',
    marginRight: 12,
  },
  sesionDateNum: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.gold,
    fontFamily: 'monospace',
  },
  sesionDateMonth: {
    fontSize: 10,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sesionDia: { fontSize: 15, fontWeight: '600', color: Colors.text },
  sesionEjs: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  emptyTitle: { fontSize: 24, fontWeight: '700', color: Colors.text, marginTop: 16 },
});
