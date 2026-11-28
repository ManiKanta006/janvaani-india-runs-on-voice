import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, { MapPressEvent, Marker, MarkerDragStartEndEvent, PROVIDER_GOOGLE } from 'react-native-maps';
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

const DEFAULT_DELTA = {
  latitudeDelta: 0.012,
  longitudeDelta: 0.012,
};

function formatGeoAddress(geo: Location.LocationGeocodedAddress, fallback: Coords): string {
  const parts = [geo.name, geo.street, geo.district, geo.city || geo.region]
    .filter((p): p is string => Boolean(p && p.trim()))
    .map((p) => p.trim());
  const deduped = parts.filter((item, idx) => parts.indexOf(item) === idx);
  if (deduped.length > 0) {
    return deduped.join(', ');
  }
  return `${fallback.latitude.toFixed(5)}, ${fallback.longitude.toFixed(5)}`;
}

export default function LocationPickerModal({
  visible,
  initialCoords,
  initialAddress,
  onConfirm,
  onClose,
}: LocationPickerModalProps) {
  const mapRef = useRef<MapView | null>(null);
  const [pinCoords, setPinCoords] = useState<Coords>(initialCoords ?? HYDERABAD_COORDS);
  const [previewAddress, setPreviewAddress] = useState<string>(initialAddress);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  const reverseGeocodePin = useCallback(async (coords: Coords) => {
    setIsGeocoding(true);
    try {
      const results = await Location.reverseGeocodeAsync(coords);
      if (results.length > 0) {
        setPreviewAddress(formatGeoAddress(results[0], coords));
      } else {
        setPreviewAddress(`${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`);
      }
    } catch {
      setPreviewAddress(`${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`);
    } finally {
      setIsGeocoding(false);
    }
  }, []);

  useEffect(() => {
    if (!visible) return;
    const startCoords = initialCoords ?? HYDERABAD_COORDS;
    mapRef.current?.animateToRegion({ ...startCoords, ...DEFAULT_DELTA }, 250);
  }, [visible, initialCoords]);

  const handlePinChange = useCallback(
    (coords: Coords) => {
      setPinCoords(coords);
      void reverseGeocodePin(coords);
    },
    [reverseGeocodePin]
  );

  const handleMapPress = useCallback(
    (event: MapPressEvent) => {
      handlePinChange(event.nativeEvent.coordinate);
    },
    [handlePinChange]
  );

  const handleMarkerDragEnd = useCallback(
    (event: MarkerDragStartEndEvent) => {
      handlePinChange(event.nativeEvent.coordinate);
    },
    [handlePinChange]
  );

  const handleResetToLiveGps = useCallback(async () => {
    setIsLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Location Permission', 'Please enable location access to use live GPS.');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const coords: Coords = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      };
      setPinCoords(coords);
      mapRef.current?.animateToRegion({ ...coords, ...DEFAULT_DELTA }, 350);
      await reverseGeocodePin(coords);
    } catch {
      Alert.alert('GPS Unavailable', 'Could not fetch your current GPS location.');
    } finally {
      setIsLocating(false);
    }
  }, [reverseGeocodePin]);

  const handleConfirm = useCallback(() => {
    const resolvedAddress =
      previewAddress.trim() || `${pinCoords.latitude.toFixed(5)}, ${pinCoords.longitude.toFixed(5)}`;
    onConfirm(resolvedAddress, pinCoords);
  }, [onConfirm, pinCoords, previewAddress]);

  const handleSearchLocation = useCallback(async () => {
    const query = searchQuery.trim();
    if (!query) return;

    Keyboard.dismiss();
    setIsSearching(true);
    try {
      let found: Coords | null = null;
      let fallbackDisplay: string | null = null;

      try {
        const geocoded = await Location.geocodeAsync(query);
        if (geocoded.length > 0) {
          found = {
            latitude: geocoded[0].latitude,
            longitude: geocoded[0].longitude,
          };
        }
      } catch {
        // Fall through to Nominatim lookup
      }

      if (!found) {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`,
          { headers: { 'User-Agent': 'JanVaani-App/1.0' } }
        );
        if (res.ok) {
          const items = (await res.json()) as { lat?: string; lon?: string; display_name?: string }[];
          if (items.length > 0 && items[0].lat && items[0].lon) {
            found = {
              latitude: parseFloat(items[0].lat),
              longitude: parseFloat(items[0].lon),
            };
            fallbackDisplay = items[0].display_name ?? null;
          }
        }
      }

      if (!found || !Number.isFinite(found.latitude) || !Number.isFinite(found.longitude)) {
        Alert.alert('Location Not Found', `Could not find "${query}". Try adding a city or landmark.`);
        return;
      }

      setPinCoords(found);
      mapRef.current?.animateToRegion({ ...found, ...DEFAULT_DELTA }, 350);
      if (fallbackDisplay) {
        setPreviewAddress(fallbackDisplay);
      } else {
        await reverseGeocodePin(found);
      }
    } catch {
      Alert.alert('Search Failed', 'Unable to search for that location right now.');
    } finally {
      setIsSearching(false);
    }
  }, [reverseGeocodePin, searchQuery]);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.root}>
        {/* Top Bar */}
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.title}>Drop Pin Location</Text>
            <Text style={styles.subtitle}>Tap map or drag pin to exact issue spot</Text>
          </View>
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={onClose}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityLabel="Close location picker"
          >
            <X size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBarWrap}>
          <View style={styles.searchInputWrap}>
            <Search size={16} color={COLORS.textSecondary} />
            <TextInput
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search area, street, or landmark..."
              placeholderTextColor={COLORS.textMuted}
              returnKeyType="search"
              onSubmitEditing={() => void handleSearchLocation()}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearchQuery('')}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityLabel="Clear search"
              >
                <X size={15} color={COLORS.textMuted} />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity
            style={styles.searchBtn}
            onPress={() => void handleSearchLocation()}
            disabled={isSearching || !searchQuery.trim()}
            activeOpacity={0.8}
            accessibilityLabel="Search location"
          >
            {isSearching ? (
              <ActivityIndicator size="small" color={COLORS.surface} />
            ) : (
              <Text style={styles.searchBtnText}>Go</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Interactive Map */}
        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            style={styles.map}
            provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
            initialRegion={{ ...(initialCoords ?? HYDERABAD_COORDS), ...DEFAULT_DELTA }}
            onPress={handleMapPress}
          >
            <Marker
              coordinate={pinCoords}
              draggable
              onDragEnd={handleMarkerDragEnd}
              pinColor={COLORS.primary}
              title="Complaint Location"
              description={previewAddress}
            />
          </MapView>

          <TouchableOpacity
            style={styles.gpsFab}
            onPress={() => void handleResetToLiveGps()}
            disabled={isLocating}
            activeOpacity={0.8}
            accessibilityLabel="Reset to Live GPS"
          >
            {isLocating ? (
              <ActivityIndicator size="small" color={COLORS.primary} />
            ) : (
              <LocateFixed size={18} color={COLORS.primary} />
            )}
            <Text style={styles.gpsFabText}>Reset to Live GPS</Text>
          </TouchableOpacity>
        </View>

        {/* Bottom Preview & Confirm */}
        <View style={styles.footer}>
          <View style={styles.previewCard}>
            <View style={styles.previewIcon}>
              <MapPin size={18} color={COLORS.success} />
            </View>
            <View style={styles.previewContent}>
              <Text style={styles.previewLabel}>SELECTED PIN ADDRESS</Text>
              {isGeocoding ? (
                <View style={styles.geocodingRow}>
                  <ActivityIndicator size="small" color={COLORS.primary} />
                  <Text style={styles.geocodingText}>Resolving street address...</Text>
                </View>
              ) : (
                <Text style={styles.previewAddress} numberOfLines={2}>
                  {previewAddress}
                </Text>
              )}
              <Text style={styles.coordsText}>
                {pinCoords.latitude.toFixed(5)}, {pinCoords.longitude.toFixed(5)}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.confirmBtn}
            onPress={handleConfirm}
            activeOpacity={0.85}
            accessibilityLabel="Use This Pin Location"
          >
            <Text style={styles.confirmBtnText}>Use This Pin Location</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    paddingTop: 52,
    paddingHorizontal: SIZES.md,
    paddingBottom: SIZES.sm + 4,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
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
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBarWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
    backgroundColor: COLORS.surface,
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  searchInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: SIZES.radius.full,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: SIZES.font.sm,
    color: COLORS.text,
    paddingVertical: 0,
  },
  searchBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: SIZES.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBtnText: {
    color: COLORS.surface,
    fontSize: SIZES.font.sm,
    fontWeight: '700',
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  gpsFab: {
    position: 'absolute',
    right: SIZES.md,
    bottom: SIZES.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: SIZES.radius.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.md,
  },
  gpsFabText: {
    fontSize: SIZES.font.sm,
    fontWeight: '600',
    color: COLORS.primary,
  },
  footer: {
    backgroundColor: COLORS.surface,
    padding: SIZES.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    ...SHADOWS.md,
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: SIZES.radius.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SIZES.sm + 4,
    marginBottom: SIZES.md,
  },
  previewIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.successLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SIZES.sm + 2,
  },
  previewContent: {
    flex: 1,
  },
  previewLabel: {
    fontSize: SIZES.font.xs,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  previewAddress: {
    fontSize: SIZES.font.md,
    fontWeight: '600',
    color: COLORS.text,
    lineHeight: 20,
  },
  coordsText: {
    fontSize: SIZES.font.xs,
    color: COLORS.textMuted,
    marginTop: 3,
  },
  geocodingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  geocodingText: {
    fontSize: SIZES.font.sm,
    color: COLORS.textSecondary,
  },
  confirmBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: SIZES.radius.full,
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  confirmBtnText: {
    color: COLORS.surface,
    fontSize: SIZES.font.md,
    fontWeight: '700',
  },
});
