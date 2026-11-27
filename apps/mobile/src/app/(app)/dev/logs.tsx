import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { useTheme } from '../../../providers/ThemeProvider';
import { appAlert } from '../../../utils/dialog';
import { GlobalBackground } from '../../../components/ui/GlobalBackground';
import { GlassCard } from '../../../components/ui/GlassCard';
import { Typography } from '../../../components/ui/Typography';
import AppIcon from '../../../components/common/AppIcon';
import config from '../../../config';
import { appLogger, AppLogEntry } from '../../../services/logger/appLogger';
import {
  useAuthStore,
  getUserRoles,
  getUserActiveMode,
} from '../../../stores/auth.store';
import { apiClient } from '../../../services/api/client';
import { showToast } from '../../../utils/toast';
import { haptics } from '../../../utils/haptics';

interface BackendLogEntry {
  id: string;
  timestamp: string;
  level: string;
  source: 'backend' | 'mobile';
  category?: string;
  message: string;
  requestId?: string;
  metadata?: Record<string, any>;
}

type SourceTab = 'mobile' | 'backend';
type LevelFilter = 'ALL' | 'INFO' | 'WARN' | 'ERROR';

export default function DevLogsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const user = useAuthStore(s => s.user);
  const roles = useMemo(() => getUserRoles(user), [user]);
  const activeMode = useMemo(() => getUserActiveMode(user), [user]);

  const [tab, setTab] = useState<SourceTab>('mobile');
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileLogs, setMobileLogs] = useState<AppLogEntry[]>(() =>
    appLogger.getLogs(),
  );
  const [backendLogs, setBackendLogs] = useState<BackendLogEntry[]>([]);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [autoRefreshBackend, setAutoRefreshBackend] = useState(true);
  const [healthStatus, setHealthStatus] = useState<{
    state: 'checking' | 'connected' | 'unreachable';
    latencyMs?: number;
    detail?: string;
  }>({ state: 'checking' });

  const healthUrl = useMemo(
    () => config.API_URL.replace(/\/api\/v1\/?$/, '') + '/health',
    [],
  );

  const checkBackendHealth = useCallback(async () => {
    const start = Date.now();
    setHealthStatus(prev => ({ ...prev, state: 'checking' }));
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(healthUrl, { signal: controller.signal });
      clearTimeout(timer);
      const latencyMs = Date.now() - start;
      if (res.ok) {
        const body = await res.json().catch(() => ({}));
        setHealthStatus({
          state: 'connected',
          latencyMs,
          detail: body?.service
            ? `${body.service} (${body.version || 'v1'})`
            : 'Healthy',
        });
      } else {
        setHealthStatus({
          state: 'unreachable',
          latencyMs,
          detail: `HTTP ${res.status}`,
        });
      }
    } catch (err: any) {
      setHealthStatus({
        state: 'unreachable',
        detail: err?.message || 'Connection failed',
      });
    }
  }, [healthUrl]);

  const fetchBackendLogs = useCallback(async () => {
    try {
      setBackendError(null);
      const res = await apiClient.get<{
        success: boolean;
        data?: { entries?: BackendLogEntry[] };
      }>('/dev/logs', {
        params: {
          limit: 150,
          level: levelFilter === 'ALL' ? undefined : levelFilter.toLowerCase(),
          search: searchQuery.trim() || undefined,
        },
      });
      setBackendLogs(res.data?.entries || []);
    } catch (err: any) {
      setBackendError(err?.message || 'Could not load backend logs');
    }
  }, [levelFilter, searchQuery]);

  useEffect(() => {
    return appLogger.subscribe(setMobileLogs);
  }, []);

  useEffect(() => {
    checkBackendHealth();
    fetchBackendLogs();
  }, [checkBackendHealth, fetchBackendLogs]);

  useEffect(() => {
    if (tab !== 'backend' || !autoRefreshBackend) return;
    const id = setInterval(() => {
      fetchBackendLogs();
    }, 3000);
    return () => clearInterval(id);
  }, [tab, autoRefreshBackend, fetchBackendLogs]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await Promise.all([checkBackendHealth(), fetchBackendLogs()]);
    setIsRefreshing(false);
  }, [checkBackendHealth, fetchBackendLogs]);

  const filteredMobileLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mobileLogs.filter(entry => {
      if (levelFilter !== 'ALL' && entry.level.toUpperCase() !== levelFilter) {
        return false;
      }
      if (!q) return true;
      const metaText = entry.metadata
        ? JSON.stringify(entry.metadata).toLowerCase()
        : '';
      return (
        entry.message.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q) ||
        (entry.requestId || '').toLowerCase().includes(q) ||
        metaText.includes(q)
      );
    });
  }, [mobileLogs, levelFilter, searchQuery]);

  const displayedLogs: Array<AppLogEntry | BackendLogEntry> =
    tab === 'mobile' ? filteredMobileLogs : backendLogs;

  const handleCopyAll = async () => {
    haptics.light();
    const text =
      tab === 'mobile'
        ? appLogger.exportText()
        : backendLogs
            .map(
              e =>
                `${e.timestamp} [${e.source.toUpperCase()}] [${e.level.toUpperCase()}]${e.category ? ` [${e.category}]` : ''} ${e.message}${e.metadata ? ` ${JSON.stringify(e.metadata)}` : ''}`,
            )
            .join('\n');
    await Clipboard.setStringAsync(text || '(No logs)');
    showToast.success('Copied logs to clipboard');
  };

  const handleClear = async () => {
    haptics.light();
    if (tab === 'mobile') {
      appLogger.clear();
      showToast.info('Mobile logs cleared');
      return;
    }
    try {
      await apiClient.delete('/dev/logs');
      setBackendLogs([]);
      showToast.info('Backend log buffer cleared');
    } catch (err: any) {
      appAlert('Clear Failed', err?.message || 'Could not clear backend logs');
    }
  };

  const getLevelBadgeStyle = (lvl: string) => {
    const norm = lvl.toLowerCase();
    if (norm === 'error') {
      return { bg: theme.colors.dangerBg, fg: theme.colors.danger };
    }
    if (norm === 'warn') {
      return { bg: theme.colors.warningBg, fg: theme.colors.warning };
    }
    return { bg: theme.colors.successBg, fg: theme.colors.success };
  };

  return (
    <GlobalBackground>
      <View
        style={[
          styles.container,
          { paddingTop: insets.top + 8, paddingBottom: insets.bottom },
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={[
              styles.iconBtn,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.borderLight,
              },
            ]}
          >
            <AppIcon
              name="arrow-left"
              size={18}
              color={theme.colors.textPrimary}
            />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Typography
              variant="h3"
              weight="bold"
              style={{ color: theme.colors.textPrimary }}
            >
              Live Diagnostics & Logs
            </Typography>
            <Text
              style={{ color: theme.colors.textSecondary, fontSize: 11 }}
              numberOfLines={1}
            >
              {config.API_URL}
            </Text>
          </View>
          <TouchableOpacity
            onPress={handleCopyAll}
            style={[
              styles.iconBtn,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.borderLight,
              },
            ]}
          >
            <AppIcon name="copy" size={16} color={theme.colors.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleClear}
            style={[
              styles.iconBtn,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.borderLight,
              },
            ]}
          >
            <AppIcon name="trash-2" size={16} color={theme.colors.danger} />
          </TouchableOpacity>
        </View>

        {/* Connection & Role Diagnostic Card */}
        <GlassCard
          style={[
            styles.statusCard,
            {
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.borderLight,
            },
          ]}
          padding="sm"
        >
          <View style={styles.statusRow}>
            <View style={{ flex: 1 }}>
              <View
                style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
              >
                <View
                  style={[
                    styles.dot,
                    {
                      backgroundColor:
                        healthStatus.state === 'connected'
                          ? theme.colors.success
                          : healthStatus.state === 'checking'
                            ? theme.colors.warning
                            : theme.colors.danger,
                    },
                  ]}
                />
                <Text
                  style={{
                    color: theme.colors.textPrimary,
                    fontSize: 12,
                    fontWeight: '700',
                  }}
                >
                  {healthStatus.state === 'connected'
                    ? `Local Backend Live (${healthStatus.latencyMs}ms)`
                    : healthStatus.state === 'checking'
                      ? 'Checking backend...'
                      : `Unreachable (${healthStatus.detail})`}
                </Text>
              </View>
              <Text
                style={{
                  color: theme.colors.textSecondary,
                  fontSize: 11,
                  marginTop: 3,
                }}
              >
                Roles: {roles.join(', ')} · Mode: {activeMode}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                haptics.light();
                checkBackendHealth();
                if (tab === 'backend') fetchBackendLogs();
              }}
              style={[
                styles.pingBtn,
                { backgroundColor: theme.colors.primary },
              ]}
            >
              <Text
                style={{
                  color: theme.colors.textInverse,
                  fontSize: 11,
                  fontWeight: '700',
                }}
              >
                Ping
              </Text>
            </TouchableOpacity>
          </View>
        </GlassCard>

        {/* Source Tabs */}
        <View style={styles.controlsRow}>
          <View
            style={[
              styles.segmented,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.borderLight,
              },
            ]}
          >
            <TouchableOpacity
              onPress={() => setTab('mobile')}
              style={[
                styles.segBtn,
                tab === 'mobile' && { backgroundColor: theme.colors.primary },
              ]}
            >
              <Text
                style={[
                  styles.segText,
                  {
                    color:
                      tab === 'mobile'
                        ? theme.colors.textInverse
                        : theme.colors.textSecondary,
                  },
                ]}
              >
                App ({filteredMobileLogs.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                setTab('backend');
                fetchBackendLogs();
              }}
              style={[
                styles.segBtn,
                tab === 'backend' && { backgroundColor: theme.colors.primary },
              ]}
            >
              <Text
                style={[
                  styles.segText,
                  {
                    color:
                      tab === 'backend'
                        ? theme.colors.textInverse
                        : theme.colors.textSecondary,
                  },
                ]}
              >
                Backend ({backendLogs.length})
              </Text>
            </TouchableOpacity>
          </View>

          {tab === 'backend' && (
            <TouchableOpacity
              onPress={() => setAutoRefreshBackend(v => !v)}
              style={[
                styles.liveChip,
                {
                  backgroundColor: autoRefreshBackend
                    ? theme.colors.successBg
                    : theme.colors.surface,
                  borderColor: theme.colors.borderLight,
                },
              ]}
            >
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: '700',
                  color: autoRefreshBackend
                    ? theme.colors.success
                    : theme.colors.textSecondary,
                }}
              >
                {autoRefreshBackend ? 'Auto 3s ON' : 'Paused'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Search + Level Filter */}
        <View style={styles.filterWrap}>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Filter logs (e.g. SELF_BOOKING, 403, req id)..."
            placeholderTextColor={theme.colors.textTertiary}
            style={[
              styles.searchInput,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.borderLight,
                color: theme.colors.textPrimary,
              },
            ]}
          />
          <View style={styles.levelRow}>
            {(['ALL', 'INFO', 'WARN', 'ERROR'] as LevelFilter[]).map(lvl => {
              const selected = levelFilter === lvl;
              return (
                <TouchableOpacity
                  key={lvl}
                  onPress={() => setLevelFilter(lvl)}
                  style={[
                    styles.levelChip,
                    {
                      backgroundColor: selected
                        ? theme.colors.primary
                        : theme.colors.surface,
                      borderColor: selected
                        ? theme.colors.primary
                        : theme.colors.borderLight,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: '700',
                      color: selected
                        ? theme.colors.textInverse
                        : theme.colors.textSecondary,
                    }}
                  >
                    {lvl}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Log Stream */}
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={theme.colors.primary}
            />
          }
        >
          {tab === 'backend' && backendError ? (
            <View
              style={[
                styles.errBanner,
                {
                  backgroundColor: theme.colors.dangerBg,
                  borderColor: theme.colors.danger,
                },
              ]}
            >
              <Text style={{ color: theme.colors.danger, fontSize: 12 }}>
                {backendError}
              </Text>
            </View>
          ) : null}

          {displayedLogs.length === 0 ? (
            <View style={{ paddingVertical: 32, alignItems: 'center' }}>
              <Text style={{ color: theme.colors.textSecondary, fontSize: 13 }}>
                No matching logs yet. Perform actions to stream live logs.
              </Text>
            </View>
          ) : (
            displayedLogs.map(item => {
              const badge = getLevelBadgeStyle(item.level);
              const timePart = item.timestamp.includes('T')
                ? item.timestamp.split('T')[1]?.replace('Z', '')
                : item.timestamp;
              return (
                <View
                  key={item.id}
                  style={[
                    styles.logRow,
                    {
                      backgroundColor: theme.colors.card,
                      borderColor: theme.colors.borderLight,
                    },
                  ]}
                >
                  <View style={styles.logHeaderRow}>
                    <View
                      style={[styles.lvlBadge, { backgroundColor: badge.bg }]}
                    >
                      <Text
                        style={{
                          color: badge.fg,
                          fontSize: 10,
                          fontWeight: '800',
                        }}
                      >
                        {item.level.toUpperCase()}
                      </Text>
                    </View>
                    {item.category ? (
                      <Text
                        style={{
                          color: theme.colors.primary,
                          fontSize: 10,
                          fontWeight: '700',
                        }}
                      >
                        {item.category}
                      </Text>
                    ) : null}
                    {item.requestId ? (
                      <Text
                        style={{
                          color: theme.colors.textTertiary,
                          fontSize: 10,
                        }}
                      >
                        #{item.requestId.slice(0, 8)}
                      </Text>
                    ) : null}
                    <Text
                      style={{
                        color: theme.colors.textTertiary,
                        fontSize: 10,
                        marginLeft: 'auto',
                      }}
                    >
                      {timePart}
                    </Text>
                  </View>
                  <Text
                    selectable
                    style={{
                      color: theme.colors.textPrimary,
                      fontSize: 12,
                      marginTop: 4,
                      lineHeight: 16,
                    }}
                  >
                    {item.message}
                  </Text>
                  {item.metadata ? (
                    <Text
                      selectable
                      style={{
                        color: theme.colors.textSecondary,
                        fontSize: 10,
                        marginTop: 4,
                      }}
                    >
                      {JSON.stringify(item.metadata)}
                    </Text>
                  ) : null}
                </View>
              );
            })
          )}
        </ScrollView>
      </View>
    </GlobalBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 14 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusCard: {
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  pingBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  segmented: {
    flex: 1,
    flexDirection: 'row',
    borderRadius: 10,
    borderWidth: 1,
    padding: 3,
    gap: 4,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 7,
    alignItems: 'center',
  },
  segText: { fontSize: 12, fontWeight: '700' },
  liveChip: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  filterWrap: { gap: 8, marginBottom: 8 },
  searchInput: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12,
  },
  levelRow: {
    flexDirection: 'row',
    gap: 6,
  },
  levelChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  listContent: {
    paddingBottom: 24,
    gap: 8,
  },
  errBanner: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 8,
  },
  logRow: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
  },
  logHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  lvlBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
});
