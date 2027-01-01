"use strict";

//=============================================================================
// DvLyon
// RPG Maker MV - DvLyon_HUD_Party.js
//=============================================================================

var DvLyon = DvLyon || {};
DvLyon.HUDParty = DvLyon.HUDParty || {};
DvLyon.HUDParty.version = 1;

/*:
@plugindesc Party HUD
@author DvLyon - https://dvlyon.com
@help
== Description ==

Visit https://dvlyon.com/rmmv/plugins/hudParty

Requires DvLyon_Core and DvLyon_HUD_Core. Place this plugin below them.

== Plugin Commands ==

Show or hide the party HUD:

DvLyon_HUD_Party showHUD true
DvLyon_HUD_Party showHUD false

== License ==

  This Source Code Form is subject to the terms of the Mozilla Public
  License, v. 2.0. If a copy of the MPL was not distributed with this
  file, You can obtain one at http://mozilla.org/MPL/2.0/.

== Contributing ==

If you could credit DvLyon and https://dvlyon.com, I'd really
appreciate it!

@param Default
@text Party HUD Default Visibility
@desc Default visibility of the Party HUD. (Default: Show)
@type boolean
@on Show
@off Hide
@default true

@param X
@text Party HUD X
@desc X position of the party HUD.
@type number
@default 0

@param Y
@text Party HUD Y
@desc Y position of the party HUD.
@type number
@default 0

@param Size
@text Party HUD Actor Size
@desc Size (width & height) of the party HUD actor faces.
@type number
@default 36

@param Width
@text Party HUD Bar Width
@desc Width of the party HUD hp/mana gauges.
@type number
@default 8

@param Mana
@text Display Mana
@desc Should the mana be displayed?
@type boolean
@on Yes
@off No
@default false

@param Window
@text Windowskin
@desc Windowskin for the party HUD.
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

	DvLyon.HUDParty.Parameters = PluginManager.parameters('DvLyon_HUD_Party')

	DvLyon.HUDParty.Default = toBool(DvLyon.HUDParty.Parameters['Default'], true)
	DvLyon.HUDParty.X = toNumber(DvLyon.HUDParty.Parameters['X'], 0)
	DvLyon.HUDParty.Y = toNumber(DvLyon.HUDParty.Parameters['Y'], 0)
	DvLyon.HUDParty.Size = toNumber(DvLyon.HUDParty.Parameters['Size'], 36)
	DvLyon.HUDParty.Width = toNumber(DvLyon.HUDParty.Parameters['Width'], 8)
	DvLyon.HUDParty.Mana = toBool(DvLyon.HUDParty.Parameters['Mana'], false)
	DvLyon.HUDParty.Window = toText(DvLyon.HUDParty.Parameters['Window'], 'Window')

	//=============================================================================
	// Objects
	//=============================================================================

	/* Game_DvLyon */

	const _Game_DvLyon_initialize = Game_DvLyon.prototype.initialize
	Game_DvLyon.prototype.initialize = function() {
		_Game_DvLyon_initialize.call(this)
		this._showPartyHUD = DvLyon.HUDParty.Default
	}

	Game_DvLyon.prototype.isPartyHUDVisible = function() {
		// Saves made before this plugin was installed don't have this value.
		const show = this._showPartyHUD === undefined ? DvLyon.HUDParty.Default : this._showPartyHUD
		const minLength = DvLyon.HUDLeader && this.isLeaderHUDVisible && this.isLeaderHUDVisible() ? 1 : 0
		return show && $gameParty.allMembers().length > minLength
	}

	Game_DvLyon.prototype.setPartyHUDVisibility = function(value) {
		this._showPartyHUD = value
	}

	/* Game_Interpreter */

	const _Game_Interpreter_pluginCommand = Game_Interpreter.prototype.pluginCommand
	Game_Interpreter.prototype.pluginCommand = function(command, args) {
		_Game_Interpreter_pluginCommand.call(this, command, args)
		if (command === 'DvLyon_HUD_Party' && args[0] === 'showHUD') {
			$gameDvLyon.setPartyHUDVisibility(toBool(args[1], DvLyon.HUDParty.Default))
		}
	}

	//=============================================================================
	// Scenes
	//=============================================================================

	/* Scene_Map */

	const _Scene_Map_updateDvLyonHUDWindows = Scene_Map.prototype.updateDvLyonHUDWindows
	Scene_Map.prototype.updateDvLyonHUDWindows = function() {
		_Scene_Map_updateDvLyonHUDWindows.call(this)
		if ($gameDvLyon.isPartyHUDVisible()) {
			this._dvLyonHUDPartyWindow.show()
		} else {
			this._dvLyonHUDPartyWindow.hide()
		}
	}

	const _Scene_Map_terminateDvLyonHUDWindows = Scene_Map.prototype.terminateDvLyonHUDWindows
	Scene_Map.prototype.terminateDvLyonHUDWindows = function() {
		_Scene_Map_terminateDvLyonHUDWindows.call(this)
		this._dvLyonHUDPartyWindow.hide()
	}

	const _Scene_Map_createDvLyonHUDWindows = Scene_Map.prototype.createDvLyonHUDWindows
	Scene_Map.prototype.createDvLyonHUDWindows = function() {
		_Scene_Map_createDvLyonHUDWindows.call(this)
		this.reserveDvLyonHUDPartyImages()
		this._dvLyonHUDPartyWindow = new Window_DvLyonHUDParty()
		this.addChild(this._dvLyonHUDPartyWindow)
	}

	// The map waits for these, so the HUD is complete when it first shows.
	Scene_Map.prototype.reserveDvLyonHUDPartyImages = function() {
		$gameParty.allMembers().forEach(function(actor) {
			ImageManager.reserveFace(actor.faceName())
		})
	}

	//=============================================================================
	// Windows
	//=============================================================================

	//-----------------------------------------------------------------------------
	// Window_DvLyonHUDParty
	//
	// The window for displaying the Party HUD.

	function Window_DvLyonHUDParty() {
		this.initialize.apply(this, arguments)
	}

	Window_DvLyonHUDParty.prototype = Object.create(Window_DvLyonHUD.prototype)
	Window_DvLyonHUDParty.prototype.constructor = Window_DvLyonHUDParty

	Window_DvLyonHUDParty.prototype.initialize = function() {
		const x = DvLyon.HUDParty.X
		const y = DvLyon.HUDParty.Y
		const width = this.standardPadding() * 2 + DvLyon.HUDParty.Size + (this.textPadding() + DvLyon.HUDParty.Width) * (DvLyon.HUDParty.Mana ? 2 : 1)
		Window_DvLyonHUD.prototype.initialize.call(this, x, y, width, 0)
		this._length = 0
		this._leader = false
	}

	Window_DvLyonHUDParty.prototype.loadWindowskin = function() {
		this.windowskin = ImageManager.loadSystem(DvLyon.HUDParty.Window)
	}

	Window_DvLyonHUDParty.prototype.refresh = function() {
		const leader = DvLyon.HUDLeader && $gameDvLyon.isLeaderHUDVisible && $gameDvLyon.isLeaderHUDVisible() ? 1 : 0
		const members = $gameParty.allMembers()
		const length = members.length
		this.setLength(length, leader)
		for (let i = 0; i < length; i++) {
			const padding = this.textPadding()
			const y = (i - leader) * (DvLyon.HUDParty.Size + padding)
			this.drawActorFace(members[i], 0, y, DvLyon.HUDParty.Size, DvLyon.HUDParty.Size)
			const hpX = DvLyon.HUDParty.Size + padding
			this.drawHPGaugeV(members[i], hpX, y, DvLyon.HUDParty.Width, DvLyon.HUDParty.Size)
			if (DvLyon.HUDParty.Mana) {
				this.drawMPGaugeV(members[i], hpX + DvLyon.HUDParty.Width + padding, y, DvLyon.HUDParty.Width, DvLyon.HUDParty.Size)
			}
		}
	}

	Window_DvLyonHUDParty.prototype.setLength = function(length, leader) {
		if ((this._length !== length) || (this._leader !== leader)) {
			this._length = length
			this._leader = leader
			length -= leader
			const padding = this.textPadding()
			this.height = this.standardPadding() * 2 + length * (DvLyon.HUDParty.Size + padding) - padding
			this.createContents()
		}
	}

})()

//=============================================================================
// Plugin End
//=============================================================================

} else {
	const text = 'DvLyon_HUD_Party requires DvLyon_HUD_Core at the latest version to run.'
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
		if (body && body.hudParty && (body.hudParty.version > DvLyon.HUDParty.version)) {
			const text = 'An updated version of DvLyon_HUD_Party is available at https://dvlyon.com/rmmv/plugins/hudParty'
			console.info(text)
		}
	})
	.catch(function() {
		// The player may be offline. The check is optional, so ignore it.
	})
}

versionChecker()
