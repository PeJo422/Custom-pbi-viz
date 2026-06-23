"use strict";

import React, { useState, useEffect, useRef, CSSProperties } from "react";
import { EVDashboardProps } from "../types";

// ─── DESIGN TOKENS ──────────────────────────────────────────────────────────
const C = {
  bg:          "#070D1A",
  navy:        "#0B1528",
  ice:         "#4FC3F7",
  iceDim:      "rgba(79,195,247,0.35)",
  iceFaint:    "rgba(79,195,247,0.07)",
  pearl:       "#E8F4FD",
  muted:       "rgba(232,244,253,0.45)",
  dim:         "rgba(232,244,253,0.2)",
  ok:          "#80DEEA",
  ok2:         "#69F0AE",
  warn:        "#FFB74D",
  glassBg:     "rgba(11,21,40,0.65)",
  glassBorder: "rgba(79,195,247,0.14)",
  glassShadow: "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(79,195,247,0.09)"
} as const;

const GLASS: CSSProperties = {
  background:       C.glassBg,
  backdropFilter:   "blur(24px)",
  WebkitBackdropFilter: "blur(24px)",
  border:           `1px solid ${C.glassBorder}`,
  boxShadow:        C.glassShadow,
  borderRadius:     16
};

const RALEWAY: CSSProperties = { fontFamily: "'Raleway', 'Segoe UI', sans-serif" };

// ─── POWER AREA CHART ────────────────────────────────────────────────────────
function PowerChart({ history }: { history: number[] }) {
  const n = history.length;
  if (n < 2) return <div style={{ height: 60 }} />;
  const W = 160, H = 60, MIN = 80, MAX = 380;

  const pts = history.map((v, i) => {
    const x = (i / (n - 1)) * W;
    const y = H - Math.max(0, Math.min(1, (v - MIN) / (MAX - MIN))) * H;
    return [x, y] as [number, number];
  });

  const ptStr  = pts.map(([x, y]) => `${x},${y}`).join(" ");
  const [fx, fy] = pts[0];
  const [lx, ly] = pts[n - 1];

  return (
    <svg viewBox="0 0 160 60" preserveAspectRatio="none" style={{ width: "100%", height: 60, display: "block" }}>
      <defs>
        <linearGradient id="ev-areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor="rgba(79,195,247,0.25)" />
          <stop offset="100%" stopColor="rgba(79,195,247,0)"    />
        </linearGradient>
      </defs>
      <polyline
        fill="none"
        stroke="rgba(79,195,247,0.7)"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        points={ptStr}
      />
      <polygon
        fill="url(#ev-areaGrad)"
        stroke="none"
        points={`0,${fy} ${ptStr} ${lx},${ly} ${W},${H} 0,${H}`}
      />
    </svg>
  );
}

// ─── SPEED RING SVG ──────────────────────────────────────────────────────────
function SpeedRing({ speed, maxSpeed = 200 }: { speed: number; maxSpeed?: number }) {
  const pct    = Math.min(speed / maxSpeed, 1);
  const circ   = 465;
  const offset = circ - pct * circ;

  return (
    <div style={{ position: "relative", width: 180, height: 180, flexShrink: 0 }}>
      <svg viewBox="0 0 180 180" width={180} height={180}>
        <defs>
          <filter id="ev-softglow">
            <feGaussianBlur stdDeviation="4" result="cb" />
            <feMerge><feMergeNode in="cb" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <linearGradient id="ev-ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%"   stopColor="rgba(79,195,247,0.3)" />
            <stop offset="100%" stopColor="rgba(79,195,247,0.9)" />
          </linearGradient>
        </defs>
        <circle cx="90" cy="90" r="82" fill="none" stroke="rgba(79,195,247,0.05)" strokeWidth="1" />
        <circle cx="90" cy="90" r="74" fill="none"
          stroke="rgba(79,195,247,0.06)" strokeWidth="10"
          strokeDasharray={circ} strokeDashoffset="0"
          transform="rotate(-90 90 90)" />
        <circle cx="90" cy="90" r="74" fill="none"
          stroke="url(#ev-ringGrad)" strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform="rotate(-90 90 90)"
          filter="url(#ev-softglow)"
          style={{ transition: "stroke-dashoffset 0.7s cubic-bezier(.4,0,.2,1)" }} />
        <circle cx="90" cy="90" r="60" fill="none" stroke="rgba(79,195,247,0.04)" strokeWidth="1" />
        <g stroke="rgba(79,195,247,0.2)" strokeWidth="1">
          {[0,45,90,135,180,225,270,315].map((deg, i) => (
            <line key={i}
              x1="90" y1="10"
              x2="90" y2={i % 2 === 0 ? "20" : "17"}
              transform={`rotate(${deg} 90 90)`} />
          ))}
        </g>
      </svg>
      <div style={{
        position: "absolute", top: "50%", left: "50%",
        transform: "translate(-50%,-50%)", textAlign: "center"
      }}>
        <div style={{ ...RALEWAY, fontWeight: 200, fontSize: 54, lineHeight: 1, color: C.pearl, letterSpacing: -2 }}>
          {Math.round(speed)}
        </div>
        <div style={{ fontSize: 10, color: C.ice, letterSpacing: "0.2em", marginTop: 2 }}>KM / H</div>
      </div>
    </div>
  );
}

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────
export const EVDashboard: React.FC<EVDashboardProps> = ({ data, settings, viewport }) => {
  const [clock, setClock]             = useState("00:00");
  const [powerHistory, setPowerHistory] = useState<number[]>([]);
  const [energyBars, setEnergyBars]   = useState<number[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const s         = settings;
  const gear      = (s.display.gear.value?.value as string) ?? "D";
  const brand     = s.vehicle.brandLabel.value ?? "EV Connect";
  const version   = s.vehicle.version.value    ?? "v3.8";
  const peakKw    = s.vehicle.peakPower.value   ?? 350;
  const batCapKwh = s.vehicle.batteryCapacity.value ?? 100;

  // Clock
  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setClock(
        String(d.getHours()).padStart(2, "0") + ":" +
        String(d.getMinutes()).padStart(2, "0")
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Power chart history & energy bars
  useEffect(() => {
    const base = data.motorPower;
    const init = Array.from({ length: 20 }, () => base * (0.6 + Math.random() * 0.8));
    setPowerHistory(init);
    setEnergyBars(Array.from({ length: 10 }, () => 6 + Math.random() * 26));

    if (s.display.showAnimations.value) {
      timerRef.current = setInterval(() => {
        setPowerHistory(prev => {
          const nv = base * (0.6 + Math.random() * 0.8);
          return [...prev.slice(-19), nv];
        });
        setEnergyBars(Array.from({ length: 10 }, () => 6 + Math.random() * 26));
      }, 1400);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [data.motorPower, s.display.showAnimations.value]);

  // Google Fonts injection
  useEffect(() => {
    const id = "ev-gfonts";
    if (!document.getElementById(id)) {
      const link  = document.createElement("link");
      link.id     = id;
      link.rel    = "stylesheet";
      link.href   = "https://fonts.googleapis.com/css2?family=Raleway:wght@200;300;400;600;700&family=DM+Sans:wght@300;400;500&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  // Scale dashboard to fit viewport
  const NATURAL_W = 1080;
  const NATURAL_H = 558;
  const scale = Math.min(
    viewport.width  / NATURAL_W,
    viewport.height / NATURAL_H,
    1
  );

  const { batteryPct, motorTemp, range } = data;
  const batSegs       = Math.round(batteryPct / 10);
  const motorTempHot  = motorTemp > 78;
  const motorTempPct  = ((motorTemp - 40) / 80) * 100;
  const rpm           = Math.round(data.speed * 22);

  // ── RENDER ──────────────────────────────────────────────────────────────────
  return (
    <div style={{
      position: "absolute", inset: 0,
      background: C.bg,
      overflow: "hidden",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "'DM Sans', 'Segoe UI', system-ui, sans-serif",
      color: C.pearl
    }}>

      {/* ── AURORA BACKGROUND ── */}
      {s.display.showAurora.value && (
        <div className="ev-aurora" style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
          <div className="ev-aurora-blob ev-aurora-blob--1" />
          <div className="ev-aurora-blob ev-aurora-blob--2" />
          <div className="ev-aurora-blob ev-aurora-blob--3" />
        </div>
      )}

      {/* ── SCALED DASHBOARD ── */}
      <div style={{
        width: NATURAL_W,
        height: NATURAL_H,
        transform: `scale(${scale})`,
        transformOrigin: "center center",
        display: "flex",
        flexDirection: "column",
        gap: 10,
        position: "relative",
        flexShrink: 0
      }}>

        {/* ── TOPBAR ── */}
        <div style={{ ...GLASS, borderRadius: 12, padding: "11px 22px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ ...RALEWAY, fontWeight: 300, fontSize: 11, letterSpacing: "0.35em", textTransform: "uppercase", color: C.muted, display: "flex", alignItems: "center", gap: 10 }}>
            <div className="ev-brand-dot" style={{ width: 8, height: 8, borderRadius: "50%", background: C.ok2, boxShadow: `0 0 10px ${C.ok2}` }} />
            {brand} &nbsp;·&nbsp; {version}
          </div>
          <div style={{ ...RALEWAY, fontWeight: 600, fontSize: 11, letterSpacing: "0.3em", color: C.ice, textTransform: "uppercase", padding: "5px 16px", border: `1px solid ${C.glassBorder}`, borderRadius: 20, background: "rgba(79,195,247,0.06)" }}>
            {data.driveMode}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 11, color: C.dim, letterSpacing: "0.08em" }}>
            <span style={{ color: C.muted }}>{Math.round(data.ambientTemp)}°C</span>
            <span>⚡ Regenerative</span>
            <span style={{ ...RALEWAY, fontWeight: 300, fontSize: 13, letterSpacing: "0.1em", color: C.muted }}>{clock}</span>
          </div>
        </div>

        {/* ── HERO RIBBON ── */}
        <div style={{ ...GLASS, borderRadius: 20, padding: "20px 32px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
            <div style={{ ...RALEWAY, fontWeight: 200, fontSize: 96, lineHeight: 1, color: C.pearl, letterSpacing: -4, textShadow: "0 0 60px rgba(79,195,247,0.15)" }}>
              {Math.round(data.speed)}
            </div>
            <div style={{ ...RALEWAY, fontWeight: 300, fontSize: 16, letterSpacing: "0.2em", color: C.muted, marginBottom: 8 }}>km/h</div>
          </div>
          <HeroDivider />
          <HeroStat value={Math.round(range)} unit="km"      label="Range"       />
          <HeroDivider />
          <HeroStat value={Math.round(data.regenPower)} unit="kW" label="Regen" />
          <HeroDivider />
          <HeroStat value={data.efficiency.toFixed(1)} unit="km/kWh" label="Efficiency" />
          <HeroDivider />
          <HeroStat value={data.consumption.toFixed(1)} unit="kWh/100" label="Consumption" />
        </div>

        {/* ── MID ROW ── */}
        <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1.6fr 1.1fr", gap: 10, minHeight: 240 }}>

          {/* Battery */}
          <div style={{ ...GLASS, padding: "22px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ fontSize: 9, letterSpacing: "0.3em", textTransform: "uppercase", color: C.dim, ...RALEWAY }}>High-Voltage Battery</div>
            <div style={{ ...RALEWAY, fontWeight: 300, fontSize: 52, lineHeight: 1, color: C.pearl, letterSpacing: -2 }}>
              {Math.round(batteryPct)}<span style={{ fontSize: 18, color: C.muted, marginLeft: 2 }}>%</span>
            </div>

            {/* Segmented bar */}
            <div style={{ display: "flex", gap: 3, width: "100%" }}>
              {Array.from({ length: 10 }, (_, i) => (
                <div key={i} style={{
                  flex: 1, height: 28, borderRadius: 4,
                  background:   i < batSegs ? "linear-gradient(180deg, rgba(79,195,247,0.3), rgba(79,195,247,0.12))" : "rgba(79,195,247,0.05)",
                  border:       `1px solid ${i < batSegs ? "rgba(79,195,247,0.35)" : "rgba(79,195,247,0.1)"}`,
                  position:     "relative",
                  overflow:     "hidden",
                  transition:   "all 0.8s ease"
                }}>
                  {i < batSegs && (
                    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: "rgba(79,195,247,0.5)" }} />
                  )}
                </div>
              ))}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: C.dim, letterSpacing: "0.1em", marginTop: -4 }}>
              <span>{batCapKwh} kWh · 400V</span>
              <span style={{ color: C.ok2 }}>↑ +{(data.regenPower * 0.08 + 1).toFixed(1)} kW</span>
            </div>

            <div style={{ borderTop: `1px solid rgba(79,195,247,0.08)`, paddingTop: 10, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
              <div>
                <div style={{ fontSize: 8, letterSpacing: "0.25em", color: C.dim, marginBottom: 3 }}>PACK TEMP</div>
                <span style={{ ...RALEWAY, fontSize: 20, fontWeight: 300, color: C.ok }}>{Math.round(data.packTemp)}</span>
                <span style={{ fontSize: 10, color: C.muted }}>°C</span>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 8, letterSpacing: "0.25em", color: C.dim, marginBottom: 3 }}>STATE</div>
                <span style={{ fontSize: 10, color: C.ok2, letterSpacing: "0.1em" }}>OPTIMAL</span>
              </div>
            </div>
          </div>

          {/* Speed Ring / Powertrain */}
          <div style={{ ...GLASS, padding: "22px 20px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
            <div style={{ fontSize: 9, letterSpacing: "0.3em", textTransform: "uppercase", color: C.dim, ...RALEWAY, alignSelf: "flex-start" }}>Powertrain</div>
            <SpeedRing speed={data.speed} />
            <div style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "center", marginTop: 4 }}>
              {(["P","R","N","D","B"] as const).map(g => (
                <div key={g} style={{
                  ...RALEWAY, fontSize: 11, fontWeight: 300, letterSpacing: "0.15em",
                  padding: "3px 10px", borderRadius: 20,
                  color:       g === gear ? C.pearl  : C.dim,
                  background:  g === gear ? "rgba(79,195,247,0.1)" : "transparent",
                  border:      g === gear ? `1px solid ${C.glassBorder}` : "1px solid transparent",
                  transition:  "all 0.4s ease"
                }}>{g}</div>
              ))}
            </div>
            <div style={{ fontSize: 9, color: C.dim, letterSpacing: "0.2em", textAlign: "center", marginTop: 2 }}>
              {rpm.toLocaleString("sv")} rpm
            </div>
          </div>

          {/* Motor Output */}
          <div style={{ ...GLASS, padding: "22px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ fontSize: 9, letterSpacing: "0.3em", textTransform: "uppercase", color: C.dim, ...RALEWAY }}>Motor Output</div>
            <div style={{ ...RALEWAY, fontWeight: 300, fontSize: 52, lineHeight: 1, color: C.pearl, letterSpacing: -2 }}>
              {Math.round(data.motorPower)}<span style={{ fontSize: 18, color: C.muted, marginLeft: 2 }}>kW</span>
            </div>
            <PowerChart history={powerHistory} />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: C.dim }}>
              <div>
                <div style={{ fontSize: 8, letterSpacing: "0.2em", color: C.dim, marginBottom: 3 }}>TORQUE</div>
                <span style={{ ...RALEWAY, fontSize: 15, fontWeight: 400, color: C.pearl }}>{Math.round(data.torque)}</span>
                <span style={{ fontSize: 10, color: C.muted, marginLeft: 2 }}>Nm</span>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 8, letterSpacing: "0.2em", color: C.dim, marginBottom: 3 }}>PEAK</div>
                <span style={{ ...RALEWAY, fontSize: 15, fontWeight: 400, color: C.ice }}>{peakKw}</span>
                <span style={{ fontSize: 10, color: C.muted, marginLeft: 2 }}>kW</span>
              </div>
            </div>
            <div style={{ borderTop: `1px solid rgba(79,195,247,0.08)`, paddingTop: 8, fontSize: 9, color: C.dim, letterSpacing: "0.12em" }}>
              DUAL MOTOR AWD &nbsp;·&nbsp; <span style={{ color: C.ok2 }}>TRACTION ON</span>
            </div>
          </div>
        </div>

        {/* ── BOTTOM ROW ── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>

          {/* Motor Temp */}
          <StatCard label="Motor Temp">
            <div>
              <span style={{ ...RALEWAY, fontWeight: 300, fontSize: 30, lineHeight: 1, color: motorTempHot ? C.warn : C.pearl, letterSpacing: -1 }}>{Math.round(motorTemp)}</span>
              <span style={{ fontSize: 11, color: C.muted, marginLeft: 3 }}>°C</span>
            </div>
            <MiniBar pct={motorTempPct} gradient={motorTempHot ? `linear-gradient(90deg,${C.warn},#FF8A65)` : `linear-gradient(90deg,${C.ice},${C.ok})`} />
            <div style={{ fontSize: 9, color: C.dim, marginTop: 6, letterSpacing: "0.1em" }}>
              {motorTempHot ? "Elevated — cooling active" : "Normal operating range"}
            </div>
          </StatCard>

          {/* Comfort */}
          <StatCard label="Comfort System">
            <div style={{ ...RALEWAY, fontWeight: 300, fontSize: 22, color: C.pearl, letterSpacing: -0.5 }}>
              Comfort<span style={{ color: C.ice, fontSize: 14, marginLeft: 3 }}>+</span>
            </div>
            <div style={{ display: "flex", gap: 5, marginTop: 10 }}>
              {[0,1,2,3,4].map(i => (
                <div key={i} style={{
                  width: 8, height: 8, borderRadius: "50%",
                  background: i < 4 ? C.ice : "rgba(79,195,247,0.12)",
                  border: `1px solid ${i < 4 ? C.ice : "rgba(79,195,247,0.15)"}`,
                  boxShadow: i < 4 ? "0 0 8px rgba(79,195,247,0.4)" : "none",
                  transition: "all 0.5s ease"
                }} />
              ))}
            </div>
            <div style={{ fontSize: 9, color: C.dim, marginTop: 6, letterSpacing: "0.1em" }}>
              Cabin: <span style={{ color: C.pearl }}>{data.cabinTemp.toFixed(1)}°C</span> &nbsp;·&nbsp; Auto Climate
            </div>
          </StatCard>

          {/* Range */}
          <StatCard label="Projected Range">
            <div>
              <span style={{ ...RALEWAY, fontWeight: 300, fontSize: 30, lineHeight: 1, color: C.pearl, letterSpacing: -1 }}>{Math.round(range)}</span>
              <span style={{ fontSize: 11, color: C.muted, marginLeft: 3 }}>km</span>
            </div>
            <MiniBar pct={batteryPct} gradient={`linear-gradient(90deg,${C.ice},${C.ok2})`} />
            <div style={{ fontSize: 9, color: C.dim, marginTop: 6, letterSpacing: "0.1em" }}>Based on current driving style</div>
          </StatCard>

          {/* Energy */}
          <StatCard label="Energy / 100 km">
            <div>
              <span style={{ ...RALEWAY, fontWeight: 300, fontSize: 30, lineHeight: 1, color: C.pearl, letterSpacing: -1 }}>{data.consumption.toFixed(1)}</span>
              <span style={{ fontSize: 11, color: C.muted, marginLeft: 3 }}>kWh</span>
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 32, marginTop: 8 }}>
              {energyBars.map((h, i) => {
                const intensity = h / 32;
                return (
                  <div key={i} style={{
                    flex: 1,
                    height: h,
                    borderRadius: "2px 2px 0 0",
                    background: `rgba(79,195,247,${0.1 + intensity * 0.5})`,
                    minHeight: 4,
                    transition: "height 0.6s ease, background 0.6s ease"
                  }} />
                );
              })}
            </div>
            <div style={{ fontSize: 9, color: C.dim, marginTop: 6, letterSpacing: "0.1em" }}>Last 10 km average</div>
          </StatCard>
        </div>

      </div>
    </div>
  );
};

// ─── SMALL SHARED COMPONENTS ─────────────────────────────────────────────────
function HeroDivider() {
  return (
    <div style={{ width: 1, height: 60, background: `linear-gradient(180deg,transparent,rgba(79,195,247,0.14),transparent)` }} />
  );
}

function HeroStat({ value, unit, label }: { value: string | number; unit: string; label: string }) {
  return (
    <div style={{ textAlign: "center" }}>
      <div>
        <span style={{ ...RALEWAY, fontWeight: 300, fontSize: 32, color: C.pearl, letterSpacing: -1, lineHeight: 1.1 }}>{value}</span>
        <span style={{ fontSize: 11, color: C.ice, letterSpacing: "0.2em", marginLeft: 3 }}>{unit}</span>
      </div>
      <div style={{ fontSize: 9, color: C.dim, letterSpacing: "0.25em", textTransform: "uppercase", marginTop: 2 }}>{label}</div>
    </div>
  );
}

function StatCard({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{
      ...GLASS, padding: "16px 18px", borderRadius: 14,
      position: "relative", overflow: "hidden"
    }}>
      <div style={{
        position: "absolute", top: 0, left: "20%", right: "20%", height: 1,
        background: "linear-gradient(90deg,transparent,rgba(79,195,247,0.3),transparent)"
      }} />
      <div style={{ fontSize: 8, letterSpacing: "0.3em", textTransform: "uppercase", color: C.dim, marginBottom: 8 }}>{label}</div>
      {children}
    </div>
  );
}

function MiniBar({ pct, gradient }: { pct: number; gradient: string }) {
  return (
    <div style={{ width: "100%", height: 3, background: "rgba(79,195,247,0.07)", borderRadius: 2, marginTop: 10, overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${Math.min(100, Math.max(0, pct))}%`, background: gradient, borderRadius: 2, transition: "width 1s ease" }} />
    </div>
  );
}
