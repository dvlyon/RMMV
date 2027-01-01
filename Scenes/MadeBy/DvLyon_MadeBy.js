"use strict";

//=============================================================================
// DvLyon
// RPG Maker MV - DvLyon_MadeBy.js
//=============================================================================

var DvLyon = DvLyon || {};
DvLyon.MadeBy = DvLyon.MadeBy || {};
DvLyon.MadeBy.version = 1;

/*:
@plugindesc MadeBy Scene
@author DvLyon - https://dvlyon.com
@help
== Description ==

Visit https://dvlyon.com/rmmv/plugins/madeBy

Shows a list of images, one after the other, before the title screen. Use it
instead of DvLyon_Promo, which shows a single image.

== License ==

  This Source Code Form is subject to the terms of the Mozilla Public
  License, v. 2.0. If a copy of the MPL was not distributed with this
  file, You can obtain one at http://mozilla.org/MPL/2.0/.

== Contributing ==

If you could credit DvLyon and https://dvlyon.com, I'd really
appreciate it!

@param Images
@text Display Images
@desc List of images to be displayed before game load.
@type file[]
@dir img/dvlyon/
@require 1
@default []

@param FadeSpeed
@text Fade Speed
@desc Fading speed for the displayed images. (Default: 48).
@type number
@default 48
*/

//=============================================================================
// Dependencies
//=============================================================================

if (DvLyon && DvLyon.Core && DvLyon.Core.version >= 3) {

//=============================================================================
// Plugin Start
//=============================================================================

(function() {

	//=============================================================================
	// Variables
	//=============================================================================

	let isMadeByShown = false

	//=============================================================================
	// Parameters
	//=============================================================================

	DvLyon.MadeBy.Parameters = PluginManager.parameters('DvLyon_MadeBy')

	DvLyon.MadeBy.Images = JSON.parse(DvLyon.MadeBy.Parameters['Images'] || '[]').filter(function(image) {
		return !!image
	})
	DvLyon.MadeBy.FadeSpeed = toNumber(DvLyon.MadeBy.Parameters['FadeSpeed'], 48)

	//=============================================================================
	// Scenes
	//=============================================================================

	/* Scene_Boot */

	const _Scene_Boot_start = Scene_Boot.prototype.start
	Scene_Boot.prototype.start = function() {
		if (DvLyon.MadeBy.Images.length > 0 && !isMadeByShown && !DataManager.isBattleTest() && !DataManager.isEventTest()) {
			this.updateDocumentTitle()
			SceneManager.push(Scene_DvLyonMadeBy)
		} else {
			_Scene_Boot_start.call(this)
		}
	}

	//-----------------------------------------------------------------------------
	// Scene_DvLyonMadeBy
	//
	// The scene class for showing the DvLyon MadeBy splash screens.

	function Scene_DvLyonMadeBy() {
		this.initialize.apply(this, arguments)
	}

	Scene_DvLyonMadeBy.prototype = Object.create(Scene_Base.prototype)
	Scene_DvLyonMadeBy.prototype.constructor = Scene_DvLyonMadeBy

	Scene_DvLyonMadeBy.prototype.initialize = function() {
		Scene_Base.prototype.initialize.call(this)
		this._currentSplash = 0
		this._splashFadeIn = false
		this._splashFadeOut = false
	}

	Scene_DvLyonMadeBy.prototype.create = function() {
		Scene_Base.prototype.create.call(this)
		// The scene waits for these before it starts.
		DvLyon.MadeBy.Images.forEach(function(image) {
			ImageManager.reserveDvLyon(image)
		})
		this.createSplash()
	}

	Scene_DvLyonMadeBy.prototype.update = function() {
		Scene_Base.prototype.update.call(this)
		if (!this.isBusy()) {
			if (this._currentSplash < DvLyon.MadeBy.Images.length) {
				if (!this._splashFadeIn) {
					this.loadBitmap(DvLyon.MadeBy.Images[this._currentSplash])
					this.startFadeIn(this.fadeSpeed(), false)
					this._splashFadeIn = true
				} else if (!this._splashFadeOut) {
					this.startFadeOut(this.fadeSpeed(), false)
					this._splashFadeOut = true
				} else {
					this._currentSplash++
					this._splashFadeIn = false
					this._splashFadeOut = false
				}
			} else if (!isMadeByShown) {
				isMadeByShown = true
				SceneManager.pop()
			}
		}
	}

	Scene_DvLyonMadeBy.prototype.createSplash = function() {
		this._splashSprite = new Sprite()
		this.addChild(this._splashSprite)
	}

	Scene_DvLyonMadeBy.prototype.loadBitmap = function(image) {
		this._splashSprite.bitmap = ImageManager.loadDvLyon(image)
		this.adjustSplash()
	}

	Scene_DvLyonMadeBy.prototype.adjustSplash = function() {
		this.scaleSprite(this._splashSprite)
		this.centerSprite(this._splashSprite)
	}

	// Enlarges images that are smaller than the screen, as RPG Maker MZ does.
	Scene_DvLyonMadeBy.prototype.scaleSprite = function(sprite) {
		const ratioX = Graphics.width / sprite.bitmap.width
		const ratioY = Graphics.height / sprite.bitmap.height
		const scale = Math.max(ratioX, ratioY, 1)
		sprite.scale.x = scale
		sprite.scale.y = scale
	}

	Scene_DvLyonMadeBy.prototype.centerSprite = function(sprite) {
		sprite.x = Graphics.width / 2
		sprite.y = Graphics.height / 2
		sprite.anchor.x = 0.5
		sprite.anchor.y = 0.5
	}

	Scene_DvLyonMadeBy.prototype.fadeSpeed = function() {
		return DvLyon.MadeBy.FadeSpeed
	}

})()

//=============================================================================
// Plugin End
//=============================================================================

} else {
	const text = 'DvLyon_MadeBy requires DvLyon_Core at the latest version to run.'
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
		if (body && body.madeBy && (body.madeBy.version > DvLyon.MadeBy.version)) {
			const text = 'An updated version of DvLyon_MadeBy is available at https://dvlyon.com/rmmv/plugins/madeBy'
			console.info(text)
		}
	})
	.catch(function() {
		// The player may be offline. The check is optional, so ignore it.
	})
}

versionChecker()
