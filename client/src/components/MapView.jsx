import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css';
import L from 'leaflet';
import { useEffect } from 'react';
import { useCallback } from 'react';

const icon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const routingIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0Ij48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSI4IiBmaWxsPSIjZWYyNTI1Ii8+PC9zdmc+',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

const RoutingControl = ({ start, end }) => {
  const map = useMap();

  useEffect(() => {
    if (!start || !end) return;

    import('leaflet-routing-machine').then((L_RoutingMachine) => {
      const routing = L_RoutingMachine.Routing.control({
        waypoints: [L.latLng(start[0], start[1]), L.latLng(end[0], end[1])],
        routeWhileDragging: true,
        lineOptions: {
          styles: [{ color: '#ef2525', opacity: 0.7, weight: 5 }],
        },
        show: true,
        addWaypoints: false,
        draggableWaypoints: false,
      }).addTo(map);

      return () => {
        map.removeControl(routing);
      };
    });
  }, [start, end, map]);

  return null;
};

const MapView = ({
  center = [17.385, 78.4867],
  zoom = 12,
  markers = [],
  height = '300px',
  showRoute = false,
  routeStart = null,
  routeEnd = null,
  onMarkerClick = null,
}) => {
  return (
    <div style={{ height }} className="w-full rounded-xl overflow-hidden">
      <MapContainer center={center} zoom={zoom} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {showRoute && routeStart && routeEnd && <RoutingControl start={routeStart} end={routeEnd} />}

        {markers.map((m, i) => (
          <Marker
            key={i}
            position={[m.lat, m.lng]}
            icon={m.isDestination ? routingIcon : icon}
            eventHandlers={{
              click: () => onMarkerClick && onMarkerClick(m),
            }}
          >
            {m.popup && (
              <Popup>
                <div className="p-2 text-sm">
                  <div className="font-semibold">{m.popup.name}</div>
                  {m.popup.distance && <div>Distance: {m.popup.distance} km</div>}
                  {m.popup.bloodGroup && <div>Blood: {m.popup.bloodGroup}</div>}
                  {m.popup.phone && <div>Phone: {m.popup.phone}</div>}
                  {m.popup.address && <div>Address: {m.popup.address}</div>}
                </div>
              </Popup>
            )}
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapView;

