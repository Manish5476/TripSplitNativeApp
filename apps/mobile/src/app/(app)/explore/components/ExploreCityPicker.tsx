import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../../../providers/ThemeProvider';
import { Typography } from '../../../../components/ui/Typography';
import { haptics } from '../../../../utils/haptics';

interface ExploreCityPickerProps {
  selectedCity: string;
  onSelectCity: (city: string) => void;
  destinations?: any[];
}

const DESTINATION_IMAGES: Record<string, string> = {
  Goa: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=400&auto=format&fit=crop&q=80',
  Manali:
    'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=400&auto=format&fit=crop&q=80',
  Jaipur:
    'https://images.unsplash.com/photo-1603262110263-fb010d6e59d4?w=400&auto=format&fit=crop&q=80',
  Munnar:
    'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=400&auto=format&fit=crop&q=80',
  Udaipur:
    'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=400&auto=format&fit=crop&q=80',
  Rishikesh:
    'https://images.unsplash.com/photo-1596706972412-f04c63ee005b?w=400&auto=format&fit=crop&q=80',
};

const DEFAULT_CITIES = [
  'Goa',
  'Manali',
  'Jaipur',
  'Munnar',
  'Udaipur',
  'Rishikesh',
];

export function ExploreCityPicker({
  selectedCity,
  onSelectCity,
  destinations = [],
}: ExploreCityPickerProps) {
  const theme = useTheme();

  const cities =
    destinations.length > 0
      ? destinations.map((d: any) => d.name || d.city || d.title)
      : DEFAULT_CITIES;

  return (
    <View style={styles.container}>
      <Typography variant="caption" weight="bold" style={styles.sectionTitle}>
        SELECT DESTINATION
      </Typography>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollList}
      >
        {cities.map((city: string) => {
          const isSelected = selectedCity.toLowerCase() === city.toLowerCase();
          const imageUrl =
            DESTINATION_IMAGES[city] ||
            'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400';

          return (
            <TouchableOpacity
              key={city}
              activeOpacity={0.85}
              onPress={() => {
                haptics.selection();
                onSelectCity(city);
              }}
              style={[
                styles.cityCard,
                {
                  borderColor: isSelected
                    ? theme.colors.primary
                    : 'transparent',
                  borderWidth: isSelected ? 2 : 0,
                },
              ]}
            >
              <Image source={{ uri: imageUrl }} style={styles.cityImage} />
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.7)']}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.cityTextOverlay}>
                <Typography
                  variant="caption"
                  weight="bold"
                  style={styles.cityName}
                >
                  {city}
                </Typography>
                {isSelected && <View style={styles.activeDot} />}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  sectionTitle: {
    fontSize: 10,
    letterSpacing: 1,
    color: '#64748B',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  scrollList: {
    gap: 10,
  },
  cityCard: {
    width: 100,
    height: 70,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
  },
  cityImage: {
    width: '100%',
    height: '100%',
  },
  cityTextOverlay: {
    position: 'absolute',
    bottom: 6,
    left: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cityName: {
    color: '#FFFFFF',
    fontSize: 12,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
});
