import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "leaflet-routing-machine";

// Fix Leaflet icon issue with marker standing
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

// Create a component that adds real road routing to the map
function RoutingMachine({ waypoints }) {
  const map = useMap();

  useEffect(() => {
    if (!map || !waypoints || waypoints.length < 2) return;

    // Use L.Routing.control for real map directions
    const routingControl = L.Routing.control({
      waypoints: waypoints.map((wp) => L.latLng(wp[0], wp[1])),
      routeWhileDragging: false,
      draggableWaypoints: false,
      addWaypoints: false,
      fitSelectedRoutes: true,
      showAlternatives: false,
      show: false, // Disables the turn-by-turn instruction UI panel
      createMarker: () => null, // Prevents creating duplicate markers (we render our own below)
      lineOptions: {
        styles: [{ color: "#3b82f6", weight: 4, opacity: 0.8 }],
      },
      router: L.Routing.osrmv1({
        language: "en",
        profile: "driving",
      }),
    }).addTo(map);

    return () => {
      try {
        map.removeControl(routingControl);
      } catch (e) {
        // Ignore error on cleanup
      }
    };
  }, [map, waypoints]);

  return null;
}

export default function TripMap({ itinerary, startLat, startLng }) {
  if (!itinerary || itinerary.length === 0) {
    return (
      <div className="flex h-96 w-full items-center justify-center rounded-lg border border-slate-200 bg-slate-100">
        <span className="text-slate-500">No map data available</span>
      </div>
    );
  }

  // Extract day coordinates directly from the itinerary data
  const dayCoordsList = itinerary
    .map((d) => {
      if (d.places && d.places.length > 0) {
        const place = d.places[0];
        return {
          coords: [place.latitude, place.longitude],
          label: `Day ${d.day}: ${place.name}`,
        };
      }
      return null;
    })
    .filter(Boolean);

  if (dayCoordsList.length === 0) {
    return (
      <div className="flex h-96 w-full items-center justify-center rounded-lg border border-slate-200 bg-slate-100">
        <span className="text-slate-500">No map data available</span>
      </div>
    );
  }

  // Use the fetched start coordinates (via Home/History pass-through) OR fallback accurately to 1st tourist spot.
  const startCoords =
    typeof startLat === "number" && typeof startLng === "number"
      ? [startLat, startLng]
      : dayCoordsList[0].coords;

  // Route: Start -> Day 1 -> Day 2 -> ... -> Last Day -> Start
  const routeWaypoints = [
    startCoords,
    ...dayCoordsList.map((item) => item.coords),
    startCoords,
  ];

  return (
    <div className="relative z-0 h-96 w-full overflow-hidden rounded-lg border border-slate-200">
      <style>{`.leaflet-routing-container { display: none !important; }`}</style>
      <MapContainer
        center={startCoords}
        zoom={6}
        scrollWheelZoom={true}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Start Location Marker */}
        <Marker position={startCoords}>
          <Popup>Start Location</Popup>
        </Marker>

        {/* Day Location Markers */}
        {dayCoordsList.map((item, index) => (
          <Marker key={index} position={item.coords}>
            <Popup>{item.label}</Popup>
          </Marker>
        ))}

        {/* Replaced Polyline with real routing machine control */}
        <RoutingMachine waypoints={routeWaypoints} />
      </MapContainer>
    </div>
  );
}
