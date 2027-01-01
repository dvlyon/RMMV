# DvLyon Leader HUD

## DvLyon - RMMV

### Description

DvLyon_HUD_Leader is a HUD module that displays the current leader's health and/or mana using custom bar images.

### License

This plugin is distributed under the following license:

	This Source Code Form is subject to the terms of the Mozilla Public
	License, v. 2.0. If a copy of the MPL was not distributed with this
	file, You can obtain one at http://mozilla.org/MPL/2.0/.

[Mozilla Public License Version 2.0](http://mozilla.org/MPL/2.0/ "Mozilla Public License Version 2.0")

### Requirements

#### [DvLyon HUD Core](https://dvlyon.com/rmmv/plugins/hudCore)

### Usage

Simply install, activate and configure parameters.

#### Parameters

##### Leader HUD Default Visibility
###### boolean

True/False (Show/Hide) to show/hide the leader HUD window by default.

##### Leader HUD X
###### number

X position of the leader HUD window.

##### Leader HUD Y
###### number

Y position of the leader HUD window.

##### Leader HUD Width
###### number

Width of the leader HUD window.

##### Display Mana Bar
###### boolean

True/False (Yes/No) whether to display the leader's mana bar or not.

##### Background Health Bar
###### file

File image of the background bar. Must be placed in img/dvlyon. A sample file is provided:

![bar](https://github.com/dvlyon/RMMV/raw/main/GameMap/HUD/Leader/Assets/bar.png)

##### Filled Health Bar
###### file

File image of the filling bar. Must be placed in img/dvlyon. A sample file is provided:

![barFill](https://github.com/dvlyon/RMMV/raw/main/GameMap/HUD/Leader/Assets/barFill.png)

##### Background Mana Bar
###### file

File image of the background mana bar. Must be placed in img/dvlyon. A sample file is provided:

![bar](https://github.com/dvlyon/RMMV/raw/main/GameMap/HUD/Leader/Assets/bar.png)

##### Filled Mana Bar
###### file

File image of the filling mana bar. Must be placed in img/dvlyon. A sample file is provided:

![barFill](https://github.com/dvlyon/RMMV/raw/main/GameMap/HUD/Leader/Assets/manaBarFill.png)

##### Windowskin
###### file

File image for the leader HUD windowskin. Must be placed in img/system.

#### Plugin Commands

##### Leader HUD Visibility
###### Value: boolean

True/False (Show/Hide) to show/hide the leader HUD window.

	DvLyon_HUD_Leader showHUD true
	DvLyon_HUD_Leader showHUD false

### Changelog

* 1.0.0 - Jan 1, 2027
  * Release.

### Contributing

If you could credit [DvLyon](https://dvlyon.com) in your games, I'd really appreciate it!

### Contacting

Multiple ways of contacting me are available at [DvLyon](https://dvlyon.com).
