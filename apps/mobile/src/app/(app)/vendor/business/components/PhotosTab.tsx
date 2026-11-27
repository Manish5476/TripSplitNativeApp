import React, { useMemo } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Image,
  RefreshControl,
} from 'react-native';
import DraggableFlatList, {
  RenderItemParams,
  ScaleDecorator,
} from 'react-native-draggable-flatlist';
import { useTheme } from '../../../../../providers/ThemeProvider';
import AppIcon from '../../../../../components/common/AppIcon';
import {
  EmptyState,
  RetryErrorState,
  StatusChip,
} from '../../../../../components/ui';
import { haptics } from '../../../../../utils/haptics';

interface PhotosTabProps {
  media: any[];
  onAddPhoto: () => void;
  onSetCover: (mediaId: string) => void;
  onDeletePhoto: (mediaId: string) => void;
  onReorderPhotos?: (orderedMedia: any[]) => void;
  uploadError?: string | null;
  onRetryUpload?: () => void;
  refreshing?: boolean;
  onRefresh?: () => void;
  bottomInset?: number;
}

export function PhotosTab({
  media,
  onAddPhoto,
  onSetCover,
  onDeletePhoto,
  onReorderPhotos,
  uploadError,
  onRetryUpload,
  refreshing = false,
  onRefresh,
  bottomInset = 32,
}: PhotosTabProps) {
  const theme = useTheme();

  const safeMedia = useMemo(() => {
    const list = Array.isArray(media)
      ? media
      : Array.isArray((media as any)?.media)
        ? (media as any).media
        : Array.isArray((media as any)?.data)
          ? (media as any).data
          : [];
    return [...list].sort(
      (a, b) => (Number(a?.sortOrder) || 0) - (Number(b?.sortOrder) || 0),
    );
  }, [media]);

  const moveItem = (index: number, delta: -1 | 1) => {
    if (!onReorderPhotos) return;
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= safeMedia.length) return;
    const next = [...safeMedia];
    const [moved] = next.splice(index, 1);
    next.splice(nextIdx, 0, moved);
    haptics.selection();
    onReorderPhotos(next);
  };

  const renderHeader = () => (
    <View style={styles.headerSection}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1, marginRight: 8 }}>
          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
            Business Photos ({safeMedia.length})
          </Text>
          <Text
            style={[styles.subtitle, { color: theme.colors.textSecondary }]}
          >
            Hold and drag photos (or use arrows) to reorder gallery display
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            haptics.light();
            onAddPhoto();
          }}
          style={[styles.addBtn, { backgroundColor: theme.colors.primary }]}
        >
          <AppIcon name="plus" size={13} color={theme.colors.textInverse} />
          <Text
            style={[styles.addBtnText, { color: theme.colors.textInverse }]}
          >
            Upload Photo
          </Text>
        </TouchableOpacity>
      </View>

      {uploadError ? (
        <RetryErrorState
          title="Photo upload failed"
          message={uploadError}
          onRetry={onRetryUpload || onAddPhoto}
          retryLabel="Retry Upload"
        />
      ) : null}
    </View>
  );

  if (safeMedia.length === 0) {
    return (
      <View style={styles.emptyWrap}>
        {renderHeader()}
        <EmptyState
          icon="image"
          title="No business photos yet"
          description="Upload photos of your rooms, dining space, or exterior. Photos are compressed before upload."
          actionLabel="Upload First Photo"
          onAction={onAddPhoto}
        />
      </View>
    );
  }

  return (
    <DraggableFlatList
      data={safeMedia}
      keyExtractor={(item, idx) => item?.id || String(idx)}
      onDragEnd={({ data }) => {
        haptics.selection();
        onReorderPhotos?.(data);
      }}
      ListHeaderComponent={renderHeader}
      contentContainerStyle={{
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: bottomInset + 24,
      }}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.primary}
            colors={[theme.colors.primary]}
          />
        ) : undefined
      }
      renderItem={({
        item,
        drag,
        isActive,
        getIndex,
      }: RenderItemParams<any>) => {
        const index = getIndex?.() ?? 0;
        const isCover = item.mediaType === 'cover' || item.isCover;

        return (
          <ScaleDecorator>
            <View
              style={[
                styles.photoRowCard,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: isActive
                    ? theme.colors.businessAccent
                    : theme.colors.border,
                },
              ]}
            >
              <TouchableOpacity
                onLongPress={drag}
                disabled={isActive}
                accessibilityLabel="Drag to reorder photo"
                style={styles.dragHandle}
              >
                <AppIcon
                  name="grip-vertical"
                  size={18}
                  color={theme.colors.textSecondary}
                />
              </TouchableOpacity>

              <Image
                source={{ uri: item.url }}
                style={styles.thumb}
                resizeMode="cover"
              />

              <View style={styles.metaCol}>
                <View style={styles.badgeRow}>
                  <Text
                    style={[
                      styles.orderLabel,
                      { color: theme.colors.textPrimary },
                    ]}
                  >
                    #{index + 1}
                  </Text>
                  {isCover ? (
                    <StatusChip variant="verified" label="Cover Photo" />
                  ) : (
                    <StatusChip variant="neutral" label="Gallery" />
                  )}
                </View>

                <View style={styles.actionsRow}>
                  {!isCover && (
                    <TouchableOpacity
                      onPress={() => {
                        haptics.selection();
                        onSetCover(item.id);
                      }}
                      style={[
                        styles.smallBtn,
                        {
                          backgroundColor: theme.colors.surfaceElevated,
                          borderColor: theme.colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.smallBtnText,
                          { color: theme.colors.textPrimary },
                        ]}
                      >
                        Make Cover
                      </Text>
                    </TouchableOpacity>
                  )}

                  {index > 0 && (
                    <TouchableOpacity
                      onPress={() => moveItem(index, -1)}
                      accessibilityLabel="Move photo up"
                      style={[
                        styles.iconActionBtn,
                        {
                          backgroundColor: theme.colors.surfaceElevated,
                          borderColor: theme.colors.border,
                        },
                      ]}
                    >
                      <AppIcon
                        name="arrow-up"
                        size={14}
                        color={theme.colors.textPrimary}
                      />
                    </TouchableOpacity>
                  )}

                  {index < safeMedia.length - 1 && (
                    <TouchableOpacity
                      onPress={() => moveItem(index, 1)}
                      accessibilityLabel="Move photo down"
                      style={[
                        styles.iconActionBtn,
                        {
                          backgroundColor: theme.colors.surfaceElevated,
                          borderColor: theme.colors.border,
                        },
                      ]}
                    >
                      <AppIcon
                        name="arrow-down"
                        size={14}
                        color={theme.colors.textPrimary}
                      />
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    onPress={() => {
                      haptics.light();
                      onDeletePhoto(item.id);
                    }}
                    accessibilityLabel="Delete photo"
                    style={[
                      styles.iconActionBtn,
                      {
                        backgroundColor: theme.colors.surfaceElevated,
                        borderColor: `${theme.colors.negative}55`,
                      },
                    ]}
                  >
                    <AppIcon
                      name="trash-2"
                      size={14}
                      color={theme.colors.negative}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </ScaleDecorator>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  emptyWrap: {
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 12,
  },
  headerSection: {
    gap: 12,
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  photoRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    padding: 10,
    marginBottom: 10,
    gap: 10,
  },
  dragHandle: {
    paddingHorizontal: 4,
    paddingVertical: 14,
  },
  thumb: {
    width: 78,
    height: 78,
    borderRadius: 12,
  },
  metaCol: {
    flex: 1,
    gap: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  orderLabel: {
    fontSize: 13,
    fontWeight: '800',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  smallBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  smallBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  iconActionBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
