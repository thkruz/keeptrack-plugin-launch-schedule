/**
 * Launch Schedule: a KeepTrack plugin that opens the KeepTrack launch schedule
 * (keeptrack.space/launches) for the year on the simulation clock.
 *
 * https://github.com/thkruz/keeptrack-plugin-launch-schedule
 *
 * Copyright (c) 2025-2026 Theodore Kruczek. MIT License (see LICENSE).
 */

/*
 * Imports only from the public plugin facade (docs/plugin-api.md) and its own
 * files. The entry named in keeptrack-plugin.json exports `LaunchSchedulePlugin`,
 * whose `readonly id` equals its configKey.
 */
import {
  getEl,
  getSimTime,
  type IBottomIconConfig,
  type ICommandPaletteCommand,
  type IHelpConfig,
  KeepTrackPlugin,
  MenuMode,
  openColorbox,
  pluginT7e,
  t7e,
  updateBehaviorSettings,
} from '@keeptrack/plugin-api';
import calendarPng from './launch-schedule-icon.png';

const l = pluginT7e('LaunchSchedulePlugin');

/** The KeepTrack launch schedule page for one calendar year. */
export const launchScheduleUrl = (year: number): string => `https://keeptrack.space/launches/${year}`;

export class LaunchSchedulePlugin extends KeepTrackPlugin {
  readonly id = 'LaunchSchedulePlugin';
  dependencies_ = [];
  requiresInternet = true;
  isForceHideSideMenus = true;

  getBottomIconConfig(): IBottomIconConfig {
    return {
      elementName: 'launch-schedule-bottom-icon',
      label: l('bottomIconLabel'),
      image: calendarPng,
      menuMode: [MenuMode.EVENTS, MenuMode.ALL],
    };
  }

  getHelpConfig(): IHelpConfig {
    return {
      title: l('title'),
      sections: [
        {
          heading: t7e('help.overview'),
          content: l('help.overview'),
        },
        {
          heading: t7e('help.howToUse'),
          content: l('help.howToUse'),
        },
      ],
      tips: [l('help.tip1'), l('help.tip2')],
    };
  }

  // Bridge to onBottomIconClick until base class wires up component callbacks
  bottomIconCallback = (): void => {
    this.onBottomIconClick();
  };

  onBottomIconClick(): void {
    if (this.isMenuButtonActive) {
      updateBehaviorSettings({ isPreventColorboxClose: true });
      setTimeout(() => {
        updateBehaviorSettings({ isPreventColorboxClose: false });
      }, 2000);
      // The year on the simulation clock (UTC), so a user looking at a past or future date sees that year's launches.
      const year = getSimTime().getUTCFullYear();

      openColorbox(launchScheduleUrl(year), {
        callback: this.closeColorbox_.bind(this),
      });
    }
  }

  getCommandPaletteCommands(): ICommandPaletteCommand[] {
    return [
      {
        id: 'LaunchSchedulePlugin.open',
        label: l('commands.open'),
        category: 'Plugins',
        callback: () => this.bottomMenuClicked(),
      },
    ];
  }

  private closeColorbox_() {
    if (this.isMenuButtonActive) {
      this.isMenuButtonActive = false;
      getEl(this.bottomIconElementName)?.classList.remove('bmenu-item-selected');
    }
  }
}
