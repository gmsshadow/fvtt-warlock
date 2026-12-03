import {
    htmlField, legacyPerGameSkills, numberField, resourceField, stringField, wrapValue,
} from "./fields.mjs";

const fields = foundry.data.fields;

/* -------------------------------------------------------------------------- */
/* Shared parts                                                               */
/* -------------------------------------------------------------------------- */

/** Base for all actor data. */
class WarlockActorData extends foundry.abstract.TypeDataModel {
    /**
     * Fields older versions kept at the top level of system data
     * (description, stamina, actions per round), moved into their current
     * places as the data loads.
     *
     * @override
     */
    static migrateData(source) {
        if (typeof source.description === "string") {
            source.biography ??= {};
            source.biography.description ||= source.description;
            delete source.description;
        }
        for (const path of ["resources.stamina", "resources.luck", "resources.actionsPerRound", "structure"]) {
            wrapValue(source, path, true);
        }
        for (const path of ["resources.reputation", "resources.pluck", "resources.wealth"]) {
            wrapValue(source, path);
        }
        return super.migrateData(source);
    }
}

/* -------------------------------------------------------------------------- */
/* Character                                                                  */
/* -------------------------------------------------------------------------- */

export class CharacterData extends WarlockActorData {
    /** @override */
    static defineSchema() {
        return {
            biography: new fields.SchemaField({
                description: htmlField(),
                community: stringField(),
                notes: htmlField(),
                traits: stringField(),
                talent: new fields.SchemaField({
                    name: stringField(),
                    description: htmlField(),
                }),
                passions: new fields.SchemaField({
                    description: stringField(),
                }),
                ancestry: stringField(),
                allergy: stringField(),
            }),
            resources: new fields.SchemaField({
                actionsPerRound: resourceField(1),
                stamina: resourceField(14),
                luck: resourceField(8),
                advances: numberField(0),
                reputation: new fields.SchemaField({
                    value: numberField(0),
                    description: stringField(),
                }),
                pluck: new fields.SchemaField({ value: numberField(0) }),
                wealth: new fields.SchemaField({ value: numberField(0) }),
            }),
            // Skill name -> level. Filled with the active game's skills when
            // the character is created.
            adventuringSkills: new fields.TypedObjectField(numberField(4)),
            gear: new fields.SchemaField({
                money: new fields.SchemaField({
                    gold: numberField(0),
                    silver: numberField(0),
                    pennies: numberField(0),
                }),
            }),
        };
    }

    /** @override */
    static migrateData(source) {
        const skills = legacyPerGameSkills(source.adventuringSkills);
        if (skills) source.adventuringSkills = { ...skills };
        return super.migrateData(source);
    }
}

/* -------------------------------------------------------------------------- */
/* Monster                                                                    */
/* -------------------------------------------------------------------------- */

export class MonsterData extends WarlockActorData {
    /** @override */
    static defineSchema() {
        return {
            biography: new fields.SchemaField({
                description: htmlField(),
            }),
            resources: new fields.SchemaField({
                actionsPerRound: resourceField(1),
                stamina: resourceField(0),
            }),
            type: stringField(),
            weaponSkill: numberField(0),
            // A monster has a single adventuring skill level.
            adventuringSkills: numberField(0),
        };
    }

    /** @override */
    static migrateData(source) {
        // Before 2.0.0 stamina and actions per round sat at the top level.
        if (source.stamina && (typeof source.stamina === "object")) {
            source.resources ??= {};
            source.resources.stamina ??= { ...source.stamina };
            delete source.stamina;
        }
        if ((source.actionsPerRound !== undefined) && (typeof source.actionsPerRound !== "object")) {
            source.resources ??= {};
            source.resources.actionsPerRound ??= {
                value: source.actionsPerRound,
                max: source.actionsPerRound,
            };
            delete source.actionsPerRound;
        }
        return super.migrateData(source);
    }
}

/* -------------------------------------------------------------------------- */
/* Vehicle                                                                    */
/* -------------------------------------------------------------------------- */

export class VehicleData extends WarlockActorData {
    /** @override */
    static defineSchema() {
        return {
            biography: new fields.SchemaField({
                description: htmlField(),
                notes: htmlField(),
            }),
            capabilities: new fields.SchemaField({
                manoeuvrability: numberField(0),
                shipGun: numberField(0),
                antiPersonnelGun: numberField(0),
                scanners: numberField(0),
                astronav: numberField(0),
            }),
            structure: resourceField(0),
        };
    }
}
