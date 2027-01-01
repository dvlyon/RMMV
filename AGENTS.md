# AGENTS.md

Guidance for anyone, human or AI, who changes code in this repository.

## What this is

A collection of plugins for **RPG Maker MV** by [DvLyon](https://dvlyon.com), licensed under MPL-2.0. Each plugin is one plain JavaScript file that a game developer copies into their project's `js/plugins/` folder and turns on in the Plugin Manager.

There is no build step, package manager, bundler, linter or test suite. The file in the repository is the file that ships.

## Layout

| Path | Contents |
| --- | --- |
| `Utils/Core/` | `DvLyon_Core.js`. Shared helpers, engine fixes and the `Game_DvLyon` save object. Every other plugin depends on it. |
| `Scenes/Promo/` | `DvLyon_Promo.js`. A splash image shown before the title screen. |
| `Others/` | Older plugins that are not published. See [Legacy plugins](#legacy-plugins). |
| `DvLyon MV/` | The playground: a stock RPG Maker MV project for trying the plugins out. |
| `versions.json` | The latest version of each published plugin. Live games read it. |

A published plugin has its own folder, `<Category>/<Name>/`, which holds:

- `DvLyon_<Name>.js`: the plugin. Never rename it, because the engine looks up parameters by file name.
- `README.md`: description, requirements, parameters and changelog.
- `excerpt.md`: a one-line summary for the website.
- `preview.png`: the image for the website.

## Runtime

- Target RPG Maker MV 1.6.x. It runs in NW.js on desktop, and in browsers and mobile web views when deployed.
- Plugins are classic scripts that share one global scope. There are no modules, so `import`, `export` and npm packages are not available.
- Engine globals (`DataManager`, `SceneManager`, `Game_Actor`, `$gameParty` and so on) exist before plugins load. `$data*` and `$game*` are still `null` at that point, so use them only inside functions.
- `require` and `process` exist only in NW.js. Check `Utils.isNwjs()` before using them.
- Don't edit the engine's own files, `DvLyon MV/js/rpg_*.js` and `DvLyon MV/js/libs/`. Change engine behavior from a plugin. Read them to check how an engine method works and who calls it.
- The engine and the stock assets are proprietary and are not covered by this repository's license. Don't copy them into plugins or add more of them.

## Coding style

Match the code in `DvLyon_Core.js` and `DvLyon_Promo.js`.

### Formatting

- Indent with **tabs**.
- **No semicolons** at the end of statements. The exceptions are the `"use strict";` line and the namespace lines at the top of a file.
- Without semicolons, never start a line with `(`, `[` or a backtick unless the line before it ends a block.
- Use single quotes for strings. Double quotes appear only in `"use strict";` and URLs.
- Put the opening brace on the same line, and `else` on the same line as the closing brace.
- Always use braces, except for a one-line guard such as `if (str === 0) return 0`.
- Write a space after `function` only when it has a name: `function toText(str, def) {` and `function() {`.
- In comments and identifiers, follow the engine's American spelling where a name mirrors the engine (`armors`, `color`).

### Language

- Use `const` by default and `let` when the value changes. Use `var` only for globals that other plugins must see (`var DvLyon`, `var $gameDvLyon`).
- Use `function` expressions, not arrow functions. Engine methods depend on `this`. Pass `this` as the second argument to `forEach`, `filter` and `map` when the callback needs it.
- Define classes the way the engine does, with a constructor function and prototypes, not with `class`:

  ```js
  function Scene_DvLyonPromo() {
  	this.initialize.apply(this, arguments)
  }

  Scene_DvLyonPromo.prototype = Object.create(Scene_Base.prototype)
  Scene_DvLyonPromo.prototype.constructor = Scene_DvLyonPromo
  ```

- Prefer early returns to deep nesting.

### Naming

- Plugin file and namespace: `DvLyon_<Name>.js` and `DvLyon.<Name>`.
- Classes: the engine's prefix plus `DvLyon`, for example `Game_DvLyon`, `Scene_DvLyonPromo`, `Sprite_DvLyonName`.
- Methods and variables: `camelCase`. Instance fields: a leading underscore, such as `this._splashImage`.
- Parameters: `PascalCase` in the plugin header (`ScreenWidth`), with a readable `@text`.
- Aliases of engine methods: `_Class_method`, for example `_Scene_Boot_start`.

### File structure

Keep this order, and separate the parts with the same banner comments:

1. `"use strict";`
2. The title banner, the namespace and the version number.
3. The `/*: ... */` plugin header: `@plugindesc`, `@author`, `@help` (Description, License, Contributing), then each `@param`.
4. `Dependencies`: everything after it is wrapped in a check that `DvLyon.Core.version` is high enough. If it is not, log an error.
5. `Plugin Start`: an immediately invoked function that holds all the code.
6. Inside it: `Parameters`, `Managers`, `Objects`, `Scenes`, `Sprites`, `Windows`, `Extra`. Leave out the ones you don't need.
7. `Plugin End`, then `Version Checker` for published plugins.

Mark each engine class you touch with a short comment, such as `/* Scene_Boot */`. Introduce each new class with the engine's own comment block:

```js
//-----------------------------------------------------------------------------
// Scene_DvLyonPromo
//
// The scene class for showing the DvLyon Games splash screen.
```

### Changing engine behavior

- Alias and call the original, so that other plugins keep working:

  ```js
  const _Game_Screen_update = Game_Screen.prototype.update
  Game_Screen.prototype.update = function() {
  	_Game_Screen_update.call(this)
  	$gameDvLyon.screenUpdate()
  }
  ```

- Pass every argument on, and return the original's return value.
- Replace a method outright only when its behavior really has to change, and check all of its callers in the engine first.
- Read parameters with Core's helpers (`toNumber`, `toText`, `toBool`, ...) and always give a default. Parameters arrive as strings.

### Save data

- Put state that must be saved on `$gameDvLyon`. Core saves and loads it.
- A class whose instances are saved must be a **global** function. The engine looks it up by name when it loads a save, and a class inside the plugin's function loses its methods.
- Saves made before a plugin or field existed will not contain it. Handle the missing value on load.

### Images

- Plugin images go in the game's `img/dvlyon/` folder and load through `ImageManager.loadDvLyon` or `reserveDvLyon`.
- Images load asynchronously. Reserve an image before you draw it with `drawDvLyon`, because drawing one that hasn't loaded shows nothing.

## Versions

`DvLyon.<Name>.version` is a whole number. When a change to a published plugin should reach users, in the same pull request:

1. Increase `version` in the plugin.
2. Set the same number in `versions.json`.
3. Add an entry to the changelog in the plugin's `README.md`.
4. If a plugin needs something new from Core, raise the version in its dependency check.

Games in the wild fetch `versions.json` from the `main` branch. Keep its path, keys and format stable, and keep it valid JSON.

## Checking a change

1. Check the syntax: `node --check <file>`.
2. Check the JSON: `node -e "JSON.parse(require('fs').readFileSync('versions.json'))"`.
3. Playtest in the playground: open `DvLyon MV/Game.rpgproject` in RPG Maker MV, and press F8 in the game for the developer console. Put `DvLyon_Core` above the other plugins in the Plugin Manager.
4. Test the cases that usually break: a new game, loading a save made before the change, a battle test, an event test, and a browser deployment if the code touches NW.js.

### Plugins in the playground

`DvLyon MV/js/plugins/DvLyon_Core.js` is a symbolic link to `Utils/Core/DvLyon_Core.js`, so there is only one copy to edit. Link other plugins the same way, never copy them. On Windows, Git needs Developer Mode and `git config core.symlinks true` to create the link. Without them the file holds only a path, and the game fails to load the plugin.

RPG Maker MV rewrites `data/` and `js/plugins.js` when it saves. Commit those changes only when they are meant to be part of the playground.

## Pull requests

- `main` is the main branch. Every change reaches it through a pull request.
- Open one pull request for each testable step, and say how to test it.
- Codex reviews each pull request. Fix every finding, then ask for a new review.
- Merge only when the review has finished with no findings.

## Review guidelines

- Look for crashes on older saves, lost `this`, aliases that drop arguments or return values, and NW.js calls with no `Utils.isNwjs()` check.
- Check overridden methods against every caller in the engine, not only the obvious one.
- Check that a version increase appears in the plugin, `versions.json` and the changelog.
- Missing semicolons, `function` expressions and prototype classes are deliberate. Don't report them.

## Legacy plugins

Most files in `Others/` were written for an older, unpublished core called `Musubi_Core`, which is not in this repository. A file that still refers to `Musubi`, `Game_Musubi` or `$gameMusubi` does not run with `DvLyon_Core`. Don't copy its style. When you work on one, move it to `DvLyon_Core` and the style above.

- `DvLyon_Names.js`: shows names above events, the player and vehicles. Moved to `DvLyon_Core`.
- `DvLyon_Screenshots.js`: saves a screenshot when the player presses Print Screen. It needs no core.
- `DvLyon_UniqueEquips.js`: makes every weapon and armor a separate item. Moved to `DvLyon_Core`.
- `DvLyon_Enchantments.js`: an earlier draft of `DvLyon_UniqueEquips.js`. Don't use both.
