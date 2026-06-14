import React, { useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '@/src/context/AppContext';
import { Colors } from '@/src/constants/colors';
import { diasSinSesion } from '@/src/utils/fitness';
import { LinearGradient } from 'expo-linear-gradient';

export default function InicioScreen() {
  const { afiliado, loading, loadAfiliados, syncStatus } = useApp();
  const router = useRouter();
  const [refreshing, setRefreshing] = React.useState(false);

  useEffect(() => {
    loadAfiliados();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAfiliados();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Colors.gold} />
      </View>
    );
  }

  if (!afiliado) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="account-off" size={80} color={Colors.textTertiary} />
          <Text style={styles.emptyTitle}>No hay afiliados</Text>
          <Text style={styles.emptyText}>Crea tu primer afiliado en la pestaña Afiliados</Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.push('/(tabs)/afiliados')}
          >
            <Text style={styles.primaryButtonText}>Crear Afiliado</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const diasSinEntreno = diasSinSesion(afiliado.sesiones || []);
  const ultimaSesion = afiliado.sesiones?.[0];

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[Colors.bg1, Colors.bg2]}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>FitCoach Pro</Text>
        <View style={styles.syncBadge}>
          <View style={[styles.syncDot, {
            backgroundColor: syncStatus === 'synced' ? Colors.green : 
                           syncStatus === 'syncing' ? Colors.amber : 
                           syncStatus === 'error' ? Colors.red : Colors.textTertiary
          }]} />
          <Text style={styles.syncText}>
            {syncStatus === 'synced' ? 'Sincronizado' : 
             syncStatus === 'syncing' ? 'Sincronizando...' : 
             syncStatus === 'error' ? 'Error' : 'Offline'}
          </Text>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.gold}
          />
        }
      >
        {/* Afiliado Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="account" size={24} color={Colors.gold} />
            <Text style={styles.cardTitle}>{afiliado.nombre}</Text>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Edad</Text>
              <Text style={styles.statValue}>{afiliado.edad}</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Peso</Text>
              <Text style={styles.statValue}>{afiliado.peso} kg</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Altura</Text>
              <Text style={styles.statValue}>{afiliado.altura} cm</Text>
            </View>
          </View>
        </View>

        {/* Status Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="chart-line" size={24} color={Colors.gold} />
            <Text style={styles.cardTitle}>Estado</Text>
          </View>
          <View style={styles.statusContent}>
            <View style={[
              styles.daysBadge,
              { backgroundColor: diasSinEntreno > 3 ? Colors.redAlpha : Colors.greenAlpha }
            ]}>
              <Text style={[
                styles.daysNumber,
                { color: diasSinEntreno > 3 ? Colors.red : Colors.green }
              ]}>
                {diasSinEntreno === 999 ? '—' : diasSinEntreno}
              </Text>
              <Text style={styles.daysLabel}>días sin entrenar</Text>
            </View>
            <View style={styles.sessionsInfo}>
              <Text style={styles.infoLabel}>Total de sesiones</Text>
              <Text style={styles.infoValue}>{afiliado.sesiones?.length || 0}</Text>
            </View>
          </View>
        </View>

        {/* Última sesión */}
        {ultimaSesion && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <MaterialCommunityIcons name="calendar-check" size={24} color={Colors.gold} />
              <Text style={styles.cardTitle}>Última Sesión</Text>
            </View>
            <View style={styles.sessionContent}>
              <View style={styles.sessionRow}>
                <Text style={styles.sessionLabel}>Fecha</Text>
                <Text style={styles.sessionValue}>{ultimaSesion.fecha}</Text>
              </View>
              <View style={styles.sessionRow}>
                <Text style={styles.sessionLabel}>Día</Text>
                <Text style={styles.sessionValue}>{ultimaSesion.dia}</Text>
              </View>
              <View style={styles.sessionRow}>
                <Text style={styles.sessionLabel}>Ejercicios</Text>
                <Text style={styles.sessionValue}>{ultimaSesion.ejercicios?.length || 0}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/(tabs)/sesion')}
          >
            <LinearGradient
              colors={[Colors.gold, Colors.goldDark]}
              style={styles.actionGradient}
            >
              <MaterialCommunityIcons name="dumbbell" size={32} color={Colors.bg1} />
              <Text style={styles.actionText}>Nueva Sesión</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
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
    marginBottom: 8,
  },
  syncBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  syncDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  syncText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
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
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginLeft: 8,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  stat: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.gold,
  },
  statusContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  daysBadge: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  daysNumber: {
    fontSize: 36,
    fontWeight: '700',
    marginBottom: 4,
  },
  daysLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  sessionsInfo: {
    flex: 1,
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.text,
  },
  sessionContent: {
    gap: 12,
  },
  sessionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sessionLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  sessionValue: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '600',
  },
  actionsContainer: {
    marginHorizontal: 16,
    marginTop: 24,
  },
  actionButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  actionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 12,
  },
  actionText: {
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
    marginBottom: 24,
  },
  primaryButton: {
    backgroundColor: Colors.gold,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.bg1,
  },
});
