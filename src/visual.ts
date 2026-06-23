"use strict";

import "./../style/visual.less";

import powerbi from "powerbi-visuals-api";
import { FormattingSettingsService } from "powerbi-visuals-utils-formattingmodel";
import * as React from "react";
import * as ReactDOM from "react-dom";

import VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
import VisualUpdateOptions      = powerbi.extensibility.visual.VisualUpdateOptions;
import IVisual                  = powerbi.extensibility.visual.IVisual;
import IVisualEventService      = powerbi.extensibility.IVisualEventService;

import { VisualFormattingSettingsModel } from "./settings";
import { transformDataView }             from "./utils/dataTransform";
import { EVDashboard }                   from "./components/EVDashboard";

export class Visual implements IVisual {
  private readonly events:  IVisualEventService;
  private readonly fmtSvc:  FormattingSettingsService;
  private readonly mountEl: HTMLDivElement;
  private settings: VisualFormattingSettingsModel;

  constructor(options: VisualConstructorOptions) {
    this.events  = options.host.eventService;
    this.fmtSvc  = new FormattingSettingsService();
    this.settings = new VisualFormattingSettingsModel();

    this.mountEl = document.createElement("div");
    this.mountEl.style.cssText = "width:100%;height:100%;position:relative;";
    options.element.appendChild(this.mountEl);
  }

  public update(options: VisualUpdateOptions): void {
    this.events.renderingStarted(options);
    try {
      this.settings = this.fmtSvc.populateFormattingSettingsModel(
        VisualFormattingSettingsModel,
        options.dataViews?.[0]
      );

      const evData = transformDataView(options.dataViews?.[0]);

      ReactDOM.render(
        React.createElement(EVDashboard, {
          data:     evData,
          settings: this.settings,
          viewport: {
            width:  Math.max(1, options.viewport.width),
            height: Math.max(1, options.viewport.height)
          }
        }),
        this.mountEl
      );

      this.events.renderingFinished(options);
    } catch (err) {
      console.error("[EVDashboard]", err);
      this.events.renderingFailed(options, String(err));
    }
  }

  public getFormattingModel(): powerbi.visuals.FormattingModel {
    return this.fmtSvc.buildFormattingModel(this.settings);
  }

  public destroy(): void {
    ReactDOM.unmountComponentAtNode(this.mountEl);
  }
}
