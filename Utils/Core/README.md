# DvLyon Core

## DvLyon - RMMV

### Description

DvLyon_Core is the core of all plugin functionality for the [DvLyon](https://dvlyon.com) collection of RPG Maker MV plugins. It is required by all of my plugins, and comes with some nifty extra functions specially tailored for game development.

### License

This plugin is distributed under the following license:

	This Source Code Form is subject to the terms of the Mozilla Public
	License, v. 2.0. If a copy of the MPL was not distributed with this
	file, You can obtain one at http://mozilla.org/MPL/2.0/.

[Mozilla Public License Version 2.0](http://mozilla.org/MPL/2.0/ "Mozilla Public License Version 2.0")

### Usage

Simply install, activate and configure parameters.

#### Parameters

##### Screen Width
###### number

Sets the width of the game window.

##### Screen Height
###### number

Sets the height of the game window.

##### Skip Title If No Save
###### boolean

If active, the game would start directly when there's no save game data. (Skips title screen). Meant mostly for game development.

### Changelog

* 3.0.0 - Jan 27
  * Fixed a crash when loading a save made before the plugin was installed.
  * Fixed `isHurt` being true for dying battlers, and `isOk` being true for badly hurt ones.
  * Fixed `isPlayer` being true for followers and vehicles.
  * Fixed crashes in `toTone` with missing or invalid values, and in `DvLyonTree` when the tree is empty.
  * Fixed blank parameters being read as 0 instead of their default.
  * Fixed an error in the console when the game is offline.
* 2.0.0 - Jun 22
  * Project cleanup.

### Contributing

If you could credit [DvLyon](https://dvlyon.com) in your games, I'd really appreciate it!

### Contacting

Multiple ways of contacting me are available at [DvLyon](https://dvlyon.com).
