"use client";

import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import cityData from "../cities.json";

export default function TravelMap() {
  return <MapContainer center={[39.1,35.2]} zoom={5} minZoom={4} maxZoom={9} scrollWheelZoom={false} zoomControl={true} style={{height:"100%",width:"100%",background:"#e9eee8"}}>
    <TileLayer
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    />
    {cityData.map((city)=> <CircleMarker key={city.city} center={[city.lat,city.lon]} radius={5} pathOptions={{color:"#315e4b",weight:1.5,fillColor:"#e6a46d",fillOpacity:0.95}}>
      <Popup><strong>{city.city}</strong><br/>{city.region} Bölgesi</Popup>
    </CircleMarker>)}
  </MapContainer>;
}
