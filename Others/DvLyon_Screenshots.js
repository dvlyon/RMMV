"use strict";

//=============================================================================
// DvLyon
// RPG Maker MV - DvLyon_Screenshots.js
//=============================================================================

var DvLyon = DvLyon || {};
DvLyon.Screenshots = DvLyon.Screenshots || {};
DvLyon.Screenshots.version = 1;

/*:
@plugindesc Save screenshots with Print Screen
@author DvLyon - https://dvlyon.com
@help
== Description ==

Press Print Screen to save a screenshot of the game as a PNG file.

Screenshots are saved in a Screenshots folder next to the game's index.html,
where the save folder is. This works on desktop only, not in browsers or on
mobile devices.

== License ==

  This Source Code Form is subject to the terms of the Mozilla Public
  License, v. 2.0. If a copy of the MPL was not distributed with this
  file, You can obtain one at http://mozilla.org/MPL/2.0/.

== Contributing ==

If you could credit DvLyon and https://dvlyon.com, I'd really
appreciate it!
*/

//=============================================================================
// Plugin Start
//=============================================================================

(function() {

	//=============================================================================
	// Managers
	//=============================================================================

	/* StorageManager */

	StorageManager.screenshotDirectoryPath = function() {
		const path = require('path')
		return path.join(path.dirname(process.mainModule.filename), 'Screenshots')
	}

	/* SceneManager */

	SceneManager.makeScreenshotName = function() {
		const date = new Date()
		const day = [date.getFullYear(), (date.getMonth() + 1).padZero(2), date.getDate().padZero(2)].join('')
		const time = [date.getHours().padZero(2), date.getMinutes().padZero(2), date.getSeconds().padZero(2)].join('')
		return day + '-' + time + '-' + date.getMilliseconds().padZero(3) + '.png'
	}

	SceneManager.takeScreenshot = function() {
		if (!Utils.isNwjs() || !this._scene) {
			return
		}
		const fs = require('fs')
		const path = require('path')
		const directory = StorageManager.screenshotDirectoryPath()
		const filePath = path.join(directory, this.makeScreenshotName())
		const data = this.snap().canvas.toDataURL('image/png').replace(/^data:image\/png;base64,/, '')
		const onError = function(error) {
			if (error) {
				console.error('DvLyon_Screenshots could not save ' + filePath, error)
			}
		}
		fs.mkdir(directory, function(error) {
			if (error && error.code !== 'EEXIST') {
				onError(error)
			} else {
				fs.writeFile(filePath, data, 'base64', onError)
			}
		})
	}

	//=============================================================================
	// Extra
	//=============================================================================

	/* Input */

	const _Input_onKeyUp = Input._onKeyUp
	Input._onKeyUp = function(event) {
		_Input_onKeyUp.call(this, event)
		if (event.keyCode === 44) { // Print Screen only sends a key up event.
			SceneManager.takeScreenshot()
		}
	}

})()

//=============================================================================
// Plugin End
//=============================================================================
