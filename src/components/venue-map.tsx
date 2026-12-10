"use client";

import { useEffect, useMemo, useState } from "react";
import { GeoJSON, MapContainer, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import { asset } from "@/lib/base";
import "leaflet/dist/leaflet.css";
type Feature = {
  type: "Feature";
  properties: { id: string; name: string; type: string; color: string; description: string; icon: string };
  geometry: { type: string };
};

type Collection = { features: Feature[] };

const filters = [
  { id: "todas", label: "Todo", color: "#f6f3ec" },
  { id: "track", label: "Track Day", color: "#3ecbff" },
  { id: "expo", label: "Expo", color: "#e23a78" },
  { id: "publico", label: "Público", color: "#ff9f1c" },
  { id: "vip", label: "VIP", color: "#e6c15a" },
  { id: "servicios", label: "Servicios", color: "#f6f3ec" },
] as const;

type FilterId = (typeof filters)[number]["id"];

function groupOf(type: string): FilterId {
  if (type === "circuito" || type === "trackday") return "track";
  if (type === "expo" || type === "expo-sub") return "expo";
  if (type === "escenario") return "publico";
  if (type === "vip") return "vip";
  return "servicios";
}

function hashZone(): FilterId | null {
  if (typeof window === "undefined") return null;
  const hash = window.location.hash;
  if (hash === "#plano-circuito") return "track";
  if (hash === "#plano-expo") return "expo";
  if (hash === "#plano-escenario") return "publico";
  return null;
}

function ZoneLabels() {
  const map = useMap();
  useEffect(() => {
    const apply = () => {
      const show = map.getZoom() >= 17;
      map.eachLayer((layer) => {
        const tipped = layer as L.Layer & { getTooltip?: () => L.Tooltip | undefined; feature?: Feature };
        if (tipped.feature?.geometry?.type !== "Polygon" || !tipped.getTooltip?.()) return;
        if (show) layer.openTooltip();
        else layer.closeTooltip();
      });
    };
    apply();
    map.on("zoomend", apply);
    return () => {
      map.off("zoomend", apply);
    };
  }, [map]);
  return null;
}

function Focus({ zone, data }: { zone: FilterId | null; data: Collection }) {
  const map = useMap();
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      map.invalidateSize();
      const features = zone ? data.features.filter((feature) => groupOf(feature.properties.type) === zone) : data.features;
      const layer = L.geoJSON(features as unknown as GeoJSON.FeatureCollection);
      const bounds = layer.getBounds();
      if (!bounds.isValid()) {
        map.setView([42.5389, 1.7208], 17, { animate: false });
        return;
      }
      map.fitBounds(bounds, { padding: [20, 20], animate: false });
      if (map.getZoom() < 17) map.setView(bounds.getCenter(), 17, { animate: false });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [map, zone, data]);
  return null;
}

export function VenueMap() {
  const [filter, setFilter] = useState<FilterId>("todas");
  const [focus, setFocus] = useState<FilterId | null>(null);
  const [data, setData] = useState<Collection | null>(null);

  useEffect(() => {
    fetch(asset("/plano/zonas.geojson"))
      .then((response) => response.json())
      .then((payload: Collection) => setData(payload))
      .catch(() => setData(null));
  }, []);

  useEffect(() => {
    const apply = () => {
      const zone = hashZone();
      setFocus(zone);
      if (zone) setFilter(zone);
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  const collection = useMemo(() => {
    if (!data) return null;
    const features = filter === "todas" ? data.features : data.features.filter((feature) => groupOf(feature.properties.type) === filter);
    return { type: "FeatureCollection" as const, features };
  }, [data, filter]);

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {filters.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => { setFilter(item.id); setFocus(item.id === "todas" ? null : item.id); }}
            className="min-h-11 px-3 py-2 text-sm font-semibold"
            style={{
              background: filter === item.id ? item.color : "transparent",
              color: filter === item.id ? "#1d1d1d" : item.color,
              border: `1px solid ${item.color}`,
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="mt-4 overflow-hidden border border-line">
        <MapContainer center={[42.5389, 1.7208]} zoom={17} scrollWheelZoom className="h-[70vh] min-h-[70vh] w-full md:h-[32rem] md:min-h-[32rem]">
          <TileLayer
            attribution="Imagery © Esri, Maxar, Earthstar Geographics; © OpenStreetMap contributors"
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          />
          {collection ? (
          <GeoJSON
            key={`${filter}-${focus ?? "all"}`}
            data={collection as unknown as GeoJSON.FeatureCollection}
            style={(feature) => {
              const color = feature?.properties?.color ?? "#ffffff";
              const line = feature?.geometry?.type === "MultiLineString" || feature?.geometry?.type === "LineString";
              return { color, weight: line ? 4 : 2, fillColor: color, fillOpacity: line ? 0 : 0.38 };
            }}
            pointToLayer={(feature, latlng) =>
              L.circleMarker(latlng, {
                radius: 7,
                color: feature.properties?.color ?? "#ffffff",
                fillColor: feature.properties?.color ?? "#ffffff",
                fillOpacity: 0.95,
                weight: 2,
              })
            }
            onEachFeature={(feature, layer) => {
              const name = feature.properties?.name ?? "";
              const description = feature.properties?.description ?? "";
              layer.bindPopup(`<strong>${name}</strong><br/>${description}`);
              if (feature.geometry?.type === "Polygon") {
                layer.bindTooltip(name, { permanent: false, direction: "center", className: "zone-label" });
              }
            }}
          />
          ) : null}
          {data ? <Focus zone={focus} data={data} /> : null}
          {data ? <ZoneLabels /> : null}
        </MapContainer>
      </div>
      <ul className="mt-3 flex flex-wrap gap-3 text-sm text-mist">
        {filters.filter((item) => item.id !== "todas").map((item) => (
          <li key={item.id} className="inline-flex items-center gap-2">
            <span className="h-3 w-3" style={{ background: item.color }} />
            {item.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
