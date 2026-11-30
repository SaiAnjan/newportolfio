"use client";

import Link from "next/link";
import { ArrowLeft, Info, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import highwayTable from "./highway-table.json";
import schematic from "./schematic-city-points.json";

import styles from "./highways.module.css";

type Direction = "north-south" | "east-west";
const traces = [
  { id: 16, direction: "north-south", path: "M649 506 L616 502 596 537 579 551 573 570 568 586 548 615 526 654 495 674 409 726 390 754 382 785 384 823" },
  { id: 44, direction: "north-south", path: "M252 98 L266 118 281 130 256 142 264 157 271 170 248 204 288 217 278 264 306 267 301 286 326 333 337 354 336 392 336 437 365 477 365 546 338 608 338 685 320 721 294 764 290 824 311 852 305 888 317 935 329 957 308 980 284 987" },
  { id: 48, direction: "north-south", path: "M301 286 L312 313 280 330 269 348 238 386 238 420 200 429 185 464 172 486 165 537 155 576 160 615 170 604 187 622 198 652 199 690 217 718 230 751 263 773 291 824 350 824 384 823" },
  { id: 66, direction: "north-south", path: "M160 615 L173 643 171 675 183 734 195 754 204 787 205 824 205 853 231 897 254 936 259 959 275 975 284 987" },
  { id: 19, direction: "east-west", path: "M301 286 L312 313 344 348 365 367 401 369 431 389 471 404 476 426 526 427 546 449 577 469 621 470 649 506" },
  { id: 27, direction: "east-west", path: "M67 505 L95 505 108 484 91 461 121 444 155 429 201 429 239 420 292 413 337 413 394 369 425 356 463 354 508 354 542 372 572 375 618 397 645 397 666 360 705 361 756 373 774 396 799 426 775 426" },
  { id: 65, direction: "east-west", path: "M187 622 L257 663 301 663 338 685 409 726 425 735" },
  { id: 53, direction: "east-west", path: "M155 545 L207 545 255 544 309 546 365 546 453 546 510 545 551 545 573 568 568 586 601 586" },
];

const routeRows = new Map<number, typeof highwayTable.highways>();
// Badge centers sit on clear segments of the hand-traced schematic paths.
const badgePositions: Record<number, ReadonlyArray<readonly [number, number]>> = {
  16: [[537, 634], [382, 802]],
  19: [[506, 427]],
  27: [[311, 413], [692, 361]],
  44: [[336, 415], [318, 887]],
  48: [[181, 473], [200, 671]],
  53: [[416, 546]],
  65: [[279, 663]],
  66: [[205, 839]],
};

function HighwayBadge({ number, x, y }: { number: number; x: number; y: number }) {
  const label = `NH ${number}`;
  const width = label.length * 8 + 10;
  return (
    <g className={styles.highwayBadge} transform={`translate(${x} ${y})`} pointerEvents="none">
      <rect x={-width / 2} y={-11} width={width} height={22} rx={5} />
      <text textAnchor="middle" dominantBaseline="central">{label}</text>
    </g>
  );
}
for (const row of highwayTable.highways) {
  for (const number of row.number.split("/")) {
    if (!/^\d+$/.test(number)) continue;
    const id = Number(number);
    const rows = routeRows.get(id) ?? [];
    rows.push(row);
    routeRows.set(id, rows);
  }
}

const routes = traces.filter(({ id }) => routeRows.has(id));
const tracedNumbers = new Set(routes.map(({ id }) => id));

const cityAliases: Record<string, string[]> = {
  Bengaluru: ["Bangalore", "Bangaluru"],
  Bhubaneswar: ["Bhubaneshwar"],
  Kochi: ["Ernakulam", "Edappalli"],
  Kanyakumari: ["Kanniyakumari"],
  Visakhapatnam: ["Vishakhapatnam"],
};

function isCityMatch(city: string, place: string) {
  return [city, ...(cityAliases[city] ?? [])]
    .some((name) => name.toLowerCase() === place.toLowerCase());
}

function highwaysForCity(city: string) {
  return Array.from(new Set(highwayTable.highways
    .filter(({ placeCandidates }) => placeCandidates.some((place) => isCityMatch(city, place)))
    .flatMap(({ number }) => number.split("/"))))
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
}

const cityPoints: Record<string, number[]> = {
  Srinagar: [252, 98], Delhi: [301, 286], Agra: [344, 348], Jaipur: [269, 348],
  Ahmedabad: [172, 486], Porbandar: [67, 505], Surat: [155, 545], Mumbai: [160, 615],
  Nagpur: [365, 546], Bengaluru: [291, 824], Chennai: [384, 823],
  Kanyakumari: [284, 987], Kolkata: [649, 506], Bhubaneswar: [568, 586],
  Guwahati: [756, 373], Silchar: [775, 426], Kochi: [254, 936],
  Visakhapatnam: [495, 674],
  ...schematic.points,
};

const facts = [
  { id: "longest-ns", label: "Longest north–south", routes: [44], note: "NH 44 crosses the subcontinent from Srinagar to Kanyakumari." },
  { id: "longest-ew", label: "Longest east–west", routes: [27], note: "NH 27 spans from Porbandar in Gujarat to Silchar in Assam." },
  { id: "golden", label: "Golden Quadrilateral", routes: [16, 19, 48], note: "Three numbered corridors link Delhi, Kolkata, Chennai and Mumbai." },
] as const;

function RouteReel({ title, subtitle, direction, selected, onSelect }: { title: string; subtitle: string; direction: Direction; selected: number[]; onSelect: (id: number) => void }) {
  const items = routes.filter((route) => route.direction === direction).sort((a, b) => a.id - b.id);
  const index = items.findIndex((route) => selected.includes(route.id)) + 1;
  return (
    <section className={styles.reelSection} aria-labelledby={`${direction}-title`}>
      <div className={styles.reelHeading}>
        <div><p id={`${direction}-title`}>{title}</p><span>{subtitle}</span></div>
        <span>{items.length} routes</span>
      </div>
      <input
        className={`${styles.slider} ${styles[direction]}`}
        aria-labelledby={`${direction}-title`}
        aria-valuetext={index ? `National Highway ${items[index - 1].id}` : "All routes"}
        type="range"
        min={0}
        max={items.length}
        step={1}
        value={index}
        onChange={(event) => onSelect(items[Number(event.target.value) - 1]?.id ?? 0)}
      />
      <div className={styles.stops} aria-hidden="true">
        <span>All</span>
        {items.map(({ id }) => <span key={id}>{id}</span>)}
      </div>
    </section>
  );
}

export function HighwaysExplorer() {
  const [selectedRoutes, setSelectedRoutes] = useState<number[]>([]);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [activeFact, setActiveFact] = useState<string | null>(null);
  const [activeHighway, setActiveHighway] = useState<string>();
  const [showBorders, setShowBorders] = useState(false);
  const selectedFact = facts.find((fact) => fact.id === activeFact);
  const cityHighways = selectedCity ? highwaysForCity(selectedCity) : [];

  const activeNumber = activeHighway ?? cityHighways[0];
  const workspaceRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);

  const resetMap = useCallback(() => {
    setSelectedRoutes([]);
    setSelectedCity(null);
    setActiveFact(null);
    setActiveHighway(undefined);
  }, []);

  useEffect(() => {
    if (!selectedCity) return;
    function resetOnOutsideClick(event: MouseEvent) {
      if (event.target instanceof Node && !workspaceRef.current?.contains(event.target)) {
        resetMap();
      }
    }
    document.addEventListener("click", resetOnOutsideClick);
    return () => document.removeEventListener("click", resetOnOutsideClick);
  }, [resetMap, selectedCity]);

  useLayoutEffect(() => {
    const panel = timelineRef.current;
    const city = panel?.querySelector('[aria-current="location"]');
    if (!panel || !city) return;
    const panelBounds = panel.getBoundingClientRect();
    const cityBounds = city.getBoundingClientRect();
    panel.scrollTop += cityBounds.top - panelBounds.top - (panel.clientHeight - cityBounds.height) / 2;
  }, [activeNumber, selectedCity]);

  function selectRoute(id: number) {
    setSelectedCity(null); setActiveFact(null);
    setSelectedRoutes(id ? [id] : []);
  }

  function selectCity(city: string) {
    setActiveHighway(undefined);
    const connected = highwaysForCity(city).map(Number).filter((id) => tracedNumbers.has(id));
    setSelectedCity(city); setActiveFact(null); setSelectedRoutes(connected);
  }

  function toggleFact(id: string) {
    const next = activeFact === id ? null : id;
    setActiveFact(next); setSelectedCity(null);
    setSelectedRoutes(next ? [...(facts.find((fact) => fact.id === next)?.routes ?? [])] : []);
  }

  const hasSelection = selectedRoutes.length > 0;
  const canReset = hasSelection || selectedCity !== null;

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link href="/#wip" className={styles.back}><ArrowLeft size={15} /> Portfolio / WIP</Link>
        <div className={styles.titleBlock}>
          <p className={styles.eyebrow}>A schematic field guide · v0.1</p>
          <h1>India, by highway number</h1>
          <p>Click a city to reveal every mapped highway flowing through it, or browse the network by direction and number.</p>
        </div>
        <div className={styles.legend} aria-label="Map legend"><span><i className={styles.blueDot} /> Even · North–South</span><span><i className={styles.redDot} /> Odd · East–West</span></div>
      </header>

      <div className={styles.workspace} ref={workspaceRef}>
        <section className={styles.mapPanel} aria-label="Schematic map of selected national highways">
          <div className={styles.mapTopline}><span>Primary route schematic</span>{canReset && <button type="button" onClick={resetMap}><RotateCcw size={14} /> Reset map</button>}</div>
          <svg className={styles.map} viewBox={`0 0 ${schematic.width} ${schematic.height}`} role="group" aria-labelledby="map-title map-description"
            onClick={(event) => {
              if (selectedCity && event.target instanceof Element && !event.target.closest("[role=button]")) resetMap();
            }}>
            <title id="map-title">Interactive schematic of India&apos;s National Highways</title>
            <desc id="map-description">Even numbered north-south routes are blue. Odd numbered east-west routes are red. Select a city to highlight connected routes.</desc>
            <image href={schematic.image} width={schematic.width} height={schematic.height} opacity={hasSelection ? 0.42 : 1} />
            {showBorders && (
              <image href="/images/highway-state-boundaries-overlay.png" width={schematic.width}
                height={schematic.height} opacity=".72" pointerEvents="none" aria-label="Survey of India boundaries aligned to the schematic" />
            )}
            {routes.filter((route) => selectedRoutes.includes(route.id)).map((route) => (
              <g key={route.id} data-highway={route.id} className={styles.routeActive}
                role={selectedCity ? "button" : undefined}
                tabIndex={selectedCity ? 0 : undefined}
                aria-label={selectedCity ? `Show NH ${route.id} timeline` : undefined}
                onClick={selectedCity ? () => setActiveHighway(String(route.id)) : undefined}
                onKeyDown={(event) => {
                  if (selectedCity && (event.key === "Enter" || event.key === " ")) {
                    event.preventDefault();
                    setActiveHighway(String(route.id));
                  }
                }}>
                <path d={route.path} className={styles.routeHalo} />
                <path d={route.path} className={`${styles.routeLine} ${styles[route.direction]}`} />
                {selectedCity && <path d={route.path} className={styles.routeHitArea} />}
                {(badgePositions[route.id] ?? []).map(([x, y]) => (
                  <HighwayBadge key={`${x}-${y}`} number={route.id} x={x} y={y} />
                ))}
              </g>
            ))}
            {Object.entries(cityPoints).map(([city, [x, y]]) => {
              const isSelected = selectedCity === city;
              const isOnHighlightedHighway = selectedRoutes.some((number) =>
                routeRows.get(number)?.some(({ placeCandidates }) =>
                  placeCandidates.some((place) => isCityMatch(city, place))));
              const labelOnLeft = x > schematic.width - 175;
              return <g key={city} transform={`translate(${x} ${y})`} className={`${styles.city} ${isSelected ? styles.citySelected : ""}`} onClick={() => selectCity(city)} role="button" tabIndex={0} aria-label={`Select ${city}`} aria-pressed={isSelected} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); selectCity(city); } }}>
                <circle className={styles.cityTarget} r="15" />
                {isSelected && <circle className={styles.cityHalo} r="17" />}
                <circle r={isSelected ? 9 : 5} />
                {(isSelected || isOnHighlightedHighway) && (
                  <text
                    className={isSelected ? styles.cityLabel : styles.routeCityLabel}
                    x={(labelOnLeft ? -1 : 1) * (isSelected ? 21 : 9)}
                    y={isSelected ? -15 : -8}
                    textAnchor={labelOnLeft ? "end" : "start"}
                  >
                    {city}
                  </text>
                )}
                <title>{city}</title>
              </g>;
            })}
          </svg>
          <div className={styles.selectionCard} aria-live="polite">
            {selectedCity ? <><span>Junction selected</span><strong>{selectedCity}</strong></> : selectedFact ? <><span>Fact layer</span><strong>{selectedFact.label}</strong><p>{selectedFact.note}</p></> : selectedRoutes.length === 1 ? <><span>Route selected</span><strong>NH {selectedRoutes[0]}</strong><p>{routeRows.get(selectedRoutes[0])?.map(({ routeDescription }) => routeDescription).join(" / ")}</p></> : <><span>Start exploring</span><strong>Choose a city or highway</strong><p>The route browser follows India&apos;s 2010 rationalised numbering logic.</p></>}
          </div>
        </section>

        <aside className={styles.controls}>
          {selectedCity && (
            <section className={styles.cityConnections} aria-labelledby="city-connections-title" aria-live="polite">
              <h2 id="city-connections-title">{selectedCity} highways</h2>
              {cityHighways.length ? (
                <>
                  <div className={styles.highwayTabs} role="tablist" aria-label="Connected highways">
                    {cityHighways.map((number, index) => (
                      <button key={number} type="button" role="tab" id={`route-tab-${number}`}
                        aria-selected={number === activeNumber} aria-controls="route-timeline"
                        tabIndex={number === activeNumber ? 0 : -1}
                        onClick={() => setActiveHighway(number)}
                        onKeyDown={(event) => {
                          const offset = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
                          if (!offset) return;
                          event.preventDefault();
                          const next = cityHighways[(index + offset + cityHighways.length) % cityHighways.length];
                          setActiveHighway(next);
                          document.getElementById(`route-tab-${next}`)?.focus();
                        }}>
                        NH {number}
                      </button>
                    ))}
                  </div>
                  <div className={styles.routeTimelines} ref={timelineRef} key={activeNumber} role="tabpanel"
                    id="route-timeline" aria-labelledby={`route-tab-${activeNumber}`} tabIndex={0}>
                  {cityHighways.filter((number) => number === activeNumber).map((number) => {
                    const route = routes.find(({ id }) => String(id) === number);
                    const matchingRows = highwayTable.highways.filter(({ number: rowNumber, placeCandidates }) =>
                      rowNumber.split("/").includes(number) &&
                      placeCandidates.some((place) => isCityMatch(selectedCity, place)));
                    return (
                      <div key={number} className={route ? styles[route.direction] : undefined}>
                        <h3>NH {number}</h3>
                        {!route && <p className={styles.traceStatus}>Route available in the table. Map highlight unavailable.</p>}
                        {matchingRows.map(({ placeCandidates }, index) => (
                          <ol key={index} className={styles.timeline} aria-label={`NH ${number} places in route order`}>
                            {placeCandidates.map((place) => {
                              const current = isCityMatch(selectedCity, place);
                              return (
                                <li key={place} aria-current={current ? "location" : undefined}>
                                  {current ? <strong>{selectedCity}</strong> : place}
                                </li>
                              );
                            })}
                          </ol>
                        ))}
                      </div>
                    );
                  })}
                  </div>
                </>
              ) : <p>No matching highways in the route table.</p>}
            </section>
          )}
          <label className={styles.borderToggle}>
            <input type="checkbox" checked={showBorders} onChange={(event) => setShowBorders(event.target.checked)} />
            Show Survey of India boundaries
          </label>
          <RouteReel title="North to South" subtitle="Even numbers · increase east → west" direction="north-south" selected={selectedRoutes} onSelect={selectRoute} />
          <RouteReel title="East to West" subtitle="Odd numbers · increase north → south" direction="east-west" selected={selectedRoutes} onSelect={selectRoute} />
          <section className={styles.facts} aria-labelledby="fact-title"><div className={styles.factHeading}><div><Info size={16} /><p id="fact-title">Show me something</p></div><span>Fact layers</span></div>
            <div className={styles.factButtons}>{facts.map((fact) => <button type="button" key={fact.id} className={activeFact === fact.id ? styles.factActive : ""} onClick={() => toggleFact(fact.id)} aria-pressed={activeFact === fact.id}>{fact.label}</button>)}</div>
          </section>
        </aside>
      </div>
      <footer className={styles.footer}><p><strong>Prototype note:</strong> The 2010 background shows the full reference. Sliders cover traced highways. City matches come from the route table and can include nearby junctions. Survey of India boundaries are warped to fit the schematic.</p><p>Route data: <a href={highwayTable.source}>Wikipedia highway table</a> (<a href={highwayTable.license}>CC BY-SA 4.0</a>). Original map and traced road overlays: <a href="https://commons.wikimedia.org/wiki/File:Renumbered_National_Highways_map_of_India_(Schematic).jpg" target="_blank" rel="noreferrer">Arun Ganesh&apos;s 2010 schematic</a>, <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a>.</p></footer>
    </main>
  );
}
