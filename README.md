# keeptrack-plugin-launch-schedule

A [KeepTrack](https://github.com/thkruz/keeptrack.space) plugin that opens the KeepTrack launch schedule
inside the app.

## What it does

- Adds a **Launch Schedule** item to the drawer (Events mode) and an **Open Launch Schedule** command to the
  command palette.
- Opens `https://keeptrack.space/launches/<year>` in KeepTrack's overlay viewer, where `<year>` is the UTC
  year on the **simulation clock**, not the wall clock. Set the clock to 1969 and you get 1969's launches.
- Closes any open side menu when the schedule opens.
- If the page stays blank in the overlay (blocked network, strict browser settings), the overlay header's
  **open in new tab** button opens the same page in a new tab.
- Needs an internet connection; the schedule is a page on keeptrack.space.
- Translated into the 12 languages KeepTrack ships (`locales/*.src.json`).

## Requirements

- A self-hosted KeepTrack checkout. The plugin is compiled into your own build; keeptrack.space itself does
  not load third-party plugins.
- A KeepTrack version that provides `@keeptrack/plugin-api` `^1.0.0` (engine `>=13.0.0 <14.0.0`). The plugin
  CLI refuses the install on a host whose plugin API is outside that range.

## Install

From the root of your KeepTrack checkout:

```bash
npm run plugin -- add https://github.com/thkruz/keeptrack-plugin-launch-schedule
npm run build   # or restart `npm start`
```

The plugin is enabled after install (`defaultConfig.enabled: true`, drawer order 351). To turn it off, use
the Plugin Manager or set `plugins.LaunchSchedulePlugin.enabled = false` in your settings override.

Update or remove it with:

```bash
npm run plugin -- update keeptrack-plugin-launch-schedule
npm run plugin -- remove keeptrack-plugin-launch-schedule
```

## Development

Work on it inside a KeepTrack checkout, where the plugin CLI can compile and test it:

```bash
cd keeptrack.space
npm run plugin -- add https://github.com/thkruz/keeptrack-plugin-launch-schedule
# edit src/plugins-external/keeptrack-plugin-launch-schedule/, then commit and push from that folder

npm run plugin -- dev LaunchSchedulePlugin      # boot the app with only this plugin, live-reload
npm run plugin -- test LaunchSchedulePlugin     # run the unit tests in __tests__/
npm run plugin -- doctor LaunchSchedulePlugin   # schema, pluginApi range, import policy, locales
```

Layout:

| Path | Contents |
| --- | --- |
| `keeptrack-plugin.json` | manifest: configKey `LaunchSchedulePlugin`, entry, default config, `engine` + `pluginApi` ranges |
| `src/launch-schedule.ts` | the plugin (`LaunchSchedulePlugin`) |
| `src/launch-schedule-icon.png` | drawer icon |
| `locales/*.src.json` | strings under `plugins.LaunchSchedulePlugin.*` |
| `__tests__/` | vitest unit tests |

The plugin imports only `@keeptrack/plugin-api` (tests: also `@keeptrack/plugin-api/testing` and `vitest`)
and its own files. See [docs/plugin-api.md](https://github.com/thkruz/keeptrack.space/blob/main/docs/plugin-api.md).

`tsconfig.json` is only for editor type-checking: it resolves the facade from a sibling `../keeptrack.space`
checkout or a gitignored `.keeptrack-space/` clone. The host build ignores it.

## License

MIT, see [LICENSE](LICENSE). KeepTrack itself is AGPL-3.0; a plugin compiled into a KeepTrack build becomes
part of that combined work, so distribute builds accordingly.
