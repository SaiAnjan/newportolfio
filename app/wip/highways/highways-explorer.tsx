"use client";

import Link from "next/link";
import { ArrowLeft, Info, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";

import styles from "./highways.module.css";

type Direction = "north-south" | "east-west";
type Route = {
  id: number;
  direction: Direction;
  from: string;
  to: string;
  distance: string;
  cities: string[];
  path: string;
};

const routes: Route[] = [
  { id: 16, direction: "north-south", from: "Kolkata", to: "Chennai", distance: "1,764 km", cities: ["Kolkata", "Bhubaneswar", "Visakhapatnam", "Vijayawada", "Chennai"], path: "M649 506 L616 502 596 537 579 551 573 570 568 586 548 615 526 654 495 674 409 726 390 754 382 785 384 823" },
  { id: 44, direction: "north-south", from: "Srinagar", to: "Kanyakumari", distance: "3,745 km", cities: ["Srinagar", "Delhi", "Agra", "Nagpur", "Hyderabad", "Bengaluru", "Madurai", "Kanyakumari"], path: "M252 98 L266 118 281 130 256 142 264 157 271 170 248 204 288 217 278 264 306 267 301 286 326 333 337 354 336 392 336 437 365 477 365 546 338 608 338 685 320 721 294 764 290 824 311 852 305 888 317 935 329 957 308 980 284 987" },
  { id: 48, direction: "north-south", from: "Delhi", to: "Chennai", distance: "2,807 km", cities: ["Delhi", "Jaipur", "Ahmedabad", "Mumbai", "Pune", "Bengaluru", "Chennai"], path: "M301 286 L312 313 280 330 269 348 238 386 238 420 200 429 185 464 172 486 165 537 155 576 160 615 170 604 187 622 198 652 199 690 217 718 230 751 263 773 291 824 350 824 384 823" },
  { id: 66, direction: "north-south", from: "Panvel", to: "Kanyakumari", distance: "1,622 km", cities: ["Mumbai", "Goa", "Mangaluru", "Kochi", "Kanyakumari"], path: "M160 615 L173 643 171 675 183 734 195 754 204 787 205 824 205 853 231 897 254 936 259 959 275 975 284 987" },
  { id: 19, direction: "east-west", from: "Delhi", to: "Kolkata", distance: "1,435 km", cities: ["Delhi", "Agra", "Kanpur", "Varanasi", "Kolkata"], path: "M301 286 L312 313 344 348 365 367 401 369 431 389 471 404 476 426 526 427 546 449 577 469 621 470 649 506" },
  { id: 27, direction: "east-west", from: "Porbandar", to: "Silchar", distance: "3,507 km", cities: ["Porbandar", "Ahmedabad", "Udaipur", "Kota", "Jhansi", "Lucknow", "Gorakhpur", "Darbhanga", "Guwahati", "Silchar"], path: "M67 505 L95 505 108 484 91 461 121 444 155 429 201 429 239 420 292 413 337 413 394 369 425 356 463 354 508 354 542 372 572 375 618 397 645 397 666 360 705 361 756 373 774 396 799 426 775 426" },
  { id: 53, direction: "east-west", from: "Hajira", to: "Paradip", distance: "1,795 km", cities: ["Surat", "Nagpur", "Raipur", "Sambalpur", "Paradip"], path: "M155 545 L207 545 255 544 309 546 365 546 453 546 510 545 551 545 573 568 568 586 601 586" },
];

const cityPoints: Record<string, [number, number]> = {
  Srinagar: [252, 98], Delhi: [301, 286], Agra: [344, 348], Jaipur: [269, 348],
  Ahmedabad: [172, 486], Porbandar: [67, 505], Surat: [155, 545], Mumbai: [160, 615],
  Nagpur: [365, 546], Hyderabad: [338, 685], Bengaluru: [291, 824], Chennai: [384, 823],
  Kanyakumari: [284, 987], Kolkata: [649, 506], Bhubaneswar: [568, 586],
  Guwahati: [756, 373], Silchar: [775, 426], Kochi: [254, 936],
  Visakhapatnam: [495, 674], Vijayawada: [409, 726],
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
  const [showBorders, setShowBorders] = useState(false);
  const selectedFact = facts.find((fact) => fact.id === activeFact);
  const routeLookup = useMemo(() => new Map(routes.map((route) => [route.id, route])), []);

  function selectRoute(id: number) {
    setSelectedCity(null); setActiveFact(null);
    setSelectedRoutes(id ? [id] : []);
  }

  function selectCity(city: string) {
    const connected = routes.filter((route) => route.cities.includes(city)).map((route) => route.id);
    setSelectedCity(city); setActiveFact(null); setSelectedRoutes(connected);
  }

  function toggleFact(id: string) {
    const next = activeFact === id ? null : id;
    setActiveFact(next); setSelectedCity(null);
    setSelectedRoutes(next ? [...(facts.find((fact) => fact.id === next)?.routes ?? [])] : []);
  }

  const hasSelection = selectedRoutes.length > 0;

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

      <div className={styles.workspace}>
        <section className={styles.mapPanel} aria-label="Schematic map of selected national highways">
          <div className={styles.mapTopline}><span>Primary route schematic</span>{hasSelection && <button type="button" onClick={() => { setSelectedRoutes([]); setSelectedCity(null); setActiveFact(null); }}><RotateCcw size={14} /> Reset map</button>}</div>
          <svg className={styles.map} viewBox="0 0 937 1024" role="group" aria-labelledby="map-title map-description">
            <title id="map-title">Interactive schematic of India&apos;s National Highways</title>
            <desc id="map-description">Even numbered north-south routes are blue. Odd numbered east-west routes are red. Select a city to highlight connected routes.</desc>
            <image href="/images/highway-schematic.jpg" width="937" height="1024" opacity={hasSelection ? 0.42 : 1} />
            {showBorders && <path
              className={styles.stateBorders}
              d="M218 175 L243 165 274 178 M242 245 L268 235 294 242 321 231 M202 301 L233 289 254 267 281 273 301 296 M118 425 L152 408 185 414 210 437 242 438 M154 535 L194 520 225 525 252 507 269 520 305 515 333 533 366 528 395 541 M330 395 L370 420 404 431 442 434 M478 357 L487 383 508 417 528 419 M547 423 L581 432 609 431 630 445 M493 445 L517 461 549 460 576 472 M411 455 L426 483 413 509 443 539 461 553 477 584 M537 536 L558 524 579 520 606 522 622 542 M174 710 L191 700 225 699 257 689 293 698 324 680 M325 640 L370 630 403 644 430 649 460 634 M310 714 L353 728 385 709 410 702 M284 781 L300 802 327 800 348 817 382 813 M220 852 L244 861 264 852 291 860 317 850 344 847 M219 864 L232 892 247 916 252 949 272 974 284 987 M747 388 L767 384 780 391 811 390 M810 411 L821 435 805 453 773 448"
            />}
            {routes.filter((route) => selectedRoutes.includes(route.id)).map((route) => (
              <g key={route.id} className={styles.routeActive}>
                <path d={route.path} className={styles.routeHalo} />
                <path d={route.path} className={`${styles.routeLine} ${styles[route.direction]}`} />
              </g>
            ))}
            {Object.entries(cityPoints).map(([city, [x, y]]) => {
              const connected = routes.some((route) => route.cities.includes(city));
              if (!connected) return null;
              const isSelected = selectedCity === city;
              return <g key={city} transform={`translate(${x} ${y})`} className={`${styles.city} ${isSelected ? styles.citySelected : ""}`} onClick={() => selectCity(city)} role="button" tabIndex={0} aria-label={`Select ${city}`} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); selectCity(city); } }}>
                <circle className={styles.cityTarget} r="15" /><circle r={isSelected ? 8 : 5} /><title>{city}</title>
              </g>;
            })}
          </svg>
          <div className={styles.selectionCard} aria-live="polite">
            {selectedCity ? <><span>Junction selected</span><strong>{selectedCity}</strong><p>{selectedRoutes.map((id) => `NH ${id}`).join(" · ")} flow{selectedRoutes.length === 1 ? "s" : ""} through this mapped junction.</p></> : selectedFact ? <><span>Fact layer</span><strong>{selectedFact.label}</strong><p>{selectedFact.note}</p></> : selectedRoutes.length === 1 ? <><span>Route selected</span><strong>NH {selectedRoutes[0]} · {routeLookup.get(selectedRoutes[0])?.distance}</strong><p>{routeLookup.get(selectedRoutes[0])?.cities.join(" → ")}</p></> : <><span>Start exploring</span><strong>Choose a city or highway</strong><p>The route browser follows India&apos;s 2010 rationalised numbering logic.</p></>}
          </div>
        </section>

        <aside className={styles.controls}>
          <label className={styles.borderToggle}>
            <input type="checkbox" checked={showBorders} onChange={(event) => setShowBorders(event.target.checked)} />
            Show schematic state borders
          </label>
          <RouteReel title="North to South" subtitle="Even numbers · increase east → west" direction="north-south" selected={selectedRoutes} onSelect={selectRoute} />
          <RouteReel title="East to West" subtitle="Odd numbers · increase north → south" direction="east-west" selected={selectedRoutes} onSelect={selectRoute} />
          <section className={styles.facts} aria-labelledby="fact-title"><div className={styles.factHeading}><div><Info size={16} /><p id="fact-title">Show me something</p></div><span>Fact layers</span></div>
            <div className={styles.factButtons}>{facts.map((fact) => <button type="button" key={fact.id} className={activeFact === fact.id ? styles.factActive : ""} onClick={() => toggleFact(fact.id)} aria-pressed={activeFact === fact.id}>{fact.label}</button>)}</div>
          </section>
        </aside>
      </div>
      <footer className={styles.footer}><p><strong>Prototype note:</strong> The 2010 background shows the full reference. Sliders and city highlights cover selected corridors and junctions. State borders are approximate.</p><p>Numbering logic: Ministry of Road Transport &amp; Highways. Original map and traced road overlays: <a href="https://commons.wikimedia.org/wiki/File:Renumbered_National_Highways_map_of_India_(Schematic).jpg" target="_blank" rel="noreferrer">Arun Ganesh&apos;s 2010 schematic</a>, <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a>.</p></footer>
    </main>
  );
}
