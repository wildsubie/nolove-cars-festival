"use client";

import { useEffect, useMemo, useState } from "react";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import stations from "@/data/gasolineras.json";

type Station = {
  route: "francia" | "espana";
  order: number;
  name: string;
  brand: string;
  town: string;
  road: string;
  lat: number;
  lon: number;
  lavadero: "sí" | "no" | "sin confirmar";
  source: string;
  note?: string;
};

type Pin = {
  id: string;
  lat: number;
  lon: number;
  routes: Station["route"][];
  stations: Station[];
  port: boolean;
};

const DATA = stations as Station[];

const BRANDS: Record<string, string> = {
  Repsol: "#ff6a00",
  BP: "#009639",
  Cepsa: "#d0006f",
  TotalEnergies: "#e10600",
  Shell: "#ffd100",
  Dyneff: "#1d4e89",
  Elf: "#e2001a",
  Meroil: "#111111",
  Carrefour: "#004e9f",
  Intermarché: "#e30613",
  Gasopas: "#821812",
};

function brandKey(brand: string) {
  if (brand.startsWith("BP")) return "BP";
  if (brand.startsWith("Cepsa")) return "Cepsa";
  if (brand.startsWith("Total")) return "TotalEnergies";
  if (brand.startsWith("Repsol")) return "Repsol";
  if (brand.startsWith("Shell")) return "Shell";
  if (brand.startsWith("Dyneff")) return "Dyneff";
  if (brand.startsWith("Elf")) return "Elf";
  if (brand.startsWith("Meroil")) return "Meroil";
  return brand.split(" ")[0] ?? brand;
}

function isPort(station: Station) {
  return /port d'envalira|port envalira/i.test(`${station.name} ${station.town} ${station.road}`);
}

function near(a: Station, b: Station) {
  return Math.hypot(a.lat - b.lat, a.lon - b.lon) < 0.0006;
}

function duplicateNote(note?: string) {
  return Boolean(note && /misma instalación|comparte código|contigua/i.test(note));
}

function dedupe(list: Station[]) {
  const merged: (Station & { routes: Station["route"][] })[] = [];
  for (const station of list) {
    const existing = merged.find((item) => item.name === station.name && near(item, station));
    if (existing) {
      if (!existing.routes.includes(station.route)) existing.routes.push(station.route);
    } else merged.push({ ...station, routes: [station.route] });
  }
  return merged;
}

function cluster(list: Station[]): Pin[] {
  const unique = dedupe(list);
  const parent = unique.map((_, index) => index);
  const find = (index: number): number => (parent[index] === index ? index : (parent[index] = find(parent[index]!)));
  unique.forEach((station, index) => {
    if (!duplicateNote(station.note)) return;
    unique.forEach((other, otherIndex) => {
      if (index !== otherIndex && near(station, other)) parent[find(otherIndex)] = find(index);
    });
  });
  const groups = new Map<number, typeof unique>();
  unique.forEach((station, index) => {
    const root = find(index);
    const group = groups.get(root) ?? [];
    group.push(station);
    groups.set(root, group);
  });
  return [...groups.values()].map((group) => ({
    id: group.map((item) => `${item.route}-${item.order}`).join("+"),
    lat: group.reduce((sum, item) => sum + item.lat, 0) / group.length,
    lon: group.reduce((sum, item) => sum + item.lon, 0) / group.length,
    routes: [...new Set(group.flatMap((item) => item.routes))],
    stations: group,
    port: group.some(isPort),
  }));
}

function iconFor(pin: Pin) {
  const key = brandKey(pin.stations[0]?.brand ?? "");
  const color = BRANDS[key] ?? "#3a3a3a";
  const ink = key === "Shell" ? "#1d1d1d" : "#fff";
  const wash = pin.stations.some((station) => station.lavadero === "sí");
  const letter = (key[0] ?? "?").toUpperCase();
  const badge = wash
    ? `<span style="position:absolute;right:-7px;top:-7px;width:14px;height:14px;border-radius:99px;background:#7fd0ff;color:#102;font-size:9px;line-height:14px;text-align:center" title="Lavadero">⌁</span>`
    : "";
  return L.divIcon({
    className: "fuel-pin",
    html: `<div style="position:relative;width:26px;height:26px;border-radius:50%;background:${color};color:${ink};border:2px solid ${pin.port ? "#e6c7a1" : "#fff"};display:flex;align-items:center;justify-content:center;font:700 11px Outfit,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.45)">${letter}${badge}</div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -14],
  });
}

function washLabel(value: Station["lavadero"]) {
  if (value === "sí") return "Lavadero: sí";
  if (value === "no") return "Lavadero: no";
  return "Lavadero: sin confirmar";
}

function FlyTo({ pin }: { pin: Pin | null }) {
  const map = useMap();
  useEffect(() => {
    if (!pin) return;
    map.flyTo([pin.lat, pin.lon], 14, { duration: 0.6 });
  }, [map, pin]);
  return null;
}

export function FuelMap() {
  const pins = useMemo(() => cluster(DATA), []);
  const brands = useMemo(() => [...new Set(DATA.map((station) => brandKey(station.brand)))].sort(), []);
  const [route, setRoute] = useState<"todas" | "francia" | "espana">("todas");
  const [brand, setBrand] = useState("todas");
  const [washOnly, setWashOnly] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  const visible = pins.filter((pin) => {
    if (route !== "todas" && !pin.routes.includes(route)) return false;
    if (brand !== "todas" && !pin.stations.some((station) => brandKey(station.brand) === brand)) return false;
    if (washOnly && !pin.stations.some((station) => station.lavadero === "sí")) return false;
    return true;
  });
  const active = visible.find((pin) => pin.id === selected) ?? null;

  const franceLine = DATA.filter((station) => station.route === "francia")
    .sort((a, b) => a.order - b.order)
    .map((station) => [station.lat, station.lon] as [number, number]);
  const spain = DATA.filter((station) => station.route === "espana").sort((a, b) => a.order - b.order);
  const spainMain = spain.filter((station) => !isPort(station)).map((station) => [station.lat, station.lon] as [number, number]);
  const spainPort = spain.filter((station) => isPort(station) || station.name === "Gasopas").map((station) => [station.lat, station.lon] as [number, number]);
  const beforePort = spain.filter((station) => !isPort(station)).at(-2);
  const portLine = beforePort
    ? ([[beforePort.lat, beforePort.lon] as [number, number]].concat(spainPort))
    : spainPort;

  return (
    <div className="mt-8 border border-line bg-ink">
      <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-end">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-sand">Gasolineras</p>
          <p className="mt-1 max-w-xl text-sm text-mist">
            3 en la ruta de Francia y 38 desde la frontera española. Las del Port d'Envalira se saltan si se entra por el túnel (CG-2a).
          </p>
        </div>
        <div className="flex flex-wrap gap-2 lg:ml-auto">
          <label className="text-xs text-mist">
            Ruta
            <select value={route} onChange={(event) => setRoute(event.target.value as typeof route)} className="mt-1 block border border-line bg-ink px-2 py-2 text-sm text-paper">
              <option value="todas">Las dos</option>
              <option value="francia">Desde Francia</option>
              <option value="espana">Desde la frontera española</option>
            </select>
          </label>
          <label className="text-xs text-mist">
            Marca
            <select value={brand} onChange={(event) => setBrand(event.target.value)} className="mt-1 block border border-line bg-ink px-2 py-2 text-sm text-paper">
              <option value="todas">Todas</option>
              {brands.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 self-end pb-2 text-sm">
            <input type="checkbox" checked={washOnly} onChange={(event) => setWashOnly(event.target.checked)} className="accent-[#821812]" />
            Solo con lavadero
          </label>
        </div>
      </div>
      <div className="grid lg:grid-cols-[1.4fr_0.8fr]">
        <MapContainer center={[42.54, 1.6]} zoom={9} scrollWheelZoom className="h-[32rem] min-h-[320px] w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {(route === "todas" || route === "francia") && (
            <Polyline positions={franceLine} pathOptions={{ color: "#3ecbff", weight: 5 }} />
          )}
          {(route === "todas" || route === "espana") && (
            <>
              <Polyline positions={spainMain} pathOptions={{ color: "#ff9f1c", weight: 5 }} />
              <Polyline positions={portLine} pathOptions={{ color: "#e6c7a1", weight: 3, dashArray: "6 8" }} />
            </>
          )}
          {visible.map((pin) => (
            <Marker key={pin.id} position={[pin.lat, pin.lon]} icon={iconFor(pin)} eventHandlers={{ click: () => setSelected(pin.id) }}>
              <Popup>
                {pin.stations.map((station) => (
                  <div key={`${station.route}-${station.order}`} style={{ marginBottom: 8, color: "#1d1d1d" }}>
                    <strong>{station.name}</strong>
                    <br />
                    {station.brand}
                    <br />
                    {station.town}
                    <br />
                    {station.road}
                    <br />
                    {washLabel(station.lavadero)}
                    {isPort(station) ? (
                      <>
                        <br />
                        Carretera del puerto: el túnel de Envalira no pasa por aquí.
                      </>
                    ) : null}
                  </div>
                ))}
              </Popup>
            </Marker>
          ))}
          <FlyTo pin={active} />
        </MapContainer>
        <ul className="max-h-[32rem] overflow-y-auto border-t border-line lg:border-l lg:border-t-0">
          {visible.map((pin) => (
            <li key={pin.id}>
              <button type="button" onClick={() => setSelected(pin.id)} className="block w-full border-b border-line px-4 py-3 text-left hover:bg-white/5">
                <span className="block text-sm">{pin.stations.map((station) => station.name).join(" · ")}</span>
                <span className="mt-1 block text-xs text-mist">
                  {pin.stations[0]?.town} · {pin.routes.includes("francia") && pin.routes.includes("espana") ? "Las dos rutas" : pin.routes[0] === "francia" ? "Francia" : "Frontera española"}
                  {" · "}
                  {pin.stations.some((station) => station.lavadero === "sí")
                    ? "Lavadero: sí"
                    : pin.stations.every((station) => station.lavadero === "no")
                      ? "Lavadero: no"
                      : "Lavadero: sin confirmar"}
                  {pin.port ? " · puerto, no túnel" : ""}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-wrap items-center gap-4 border-t border-line px-4 py-3 text-sm">
        <span className="inline-flex items-center gap-2"><span className="h-1 w-8 bg-[#3ecbff]" /> Francia</span>
        <span className="inline-flex items-center gap-2"><span className="h-1 w-8 bg-[#ff9f1c]" /> Frontera española</span>
        <span>Lavadero: sí · no · sin confirmar</span>
        <a className="min-h-11 underline" href="https://www.google.com/maps/dir/?api=1&destination=42.5389,1.7208" target="_blank" rel="noreferrer">Abrir en Google Maps</a>
      </div>
      <p className="border-t border-line px-4 py-3 text-sm leading-relaxed text-mist">
        «Sin confirmar» significa que ninguna fuente fiable dice si hay lavadero: no es un no. El icono de lavado solo aparece cuando está confirmado.
        Datos: Govern d'Andorra, prix-carburants.gouv.fr, OSM.
      </p>
    </div>
  );
}
