"use client";

import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import cityData from "../cities.json";

type TravelMapProps = {
  visitedCities: string[];
};

export default function TravelMap({ visitedCities }: TravelMapProps) {
  const visited = new Set(visitedCities);

  return (
    <MapContainer
      center={[39.1, 35.2]}
      zoom={5}
      minZoom={4}
      maxZoom={9}
      scrollWheelZoom={false}
      zoomControl={true}
      style={{ height: "100%", width: "100%", background: "#e9eee8" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {cityData.map((city) => {
        const hasVisited = visited.has(city.city);
        return (
          <CircleMarker
            key={city.city}
            center={[city.lat, city.lon]}
            radius={hasVisited ? 7 : 5}
            pathOptions={{
              color: hasVisited ? "#24513d" : "#718276",
              weight: hasVisited ? 2 : 1.25,
              fillColor: hasVisited ? "#e6a46d" : "#f7f8f3",
              fillOpacity: 0.98,
            }}
          >
            <Popup>
              <strong>{city.city}</strong>
              <br />
              {city.region} Bölgesi
              <br />
              {hasVisited ? "✓ Gezi defterinde" : "Henüz keşfedilmedi"}
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
