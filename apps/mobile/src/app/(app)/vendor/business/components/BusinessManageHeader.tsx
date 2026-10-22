import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../../../../../providers/ThemeProvider';
import AppIcon from '../../../../../components/common/AppIcon';
import { haptics } from '../../../../../utils/haptics';

interface BusinessManageHeaderProps {
  businessName: string;
  category?: string;
  onEdit: () => void;
}

export function BusinessManageHeader({
  businessName,
  category,
  onEdit,
}: BusinessManageHeaderProps) {
  const theme = useTheme();

  return (
    <View style={styles.header}>
      {/* Back Button */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => {
          haptics.light();
          router.back();
        }}
        style={[
          styles.iconBtn,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.borderLight,
          },
        ]}
      >
        <AppIcon name="arrow-left" size={18} color={theme.colors.textPrimary} />
      </TouchableOpacity>

      {/* Title & Category Info */}
      <View style={styles.titleWrap}>
        <Text
          style={[styles.title, { color: theme.colors.textPrimary }]}
          numberOfLines={1}
        >
          {businessName}
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Operations & CRM Hub · {category?.toUpperCase() || 'MANAGED VENUE'}
        </Text>
      </View>

      {/* Edit Profile Action */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => {
          haptics.selection();
          onEdit();
        }}
        style={[
          styles.editBtn,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.borderLight,
          },
        ]}
      >
        <AppIcon name="edit-3" size={14} color={theme.colors.textPrimary} />
        <Text style={[styles.editBtnText, { color: theme.colors.textPrimary }]}>
          Edit
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 11,
    marginTop: 2,
    fontWeight: '500',
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  editBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
