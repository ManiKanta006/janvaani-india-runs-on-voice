import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Location from 'expo-location';
import { LocateFixed, MapPin, Search, X } from 'lucide-react-native';
import { COLORS, SHADOWS, SIZES } from '../theme/tokens';

export interface Coords {
  latitude: number;
  longitude: number;
}

export interface LocationPickerModalProps {
  visible: boolean;
  initialCoords: Coords | null;
  initialAddress: string;
  onConfirm: (address: string, coords: Coords) => void;
  onClose: () => void;
}

const HYDERABAD_COORDS: Coords = {
  latitude: 17.385,
  longitude: 78.4867,
};

function buildOsmEmbedUrl(coords: Coords): string {
  const delta = 0.008;
  const minLon = (coords.longitude - delta).toFixed(6);
  const minLat = (coords.latitude - delta).toFixed(6);
  const maxLon = (coords.longitude + delta).toFixed(6);
  const maxLat = (coords.latitude + delta).toFixed(6);
  return `https://www.openstreetmap.org/export/embed.html?bbox=${minLon}%2C${minLat}%2C${maxLon}%2C${maxLat}&layer=mapnik&marker=${coords.latitude.toFixed(6)}%2C${coords.longitude.toFixed(6)}`;
}

export default function LocationPickerModal({
  visible,
  initialCoords,
  initialAddress,
  onConfirm,
  onClose,
}: LocationPickerModalProps) {
  const [pinCoords, setPinCoords] = useState<Coords>(initialCoords ?? HYDERABAD_COORDS);
  const [latInput, setLatInput] = useState(String((initialCoords ?? HYDERABAD_COORDS).latitude));
  const [lngInput, setLngInput] = useState(String((initialCoords ?? HYDERABAD_COORDS).longitude));
  const [addressInput, setAddressInput] = useState(initialAddress);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  const handleSearchLocation = useCallback(async () => {
    const query = searchQuery.trim();
    if (!query) return;

    setSearchError(null);
    setIsSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`
      );
      if (!res.ok) {
        setSearchError('Search service unavailable right now.');
        return;
      }
      const items = (await res.json()) as { lat?: string; lon?: string; display_name?: string }[];
      if (items.length === 0 || !items[0].lat || !items[0].lon) {
        setSearchError(`No location found for "${query}".`);
        return;
      }
      const coords: Coords = {
        latitude: parseFloat(items[0].lat),
        longitude: parseFloat(items[0].lon),
      };
      if (!Number.isFinite(coords.latitude) || !Number.isFinite(coords.longitude)) {
        setSearchError(`No location found for "${query}".`);
        return;
      }
      setPinCoords(coords);
      setLatInput(coords.latitude.toFixed(5));
      setLngInput(coords.longitude.toFixed(5));
      if (items[0].display_name) {
        setAddressInput(items[0].display_name);
      }
    } catch {
      setSearchError('Unable to search for that location right now.');
    } finally {
      setIsSearching(false);
    }
  }, [searchQuery]);

  const applyCoordinateInputs = useCallback(
    (nextLatStr: string, nextLngStr: string) => {
      const lat = parseFloat(nextLatStr);
      const lng = parseFloat(nextLngStr);
      if (Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        setPinCoords({ latitude: lat, longitude: lng });
      }
    },
    []
  );

  const handleResetToLiveGps = useCallback(async () => {
    setIsLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const coords: Coords = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      };
      setPinCoords(coords);
      setLatInput(coords.latitude.toFixed(5));
      setLngInput(coords.longitude.toFixed(5));

      let formatted = '';
      try {
        const geo = await Location.reverseGeocodeAsync(coords);
        if (geo.length > 0) {
          const g = geo[0];
          formatted = [g.name, g.street, g.district, g.city || g.region]
            .filter(Boolean)
            .join(', ');
        }
      } catch {
        // expo-location reverseGeocodeAsync is unavailable on web; fall through to Nominatim
      }

      if (!formatted) {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.latitude}&lon=${coords.longitude}`
          );
          if (res.ok) {
            const data = (await res.json()) as { display_name?: string };
            if (data.display_name) {
              formatted = data.display_name;
            }
          }
        } catch {
          // Ignore network error
        }
      }

      setAddressInput(
        formatted || `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`
      );
    } catch {
      // Keep existing coordinates on web fallback
    } finally {
      setIsLocating(false);
    }
  }, []);

  const handleConfirm = useCallback(() => {
    const resolvedAddress =
      addressInput.trim() || `${pinCoords.latitude.toFixed(5)}, ${pinCoords.longitude.toFixed(5)}`;
    onConfirm(resolvedAddress, pinCoords);
  }, [addressInput, onConfirm, pinCoords]);

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <View style={styles.headerText}>
              <Text style={styles.title}>Pick Pin Location</Text>
              <Text style={styles.subtitle}>Preview map and adjust address or coordinates</Text>
            </View>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={onClose}
              accessibilityLabel="Close location picker"
            >
              <X size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.searchBarRow}>
            <View style={styles.searchInputWrap}>
              <Search size={15} color={COLORS.textSecondary} />
              <TextInput
                style={styles.searchInput}
                value={searchQuery}
                onChangeText={(val) => {
                  setSearchQuery(val);
                  if (searchError) setSearchError(null);
                }}
                placeholder="Search area, street, or landmark..."
                placeholderTextColor={COLORS.textMuted}
                onSubmitEditing={() => void handleSearchLocation()}
              />
            </View>
            <TouchableOpacity
              style={styles.searchBtn}
              onPress={() => void handleSearchLocation()}
              disabled={isSearching || !searchQuery.trim()}
              activeOpacity={0.8}
            >
              {isSearching ? (
                <ActivityIndicator size="small" color={COLORS.surface} />
              ) : (
                <Text style={styles.searchBtnText}>Search</Text>
              )}
            </TouchableOpacity>
          </View>
          {searchError && <Text style={styles.searchErrorText}>{searchError}</Text>}

          <View style={styles.mapFrame}>
            {React.createElement('iframe', {
              src: buildOsmEmbedUrl(pinCoords),
              title: 'Selected Pin Map Preview',
              style: { width: '100%', height: '100%', border: 0 },
              loading: 'lazy',
            })}
          </View>

          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <MapPin size={14} color={COLORS.success} />
              <Text style={styles.label}>ADDRESS</Text>
            </View>
            <TextInput
              style={styles.input}
              value={addressInput}
              onChangeText={setAddressInput}
              placeholder="Enter street, landmark, or locality"
              placeholderTextColor={COLORS.textMuted}
            />
          </View>

          <View style={styles.coordsRow}>
            <View style={styles.coordCol}>
              <Text style={styles.label}>LATITUDE</Text>
              <TextInput
                style={styles.input}
                value={latInput}
                onChangeText={(val) => {
                  setLatInput(val);
                  applyCoordinateInputs(val, lngInput);
                }}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.coordCol}>
              <Text style={styles.label}>LONGITUDE</Text>
              <TextInput
                style={styles.input}
                value={lngInput}
                onChangeText={(val) => {
                  setLngInput(val);
                  applyCoordinateInputs(latInput, val);
                }}
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.gpsBtn}
              onPress={() => void handleResetToLiveGps()}
              disabled={isLocating}
              activeOpacity={0.8}
            >
              {isLocating ? (
                <ActivityIndicator size="small" color={COLORS.primary} />
              ) : (
                <LocateFixed size={16} color={COLORS.primary} />
              )}
              <Text style={styles.gpsBtnText}>Reset to Live GPS</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.confirmBtn}
              onPress={handleConfirm}
              activeOpacity={0.85}
            >
              <Text style={styles.confirmBtnText}>Use This Pin Location</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SIZES.md,
  },
  container: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius.lg,
    padding: SIZES.md,
    ...SHADOWS.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SIZES.sm,
  },
  headerText: {
    flex: 1,
    paddingRight: SIZES.sm,
  },
  title: {
    fontSize: SIZES.font.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: SIZES.font.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
    marginBottom: SIZES.sm,
  },
  searchInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: SIZES.radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  searchInput: {
    flex: 1,
    fontSize: SIZES.font.sm,
    color: COLORS.text,
    paddingVertical: 0,
  },
  searchBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: SIZES.radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBtnText: {
    color: COLORS.surface,
    fontSize: SIZES.font.sm,
    fontWeight: '700',
  },
  searchErrorText: {
    fontSize: SIZES.font.xs,
    color: COLORS.error,
    marginBottom: SIZES.xs,
  },
  mapFrame: {
    height: 220,
    borderRadius: SIZES.radius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SIZES.sm + 4,
    backgroundColor: COLORS.surfaceAlt,
  },
  fieldGroup: {
    marginBottom: SIZES.sm,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  label: {
    fontSize: SIZES.font.xs,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  input: {
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: SIZES.radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: SIZES.font.sm,
    color: COLORS.text,
  },
  coordsRow: {
    flexDirection: 'row',
    gap: SIZES.sm,
    marginBottom: SIZES.md,
  },
  coordCol: {
    flex: 1,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: SIZES.sm,
  },
  gpsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: SIZES.radius.full,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  gpsBtnText: {
    fontSize: SIZES.font.sm,
    fontWeight: '600',
    color: COLORS.primary,
  },
  confirmBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: SIZES.radius.full,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  confirmBtnText: {
    color: COLORS.surface,
    fontSize: SIZES.font.sm,
    fontWeight: '700',
  },
});
