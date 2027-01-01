"use strict";

//=============================================================================
// DvLyon
// RPG Maker MV - DvLyon_UniqueEquips.js
//=============================================================================

var DvLyon = DvLyon || {};
DvLyon.UniqueEquips = DvLyon.UniqueEquips || {};
DvLyon.UniqueEquips.version = 1;

/*:
@plugindesc Makes every weapon and armor a separate item
@author DvLyon - https://dvlyon.com
@help
== Description ==

Every weapon and armor the party owns is a separate item with its own entry
in the item, equip and shop menus, instead of a number next to one entry.

Saves made before the plugin was installed are converted when they load.
Saves made with the plugin can't be loaded without it.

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

/* Game_DvLyonEquip */

// This is global because the engine looks it up by name when it loads a save.
function Game_DvLyonEquip() {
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

	// Compares an owned equip with an item, which is either another owned equip
	// or an entry from the database. A database entry matches every copy of it.
	function isSameEquip(equip, item) {
		if (!equip || !item) {
			return false
		}
		if (item._dvlyonIndex !== undefined) {
			return equip._dvlyonIndex === item._dvlyonIndex
		}
		return equip.id === item.id && DataManager.isWeapon(equip) === DataManager.isWeapon(item)
	}

	//=============================================================================
	// Managers
	//=============================================================================

	/* DataManager */

	const _DataManager_isWeapon = DataManager.isWeapon
	DataManager.isWeapon = function(item) {
		return (!!item && item._dataClass === 'weapon') || !!_DataManager_isWeapon.call(this, item)
	}

	const _DataManager_isArmor = DataManager.isArmor
	DataManager.isArmor = function(item) {
		return (!!item && item._dataClass === 'armor') || !!_DataManager_isArmor.call(this, item)
	}

	const _DataManager_extractSaveContents = DataManager.extractSaveContents
	DataManager.extractSaveContents = function(contents) {
		_DataManager_extractSaveContents.call(this, contents)
		// Check the save itself, because Core fills in a missing $gameDvLyon.
		if (!contents.dvlyon || !contents.dvlyon._equips) {
			$gameDvLyon.convertEquips()
		}
	}

	//=============================================================================
	// Objects
	//=============================================================================

	/* Game_DvLyon */

	const _Game_DvLyon_initialize = Game_DvLyon.prototype.initialize
	Game_DvLyon.prototype.initialize = function() {
		_Game_DvLyon_initialize.call(this)
		this._equips = []
	}

	// Converts a save made before the plugin was installed.
	Game_DvLyon.prototype.convertEquips = function() {
		this._equips = []
		$gameActors._data.forEach(function(actor) {
			if (actor) {
				actor.convertEquips()
			}
		})
		$gameParty.convertEquips()
	}

	// Returns the index of the new equip. Indexes never change or get reused.
	Game_DvLyon.prototype.addEquip = function(item, isEquipped) {
		const index = this._equips.length
		this._equips.push(new Game_DvLyonEquip(item, index, isEquipped))
		return index
	}

	Game_DvLyon.prototype.removeEquip = function(index) {
		if (this._equips[index]) {
			this._equips[index] = null
		}
	}

	Game_DvLyon.prototype.setEquipped = function(index, isEquipped) {
		if (this._equips[index]) {
			this._equips[index]._isEquipped = !!isEquipped
		}
	}

	Game_DvLyon.prototype.equipObject = function(index) {
		return this._equips[index] ? this._equips[index].object() : null
	}

	// The equips that the party holds and nobody wears.
	Game_DvLyon.prototype.heldEquips = function() {
		return this._equips.filter(function(equip) {
			return equip && !equip._isEquipped
		}).map(function(equip) {
			return equip.object()
		}).filter(function(object) {
			return !!object
		})
	}

	Game_DvLyon.prototype.findHeldEquips = function(item) {
		return this.heldEquips().filter(function(equip) {
			return isSameEquip(equip, item)
		})
	}

	//-----------------------------------------------------------------------------
	// Game_DvLyonEquip
	//
	// The game object class for one weapon or armor with its own index.

	Game_DvLyonEquip.prototype.initialize = function(item, index, isEquipped) {
		this._dataClass = DataManager.isWeapon(item) ? 'weapon' : 'armor'
		this._itemId = item.id
		this._index = index
		this._isEquipped = !!isEquipped
	}

	// Returns an object that reads everything from the database entry and adds
	// the index. Returns null if the entry no longer exists.
	Game_DvLyonEquip.prototype.object = function() {
		const data = this._dataClass === 'weapon' ? $dataWeapons[this._itemId] : $dataArmors[this._itemId]
		if (!data) {
			return null
		}
		const object = Object.create(data)
		object._dataClass = this._dataClass
		object._dvlyonIndex = this._index
		return object
	}

	/* Game_Actor */

	// this._equips holds the index of the equip in each slot, or -1.

	Game_Actor.prototype.initEquips = function(equips) {
		this._equips = this.equipSlots().map(function(etypeId, slotId) {
			const data = etypeId === 1 ? $dataWeapons : $dataArmors
			const item = equips[slotId] ? data[equips[slotId]] : null
			return item ? $gameDvLyon.addEquip(item, true) : -1
		})
		this.releaseUnequippableItems(true)
		this.refresh()
	}

	Game_Actor.prototype.convertEquips = function() {
		this._equips = this._equips.map(function(gameItem) {
			const item = gameItem.object()
			return item ? $gameDvLyon.addEquip(item, true) : -1
		})
	}

	Game_Actor.prototype.equips = function() {
		return this._equips.map(function(index) {
			return $gameDvLyon.equipObject(index)
		})
	}

	Game_Actor.prototype.changeEquip = function(slotId, item) {
		let index = -1
		if (item) {
			const held = $gameDvLyon.findHeldEquips(item)
			if (held.length === 0 || this.equipSlots()[slotId] !== item.etypeId) {
				return
			}
			index = held[0]._dvlyonIndex
		}
		$gameDvLyon.setEquipped(this._equips[slotId], false)
		$gameDvLyon.setEquipped(index, true)
		this._equips[slotId] = index
		this.refresh()
	}

	// The equip window calls this on a copy of the actor to preview a change, so
	// it must not mark anything as equipped.
	Game_Actor.prototype.forceChangeEquip = function(slotId, item) {
		const held = $gameDvLyon.findHeldEquips(item)
		this._equips[slotId] = held.length > 0 ? held[0]._dvlyonIndex : -1
		this.releaseUnequippableItems(true)
		this.refresh()
	}

	Game_Actor.prototype.releaseUnequippableItems = function(forcing) {
		let changed = true
		while (changed) {
			changed = false
			const slots = this.equipSlots()
			const equips = this.equips()
			for (let i = 0; i < equips.length; i++) {
				const item = equips[i]
				if (item && (!this.canEquip(item) || item.etypeId !== slots[i])) {
					if (!forcing) {
						$gameDvLyon.setEquipped(this._equips[i], false)
					}
					this._equips[i] = -1
					changed = true
				}
			}
		}
	}

	Game_Actor.prototype.isEquipped = function(item) {
		return this.equips().some(function(equip) {
			return isSameEquip(equip, item)
		})
	}

	Game_Actor.prototype.hasWeapon = function(weapon) {
		return this.isEquipped(weapon)
	}

	Game_Actor.prototype.hasArmor = function(armor) {
		return this.isEquipped(armor)
	}

	Game_Actor.prototype.discardEquip = function(item) {
		const slotId = this.equips().findIndex(function(equip) {
			return isSameEquip(equip, item)
		})
		if (slotId >= 0) {
			$gameDvLyon.removeEquip(this._equips[slotId])
			this._equips[slotId] = -1
		}
	}

	/* Game_Party */

	Game_Party.prototype.convertEquips = function() {
		const convert = function(container, data) {
			Object.keys(container).forEach(function(id) {
				for (let i = 0; data[id] && i < container[id]; i++) {
					$gameDvLyon.addEquip(data[id], false)
				}
			})
		}
		convert(this._weapons, $dataWeapons)
		convert(this._armors, $dataArmors)
		this._weapons = {}
		this._armors = {}
	}

	Game_Party.prototype.weapons = function() {
		return $gameDvLyon.heldEquips().filter(function(equip) {
			return DataManager.isWeapon(equip)
		})
	}

	Game_Party.prototype.armors = function() {
		return $gameDvLyon.heldEquips().filter(function(equip) {
			return DataManager.isArmor(equip)
		})
	}

	const _Game_Party_numItems = Game_Party.prototype.numItems
	Game_Party.prototype.numItems = function(item) {
		if (DataManager.isWeapon(item) || DataManager.isArmor(item)) {
			return $gameDvLyon.findHeldEquips(item).length
		}
		return _Game_Party_numItems.call(this, item)
	}

	const _Game_Party_gainItem = Game_Party.prototype.gainItem
	Game_Party.prototype.gainItem = function(item, amount, includeEquip) {
		if (!DataManager.isWeapon(item) && !DataManager.isArmor(item)) {
			_Game_Party_gainItem.call(this, item, amount, includeEquip)
		} else if (amount >= 0) {
			this.gainEquips(item, amount)
		} else {
			this.loseEquips(item, -amount, includeEquip)
		}
	}

	Game_Party.prototype.gainEquips = function(item, amount) {
		const data = DataManager.isWeapon(item) ? $dataWeapons[item.id] : $dataArmors[item.id]
		const space = this.maxItems(data) - this.numItems(data)
		for (let i = 0; i < Math.min(amount, space); i++) {
			$gameDvLyon.addEquip(data, false)
		}
		$gameMap.requestRefresh()
	}

	Game_Party.prototype.loseEquips = function(item, amount, includeEquip) {
		const held = $gameDvLyon.findHeldEquips(item).slice(0, amount)
		held.forEach(function(equip) {
			$gameDvLyon.removeEquip(equip._dvlyonIndex)
		})
		if (includeEquip && held.length < amount) {
			this.discardMembersEquip(item, amount - held.length)
		}
		$gameMap.requestRefresh()
	}

	Game_Party.prototype.isAnyMemberEquipped = function(item) {
		return this.members().some(function(actor) {
			return actor.isEquipped(item)
		})
	}

})()

//=============================================================================
// Plugin End
//=============================================================================

} else {
	const text = 'DvLyon_UniqueEquips requires DvLyon_Core at the latest version to run.'
	console.error(text)
	if (Utils.isNwjs()) {
		require('nw.gui').Window.get().showDevTools()
	}
}
