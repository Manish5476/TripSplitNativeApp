import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { useTheme } from '../../../../providers/ThemeProvider';
import { Typography } from '../../../../components/ui/Typography';
import AppIcon from '../../../../components/common/AppIcon';
import { haptics } from '../../../../utils/haptics';

interface TripSplitPickerModalProps {
  visible: boolean;
  trips: any[];
  onClose: () => void;
  onSelectTrip: (tripId: string) => void;
}

export function TripSplitPickerModal({
  visible,
  trips,
  onClose,
  onSelectTrip,
}: TripSplitPickerModalProps) {
  const theme = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View
          style={[
            styles.modalCard,
            {
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.borderLight,
            },
          ]}
        >
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <View>
              <Typography
                variant="body"
                weight="bold"
                style={{ color: theme.colors.textPrimary, fontSize: 16 }}
              >
                Select Trip to Split Expense
              </Typography>
              <Typography
                variant="caption"
                style={{
                  color: theme.colors.textSecondary,
                  marginTop: 2,
                  fontSize: 11,
                }}
              >
                Divide this luxury booking cost equally or by custom shares
              </Typography>
            </View>

            <TouchableOpacity
              onPress={() => {
                haptics.light();
                onClose();
              }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={[
                styles.closeBtn,
                { backgroundColor: theme.colors.surface },
              ]}
            >
              <AppIcon name="x" size={16} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Trip Selection List */}
          <ScrollView
            style={styles.tripsList}
            showsVerticalScrollIndicator={false}
          >
            {trips.length === 0 ? (
              <View style={styles.emptyTrips}>
                <AppIcon
                  name="compass"
                  size={32}
                  color={theme.colors.textTertiary}
                />
                <Typography
                  variant="caption"
                  style={{
                    color: theme.colors.textSecondary,
                    marginTop: 8,
                    textAlign: 'center',
                  }}
                >
                  No active travel groups found. Create a trip first.
                </Typography>
              </View>
            ) : (
              trips.map((t: any) => {
                const tripId = t._id || t.id;
                return (
                  <TouchableOpacity
                    key={tripId}
                    activeOpacity={0.7}
                    style={[
                      styles.tripItem,
                      {
                        backgroundColor: theme.colors.surface,
                        borderColor: theme.colors.borderLight,
                      },
                    ]}
                    onPress={() => {
                      haptics.medium();
                      onSelectTrip(tripId);
                    }}
                  >
                    <View
                      style={[
                        styles.tripIconBox,
                        { backgroundColor: theme.colors.primaryBg },
                      ]}
                    >
                      <AppIcon
                        name="compass"
                        size={16}
                        color={theme.colors.primary}
                      />
                    </View>

                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Typography
                        variant="body"
                        weight="bold"
                        style={{
                          color: theme.colors.textPrimary,
                          fontSize: 14,
                        }}
                        numberOfLines={1}
                      >
                        {t.title || t.name}
                      </Typography>
                      {t.destination ? (
                        <Typography
                          variant="caption"
                          style={{
                            color: theme.colors.textSecondary,
                            fontSize: 11,
                            marginTop: 1,
                          }}
                          numberOfLines={1}
                        >
                          {t.destination}
                        </Typography>
                      ) : null}
                    </View>

                    <AppIcon
                      name="chevron-right"
                      size={16}
                      color={theme.colors.textSecondary}
                    />
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tripsList: {
    maxHeight: 280,
  },
  tripItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
  },
  tripIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyTrips: {
    padding: 24,
    alignItems: 'center',
  },
});
