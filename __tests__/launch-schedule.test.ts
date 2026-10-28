import { EventBus, EventBusEvent, keepTrackApi, settingsManager } from '@keeptrack/plugin-api';
import {
  setupDefaultHtml, setupStandardEnvironment, standardPluginMenuButtonTests, standardPluginSuite, websiteInit,
} from '@keeptrack/plugin-api/testing';
import { vi } from 'vitest';
import { LaunchSchedulePlugin, launchScheduleUrl } from '../src/launch-schedule';

/** Make sure init() runs fully under test whatever the host's saved plugin config says. */
const enablePlugin = (): void => {
  (settingsManager.plugins as Record<string, unknown>).LaunchSchedulePlugin = { enabled: true };
};

/** Init the plugin and emit the UI lifecycle events that build its drawer icon. */
const initWithUi = (plugin: LaunchSchedulePlugin): void => {
  plugin.init();
  EventBus.getInstance().emit(EventBusEvent.uiManagerInit);
  EventBus.getInstance().emit(EventBusEvent.uiManagerFinal);
};

const colorboxIframeSrc = (): string => (document.getElementById('colorbox-iframe') as HTMLIFrameElement).src;

describe('LaunchSchedulePlugin', () => {
  let plugin: LaunchSchedulePlugin;

  beforeEach(() => {
    setupDefaultHtml();
    enablePlugin();
    plugin = new LaunchSchedulePlugin();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  standardPluginSuite(LaunchSchedulePlugin, 'LaunchSchedulePlugin');

  describe('getBottomIconConfig', () => {
    it('should return correct config', () => {
      const config = plugin.getBottomIconConfig();

      expect(config.elementName).toBe('launch-schedule-bottom-icon');
      expect(config.image).toBeDefined();
      expect(config.menuMode).toBeDefined();
    });
  });

  describe('getHelpConfig', () => {
    it('should return help config', () => {
      const config = plugin.getHelpConfig();

      expect(config.title).toBeDefined();
      expect(config.sections!.length).toBeGreaterThan(0);
    });
  });

  describe('getCommandPaletteCommands', () => {
    it('should return commands', () => {
      const commands = plugin.getCommandPaletteCommands();

      expect(commands.length).toBe(1);
      expect(commands[0].id).toBe('LaunchSchedulePlugin.open');
      expect(commands[0].callback).toBeInstanceOf(Function);
    });

    it('invokes the command callback without throwing', () => {
      websiteInit(plugin);
      vi.spyOn(plugin, 'bottomMenuClicked').mockImplementation(() => undefined);

      expect(() => plugin.getCommandPaletteCommands()[0].callback()).not.toThrow();
    });
  });

  describe('onBottomIconClick', () => {
    it('should not throw when menu is not active', () => {
      websiteInit(plugin);
      plugin.isMenuButtonActive = false;

      expect(() => plugin.onBottomIconClick()).not.toThrow();
    });
  });

  describe('bottomIconCallback bridge', () => {
    it('should call onBottomIconClick', () => {
      websiteInit(plugin);
      const spy = vi.spyOn(plugin, 'onBottomIconClick');

      plugin.bottomIconCallback();

      expect(spy).toHaveBeenCalled();
    });
  });
});

describe('LaunchSchedulePlugin in the app environment', () => {
  let plugin: LaunchSchedulePlugin;

  beforeEach(() => {
    setupStandardEnvironment();
    enablePlugin();
    plugin = new LaunchSchedulePlugin();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  standardPluginSuite(LaunchSchedulePlugin, 'LaunchSchedulePlugin');
  standardPluginMenuButtonTests(LaunchSchedulePlugin, 'LaunchSchedulePlugin');

  it('closes the colorbox without throwing', () => {
    initWithUi(plugin);
    EventBus.getInstance().emit(EventBusEvent.bottomMenuClick, plugin.bottomIconElementName);
    vi.advanceTimersByTime(4000);

    // biome-ignore lint/complexity/useLiteralKeys: reaching the private close handler under test
    expect(() => plugin['closeColorbox_']()).not.toThrow();
  });

  it('hides open side menus and stays active when the schedule opens', () => {
    initWithUi(plugin);
    const hideSpy = vi.spyOn(keepTrackApi.getUiManager(), 'hideSideMenus');

    EventBus.getInstance().emit(EventBusEvent.bottomMenuClick, plugin.bottomIconElementName);

    expect(hideSpy).toHaveBeenCalled();
    expect(plugin.isMenuButtonActive).toBe(true);
  });

  it('frames keeptrack.space/launches for the simulation year, not the wall-clock year', () => {
    initWithUi(plugin);
    // Wall clock and simulation clock disagree on the year; the sim clock wins.
    keepTrackApi.getTimeManager().simulationTimeObj = new Date('2031-06-15T12:00:00Z');

    EventBus.getInstance().emit(EventBusEvent.bottomMenuClick, plugin.bottomIconElementName);
    // openColorbox sets the iframe inside the loading-screen callback.
    vi.advanceTimersByTime(1000);

    expect(colorboxIframeSrc()).toBe('https://keeptrack.space/launches/2031');
  });

  it('uses the UTC year at the turn of the year', () => {
    initWithUi(plugin);
    keepTrackApi.getTimeManager().simulationTimeObj = new Date('2027-01-01T00:30:00Z');

    EventBus.getInstance().emit(EventBusEvent.bottomMenuClick, plugin.bottomIconElementName);
    // openColorbox sets the iframe inside the loading-screen callback.
    vi.advanceTimersByTime(1000);

    expect(colorboxIframeSrc()).toBe('https://keeptrack.space/launches/2027');
  });
});

describe('launchScheduleUrl', () => {
  it('builds the keeptrack.space launches page for a year', () => {
    expect(launchScheduleUrl(1957)).toBe('https://keeptrack.space/launches/1957');
  });
});
