/**
 * LocationPickerModal — precise home-collection pin.
 * Interactive map via Leaflet + free OpenStreetMap tiles inside a WebView (no
 * native map module / no rebuild). "Use my location" seeds the pin from device
 * GPS (expo-location); the patient can drag the marker or tap the map to adjust.
 * Returns { lat, lng } to onConfirm. Optional — the caller may skip it.
 */
import React, { useRef, useState, useEffect } from 'react';
import { Modal, View, Text, TouchableOpacity, ActivityIndicator, Alert, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../theme';

const INDIA = { lat: 20.5937, lng: 78.9629 }; // fallback center before GPS

const leafletHtml = (lat, lng, zoom) => `<!DOCTYPE html>
<html><head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<style>html,body,#map{height:100%;margin:0;padding:0} .leaflet-control-attribution{font-size:9px}</style>
</head><body>
<div id="map"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
  var map = L.map('map',{zoomControl:true}).setView([${lat}, ${lng}], ${zoom});
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
  var marker = L.marker([${lat}, ${lng}], { draggable:true }).addTo(map);
  function send(){ var p = marker.getLatLng(); window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({lat:p.lat,lng:p.lng})); }
  marker.on('dragend', send);
  map.on('click', function(e){ marker.setLatLng(e.latlng); send(); });
  // RN can recenter: window.setCenter(lat,lng)
  window.setCenter = function(la, lo){ map.setView([la, lo], 17); marker.setLatLng([la, lo]); send(); };
  send();
  true;
</script>
</body></html>`;

export default function LocationPickerModal({ visible, initial, onClose, onConfirm }) {
  const webRef = useRef(null);
  const [coords, setCoords] = useState(initial || null);
  const [locating, setLocating] = useState(false);

  useEffect(() => { if (visible) setCoords(initial || null); }, [visible, initial]);

  const start = coords || INDIA;
  const startZoom = coords ? 17 : 5;

  const onMessage = (e) => {
    try {
      const p = JSON.parse(e.nativeEvent.data);
      if (typeof p.lat === 'number' && typeof p.lng === 'number') setCoords({ lat: p.lat, lng: p.lng });
    } catch (_) { /* ignore */ }
  };

  const useMyLocation = async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Location permission needed', 'Allow location access to auto-place the pin, or tap the map to set it manually.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const { latitude, longitude } = pos.coords;
      setCoords({ lat: latitude, lng: longitude });
      // Recenter the map + marker inside the WebView.
      webRef.current?.injectJavaScript(`window.setCenter(${latitude}, ${longitude}); true;`);
    } catch (_) {
      Alert.alert('Could not get location', 'Please tap on the map to set your pin manually.');
    } finally {
      setLocating(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: C.surface }}>
        {/* Header */}
        <View style={{ paddingTop: Platform.OS === 'ios' ? 54 : 16, paddingHorizontal: 16, paddingBottom: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: C.border }}>
          <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="close" size={24} color={C.ink} />
          </TouchableOpacity>
          <Text style={{ fontSize: 15, fontWeight: '800', color: C.ink }}>Pin your location</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Map */}
        <View style={{ flex: 1 }}>
          <WebView
            ref={webRef}
            originWhitelist={['*']}
            source={{ html: leafletHtml(start.lat, start.lng, startZoom) }}
            onMessage={onMessage}
            javaScriptEnabled
            domStorageEnabled
            startInLoadingState
            renderLoading={() => (
              <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: C.surface }}>
                <ActivityIndicator color={C.primary} />
              </View>
            )}
          />

          {/* Use my location */}
          <TouchableOpacity
            onPress={useMyLocation}
            activeOpacity={0.9}
            style={{ position: 'absolute', top: 12, right: 12, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.surface, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 9, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 6, elevation: 4 }}
          >
            {locating ? <ActivityIndicator size="small" color={C.primary} /> : <Ionicons name="locate" size={16} color={C.primary} />}
            <Text style={{ fontSize: 12.5, fontWeight: '700', color: C.primary }}>Use my location</Text>
          </TouchableOpacity>

          <View style={{ position: 'absolute', bottom: 12, left: 12, right: 12, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 }}>
            <Text style={{ color: '#fff', fontSize: 11.5, textAlign: 'center' }}>
              Tap the map or drag the pin to your exact door.
            </Text>
          </View>
        </View>

        {/* Footer */}
        <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: Platform.OS === 'ios' ? 30 : 16, borderTopWidth: 1, borderTopColor: C.border }}>
          {coords && (
            <Text style={{ fontSize: 11.5, color: C.sub, marginBottom: 8, textAlign: 'center' }}>
              Pinned: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
            </Text>
          )}
          <TouchableOpacity
            onPress={() => coords && onConfirm({ lat: coords.lat, lng: coords.lng })}
            disabled={!coords}
            activeOpacity={0.9}
            style={{ height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: coords ? C.primary : C.muted }}
          >
            <Text style={{ color: '#fff', fontSize: 15, fontWeight: '800' }}>Confirm location</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
