
import {
    CircleMarker,
    MapContainer,
    Popup,
    TileLayer,
    useMapEvents
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

// Detect clicks on the map
function MapClickHandler({ onLocationSelect, interactive }) {
  useMapEvents({
    click(e) {
      if (interactive && onLocationSelect) {
        onLocationSelect({
          lat: e.latlng.lat,
          lng: e.latlng.lng
        });
      }
    }
  });

  return null;
}

function MapView({
  selectedLocation,
  onLocationSelect,
  markers = [],
  interactive = true
}) {
  return (
    <div style={{ width: "100%", height: "400px" }}>

      <MapContainer
        center={[23.0159, 91.3976]}
        zoom={13}
        scrollWheelZoom={true}
        style={{ height: "100%", width: "100%" }}
      >

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapClickHandler
          onLocationSelect={onLocationSelect}
          interactive={interactive}
        />

        {/* Selected location */}
        {selectedLocation && (
          <CircleMarker
            center={[
              selectedLocation.lat,
              selectedLocation.lng
            ]}
            radius={10}
            pathOptions={{
              color: "red",
              fillColor: "red",
              fillOpacity: 0.8
            }}
          >
            <Popup>
              Selected Problem Location
            </Popup>
          </CircleMarker>
        )}

        {/* Existing complaint locations */}
        {markers.map((marker) => (
          <CircleMarker
            key={marker.id}
            center={[marker.lat, marker.lng]}
            radius={8}
            pathOptions={{
              color: "blue",
              fillColor: "blue",
              fillOpacity: 0.8
            }}
          >
            <Popup>
              <strong>{marker.title}</strong>
              <br />
              {marker.location}
            </Popup>
          </CircleMarker>
        ))}

      </MapContainer>

    </div>
  );
}

export default MapView;
