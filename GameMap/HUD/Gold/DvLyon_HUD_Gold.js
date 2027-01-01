"use strict";

//=============================================================================
// DvLyon
// RPG Maker MV - DvLyon_HUD_Gold.js
//=============================================================================

var DvLyon = DvLyon || {};
DvLyon.HUDGold = DvLyon.HUDGold || {};
DvLyon.HUDGold.version = 1;

/*:
@plugindesc Currency HUD
@author DvLyon - https://dvlyon.com
@help
== Description ==

Visit https://dvlyon.com/rmmv/plugins/hudGold

Requires DvLyon_Core and DvLyon_HUD_Core. Place this plugin below them.

== Plugin Commands ==

Show or hide the gold HUD:

DvLyon_HUD_Gold showHUD true
DvLyon_HUD_Gold showHUD false

== License ==

  This Source Code Form is subject to the terms of the Mozilla Public
  License, v. 2.0. If a copy of the MPL was not distributed with this
  file, You can obtain one at http://mozilla.org/MPL/2.0/.

== Contributing ==

If you could credit DvLyon and https://dvlyon.com, I'd really
appreciate it!

@param Default
@text Gold HUD Default Visibility
@desc Default visibility of the gold HUD. (Default: Show)
@type boolean
@on Show
@off Hide
@default true

@param X
@text Gold HUD X
@desc X position of the gold HUD.
@type number
@default 576

@param Y
@text Gold HUD Y
@desc Y position of the gold HUD.
@type number
@default 564

@param Width
@text Gold HUD Width
@desc Width of the gold HUD.
@type number
@default 240

@param Window
@text Windowskin
@desc Windowskin for the gold HUD.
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

	DvLyon.HUDGold.Parameters = PluginManager.parameters('DvLyon_HUD_Gold')

	DvLyon.HUDGold.Default = toBool(DvLyon.HUDGold.Parameters['Default'], true)
	DvLyon.HUDGold.X = toNumber(DvLyon.HUDGold.Parameters['X'], 576)
	DvLyon.HUDGold.Y = toNumber(DvLyon.HUDGold.Parameters['Y'], 564)
	DvLyon.HUDGold.Width = toNumber(DvLyon.HUDGold.Parameters['Width'], 240)
	DvLyon.HUDGold.Window = toText(DvLyon.HUDGold.Parameters['Window'], 'Window')

	//=============================================================================
	// Objects
	//=============================================================================

	/* Game_DvLyon */

	const _Game_DvLyon_initialize = Game_DvLyon.prototype.initialize
	Game_DvLyon.prototype.initialize = function() {
		_Game_DvLyon_initialize.call(this)
		this._showGoldHUD = DvLyon.HUDGold.Default
	}

	Game_DvLyon.prototype.isGoldHUDVisible = function() {
		// Saves made before this plugin was installed don't have this value.
		return this._showGoldHUD === undefined ? DvLyon.HUDGold.Default : this._showGoldHUD
	}

	Game_DvLyon.prototype.setGoldHUDVisibility = function(value) {
		this._showGoldHUD = value
	}

	/* Game_Interpreter */

	const _Game_Interpreter_pluginCommand = Game_Interpreter.prototype.pluginCommand
	Game_Interpreter.prototype.pluginCommand = function(command, args) {
		_Game_Interpreter_pluginCommand.call(this, command, args)
		if (command === 'DvLyon_HUD_Gold' && args[0] === 'showHUD') {
			$gameDvLyon.setGoldHUDVisibility(toBool(args[1], DvLyon.HUDGold.Default))
		}
	}

	//=============================================================================
	// Scenes
	//=============================================================================

	/* Scene_Map */

	const _Scene_Map_updateDvLyonHUDWindows = Scene_Map.prototype.updateDvLyonHUDWindows
	Scene_Map.prototype.updateDvLyonHUDWindows = function() {
		_Scene_Map_updateDvLyonHUDWindows.call(this)
		if ($gameDvLyon.isGoldHUDVisible()) {
			this._dvLyonHUDGoldWindow.show()
		} else {
			this._dvLyonHUDGoldWindow.hide()
		}
	}

	const _Scene_Map_terminateDvLyonHUDWindows = Scene_Map.prototype.terminateDvLyonHUDWindows
	Scene_Map.prototype.terminateDvLyonHUDWindows = function() {
		_Scene_Map_terminateDvLyonHUDWindows.call(this)
		this._dvLyonHUDGoldWindow.hide()
	}

	const _Scene_Map_createDvLyonHUDWindows = Scene_Map.prototype.createDvLyonHUDWindows
	Scene_Map.prototype.createDvLyonHUDWindows = function() {
		_Scene_Map_createDvLyonHUDWindows.call(this)
		this._dvLyonHUDGoldWindow = new Window_DvLyonHUDGold()
		this.addChild(this._dvLyonHUDGoldWindow)
	}

	//=============================================================================
	// Windows
	//=============================================================================

	//-----------------------------------------------------------------------------
	// Window_DvLyonHUDGold
	//
	// The window for displaying the Gold HUD.

	function Window_DvLyonHUDGold() {
		this.initialize.apply(this, arguments)
	}

	Window_DvLyonHUDGold.prototype = Object.create(Window_DvLyonHUD.prototype)
	Window_DvLyonHUDGold.prototype.constructor = Window_DvLyonHUDGold

	Window_DvLyonHUDGold.prototype.initialize = function() {
		const x = DvLyon.HUDGold.X
		const y = DvLyon.HUDGold.Y
		const width = DvLyon.HUDGold.Width
		const height = this.lineHeight() + this.standardPadding() * 2
		Window_DvLyonHUD.prototype.initialize.call(this, x, y, width, height)
	}

	Window_DvLyonHUDGold.prototype.loadWindowskin = function() {
		this.windowskin = ImageManager.loadSystem(DvLyon.HUDGold.Window)
	}

	Window_DvLyonHUDGold.prototype.refresh = function() {
		const width = this.contentsWidth()
		this.drawCurrencyValue(this.value(), this.currencyUnit(), 0, 0, width)
	}

	Window_DvLyonHUDGold.prototype.value = function() {
		return $gameParty.gold()
	}

	Window_DvLyonHUDGold.prototype.currencyUnit = function() {
		return TextManager.currencyUnit
	}

})()

//=============================================================================
// Plugin End
//=============================================================================

} else {
	const text = 'DvLyon_HUD_Gold requires DvLyon_HUD_Core at the latest version to run.'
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
		if (body && body.hudGold && (body.hudGold.version > DvLyon.HUDGold.version)) {
			const text = 'An updated version of DvLyon_HUD_Gold is available at https://dvlyon.com/rmmv/plugins/hudGold'
			console.info(text)
		}
	})
	.catch(function() {
		// The player may be offline. The check is optional, so ignore it.
	})
}

versionChecker()
