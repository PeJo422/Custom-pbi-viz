import powerbi from "powerbi-visuals-api";
import { EVData } from "../types";

const DEFAULTS: EVData = {
  speed:       124,
  batteryPct:  84,
  range:       512,
  regenPower:  42,
  efficiency:  6.8,
  consumption: 14.7,
  motorPower:  186,
  torque:      480,
  motorTemp:   68,
  packTemp:    28,
  cabinTemp:   22,
  ambientTemp: 21,
  driveMode:   "Comfort+"
};

export function transformDataView(dataView: powerbi.DataView | undefined): EVData {
  if (!dataView?.table?.rows?.length) return { ...DEFAULTS };

  const table   = dataView.table;
  const columns = table.columns;

  // Map role name → column index
  const colIdx: Record<string, number> = {};
  columns.forEach((col, i) => {
    const roles = col.roles as Record<string, boolean> | undefined;
    if (roles) {
      Object.keys(roles).forEach(role => { if (roles[role]) colIdx[role] = i; });
    }
  });

  const row = table.rows[0];

  function num(role: string, fallback: number): number {
    const idx = colIdx[role];
    if (idx === undefined) return fallback;
    const v = Number(row[idx]);
    return isNaN(v) ? fallback : v;
  }

  function str(role: string, fallback: string): string {
    const idx = colIdx[role];
    if (idx === undefined) return fallback;
    return String(row[idx] ?? fallback).trim() || fallback;
  }

  return {
    speed:       num("speed",       DEFAULTS.speed),
    batteryPct:  Math.min(100, Math.max(0, num("batteryPct", DEFAULTS.batteryPct))),
    range:       num("range",       DEFAULTS.range),
    regenPower:  num("regenPower",  DEFAULTS.regenPower),
    efficiency:  num("efficiency",  DEFAULTS.efficiency),
    consumption: num("consumption", DEFAULTS.consumption),
    motorPower:  num("motorPower",  DEFAULTS.motorPower),
    torque:      num("torque",      DEFAULTS.torque),
    motorTemp:   num("motorTemp",   DEFAULTS.motorTemp),
    packTemp:    num("packTemp",    DEFAULTS.packTemp),
    cabinTemp:   num("cabinTemp",   DEFAULTS.cabinTemp),
    ambientTemp: num("ambientTemp", DEFAULTS.ambientTemp),
    driveMode:   str("driveMode",   DEFAULTS.driveMode)
  };
}
