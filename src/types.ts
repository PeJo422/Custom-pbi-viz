import { VisualFormattingSettingsModel } from "./settings";

export interface EVData {
  speed:       number;
  batteryPct:  number;
  range:       number;
  regenPower:  number;
  efficiency:  number;
  consumption: number;
  motorPower:  number;
  torque:      number;
  motorTemp:   number;
  packTemp:    number;
  cabinTemp:   number;
  ambientTemp: number;
  driveMode:   string;
}

export interface Viewport {
  width:  number;
  height: number;
}

export interface EVDashboardProps {
  data:     EVData;
  settings: VisualFormattingSettingsModel;
  viewport: Viewport;
}
