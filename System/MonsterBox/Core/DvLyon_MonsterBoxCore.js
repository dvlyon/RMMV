"use strict";

//=============================================================================
// DvLyon
// RPG Maker MV - DvLyon_MonsterBoxCore.js
//=============================================================================

var DvLyon = DvLyon || {};
DvLyon.MonsterBoxCore = DvLyon.MonsterBoxCore || {};
DvLyon.MonsterBoxCore.version = 1;

/*:
@plugindesc Monster Box Core
@author DvLyon - https://dvlyon.com
@help
== Description ==

Visit https://dvlyon.com/rmmv/plugins/monsterBoxCore

Requires DvLyon_Core. Place this plugin below it, and below
DvLyon_UniqueEquips if you use it.

Adds a Tame command to battles. A tamed enemy leaves the troop and joins the
party, with the stats, traits, skills and images it has in the database.
Monsters don't gain experience, levels or stats.

== Enemy Note Tags ==

Set how likely an enemy is to be tamed, in percent. 0 makes it untameable:

<TameRate: 50>

== License ==

  This Source Code Form is subject to the terms of the Mozilla Public
  License, v. 2.0. If a copy of the MPL was not distributed with this
  file, You can obtain one at http://mozilla.org/MPL/2.0/.

== Contributing ==

If you could credit DvLyon and https://dvlyon.com, I'd really
appreciate it!

@param MaxPartySize
@text Max Party Size
@desc Maximum number of party members in battle. Taming stops when the party is full. (Default: 8)
@type number
@min 1
@max 8
@default 8

@param CommandName
@text Command Name
@desc Name of the command in the battle menu. (Default: Tame)
@type text
@default Tame

@param TameAnimation
@text Tame Animation
@desc Animation played on the enemy when trying to tame it. (Default: 57, Bind)
@type animation
@default 57

@param TameRate
@text Tame Rate
@desc Chance (%) to tame enemies without a <TameRate> note tag. (Default: 100)
@type number
@min 0
@max 100
@default 100

@param SuccessText
@text Success Text
@desc Battle message when an enemy is tamed. %1 is the enemy's name.
@type text
@default %1 joined the party!

@param FailureText
@text Failure Text
@desc Battle message when taming fails. %1 is the enemy's name.
@type text
@default %1 couldn't be tamed!
*/

//=============================================================================
// Declarations
//=============================================================================

// Saved in $gameDvLyon, so it has to be global
function Game_DvLyonMonster() {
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
	// Variables
	//=============================================================================

	// Monsters share the actors' id space, far above any id in the database
	const FIRST_MONSTER_ID = 100001

	const FACE_PREFIX = 'DvLyonMonster/'

	// Larger battlers are scaled down to this size next to the actors
	const MAX_SPRITE_SIZE = 96

	//=============================================================================
	// Parameters
	//=============================================================================

	DvLyon.MonsterBoxCore.Parameters = PluginManager.parameters('DvLyon_MonsterBoxCore')

	DvLyon.MonsterBoxCore.MaxPartySize = toNumber(DvLyon.MonsterBoxCore.Parameters['MaxPartySize'], 8).clamp(1, 8)
	DvLyon.MonsterBoxCore.CommandName = toText(DvLyon.MonsterBoxCore.Parameters['CommandName'], 'Tame')
	DvLyon.MonsterBoxCore.TameAnimation = toNumber(DvLyon.MonsterBoxCore.Parameters['TameAnimation'], 57)
	DvLyon.MonsterBoxCore.TameRate = toNumber(DvLyon.MonsterBoxCore.Parameters['TameRate'], 100)
	DvLyon.MonsterBoxCore.SuccessText = toText(DvLyon.MonsterBoxCore.Parameters['SuccessText'], '%1 joined the party!')
	DvLyon.MonsterBoxCore.FailureText = toText(DvLyon.MonsterBoxCore.Parameters['FailureText'], '%1 couldn\'t be tamed!')

	// What the engine sees as the item of a tame action. It isn't in the
	// database, so it has no cost and the log says "(actor) uses Tame!"
	const TAME_ITEM = {
		id: 0,
		name: DvLyon.MonsterBoxCore.CommandName,
		iconIndex: 0,
		description: '',
		note: '',
		meta: {},
		animationId: DvLyon.MonsterBoxCore.TameAnimation,
		damage: { critical: false, elementId: 0, formula: '0', type: 0, variance: 0 },
		effects: [],
		hitType: 0,
		occasion: 1,
		repeats: 1,
		scope: 1,
		speed: 0,
		successRate: 100,
		tpGain: 0
	}

	//=============================================================================
	// Managers
	//=============================================================================

	/* DataManager */

	const _DataManager_extractSaveContents = DataManager.extractSaveContents
	DataManager.extractSaveContents = function(contents) {
		_DataManager_extractSaveContents.call(this, contents)
		$gamePlayer.followers().addMissingDvLyonFollowers()
	}

	/* ImageManager */

	const _ImageManager_loadFace = ImageManager.loadFace
	ImageManager.loadFace = function(filename, hue) {
		if (isMonsterFace(filename)) {
			return this.loadDvLyonMonsterFace(filename)
		}
		return _ImageManager_loadFace.call(this, filename, hue)
	}

	const _ImageManager_reserveFace = ImageManager.reserveFace
	ImageManager.reserveFace = function(filename, hue, reservationId) {
		if (isMonsterFace(filename)) {
			return this.loadDvLyonMonsterFace(filename)
		}
		return _ImageManager_reserveFace.call(this, filename, hue, reservationId)
	}

	const _ImageManager_requestFace = ImageManager.requestFace
	ImageManager.requestFace = function(filename, hue) {
		if (isMonsterFace(filename)) {
			return this.loadDvLyonMonsterFace(filename)
		}
		return _ImageManager_requestFace.call(this, filename, hue)
	}

	function isMonsterFace(filename) {
		return !!filename && filename.indexOf(FACE_PREFIX) === 0
	}

	// Monsters have no face image, so their battler is drawn as one. The name
	// is DvLyonMonster/(hue)/(battler name).
	ImageManager.loadDvLyonMonsterFace = function(filename) {
		const parts = filename.slice(FACE_PREFIX.length).split('/')
		const hue = Number(parts.shift())
		const battlerName = parts.join('/')
		const sideView = $gameSystem.isSideView()
		return this.loadDvLyonMonsterBitmap(filename + (sideView ? ':sv' : ''), function() {
			const source = sideView ? ImageManager.loadSvEnemy(battlerName, hue) : ImageManager.loadEnemy(battlerName, hue)
			return createMonsterBitmap(source, Window_Base._faceWidth, Window_Base._faceHeight, false)
		})
	}

	// The battler for side view, scaled down to fit next to the actors
	ImageManager.loadDvLyonMonsterSprite = function(battlerName, hue) {
		return this.loadDvLyonMonsterBitmap('DvLyonMonsterSprite/' + hue + '/' + battlerName, function() {
			const source = ImageManager.loadSvEnemy(battlerName, hue)
			return createMonsterBitmap(source, MAX_SPRITE_SIZE, MAX_SPRITE_SIZE, true)
		})
	}

	ImageManager.loadDvLyonMonsterBitmap = function(key, create) {
		let bitmap = this._imageCache.get(key)
		if (!bitmap) {
			bitmap = create()
			this._imageCache.add(key, bitmap)
		}
		return bitmap
	}

	function createMonsterBitmap(source, width, height, trim) {
		const bitmap = new Bitmap(width, height)
		// The bitmap is ready when its source is, and was drawn first
		source.addLoadListener(function() {
			const scale = Math.min(1, width / source.width, height / source.height)
			const dw = Math.max(Math.floor(source.width * scale), 1)
			const dh = Math.max(Math.floor(source.height * scale), 1)
			if (trim) {
				bitmap.resize(dw, dh)
			}
			const dx = Math.floor((bitmap.width - dw) / 2)
			const dy = Math.floor((bitmap.height - dh) / 2)
			bitmap.blt(source, 0, 0, source.width, source.height, dx, dy, dw, dh)
		})
		bitmap.isReady = function() {
			return source.isReady()
		}
		bitmap.isRequestOnly = function() {
			return false
		}
		bitmap.addLoadListener = function(listener) {
			source.addLoadListener(function() {
				listener(bitmap)
			})
		}
		// DvLyon_Core draws faces from the image and not from the canvas
		bitmap._image = bitmap._canvas
		return bitmap
	}

	//=============================================================================
	// Objects
	//=============================================================================

	/* Game_DvLyon */

	const _Game_DvLyon_initialize = Game_DvLyon.prototype.initialize
	Game_DvLyon.prototype.initialize = function() {
		_Game_DvLyon_initialize.call(this)
		this._monsters = []
	}

	Game_DvLyon.prototype.monsters = function() {
		// Saves made before this plugin was installed don't have this value.
		if (!this._monsters) {
			this._monsters = []
		}
		return this._monsters
	}

	Game_DvLyon.prototype.monster = function(actorId) {
		return this.monsters()[actorId - FIRST_MONSTER_ID] || null
	}

	Game_DvLyon.prototype.addMonster = function(enemyId) {
		const monster = new Game_DvLyonMonster(FIRST_MONSTER_ID + this.monsters().length, enemyId)
		this.monsters().push(monster)
		return monster
	}

	// The enemy leaves the troop without being defeated, so it gives no rewards
	Game_DvLyon.prototype.tameEnemy = function(enemy) {
		const monster = this.addMonster(enemy.enemyId())
		monster.setHp(enemy.hp)
		monster.setMp(enemy.mp)
		enemy.clearActions()
		enemy.hide()
		$gameParty.addActor(monster.actorId())
		monster.onBattleStart()
		return monster
	}

	//-----------------------------------------------------------------------------
	// Game_DvLyonMonster
	//
	// The game object class for a tamed enemy. It's an actor that reads its data
	// from the enemies in the database.

	Game_DvLyonMonster.prototype = Object.create(Game_Actor.prototype)
	Game_DvLyonMonster.prototype.constructor = Game_DvLyonMonster

	Game_DvLyonMonster.prototype.initialize = function(actorId, enemyId) {
		this._enemyId = enemyId
		Game_Actor.prototype.initialize.call(this, actorId)
	}

	Game_DvLyonMonster.prototype.setup = function(actorId) {
		this._actorId = actorId
		this._name = this.enemy().name
		this._profile = ''
		this._classId = 0
		this._level = 1
		this._exp = { 0: 0 }
		this._equips = []
		this.initSkills()
		this.clearParamPlus()
		this.recoverAll()
	}

	// Attack and Guard have their own commands. Skills that only make the user
	// wait or run away are of no use to the party.
	Game_DvLyonMonster.prototype.initSkills = function() {
		this._skills = []
		this.enemy().actions.forEach(function(action) {
			const skill = $dataSkills[action.skillId]
			if (skill && this.isDvLyonSkillUseful(skill)) {
				this.learnSkill(skill.id)
			}
		}, this)
	}

	Game_DvLyonMonster.prototype.isDvLyonSkillUseful = function(skill) {
		if (skill.id === this.attackSkillId() || skill.id === this.guardSkillId()) {
			return false
		}
		const isEscape = skill.effects.some(function(effect) {
			return effect.code === Game_Action.EFFECT_SPECIAL
		})
		return !isEscape && (skill.scope > 0 || skill.effects.length > 0)
	}

	Game_DvLyonMonster.prototype.enemyId = function() {
		return this._enemyId
	}

	Game_DvLyonMonster.prototype.enemy = function() {
		return $dataEnemies[this._enemyId]
	}

	Game_DvLyonMonster.prototype.isDvLyonMonster = function() {
		return true
	}

	// The enemy in the shape of an actor from the database
	Game_DvLyonMonster.prototype.actor = function() {
		const enemy = this.enemy()
		return {
			id: this._actorId,
			name: enemy.name,
			nickname: '',
			profile: '',
			classId: 0,
			initialLevel: 1,
			maxLevel: 1,
			characterName: '',
			characterIndex: 0,
			faceName: '',
			faceIndex: 0,
			battlerName: enemy.battlerName,
			equips: [],
			traits: enemy.traits,
			note: enemy.note,
			meta: enemy.meta
		}
	}

	Game_DvLyonMonster.prototype.currentClass = function() {
		return {
			id: 0,
			name: '',
			expParams: [0, 0, 0, 0],
			learnings: [],
			params: this.enemy().params.map(function(param) {
				return [param, param]
			}),
			traits: [],
			note: '',
			meta: {}
		}
	}

	Game_DvLyonMonster.prototype.paramBase = function(paramId) {
		return this.enemy().params[paramId]
	}

	// Actors have a lower maximum HP than enemies
	Game_DvLyonMonster.prototype.paramMax = function(paramId) {
		return Game_Battler.prototype.paramMax.call(this, paramId)
	}

	Game_DvLyonMonster.prototype.battlerName = function() {
		return this.enemy().battlerName
	}

	Game_DvLyonMonster.prototype.battlerHue = function() {
		return this.enemy().battlerHue
	}

	Game_DvLyonMonster.prototype.faceName = function() {
		return this.battlerName() ? FACE_PREFIX + this.battlerHue() + '/' + this.battlerName() : ''
	}

	Game_DvLyonMonster.prototype.faceIndex = function() {
		return 0
	}

	// Enemies have skills without having their skill types
	Game_DvLyonMonster.prototype.addedSkillTypes = function() {
		const skillTypes = Game_Actor.prototype.addedSkillTypes.call(this)
		this.skills().forEach(function(skill) {
			if (!skillTypes.contains(skill.stypeId)) {
				skillTypes.push(skill.stypeId)
			}
		})
		return skillTypes
	}

	Game_DvLyonMonster.prototype.isSkillWtypeOk = function(skill) {
		return true
	}

	Game_DvLyonMonster.prototype.attackElements = function() {
		return Game_Battler.prototype.attackElements.call(this)
	}

	Game_DvLyonMonster.prototype.changeExp = function(exp, show) {}

	Game_DvLyonMonster.prototype.gainExp = function(exp) {}

	Game_DvLyonMonster.prototype.changeLevel = function(level, show) {}

	Game_DvLyonMonster.prototype.changeClass = function(classId, keepExp) {}

	Game_DvLyonMonster.prototype.addParam = function(paramId, value) {}

	Game_DvLyonMonster.prototype.equipSlots = function() {
		return []
	}

	Game_DvLyonMonster.prototype.isEquipChangeOk = function(slotId) {
		return false
	}

	Game_DvLyonMonster.prototype.changeEquip = function(slotId, item) {}

	Game_DvLyonMonster.prototype.forceChangeEquip = function(slotId, item) {}

	Game_DvLyonMonster.prototype.performActionStart = function(action) {
		Game_Actor.prototype.performActionStart.call(this, action)
		this.requestEffect('whiten')
	}

	Game_DvLyonMonster.prototype.performAction = function(action) {
		Game_Battler.prototype.performAction.call(this, action)
	}

	Game_DvLyonMonster.prototype.performDamage = function() {
		if (this.isSpriteVisible()) {
			Game_Battler.prototype.performDamage.call(this)
			SoundManager.playEnemyDamage()
			this.requestEffect('blink')
		} else {
			Game_Actor.prototype.performDamage.call(this)
		}
	}

	Game_DvLyonMonster.prototype.performCollapse = function() {
		Game_Battler.prototype.performCollapse.call(this)
		if ($gameParty.inBattle()) {
			SoundManager.playEnemyCollapse()
			this.requestEffect('collapse')
		}
	}

	/* Game_Actors */

	const _Game_Actors_actor = Game_Actors.prototype.actor
	Game_Actors.prototype.actor = function(actorId) {
		if (actorId >= FIRST_MONSTER_ID) {
			return $gameDvLyon.monster(actorId)
		}
		return _Game_Actors_actor.call(this, actorId)
	}

	/* Game_BattlerBase */

	Game_BattlerBase.prototype.isDvLyonMonster = function() {
		return false
	}

	/* Game_Actor */

	const _Game_Actor_performAction = Game_Actor.prototype.performAction
	Game_Actor.prototype.performAction = function(action) {
		_Game_Actor_performAction.call(this, action)
		if (action.isDvLyonTame()) {
			this.requestMotion('item')
		}
	}

	/* Game_Enemy */

	Game_Enemy.prototype.dvLyonTameRate = function() {
		return toNumber(this.enemy().meta.TameRate, DvLyon.MonsterBoxCore.TameRate)
	}

	Game_Enemy.prototype.canBeTamed = function() {
		return this.isAlive() && this.dvLyonTameRate() > 0
	}

	/* Game_Party */

	Game_Party.prototype.maxBattleMembers = function() {
		return DvLyon.MonsterBoxCore.MaxPartySize
	}

	Game_Party.prototype.hasRoomForMonster = function() {
		return this.allMembers().length < this.maxBattleMembers()
	}

	/* Game_Followers */

	// Saves made before this plugin was added have followers for a smaller party
	Game_Followers.prototype.addMissingDvLyonFollowers = function() {
		for (let i = this._data.length + 1; i < $gameParty.maxBattleMembers(); i++) {
			const follower = new Game_Follower(i)
			follower.copyPosition($gamePlayer)
			this._data.push(follower)
		}
	}

	/* Game_ActionResult */

	const _Game_ActionResult_clear = Game_ActionResult.prototype.clear
	Game_ActionResult.prototype.clear = function() {
		_Game_ActionResult_clear.call(this)
		this.dvLyonTameText = ''
	}

	/* Game_Action */

	const _Game_Action_clear = Game_Action.prototype.clear
	Game_Action.prototype.clear = function() {
		_Game_Action_clear.call(this)
		this._dvLyonTame = false
	}

	const _Game_Action_setSkill = Game_Action.prototype.setSkill
	Game_Action.prototype.setSkill = function(skillId) {
		_Game_Action_setSkill.call(this, skillId)
		this._dvLyonTame = false
	}

	const _Game_Action_setItem = Game_Action.prototype.setItem
	Game_Action.prototype.setItem = function(itemId) {
		_Game_Action_setItem.call(this, itemId)
		this._dvLyonTame = false
	}

	Game_Action.prototype.setDvLyonTame = function() {
		this.clear()
		this._dvLyonTame = true
	}

	Game_Action.prototype.isDvLyonTame = function() {
		return !!this._dvLyonTame
	}

	const _Game_Action_item = Game_Action.prototype.item
	Game_Action.prototype.item = function() {
		return this.isDvLyonTame() ? TAME_ITEM : _Game_Action_item.call(this)
	}

	const _Game_Action_isValid = Game_Action.prototype.isValid
	Game_Action.prototype.isValid = function() {
		if (this.isDvLyonTame()) {
			return this.subject().canMove() && $gameParty.hasRoomForMonster()
		}
		return _Game_Action_isValid.call(this)
	}

	// Never moves on to another enemy when the chosen one is gone
	const _Game_Action_makeTargets = Game_Action.prototype.makeTargets
	Game_Action.prototype.makeTargets = function() {
		if (this.isDvLyonTame()) {
			const enemy = $gameTroop.members()[this._targetIndex]
			return enemy && enemy.canBeTamed() ? [enemy] : []
		}
		return _Game_Action_makeTargets.call(this)
	}

	const _Game_Action_apply = Game_Action.prototype.apply
	Game_Action.prototype.apply = function(target) {
		if (this.isDvLyonTame()) {
			this.applyDvLyonTame(target)
		} else {
			_Game_Action_apply.call(this, target)
		}
	}

	Game_Action.prototype.applyDvLyonTame = function(target) {
		const result = target.result()
		result.clear()
		if (Math.random() * 100 < target.dvLyonTameRate()) {
			$gameDvLyon.tameEnemy(target)
			result.dvLyonTameText = DvLyon.MonsterBoxCore.SuccessText.format(target.name())
		} else {
			result.dvLyonTameText = DvLyon.MonsterBoxCore.FailureText.format(target.name())
		}
	}

	// Don't let the player waste a stat item on a monster
	const _Game_Action_testItemEffect = Game_Action.prototype.testItemEffect
	Game_Action.prototype.testItemEffect = function(target, effect) {
		if (effect.code === Game_Action.EFFECT_GROW && target.isDvLyonMonster()) {
			return false
		}
		return _Game_Action_testItemEffect.call(this, target, effect)
	}

	//=============================================================================
	// Scenes
	//=============================================================================

	/* Scene_Battle */

	const _Scene_Battle_createActorCommandWindow = Scene_Battle.prototype.createActorCommandWindow
	Scene_Battle.prototype.createActorCommandWindow = function() {
		_Scene_Battle_createActorCommandWindow.call(this)
		this._actorCommandWindow.setHandler('dvLyonTame', this.commandDvLyonTame.bind(this))
	}

	Scene_Battle.prototype.commandDvLyonTame = function() {
		BattleManager.inputtingAction().setDvLyonTame()
		this.selectEnemySelection()
	}

	const _Scene_Battle_onEnemyCancel = Scene_Battle.prototype.onEnemyCancel
	Scene_Battle.prototype.onEnemyCancel = function() {
		_Scene_Battle_onEnemyCancel.call(this)
		if (this._actorCommandWindow.currentSymbol() === 'dvLyonTame') {
			this._actorCommandWindow.activate()
		}
	}

	//=============================================================================
	// Sprites
	//=============================================================================

	/* Sprite_Actor */

	const _Sprite_Actor_setActorHome = Sprite_Actor.prototype.setActorHome
	Sprite_Actor.prototype.setActorHome = function(index) {
		// A second column for members 5 to 8, who would be below the screen
		_Sprite_Actor_setActorHome.call(this, index % 4)
		if (index >= 4) {
			this.setHome(this._homeX + 72, this._homeY - 24)
		}
	}

	const _Sprite_Actor_updateBitmap = Sprite_Actor.prototype.updateBitmap
	Sprite_Actor.prototype.updateBitmap = function() {
		if (this._actor.isDvLyonMonster()) {
			this.updateDvLyonMonsterBitmap()
		} else {
			if (this._dvLyonMonster) {
				this.clearDvLyonMonster()
			}
			_Sprite_Actor_updateBitmap.call(this)
		}
	}

	Sprite_Actor.prototype.updateDvLyonMonsterBitmap = function() {
		if (this._dvLyonMonster !== this._actor) {
			this._dvLyonMonster = this._actor
			this._battlerName = this._actor.faceName()
			this._dvLyonEffect = ''
			this._mainSprite.bitmap = ImageManager.loadDvLyonMonsterSprite(this._actor.battlerName(), this._actor.battlerHue())
			this._mainSprite.scale.x = -1
			this._mainSprite.setBlendColor([0, 0, 0, 0])
			this._mainSprite.opacity = this._actor.isDead() ? 0 : 255
		}
		this.updateDvLyonMonsterEffect()
	}

	Sprite_Actor.prototype.clearDvLyonMonster = function() {
		this._dvLyonMonster = null
		this._battlerName = ''
		this._mainSprite.scale.x = 1
		this._mainSprite.setBlendColor([0, 0, 0, 0])
		this._mainSprite.opacity = 255
	}

	// The same effects as Sprite_Enemy, on the sprite that shows the monster
	Sprite_Actor.prototype.updateDvLyonMonsterEffect = function() {
		const sprite = this._mainSprite
		if (this._actor.isEffectRequested()) {
			this._dvLyonEffect = this._actor.effectType()
			this._dvLyonEffectDuration = { whiten: 16, blink: 20, collapse: 32 }[this._dvLyonEffect] || 0
			this._actor.clearEffect()
		}
		if (this._dvLyonEffectDuration > 0) {
			this._dvLyonEffectDuration--
		}
		const duration = this._dvLyonEffectDuration
		if (duration > 0 && this._dvLyonEffect === 'whiten') {
			sprite.opacity = 255
			sprite.setBlendColor([255, 255, 255, 128 - (16 - duration) * 8])
		} else if (duration > 0 && this._dvLyonEffect === 'blink') {
			sprite.opacity = duration % 10 < 5 ? 255 : 0
			sprite.setBlendColor([0, 0, 0, 0])
		} else if (duration > 0 && this._dvLyonEffect === 'collapse') {
			sprite.opacity = duration * 8
			sprite.setBlendColor([255, 128, 128, 128])
		} else {
			sprite.opacity = this._actor.isDead() ? 0 : 255
			sprite.setBlendColor([0, 0, 0, 0])
		}
	}

	const _Sprite_Actor_updateFrame = Sprite_Actor.prototype.updateFrame
	Sprite_Actor.prototype.updateFrame = function() {
		if (this._actor.isDvLyonMonster()) {
			const bitmap = this._mainSprite.bitmap
			this._mainSprite.setFrame(0, 0, bitmap.width, bitmap.height)
		} else {
			_Sprite_Actor_updateFrame.call(this)
		}
	}

	//=============================================================================
	// Windows
	//=============================================================================

	/* Window_Base */

	const _Window_Base_drawActorLevel = Window_Base.prototype.drawActorLevel
	Window_Base.prototype.drawActorLevel = function(actor, x, y) {
		if (!actor.isDvLyonMonster()) {
			_Window_Base_drawActorLevel.call(this, actor, x, y)
		}
	}

	/* Window_BattleStatus */

	// With more than four members, two columns fit all of them. There is no
	// space for TP there.
	Window_BattleStatus.prototype.isDvLyonCompact = function() {
		return this.maxItems() > this.numVisibleRows()
	}

	const _Window_BattleStatus_maxCols = Window_BattleStatus.prototype.maxCols
	Window_BattleStatus.prototype.maxCols = function() {
		return this.isDvLyonCompact() ? 2 : _Window_BattleStatus_maxCols.call(this)
	}

	const _Window_BattleStatus_drawItem = Window_BattleStatus.prototype.drawItem
	Window_BattleStatus.prototype.drawItem = function(index) {
		if (this.isDvLyonCompact()) {
			this.drawDvLyonCompactItem($gameParty.battleMembers()[index], this.itemRectForText(index))
		} else {
			_Window_BattleStatus_drawItem.call(this, index)
		}
	}

	Window_BattleStatus.prototype.drawDvLyonCompactItem = function(actor, rect) {
		const hpWidth = 88
		const mpWidth = 68
		const mpX = rect.x + rect.width - mpWidth
		const hpX = mpX - hpWidth - 6
		const iconWidth = actor.allIcons().length > 0 ? Window_Base._iconWidth : 0
		this.drawActorName(actor, rect.x, rect.y, hpX - rect.x - iconWidth - 6)
		this.drawActorIcons(actor, hpX - iconWidth - 4, rect.y, iconWidth)
		this.drawActorHp(actor, hpX, rect.y, hpWidth)
		this.drawActorMp(actor, mpX, rect.y, mpWidth)
	}

	/* Window_SkillType */

	const _Window_SkillType_makeCommandList = Window_SkillType.prototype.makeCommandList
	Window_SkillType.prototype.makeCommandList = function() {
		_Window_SkillType_makeCommandList.call(this)
		nameDvLyonSkillCommand(this._list)
	}

	// Enemy skills often have no type, and so no name for the command
	function nameDvLyonSkillCommand(list) {
		const command = list.find(function(item) {
			return item.symbol === 'skill' && item.ext === 0
		})
		if (command && !command.name) {
			command.name = TextManager.skill
		}
	}

	/* Window_ActorCommand */

	const _Window_ActorCommand_addSkillCommands = Window_ActorCommand.prototype.addSkillCommands
	Window_ActorCommand.prototype.addSkillCommands = function() {
		_Window_ActorCommand_addSkillCommands.call(this)
		nameDvLyonSkillCommand(this._list)
		if (!this._actor.isDvLyonMonster()) {
			this.addDvLyonTameCommand()
		}
	}

	Window_ActorCommand.prototype.addDvLyonTameCommand = function() {
		const enabled = $gameParty.hasRoomForMonster() && $gameTroop.members().some(function(enemy) {
			return enemy.canBeTamed()
		})
		this.addCommand(DvLyon.MonsterBoxCore.CommandName, 'dvLyonTame', enabled)
	}

	/* Window_BattleEnemy */

	Window_BattleEnemy.prototype.isDvLyonEnemyEnabled = function(index) {
		const action = BattleManager.inputtingAction()
		const enemy = this._enemies[index]
		return !enemy || !action || !action.isDvLyonTame() || enemy.canBeTamed()
	}

	const _Window_BattleEnemy_isCurrentItemEnabled = Window_BattleEnemy.prototype.isCurrentItemEnabled
	Window_BattleEnemy.prototype.isCurrentItemEnabled = function() {
		return _Window_BattleEnemy_isCurrentItemEnabled.call(this) && this.isDvLyonEnemyEnabled(this.index())
	}

	const _Window_BattleEnemy_drawItem = Window_BattleEnemy.prototype.drawItem
	Window_BattleEnemy.prototype.drawItem = function(index) {
		this.changePaintOpacity(this.isDvLyonEnemyEnabled(index))
		_Window_BattleEnemy_drawItem.call(this, index)
		this.changePaintOpacity(true)
	}

	/* Window_BattleLog */

	const _Window_BattleLog_showAttackAnimation = Window_BattleLog.prototype.showAttackAnimation
	Window_BattleLog.prototype.showAttackAnimation = function(subject, targets) {
		if (subject.isDvLyonMonster()) {
			this.showEnemyAttackAnimation(subject, targets)
		} else {
			_Window_BattleLog_showAttackAnimation.call(this, subject, targets)
		}
	}

	const _Window_BattleLog_displayActionResults = Window_BattleLog.prototype.displayActionResults
	Window_BattleLog.prototype.displayActionResults = function(subject, target) {
		_Window_BattleLog_displayActionResults.call(this, subject, target)
		if (target.result().dvLyonTameText) {
			this.push('addText', target.result().dvLyonTameText)
			this.push('wait')
			this.push('wait')
			this.push('clear')
		}
	}

})()

//=============================================================================
// Plugin End
//=============================================================================

} else {
	const text = 'DvLyon_MonsterBoxCore requires DvLyon_Core at the latest version to run.'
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
		if (body && body.monsterBoxCore && (body.monsterBoxCore.version > DvLyon.MonsterBoxCore.version)) {
			const text = 'An updated version of DvLyon_MonsterBoxCore is available at https://dvlyon.com/rmmv/plugins/monsterBoxCore'
			console.info(text)
		}
	})
	.catch(function() {
		// The player may be offline. The check is optional, so ignore it.
	})
}

versionChecker()
