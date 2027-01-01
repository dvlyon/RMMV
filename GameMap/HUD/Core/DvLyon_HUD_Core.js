"use strict";

//=============================================================================
// DvLyon
// RPG Maker MV - DvLyon_HUD_Core.js
//=============================================================================

var DvLyon = DvLyon || {};
DvLyon.HUDCore = DvLyon.HUDCore || {};
DvLyon.HUDCore.version = 1;

/*:
@plugindesc HUD Core Functions
@author DvLyon - https://dvlyon.com
@help
== Description ==

Visit https://dvlyon.com/rmmv/plugins/hudCore

Requires DvLyon_Core. Place this plugin below it, and the HUD plugins below
this one.

== License ==

  This Source Code Form is subject to the terms of the Mozilla Public
  License, v. 2.0. If a copy of the MPL was not distributed with this
  file, You can obtain one at http://mozilla.org/MPL/2.0/.

== Contributing ==

If you could credit DvLyon and https://dvlyon.com, I'd really
appreciate it!
*/

//=============================================================================
// Declarations
//=============================================================================

function Window_DvLyonHUD() {
	this.initialize.apply(this, arguments)
}

//=============================================================================
// Dependencies
//=============================================================================

if (DvLyon && DvLyon.Core && DvLyon.Core.version >= 3) {

//=============================================================================
// Plugin Start
//=============================================================================

(function() {

	//=============================================================================
	// Parameters
	//=============================================================================

	DvLyon.HUDCore.Parameters = PluginManager.parameters('DvLyon_HUD_Core')

	//=============================================================================
	// Scenes
	//=============================================================================

	/* Scene_Map */

	const _Scene_Map_update = Scene_Map.prototype.update
	Scene_Map.prototype.update = function() {
		_Scene_Map_update.call(this)
		this.updateDvLyonHUDWindows()
	}

	const _Scene_Map_terminate = Scene_Map.prototype.terminate
	Scene_Map.prototype.terminate = function() {
		this.terminateDvLyonHUDWindows()
		_Scene_Map_terminate.call(this)
	}

	const _Scene_Map_createAllWindows = Scene_Map.prototype.createAllWindows
	Scene_Map.prototype.createAllWindows = function() {
		_Scene_Map_createAllWindows.call(this)
		this.createDvLyonHUDWindows()
	}

	const _Scene_Map_snapForBattleBackground = Scene_Map.prototype.snapForBattleBackground
	Scene_Map.prototype.snapForBattleBackground = function() {
		this.terminateDvLyonHUDWindows() // Hidden for the snapshot, the next update shows them again
		_Scene_Map_snapForBattleBackground.call(this)
	}

	Scene_Map.prototype.updateDvLyonHUDWindows = function() {}

	Scene_Map.prototype.terminateDvLyonHUDWindows = function() {}

	Scene_Map.prototype.createDvLyonHUDWindows = function() {}

	//=============================================================================
	// Windows
	//=============================================================================

	//-----------------------------------------------------------------------------
	// Window_DvLyonHUD
	//
	// The superclass of all DvLyon HUD windows within the game.

	Window_DvLyonHUD.prototype = Object.create(Window_Base.prototype)
	Window_DvLyonHUD.prototype.constructor = Window_DvLyonHUD

	Window_DvLyonHUD.prototype.initialize = function(x, y, width, height) {
		Window_Base.prototype.initialize.call(this, x, y, width, height)
	}

	Window_DvLyonHUD.prototype.update = function() {
		Window_Base.prototype.update.call(this)
		this.contents.clear()
		if ($gameMessage.isBusy()) {
			this.close()
		} else {
			this.open()
			this.refresh()
		}
	}

	Window_DvLyonHUD.prototype.refresh = function() {}

	Window_DvLyonHUD.prototype.standardPadding = function() {
		return 12
	}

	Window_DvLyonHUD.prototype.drawGaugeV = function(x, y, width, height, color1, color2, rate) {
		const fillH = height - Math.floor(height * rate.clamp(0, 1))
		this.contents.gradientFillRect(x, y, width, height, color1, color2)
		this.contents.fillRect(x, y, width, fillH, this.gaugeBackColor())
	}

	Window_DvLyonHUD.prototype.drawHPGaugeV = function(actor, x, y, width, height) {
		this.drawGaugeV(x, y, width, height, this.hpGaugeColor1(), this.hpGaugeColor2(), actor.hpRate())
	}

	Window_DvLyonHUD.prototype.drawMPGaugeV = function(actor, x, y, width, height) {
		this.drawGaugeV(x, y, width, height, this.mpGaugeColor1(), this.mpGaugeColor2(), actor.mpRate())
	}

	Window_DvLyonHUD.prototype.drawBar = function(x, y, width, height, base, color, rate) {
		rate = rate.clamp(0, 1)
		this.drawDvLyon(base, x, y, width, height)
		const bitmap = ImageManager.loadDvLyon(color)
		const sw = Math.floor(rate * bitmap.width)
		const dw = Math.floor(rate * width)
		if (dw > 0) {
			this.contents.blt(bitmap, 0, 0, sw, bitmap.height, x, y, dw, height)
		}
	}

	Window_DvLyonHUD.prototype.drawLifeBar = function(actor, x, y, width, height, base, color) {
		this.drawBar(x, y, width, height, base, color, actor.hpRate())
	}

	Window_DvLyonHUD.prototype.drawManaBar = function(actor, x, y, width, height, base, color) {
		this.drawBar(x, y, width, height, base, color, actor.mpRate())
	}

})()

//=============================================================================
// Plugin End
//=============================================================================

} else {
	const text = 'DvLyon_HUD_Core requires DvLyon_Core at the latest version to run.'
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
		if (body && body.hudCore && (body.hudCore.version > DvLyon.HUDCore.version)) {
			const text = 'An updated version of DvLyon_HUD_Core is available at https://dvlyon.com/rmmv/plugins/hudCore'
			console.info(text)
		}
	})
	.catch(function() {
		// The player may be offline. The check is optional, so ignore it.
	})
}

versionChecker()
