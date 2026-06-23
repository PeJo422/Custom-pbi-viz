"use strict";

import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";

import FormattingSettingsCard  = formattingSettings.SimpleCard;
import FormattingSettingsSlice = formattingSettings.Slice;
import FormattingSettingsModel = formattingSettings.Model;

class NodeColorsCard extends FormattingSettingsCard {
  activeColor = new formattingSettings.ColorPicker({
    name: "activeColor",
    displayName: "Active Node Color",
    value: { value: "#00d4ff" }
  });
  idleColor = new formattingSettings.ColorPicker({
    name: "idleColor",
    displayName: "Idle Node Color",
    value: { value: "#2a2a4a" }
  });
  firingColor = new formattingSettings.ColorPicker({
    name: "firingColor",
    displayName: "Firing Node Color",
    value: { value: "#ff6b35" }
  });
  name: string = "nodeColors";
  displayName: string = "Node Colors";
  slices: Array<FormattingSettingsSlice> = [
    this.activeColor,
    this.idleColor,
    this.firingColor
  ];
}

class NodeSizeCard extends FormattingSettingsCard {
  minRadius = new formattingSettings.NumUpDown({
    name: "minRadius",
    displayName: "Minimum Radius (px)",
    value: 8
  });
  maxRadius = new formattingSettings.NumUpDown({
    name: "maxRadius",
    displayName: "Maximum Radius (px)",
    value: 40
  });
  name: string = "nodeSize";
  displayName: string = "Node Size";
  slices: Array<FormattingSettingsSlice> = [this.minRadius, this.maxRadius];
}

class EdgeStyleCard extends FormattingSettingsCard {
  edgeColor = new formattingSettings.ColorPicker({
    name: "edgeColor",
    displayName: "Edge Color",
    value: { value: "#4a4a8a" }
  });
  minThickness = new formattingSettings.NumUpDown({
    name: "minThickness",
    displayName: "Min Thickness (px)",
    value: 1
  });
  maxThickness = new formattingSettings.NumUpDown({
    name: "maxThickness",
    displayName: "Max Thickness (px)",
    value: 8
  });
  edgeOpacity = new formattingSettings.NumUpDown({
    name: "edgeOpacity",
    displayName: "Edge Opacity (0.1–1)",
    value: 0.6
  });
  name: string = "edgeStyle";
  displayName: string = "Edge / Synapse Style";
  slices: Array<FormattingSettingsSlice> = [
    this.edgeColor,
    this.minThickness,
    this.maxThickness,
    this.edgeOpacity
  ];
}

class PulseEffectCard extends FormattingSettingsCard {
  pulseColor = new formattingSettings.ColorPicker({
    name: "pulseColor",
    displayName: "Pulse / Particle Color",
    value: { value: "#ffffff" }
  });
  glowIntensity = new formattingSettings.NumUpDown({
    name: "glowIntensity",
    displayName: "Glow Intensity (0–20)",
    value: 8
  });
  animationSpeed = new formattingSettings.NumUpDown({
    name: "animationSpeed",
    displayName: "Animation Speed (1=slow, 10=fast)",
    value: 5
  });
  particleCount = new formattingSettings.NumUpDown({
    name: "particleCount",
    displayName: "Particles per Edge",
    value: 3
  });
  name: string = "pulseEffect";
  displayName: string = "Pulse & Glow Effects";
  slices: Array<FormattingSettingsSlice> = [
    this.pulseColor,
    this.glowIntensity,
    this.animationSpeed,
    this.particleCount
  ];
}

class LabelStyleCard extends FormattingSettingsCard {
  showLabels = new formattingSettings.ToggleSwitch({
    name: "showLabels",
    displayName: "Show Labels",
    value: true
  });
  fontFamily = new formattingSettings.FontPicker({
    name: "fontFamily",
    displayName: "Font Family",
    value: "Segoe UI, sans-serif"
  });
  fontSize = new formattingSettings.NumUpDown({
    name: "fontSize",
    displayName: "Font Size (px)",
    value: 11
  });
  fontColor = new formattingSettings.ColorPicker({
    name: "fontColor",
    displayName: "Font Color",
    value: { value: "#e0e0e0" }
  });
  name: string = "labelStyle";
  displayName: string = "Labels";
  slices: Array<FormattingSettingsSlice> = [
    this.showLabels,
    this.fontFamily,
    this.fontSize,
    this.fontColor
  ];
}

class BackgroundCard extends FormattingSettingsCard {
  backgroundColor = new formattingSettings.ColorPicker({
    name: "backgroundColor",
    displayName: "Background Color",
    value: { value: "#0d0d1a" }
  });
  name: string = "background";
  displayName: string = "Background";
  slices: Array<FormattingSettingsSlice> = [this.backgroundColor];
}

class LayoutCard extends FormattingSettingsCard {
  layoutType = new formattingSettings.ItemDropdown({
    name: "layoutType",
    displayName: "Layout Type",
    items: [
      { displayName: "Force-Directed", value: "force" },
      { displayName: "Hierarchical",   value: "hierarchical" }
    ],
    value: { displayName: "Force-Directed", value: "force" }
  });
  hierarchyDirection = new formattingSettings.ItemDropdown({
    name: "hierarchyDirection",
    displayName: "Hierarchy Direction",
    items: [
      { displayName: "Top → Bottom", value: "TB" },
      { displayName: "Left → Right", value: "LR" }
    ],
    value: { displayName: "Top → Bottom", value: "TB" }
  });
  forceStrength = new formattingSettings.NumUpDown({
    name: "forceStrength",
    displayName: "Node Repulsion",
    value: -200
  });
  linkDistance = new formattingSettings.NumUpDown({
    name: "linkDistance",
    displayName: "Link Distance (px)",
    value: 100
  });
  chargeStrength = new formattingSettings.NumUpDown({
    name: "chargeStrength",
    displayName: "Charge Strength",
    value: -300
  });
  name: string = "layout";
  displayName: string = "Layout";
  slices: Array<FormattingSettingsSlice> = [
    this.layoutType,
    this.hierarchyDirection,
    this.forceStrength,
    this.linkDistance,
    this.chargeStrength
  ];
}

export class VisualFormattingSettingsModel extends FormattingSettingsModel {
  nodeColors  = new NodeColorsCard();
  nodeSize    = new NodeSizeCard();
  edgeStyle   = new EdgeStyleCard();
  pulseEffect = new PulseEffectCard();
  labelStyle  = new LabelStyleCard();
  background  = new BackgroundCard();
  layout      = new LayoutCard();

  cards = [
    this.nodeColors,
    this.nodeSize,
    this.edgeStyle,
    this.pulseEffect,
    this.labelStyle,
    this.background,
    this.layout
  ];
}
