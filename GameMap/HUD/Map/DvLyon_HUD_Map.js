"use strict";

//=============================================================================
// DvLyon
// RPG Maker MV - DvLyon_HUD_Map.js
//=============================================================================

var DvLyon = DvLyon || {};
DvLyon.HUDMap = DvLyon.HUDMap || {};
DvLyon.HUDMap.version = 1;

/*:
@plugindesc Map Name HUD
@author DvLyon - https://dvlyon.com
@help
== Description ==

Visit https://dvlyon.com/rmmv/plugins/hudMap

Requires DvLyon_Core and DvLyon_HUD_Core. Place this plugin below them.

== Plugin Commands ==

Show or hide the map HUD:

DvLyon_HUD_Map showHUD true
DvLyon_HUD_Map showHUD false

== License ==

  This Source Code Form is subject to the terms of the Mozilla Public
  License, v. 2.0. If a copy of the MPL was not distributed with this
  file, You can obtain one at http://mozilla.org/MPL/2.0/.

== Contributing ==

If you could credit DvLyon and https://dvlyon.com, I'd really
appreciate it!

@param Default
@text Map HUD Default Visibility
@desc Default visibility of the map HUD. (Default: Show)
@type boolean
@on Show
@off Hide
@default true

@param X
@text Map HUD X
@desc X position of the map HUD.
@type number
@default 288

@param Y
@text Map HUD Y
@desc Y position of the map HUD.
@type number
@default 0

@param Width
@text Map HUD Width
@desc Width of the map HUD.
@type number
@default 240

@param Window
@text Windowskin
@desc Windowskin for the map HUD.
@type file
@dir img/system/
@require 1
@default Window
*/

//=============================================================================
// Dependencies
//=============================================================================

if (DvLyon && DvLyon.Core && DvLyon.Core.version >= 3 && DvLyon.HUDCore && DvLyon.HUDCore.version >= 1) {

//=============================================================================
// Plugin Start
//=============================================================================

(function() {

	//=============================================================================
	// Parameters
	//=============================================================================

	DvLyon.HUDMap.Parameters = PluginManager.parameters('DvLyon_HUD_Map')

	DvLyon.HUDMap.Default = toBool(DvLyon.HUDMap.Parameters['Default'], true)
	DvLyon.HUDMap.X = toNumber(DvLyon.HUDMap.Parameters['X'], 288)
	DvLyon.HUDMap.Y = toNumber(DvLyon.HUDMap.Parameters['Y'], 0)
	DvLyon.HUDMap.Width = toNumber(DvLyon.HUDMap.Parameters['Width'], 240)
	DvLyon.HUDMap.Window = toText(DvLyon.HUDMap.Parameters['Window'], 'Window')

	//=============================================================================
	// Objects
	//=============================================================================

	/* Game_DvLyon */

	const _Game_DvLyon_initialize = Game_DvLyon.prototype.initialize
	Game_DvLyon.prototype.initialize = function() {
		_Game_DvLyon_initialize.call(this)
		this._showMapHUD = DvLyon.HUDMap.Default
	}

	Game_DvLyon.prototype.isMapHUDVisible = function() {
		// Saves made before this plugin was installed don't have this value.
		const show = this._showMapHUD === undefined ? DvLyon.HUDMap.Default : this._showMapHUD
		return show && !!$gameMap.displayName()
	}

	Game_DvLyon.prototype.setMapHUDVisibility = function(value) {
		this._showMapHUD = value
	}

	/* Game_Interpreter */

	const _Game_Interpreter_pluginCommand = Game_Interpreter.prototype.pluginCommand
	Game_Interpreter.prototype.pluginCommand = function(command, args) {
		_Game_Interpreter_pluginCommand.call(this, command, args)
		if (command === 'DvLyon_HUD_Map' && args[0] === 'showHUD') {
			$gameDvLyon.setMapHUDVisibility(toBool(args[1], DvLyon.HUDMap.Default))
		}
	}

	//=============================================================================
	// Scenes
	//=============================================================================

	/* Scene_Map */

	const _Scene_Map_updateDvLyonHUDWindows = Scene_Map.prototype.updateDvLyonHUDWindows
	Scene_Map.prototype.updateDvLyonHUDWindows = function() {
		_Scene_Map_updateDvLyonHUDWindows.call(this)
		if ($gameDvLyon.isMapHUDVisible()) {
			this._dvLyonHUDMapWindow.show()
		} else {
			this._dvLyonHUDMapWindow.hide()
		}
	}

	const _Scene_Map_terminateDvLyonHUDWindows = Scene_Map.prototype.terminateDvLyonHUDWindows
	Scene_Map.prototype.terminateDvLyonHUDWindows = function() {
		_Scene_Map_terminateDvLyonHUDWindows.call(this)
		this._dvLyonHUDMapWindow.hide()
	}

	const _Scene_Map_createDvLyonHUDWindows = Scene_Map.prototype.createDvLyonHUDWindows
	Scene_Map.prototype.createDvLyonHUDWindows = function() {
		$gameMap.disableNameDisplay()
		_Scene_Map_createDvLyonHUDWindows.call(this)
		this._dvLyonHUDMapWindow = new Window_DvLyonHUDMap()
		this.addChild(this._dvLyonHUDMapWindow)
	}

	//=============================================================================
	// Windows
	//=============================================================================

	//-----------------------------------------------------------------------------
	// Window_DvLyonHUDMap
	//
	// The window for displaying the Map HUD.

	function Window_DvLyonHUDMap() {
		this.initialize.apply(this, arguments)
	}

	Window_DvLyonHUDMap.prototype = Object.create(Window_DvLyonHUD.prototype)
	Window_DvLyonHUDMap.prototype.constructor = Window_DvLyonHUDMap

	Window_DvLyonHUDMap.prototype.initialize = function() {
		const x = DvLyon.HUDMap.X
		const y = DvLyon.HUDMap.Y
		const width = DvLyon.HUDMap.Width
		const height = this.lineHeight() + this.standardPadding() * 2
		Window_DvLyonHUD.prototype.initialize.call(this, x, y, width, height)
	}

	Window_DvLyonHUDMap.prototype.loadWindowskin = function() {
		this.windowskin = ImageManager.loadSystem(DvLyon.HUDMap.Window)
	}

	Window_DvLyonHUDMap.prototype.refresh = function() {
		this.drawText($gameMap.displayName(), 0, 0, this.contentsWidth(), 'center')
	}

})()

//=============================================================================
// Plugin End
//=============================================================================

} else {
	const text = 'DvLyon_HUD_Map requires DvLyon_HUD_Core at the latest version to run.'
	console.error(text)
	if (Utils.isNwjs()) {
		require('nw.gui').Window.get().showDevTools()
	}
}

//=============================================================================
// Version Checker
//=============================================================================

function versionChecker() {
	const url = "https://raw.githubusercontent.com/dvlyon/RMMV/main/versions.json"
	const request = new Request(url)
	fetch(request)
	.then(function(response) {
		return response.json()
	})
	.then(function(body) {
		if (body && body.hudMap && (body.hudMap.version > DvLyon.HUDMap.version)) {
			const text = 'An updated version of DvLyon_HUD_Map is available at https://dvlyon.com/rmmv/plugins/hudMap'
			console.info(text)
		}
	})
	.catch(function() {
		// The player may be offline. The check is optional, so ignore it.
	})
}

versionChecker()
