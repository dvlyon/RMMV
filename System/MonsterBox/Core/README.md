# DvLyon Monster Box Core

## DvLyon - RMMV

### Description

DvLyon_MonsterBoxCore adds a Tame command to battles. Pick an enemy, and it leaves the troop and joins your party.

Monsters keep the stats, traits, skills and images that their enemy has in the database. They don't gain experience, levels or stats, and they can't equip anything.

### License

This plugin is distributed under the following license:

	This Source Code Form is subject to the terms of the Mozilla Public
	License, v. 2.0. If a copy of the MPL was not distributed with this
	file, You can obtain one at http://mozilla.org/MPL/2.0/.

[Mozilla Public License Version 2.0](http://mozilla.org/MPL/2.0/ "Mozilla Public License Version 2.0")

### Requirements

#### [DvLyon Core](https://dvlyon.com/rmmv/plugins/core)

### Usage

Simply install, activate and configure parameters. If you use DvLyon_UniqueEquips, place this plugin below it.

* Actors can tame. Monsters can't.
* A tamed enemy joins right away with the HP and MP it has left. It gives no experience, gold or items.
* The command is disabled when the party is full or no enemy can be tamed.
* With more than four members, the battle status window uses two columns and doesn't show TP.
* In side view, monsters larger than 96 pixels are scaled down to fit next to the actors.
* Monsters have no walking sprite, so they don't show among the followers on the map.

#### Enemy Note Tags

Set how likely an enemy is to be tamed, in percent. 0 makes it untameable, which is useful for bosses:

	<TameRate: 50>

#### Parameters

##### Max Party Size
###### number

Maximum number of party members in battle, from 1 to 8. Taming stops when the party is full.

##### Command Name
###### text

Name of the command in the battle menu.

##### Tame Animation
###### animation

Animation from the database that plays on the enemy when trying to tame it.

##### Tame Rate
###### number

Chance (%) to tame enemies without a TameRate note tag.

##### Success Text
###### text

Battle message when an enemy is tamed. %1 is the enemy's name.

##### Failure Text
###### text

Battle message when taming fails. %1 is the enemy's name.

### Changelog

* 1.0.0 - Jan 2, 2027
  * Release.

### Contributing

If you could credit [DvLyon](https://dvlyon.com) in your games, I'd really appreciate it!

### Contacting

Multiple ways of contacting me are available at [DvLyon](https://dvlyon.com).
