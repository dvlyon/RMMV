"use strict";

//=============================================================================
// DvLyon
// RPG Maker MV - DvLyon_Names.js
//=============================================================================

var DvLyon = DvLyon || {};
DvLyon.Names = DvLyon.Names || {};
DvLyon.Names.version = 1;

/*:
@plugindesc Event, player and vehicle names
@author DvLyon - https://dvlyon.com
@help
== Description ==

Displays the names of events, the player and vehicles above their heads.

To show an event's name, add this tag to its note:

<msbname>

The text is white. To use another color, add it to the tag:

<msbname:green> <msbname:blue> <msbname:pink>

Names support the control characters \V[n], \N[n], \P[n] and \G.

An event with no image doesn't show its name.

== License ==

  This Source Code Form is subject to the terms of the Mozilla Public
  License, v. 2.0. If a copy of the MPL was not distributed with this
  file, You can obtain one at http://mozilla.org/MPL/2.0/.

== Contributing ==

If you could credit DvLyon and https://dvlyon.com, I'd really
appreciate it!

@param TextSize
@text Text Size
@desc Sets the text size (Default: 16).
@type number
@default 16

@param ShowPlayerName
@text Show Player And Vehicle Names
@desc Shows the names of the player and the vehicles. (Default: No.)
@type boolean
@on Yes
@off No
@default false

@param BoatName
@text Boat Name
@desc Sets the name of the boat (Default: Boat).
@default Boat

@param ShipName
@text Ship Name
@desc Sets the name of the ship (Default: Ship).
@default Ship

@param AirShipName
@text Airship Name
@desc Sets the name of the airship (Default: Airship).
@default Airship
*/

//=============================================================================
// Dependencies
//=============================================================================

if (DvLyon && DvLyon.Core && DvLyon.Core.version >= 2) {

//=============================================================================
// Plugin Start
//=============================================================================

(function() {

	//=============================================================================
	// Parameters
	//=============================================================================

	DvLyon.Names.Parameters = PluginManager.parameters('DvLyon_Names')

	DvLyon.Names.TextSize = toNumber(DvLyon.Names.Parameters['TextSize'], 16)
	DvLyon.Names.ShowPlayerName = toBool(DvLyon.Names.Parameters['ShowPlayerName'], false)
	DvLyon.Names.BoatName = toText(DvLyon.Names.Parameters['BoatName'], 'Boat')
	DvLyon.Names.ShipName = toText(DvLyon.Names.Parameters['ShipName'], 'Ship')
	DvLyon.Names.AirShipName = toText(DvLyon.Names.Parameters['AirShipName'], 'Airship')

	//=============================================================================
	// Sprites
	//=============================================================================

	//-----------------------------------------------------------------------------
	// Sprite_DvLyonName
	//
	// The base sprite class to display names. Used for events.

	function Sprite_DvLyonName() {
		this.initialize.apply(this, arguments)
	}

	Sprite_DvLyonName.prototype = Object.create(Sprite.prototype)
	Sprite_DvLyonName.prototype.constructor = Sprite_DvLyonName

	Sprite_DvLyonName.prototype.initialize = function(data) {
		Sprite.prototype.initialize.call(this)
		this._member = data.member
		this._characterSprite = data.characterSprite
		this._displayedName = ''
		this.bitmap = new Bitmap(120, 40)
		this.bitmap.fontSize = DvLyon.Names.TextSize
		this.bitmap.textColor = data.textColor
		this.bitmap.outlineWidth = 3
		this.anchor.x = 0.5
		this.anchor.y = 1
		this.z = 20
		this.updateName()
		this.updatePosition()
		this.updateVisibility()
	}

	Sprite_DvLyonName.prototype.update = function() {
		Sprite.prototype.update.call(this)
		this.updateName()
		this.updatePosition()
		this.updateVisibility()
	}

	Sprite_DvLyonName.prototype.updateName = function() {
		const name = this.convertEscapeCharacters(this.memberName())
		if (this._displayedName !== name) {
			this._displayedName = name
			this.bitmap.clear()
			this.bitmap.drawText(name, 0, 0, this.bitmap.width, this.bitmap.height, 'center')
		}
	}

	Sprite_DvLyonName.prototype.updatePosition = function() {
		this.x = this._member.screenX()
		this.y = this._member.screenY() - this._characterSprite._frame.height + 10
	}

	Sprite_DvLyonName.prototype.updateVisibility = function() {
		this.visible = this.isReady()
	}

	Sprite_DvLyonName.prototype.memberName = function() {
		return this._member.event().name || ''
	}

	// Erased events and events with no active page have no image either.
	Sprite_DvLyonName.prototype.hasImage = function() {
		return !!this._member.characterName() || this._member.tileId() > 0
	}

	Sprite_DvLyonName.prototype.isReady = function() {
		return !this._member.isTransparent() && this.hasImage()
	}

	Sprite_DvLyonName.prototype.convertEscapeCharacters = function(text) {
		text = text.replace(/\\/g, '\x1b')
		text = text.replace(/\x1b\x1b/g, '\\')
		text = text.replace(/\x1bV\[(\d+)\]/gi, function() {
			return $gameVariables.value(parseInt(arguments[1]))
		}.bind(this))
		text = text.replace(/\x1bV\[(\d+)\]/gi, function() {
			return $gameVariables.value(parseInt(arguments[1]))
		}.bind(this))
		text = text.replace(/\x1bN\[(\d+)\]/gi, function() {
			return this.actorName(parseInt(arguments[1]))
		}.bind(this))
		text = text.replace(/\x1bP\[(\d+)\]/gi, function() {
			return this.partyMemberName(parseInt(arguments[1]))
		}.bind(this))
		text = text.replace(/\x1bG/gi, TextManager.currencyUnit)
		return text
	}

	Sprite_DvLyonName.prototype.actorName = function(n) {
		const actor = n >= 1 ? $gameActors.actor(n) : null
		return actor ? actor.name() : ''
	}

	Sprite_DvLyonName.prototype.partyMemberName = function(n) {
		const actor = n >= 1 ? $gameParty.members()[n - 1] : null
		return actor ? actor.name() : ''
	}

	//-----------------------------------------------------------------------------
	// Sprite_DvLyonPlayerName
	//
	// The sprite class to display the player's name.

	function Sprite_DvLyonPlayerName() {
		this.initialize.apply(this, arguments)
	}

	Sprite_DvLyonPlayerName.prototype = Object.create(Sprite_DvLyonName.prototype)
	Sprite_DvLyonPlayerName.prototype.constructor = Sprite_DvLyonPlayerName

	Sprite_DvLyonPlayerName.prototype.memberName = function() {
		const leader = $gameParty.leader()
		return leader ? leader.name() : ''
	}

	Sprite_DvLyonPlayerName.prototype.isReady = function() {
		return DvLyon.Names.ShowPlayerName && !this._member.isTransparent()
	}

	//-----------------------------------------------------------------------------
	// Sprite_DvLyonVehicleName
	//
	// The sprite class to display vehicle names.

	function Sprite_DvLyonVehicleName() {
		this.initialize.apply(this, arguments)
	}

	Sprite_DvLyonVehicleName.prototype = Object.create(Sprite_DvLyonName.prototype)
	Sprite_DvLyonVehicleName.prototype.constructor = Sprite_DvLyonVehicleName

	Sprite_DvLyonVehicleName.prototype.memberName = function() {
		if (this._member.isBoat()) {
			return DvLyon.Names.BoatName
		} else if (this._member.isShip()) {
			return DvLyon.Names.ShipName
		} else {
			return DvLyon.Names.AirShipName
		}
	}

	Sprite_DvLyonVehicleName.prototype.isReady = function() {
		return DvLyon.Names.ShowPlayerName && this._member._mapId === $gameMap.mapId()
	}

	/* Spriteset_Map */

	const _Spriteset_Map_createLowerLayer = Spriteset_Map.prototype.createLowerLayer
	Spriteset_Map.prototype.createLowerLayer = function() {
		_Spriteset_Map_createLowerLayer.call(this)
		this.createDvLyonNames()
	}

	Spriteset_Map.prototype.createDvLyonNames = function() {
		this._dvlyonNameSprites = []
		this._characterSprites.forEach(function(characterSprite) {
			const nameSprite = this.makeDvLyonName(characterSprite)
			if (nameSprite) {
				this._dvlyonNameSprites.push(nameSprite)
				this._tilemap.addChild(nameSprite)
			}
		}, this)
	}

	Spriteset_Map.prototype.makeDvLyonName = function(characterSprite) {
		const character = characterSprite._character
		const data = {
			member: character,
			textColor: 'white',
			characterSprite: characterSprite
		}
		if (character instanceof Game_Event) {
			const color = character.event().meta['msbname']
			if (!color) {
				return null
			}
			if (color !== true) {
				data.textColor = color.trim()
			}
			return new Sprite_DvLyonName(data)
		} else if (character instanceof Game_Vehicle) {
			return new Sprite_DvLyonVehicleName(data)
		} else if (character instanceof Game_Player) {
			return new Sprite_DvLyonPlayerName(data)
		}
		return null
	}

})()

//=============================================================================
// Plugin End
//=============================================================================

} else {
	const text = 'DvLyon_Names requires DvLyon_Core at the latest version to run.'
	console.error(text)
	if (Utils.isNwjs()) {
		require('nw.gui').Window.get().showDevTools()
	}
}
