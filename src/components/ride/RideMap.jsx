import { useEffect, useState } from "react";
import { CircleMarker, MapContainer, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import { stops } from "../../services/demo";
import "leaflet/dist/leaflet.css";

function MapView({ from, to, location }) {
  const map = useMap();
  useEffect(() => {
    if (location) map.setView(location, 13);
    else map.fitBounds([stops[from].location, stops[to].location], { padding: [28, 28] });
  }, [map, from, to, location]);
  return null;
}

export default function RideMap({ from = "Danniyeh", to = "Tripoli", locate = false, vehicle }) {
  const [location, setLocation] = useState(null);
  const [message, setMessage] = useState("");
  const positions = [stops[from].location, stops[to].location];
  function findLocation() {
    if (!navigator.geolocation) { setMessage("Geolocation is unavailable."); return; }
    setMessage("Locating…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setLocation([coords.latitude, coords.longitude]); setMessage("Location found."); },
      () => setMessage("Location unavailable. You can still choose a ride."),
      { timeout: 10_000 },
    );
  }
  return <div className="ride-map">
    <div className="map-caption"><strong>Corridor map</strong><span>Illustrative route</span></div>
    <MapContainer center={[34.41, 35.94]} zoom={11} scrollWheelZoom={false} aria-label="Danniyeh–Tripoli route map">
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <MapView from={from} to={to} location={location} />
      <Polyline positions={positions} pathOptions={{ color: "#00876a", dashArray: "7 7" }} />
      {positions.map((position, index) => <CircleMarker key={index} center={position} radius={7} pathOptions={{ color: "#0d1728", fillColor: "#39f5c5", fillOpacity: 1 }}><Popup>{index ? to : from}</Popup></CircleMarker>)}
      {location && <CircleMarker center={location} radius={7}><Popup>Your location</Popup></CircleMarker>}
      {vehicle && <CircleMarker center={vehicle} radius={9} pathOptions={{ color: "#0d1728", fillColor: "#ffc021", fillOpacity: 1 }}><Popup>Simulated captain position</Popup></CircleMarker>}
    </MapContainer>
    {locate && <div className="map-tools"><button type="button" className="ui-button" onClick={findLocation}>◎ Use my location</button><span role="status">{message}</span></div>}
  </div>;
}
