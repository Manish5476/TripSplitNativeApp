import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Image,
  Platform,
} from 'react-native';
import { useTheme } from '../../../../../providers/ThemeProvider';
import AppIcon from '../../../../../components/common/AppIcon';
import { EmptyState } from '../../../../../components/ui/EmptyState';
import { haptics } from '../../../../../utils/haptics';

interface PhotosTabProps {
  media: any[];
  onAddPhoto: () => void;
  onSetCover: (mediaId: string) => void;
  onDeletePhoto: (mediaId: string) => void;
}

export function PhotosTab({
  media,
  onAddPhoto,
  onSetCover,
  onDeletePhoto,
}: PhotosTabProps) {
  const theme = useTheme();

  const safeMedia: any[] = Array.isArray(media)
    ? media
    : Array.isArray((media as any)?.media)
      ? (media as any).media
      : Array.isArray((media as any)?.data)
        ? (media as any).data
        : [];

  return (
    <View style={styles.container}>
      {/* Header Row */}
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
            Photos & Storefront ({safeMedia.length})
          </Text>
          <Text
            style={[styles.subtitle, { color: theme.colors.textSecondary }]}
          >
            High-resolution property images, rooms, and dining atmosphere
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

      {/* Photos Grid */}
      {media.length === 0 ? (
        <EmptyState
          icon="image"
          title="No storefront photos yet"
          description="Upload attractive photos of your rooms, grounds, and dining facilities to build traveler trust."
          actionLabel="Upload First Photo"
          onAction={onAddPhoto}
        />
      ) : (
        <View style={styles.grid}>
          {media.map((item: any) => {
            const isCover = item.mediaType === 'cover' || item.isCover;
            return (
              <View
                key={item.id}
                style={[
                  styles.photoCard,
                  {
                    backgroundColor: theme.colors.card,
                    borderColor: theme.colors.borderLight,
                  },
                ]}
              >
                <Image
                  source={{ uri: item.url }}
                  style={styles.photoThumb}
                  resizeMode="cover"
                />

                {isCover && (
                  <View
                    style={[
                      styles.coverBadge,
                      { backgroundColor: theme.colors.primary },
                    ]}
                  >
                    <Text
                      style={[
                        styles.coverBadgeText,
                        { color: theme.colors.textInverse },
                      ]}
                    >
                      ★ COVER
                    </Text>
                  </View>
                )}

                <View style={styles.cardActions}>
                  {!isCover && (
                    <TouchableOpacity
                      onPress={() => {
                        haptics.selection();
                        onSetCover(item.id);
                      }}
                      style={[
                        styles.setCoverBtn,
                        {
                          backgroundColor: theme.colors.primaryBg,
                          borderColor: theme.colors.borderLight,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.setCoverText,
                          { color: theme.colors.textPrimary },
                        ]}
                      >
                        Make Cover
                      </Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    onPress={() => {
                      haptics.light();
                      onDeletePhoto(item.id);
                    }}
                    style={styles.deletePhotoBtn}
                  >
                    <AppIcon
                      name="trash-2"
                      size={14}
                      color={theme.colors.danger}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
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
    paddingVertical: 7,
    borderRadius: 9,
  },
  addBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  photoCard: {
    width: '48%',
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  photoThumb: {
    width: '100%',
    height: 120,
  },
  coverBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  coverBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 8,
  },
  setCoverBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  setCoverText: {
    fontSize: 10,
    fontWeight: '700',
  },
  deletePhotoBtn: {
    padding: 4,
  },
});
