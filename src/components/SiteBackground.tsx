'use client';

import { useEffect, useRef, useState } from 'react';

interface StarInfo {
  id: string;
  x: number;
  y: number;
  r: number;
  color: string;
  name: string;
  constellation: string;
  meta: string;
  description: string;
}

const STARS: StarInfo[] = [
  // Orion (Al-Jabbar)
  {
    id: 'betelgeuse',
    x: 905,
    y: 128,
    r: 3.4,
    color: 'var(--signal)',
    name: 'Betelgeuse (α Orionis)',
    constellation: 'Orion · Al-Jabbar',
    meta: 'Red Supergiant · ~548 ly · Mag 0.42',
    description:
      'From the Arabic "Yad al-Jauza" (Hand of the Central One). One of the largest luminous stars visible in the Algerian winter night sky.'
  },
  {
    id: 'bellatrix',
    x: 1012,
    y: 136,
    r: 2.8,
    color: 'var(--signal)',
    name: 'Bellatrix (γ Orionis)',
    constellation: 'Orion · Al-Jabbar',
    meta: 'Blue-White Giant · ~250 ly · Mag 1.64',
    description:
      'Known in classical Arabic astronomy as Al-Najid (The Conqueror), marking Orion’s western shoulder.'
  },
  {
    id: 'meissa',
    x: 948,
    y: 112,
    r: 2.2,
    color: 'var(--accent)',
    name: 'Meissa (λ Orionis)',
    constellation: 'Orion · Al-Jabbar',
    meta: 'O-Type Giant · ~1,100 ly · Mag 3.33',
    description:
      'From Arabic "Al-Maisan" (The Shining One), crowning the head of Orion above the northern Sahara horizon.'
  },
  {
    id: 'mintaka',
    x: 944,
    y: 216,
    r: 2.8,
    color: 'var(--accent)',
    name: 'Mintaka (δ Orionis)',
    constellation: 'Orion · Belt',
    meta: 'Multiple Star · ~1,200 ly · Mag 2.23',
    description:
      'From Arabic "Al-Mintaqah" (The Belt). Lies almost directly on the celestial equator, rising due east across Algeria.'
  },
  {
    id: 'alnilam',
    x: 964,
    y: 209,
    r: 3.0,
    color: 'var(--accent)',
    name: 'Alnilam (ε Orionis)',
    constellation: 'Orion · Belt',
    meta: 'Blue Supergiant · ~2,000 ly · Mag 1.69',
    description:
      'From Arabic "Al-Nizam" (The String of Pearls), the brightest central jewel of Orion’s Belt.'
  },
  {
    id: 'alnitak',
    x: 984,
    y: 202,
    r: 2.8,
    color: 'var(--accent)',
    name: 'Alnitak (ζ Orionis)',
    constellation: 'Orion · Belt',
    meta: 'Triple Star · ~1,260 ly · Mag 1.77',
    description:
      'From Arabic "Al-Nitaq" (The Girdle), anchoring the eastern end of Orion’s Belt near the Flame Nebula.'
  },
  {
    id: 'm42',
    x: 968,
    y: 248,
    r: 2.2,
    color: 'var(--accent)',
    name: 'Orion Nebula (M42)',
    constellation: 'Orion · Sword',
    meta: 'Diffuse Nebula · ~1,344 ly · Mag 4.0',
    description:
      'A vast stellar nursery visible to the unaided eye under clear Tassili and Atlas mountain skies.'
  },
  {
    id: 'saiph',
    x: 1018,
    y: 282,
    r: 2.6,
    color: 'var(--signal)',
    name: 'Saiph (κ Orionis)',
    constellation: 'Orion · Al-Jabbar',
    meta: 'Blue Supergiant · ~650 ly · Mag 2.09',
    description:
      'From Arabic "Saif al-Jabbar" (Sword of the Giant), marking the southeastern corner of Orion.'
  },
  {
    id: 'rigel',
    x: 914,
    y: 294,
    r: 3.6,
    color: 'var(--accent)',
    name: 'Rigel (β Orionis)',
    constellation: 'Orion · Al-Jabbar',
    meta: 'Blue Supergiant · ~863 ly · Mag 0.13',
    description:
      'From Arabic "Rijl Jauzah al-Yusra" (Left Foot of the Central One). Outshines our Sun by ~120,000 times.'
  },
  // Ursa Major (Big Dipper) + Polaris
  {
    id: 'alkaid',
    x: 78,
    y: 652,
    r: 2.8,
    color: 'var(--accent)',
    name: 'Alkaid (η Ursae Majoris)',
    constellation: 'Ursa Major · Big Dipper',
    meta: 'Blue-White Main Sequence · ~104 ly · Mag 1.86',
    description:
      'From Arabic "Qa’id Banat Na’sh" (Leader of the Daughters of the Bier), tipping the Dipper’s handle.'
  },
  {
    id: 'mizar',
    x: 134,
    y: 624,
    r: 2.9,
    color: 'var(--accent)',
    name: 'Mizar (ζ Ursae Majoris)',
    constellation: 'Ursa Major · Big Dipper',
    meta: 'Quadruple System · ~83 ly · Mag 2.04',
    description:
      'From Arabic "Al-Mi’zar" (The Waistband). Paired with faint Alcor, used for centuries as an eyesight test.'
  },
  {
    id: 'alioth',
    x: 182,
    y: 618,
    r: 3.0,
    color: 'var(--accent)',
    name: 'Alioth (ε Ursae Majoris)',
    constellation: 'Ursa Major · Big Dipper',
    meta: 'Chemically Peculiar Star · ~83 ly · Mag 1.77',
    description:
      'From Arabic "Al-Jawn" / "Alyat", the brightest star in Ursa Major and key to Mediterranean star charts.'
  },
  {
    id: 'megrez',
    x: 228,
    y: 634,
    r: 2.3,
    color: 'var(--signal)',
    name: 'Megrez (δ Ursae Majoris)',
    constellation: 'Ursa Major · Big Dipper',
    meta: 'White Main Sequence · ~80 ly · Mag 3.31',
    description:
      'From Arabic "Al-Maghriz" (The Base of the Tail), joining the Dipper’s handle to its bowl.'
  },
  {
    id: 'phecda',
    x: 242,
    y: 686,
    r: 2.7,
    color: 'var(--accent)',
    name: 'Phecda (γ Ursae Majoris)',
    constellation: 'Ursa Major · Big Dipper',
    meta: 'White Subgiant · ~83 ly · Mag 2.44',
    description:
      'From Arabic "Fakhdh al-Dubb" (Thigh of the Bear), forming the lower-inner corner of the bowl.'
  },
  {
    id: 'merak',
    x: 312,
    y: 678,
    r: 2.8,
    color: 'var(--signal)',
    name: 'Merak (β Ursae Majoris)',
    constellation: 'Ursa Major · Big Dipper',
    meta: 'White Subgiant · ~80 ly · Mag 2.37',
    description:
      'From Arabic "Al-Maraqq" (The Loins). Together with Dubhe, it points straight north to Polaris.'
  },
  {
    id: 'dubhe',
    x: 318,
    y: 622,
    r: 3.2,
    color: 'var(--signal)',
    name: 'Dubhe (α Ursae Majoris)',
    constellation: 'Ursa Major · Big Dipper',
    meta: 'Orange Giant · ~123 ly · Mag 1.79',
    description:
      'From Arabic "Al-Dubb" (The Bear). Saharan caravans followed the Dubhe–Merak line to find true north.'
  },
  {
    id: 'polaris',
    x: 338,
    y: 505,
    r: 3.2,
    color: 'var(--signal)',
    name: 'Polaris (α Ursae Minoris)',
    constellation: 'Ursa Minor · North Star',
    meta: 'Yellow Supergiant · ~433 ly · Mag 1.98',
    description:
      'Known in North Africa as "Al-Qutb" (The Pivot). Sits ~36° above Algiers’ northern horizon for celestial navigation.'
  },
  // Cassiopeia (Dhat al-Kursi)
  {
    id: 'caph',
    x: 92,
    y: 152,
    r: 2.6,
    color: 'var(--signal)',
    name: 'Caph (β Cassiopeiae)',
    constellation: 'Cassiopeia · Dhat al-Kursi',
    meta: 'Yellow-White Giant · ~55 ly · Mag 2.28',
    description:
      'From Arabic "Al-Kaff al-Khadib" (The Stained Hand), marking the western tip of Cassiopeia’s W.'
  },
  {
    id: 'schedar',
    x: 146,
    y: 210,
    r: 3.0,
    color: 'var(--signal)',
    name: 'Schedar (α Cassiopeiae)',
    constellation: 'Cassiopeia · Dhat al-Kursi',
    meta: 'Orange Giant · ~228 ly · Mag 2.24',
    description:
      'From Arabic "Al-Sadr" (The Chest), the brightest star of Cassiopeia circling Algeria’s northern sky.'
  },
  {
    id: 'gamma-cas',
    x: 198,
    y: 164,
    r: 2.8,
    color: 'var(--signal)',
    name: 'Gamma Cassiopeiae (γ Cas)',
    constellation: 'Cassiopeia · Dhat al-Kursi',
    meta: 'Be Variable Star · ~550 ly · Mag 2.47',
    description:
      'A rapidly spinning blue star at the center of the W asterism, surrounded by a glowing gas disk.'
  },
  {
    id: 'ruchbah',
    x: 256,
    y: 218,
    r: 2.5,
    color: 'var(--signal)',
    name: 'Ruchbah (δ Cassiopeiae)',
    constellation: 'Cassiopeia · Dhat al-Kursi',
    meta: 'Eclipsing Binary · ~99 ly · Mag 2.68',
    description:
      'From Arabic "Al-Rukbah" (The Knee), forming the eastern valley of the W constellation.'
  },
  {
    id: 'segin',
    x: 302,
    y: 142,
    r: 2.3,
    color: 'var(--signal)',
    name: 'Segin (ε Cassiopeiae)',
    constellation: 'Cassiopeia · Dhat al-Kursi',
    meta: 'Blue-White Giant · ~410 ly · Mag 3.37',
    description:
      'Marks the easternmost star of Cassiopeia, always circumpolar opposite Ursa Major across northern Algeria.'
  }
];

export function SiteBackground() {
  const lensRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLDivElement>(null);
  const scanRef = useRef<HTMLDivElement>(null);
  const starsRef = useRef<HTMLDivElement>(null);
  const constellationRef = useRef<SVGSVGElement>(null);

  const [hoveredStar, setHoveredStar] = useState<{
    star: StarInfo;
    sx: number;
    sy: number;
  } | null>(null);
  const [typedCount, setTypedCount] = useState(0);
  const hoveredIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!hoveredStar) {
      setTypedCount(0);
      return;
    }
    const totalLen =
      hoveredStar.star.name.length +
      hoveredStar.star.constellation.length +
      hoveredStar.star.meta.length +
      hoveredStar.star.description.length;
    setTypedCount(0);
    const timer = window.setInterval(() => {
      setTypedCount((prev) => {
        if (prev >= totalLen) {
          window.clearInterval(timer);
          return prev;
        }
        return prev + 2;
      });
    }, 16);
    return () => window.clearInterval(timer);
  }, [hoveredStar?.star.id]);

  useEffect(() => {
    const lens = lensRef.current;
    const readout = readoutRef.current;
    const scan = scanRef.current;
    if (!lens || !readout || !scan) return;

    const readoutX = readout.querySelector<HTMLElement>('.site-lens-readout-x');
    const readoutY = readout.querySelector<HTMLElement>('.site-lens-readout-y');
    if (!readoutX || !readoutY) return;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    if (reduce || coarse) return;

    const target = { x: window.innerWidth / 2, y: window.innerHeight * 0.35 };
    const current = { ...target };
    let frame = 0;
    let active = false;

    const render = () => {
      current.x += (target.x - current.x) * 0.08;
      current.y += (target.y - current.y) * 0.08;
      const x = current.x.toFixed(1);
      const y = current.y.toFixed(1);
      lens.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      readout.style.transform = `translate3d(${x}px, ${y}px, 0)`;

      const nx = (current.x / Math.max(window.innerWidth, 1) - 0.5) * 2;
      const ny = (current.y / Math.max(window.innerHeight, 1) - 0.5) * 2;
      if (starsRef.current) {
        starsRef.current.style.transform = `perspective(1200px) rotateX(${(-ny * 1.8).toFixed(2)}deg) rotateY(${(nx * 1.8).toFixed(2)}deg) translate3d(${(-nx * 16).toFixed(1)}px, ${(-ny * 16).toFixed(1)}px, -30px) scale(1.05)`;
      }
      if (constellationRef.current) {
        constellationRef.current.style.transform = `perspective(1000px) rotateX(${(-ny * 3.5).toFixed(2)}deg) rotateY(${(nx * 3.5).toFixed(2)}deg) translate3d(${(-nx * 34).toFixed(1)}px, ${(-ny * 34).toFixed(1)}px, 28px) scale(1.08)`;
      }

      frame = window.requestAnimationFrame(render);
    };

    const format = (value: number) => String(Math.round(value)).padStart(4, '0');

    const detectStarHover = (clientX: number, clientY: number) => {
      const el = document.elementFromPoint(clientX, clientY);
      if (
        el &&
        el.closest('a, button, input, select, textarea, label, p, h1, h2, h3, h4, h5, h6, li, .card-soft, header, nav, footer')
      ) {
        if (hoveredIdRef.current !== null) {
          hoveredIdRef.current = null;
          setHoveredStar(null);
        }
        return;
      }

      const svg = constellationRef.current;
      if (!svg) return;
      const ctm = svg.getScreenCTM();
      if (!ctm) return;
      const pt = svg.createSVGPoint();
      let closest: { star: StarInfo; sx: number; sy: number; dist: number } | null = null;
      for (const star of STARS) {
        pt.x = star.x;
        pt.y = star.y;
        const sp = pt.matrixTransform(ctm);
        const dist = Math.hypot(sp.x - clientX, sp.y - clientY);
        if (dist <= 26 && (!closest || dist < closest.dist)) {
          closest = { star, sx: sp.x, sy: sp.y, dist };
        }
      }
      if (closest) {
        if (hoveredIdRef.current !== closest.star.id) {
          hoveredIdRef.current = closest.star.id;
          setHoveredStar({ star: closest.star, sx: closest.sx, sy: closest.sy });
        }
      } else if (hoveredIdRef.current !== null) {
        hoveredIdRef.current = null;
        setHoveredStar(null);
      }
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      target.x = event.clientX;
      target.y = event.clientY;
      readoutX.dataset.v = format(event.clientX);
      readoutY.dataset.v = format(event.clientY);
      if (!active) {
        active = true;
        current.x = target.x;
        current.y = target.y;
        lens.dataset.active = 'true';
        readout.dataset.active = 'true';
      }
      detectStarHover(event.clientX, event.clientY);
    };

    const onLeave = () => {
      active = false;
      delete lens.dataset.active;
      delete readout.dataset.active;
      hoveredIdRef.current = null;
      setHoveredStar(null);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('blur', onLeave);
    frame = window.requestAnimationFrame(render);

    scan.style.setProperty('--scan-y', `${Math.round(window.innerHeight * 0.28)}px`);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('blur', onLeave);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  let typedName = '';
  let typedConstellation = '';
  let typedMeta = '';
  let typedDesc = '';
  if (hoveredStar) {
    let rem = typedCount;
    const { name, constellation, meta, description } = hoveredStar.star;
    typedName = name.slice(0, rem);
    rem = Math.max(0, rem - name.length);
    typedConstellation = constellation.slice(0, rem);
    rem = Math.max(0, rem - constellation.length);
    typedMeta = meta.slice(0, rem);
    rem = Math.max(0, rem - meta.length);
    typedDesc = description.slice(0, rem);
  }

  return (
    <>
      <div aria-hidden="true" className="site-backdrop">
      <div ref={starsRef} className="site-stars" />
      <svg
        ref={constellationRef}
        className="site-constellation"
        viewBox="0 0 1200 800"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* 1. Upper-right: Orion (Al-Jabbar) */}
        <circle cx="965" cy="205" r="205" stroke="currentColor" strokeOpacity="0.09" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="965" cy="205" r="315" stroke="currentColor" strokeOpacity="0.05" strokeWidth="1" />
        <path
          d="M905 128 L948 112 L1012 136 L984 202 L944 216 L905 128 M984 202 L1018 282 L914 294 L944 216 M944 216 L964 209 L984 202"
          stroke="var(--signal)"
          strokeOpacity="0.34"
          strokeWidth="1.15"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M964 209 L968 248 M1012 136 L1054 114 L1068 148 L1056 184"
          stroke="var(--accent)"
          strokeOpacity="0.3"
          strokeWidth="1.05"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* 2. Lower-left: Ursa Major (Big Dipper) + Polaris pointer */}
        <circle cx="235" cy="605" r="180" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1" strokeDasharray="3 5" />
        <path
          d="M78 652 L134 624 L182 618 L228 634 L242 686 L312 678 L318 622 L228 634"
          stroke="var(--accent)"
          strokeOpacity="0.36"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M312 678 L318 622 L338 505"
          stroke="var(--signal)"
          strokeOpacity="0.28"
          strokeWidth="1"
          strokeDasharray="3 5"
          strokeLinecap="round"
        />

        {/* 3. Upper-left: Cassiopeia */}
        <path
          d="M92 152 L146 210 L198 164 L256 218 L302 142"
          stroke="var(--signal)"
          strokeOpacity="0.28"
          strokeWidth="1.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Halos for major stars */}
        <circle cx="905" cy="128" r="8" fill="var(--signal)" fillOpacity="0.16" />
        <circle cx="914" cy="294" r="9" fill="var(--accent)" fillOpacity="0.16" />
        <circle cx="338" cy="505" r="8" fill="var(--signal)" fillOpacity="0.18" />
        <circle cx="146" cy="210" r="6.5" fill="var(--signal)" fillOpacity="0.14" />

        {/* Interactive stars */}
        {STARS.map((star) => {
          const isActive = hoveredStar?.star.id === star.id;
          return (
            <g key={star.id}>
              {isActive && (
                <circle
                  cx={star.x}
                  cy={star.y}
                  r={star.r + 7}
                  stroke={star.color}
                  strokeOpacity="0.85"
                  strokeWidth="1.2"
                />
              )}
              <circle
                cx={star.x}
                cy={star.y}
                r={isActive ? star.r + 1.4 : star.r}
                fill={star.color}
                fillOpacity={isActive ? 1 : 0.82}
              />
            </g>
          );
        })}
      </svg>

      <div className="site-lamp" />
      <div className="site-lamp site-lamp--cool" />
      <div className="site-orb site-orb--warm" />
      <div className="site-orb site-orb--cool" />
      <div className="site-orb site-orb--gold" />
      <div className="site-lightbar" />
      <div className="site-scan" ref={scanRef}>
        <span className="site-scan-line" />
        <span className="site-scan-label">REF 00 / A</span>
      </div>
      <div className="site-lens" ref={lensRef} />
      <div className="site-lens-readout" ref={readoutRef}>
        <span className="site-lens-readout-x" data-v="0000" />
        <span className="site-lens-readout-y" data-v="0000" />
      </div>
    </div>
      {hoveredStar && (
        <div
          aria-hidden="true"
          dir="ltr"
          className={`pointer-events-none fixed bottom-5 z-40 w-72 rounded-2xl bg-surface p-4 text-left shadow-2xl ${
            hoveredStar.star.x > 600 ? 'right-5' : 'left-5'
          }`}
        >
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
            {typedConstellation}
          </p>
          <p className="mt-0.5 text-sm font-semibold text-ink">
            {typedName}
            <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-signal align-middle" />
          </p>
          {typedMeta && (
            <p className="mt-1 font-mono text-[11px] text-signal">{typedMeta}</p>
          )}
          {typedDesc && (
            <p className="mt-1.5 text-xs leading-relaxed text-ink/75">{typedDesc}</p>
          )}
        </div>
      )}
    </>
  );
}
