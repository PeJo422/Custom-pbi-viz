"use strict";

import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";

import FormattingSettingsCard  = formattingSettings.SimpleCard;
import FormattingSettingsSlice = formattingSettings.Slice;
import FormattingSettingsModel = formattingSettings.Model;

class DisplayCard extends FormattingSettingsCard {
  showAnimations = new formattingSettings.ToggleSwitch({
    name: "showAnimations",
    displayName: "Show Animations",
    value: true
  });
  showAurora = new formattingSettings.ToggleSwitch({
    name: "showAurora",
    displayName: "Show Aurora Background",
    value: true
  });
  gear = new formattingSettings.ItemDropdown({
    name: "gear",
    displayName: "Active Gear",
    items: [
      { displayName: "P — Park",        value: "P" },
      { displayName: "R — Reverse",     value: "R" },
      { displayName: "N — Neutral",     value: "N" },
      { displayName: "D — Drive",       value: "D" },
      { displayName: "B — Brake/Regen", value: "B" }
    ],
    value: { displayName: "D — Drive", value: "D" }
  });
  name: string = "display";
  displayName: string = "Display";
  slices: Array<FormattingSettingsSlice> = [
    this.showAnimations,
    this.showAurora,
    this.gear
  ];
}

class VehicleCard extends FormattingSettingsCard {
  brandLabel = new formattingSettings.TextInput({
    name: "brandLabel",
    displayName: "Brand Label",
    value: "EV Connect",
    placeholder: "Brand name"
  });
  version = new formattingSettings.TextInput({
    name: "version",
    displayName: "Version Tag",
    value: "v3.8",
    placeholder: "e.g. v3.8"
  });
  batteryCapacity = new formattingSettings.NumUpDown({
    name: "batteryCapacity",
    displayName: "Battery Capacity (kWh)",
    value: 100
  });
  peakPower = new formattingSettings.NumUpDown({
    name: "peakPower",
    displayName: "Peak Motor Power (kW)",
    value: 350
  });
  name: string = "vehicle";
  displayName: string = "Vehicle Info";
  slices: Array<FormattingSettingsSlice> = [
    this.brandLabel,
    this.version,
    this.batteryCapacity,
    this.peakPower
  ];
}

export class VisualFormattingSettingsModel extends FormattingSettingsModel {
  display = new DisplayCard();
  vehicle = new VehicleCard();
  cards = [this.display, this.vehicle];
}
