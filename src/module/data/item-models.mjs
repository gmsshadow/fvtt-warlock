import {
    booleanField, htmlField, legacyPerGameSkills, numberField, resourceField,
    stringField, stringListField, valueField, wrapValue,
} from "./fields.mjs";

const fields = foundry.data.fields;

/* -------------------------------------------------------------------------- */
/* Shared parts                                                               */
/* -------------------------------------------------------------------------- */

/** Base for all item data: every item has a description. */
class WarlockItemData extends foundry.abstract.TypeDataModel {
    /** @override */
    static defineSchema() {
        return { description: htmlField() };
    }

    /**
     * Dropdowns are stored as `{ value }`. Turn any stored as a bare string
     * by older versions into that shape, so the data stays valid.
     *
     * @override
     */
    static migrateData(source) {
        for (const path of ["type", "test", "skill", "damage.type", "etiquette", "category", "programType"]) {
            wrapValue(source, path);
        }
        wrapValue(source, "ammo", true);
        return super.migrateData(source);
    }
}

/** Items with a price in Wetwired resources. */
class ResourceCostItemData extends WarlockItemData {
    /** @override */
    static defineSchema() {
        return { ...super.defineSchema(), resourceCost: numberField(0) };
    }
}

/** Spells and glyphs. */
class StaminaCostItemData extends WarlockItemData {
    /** @override */
    static defineSchema() {
        return { ...super.defineSchema(), staminaCost: numberField(0) };
    }
}

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export class AbilityData extends WarlockItemData {}

export class SpellData extends StaminaCostItemData {}

export class GlyphData extends StaminaCostItemData {
    /** @override */
    static defineSchema() {
        return { ...super.defineSchema(), test: valueField("Basic") };
    }
}

export class ArmourData extends ResourceCostItemData {
    /** @override */
    static defineSchema() {
        return {
            ...super.defineSchema(),
            isEquipped: booleanField(false),
            type: valueField(""),
            reductionRoll: stringField(),
            layers: stringField(),
            penalty: numberField(0),
            conceal: stringField(),
            stopsConcussive: booleanField(false),
        };
    }
}

export class CareerData extends WarlockItemData {
    /** @override */
    static defineSchema() {
        return {
            ...super.defineSchema(),
            isActive: booleanField(false),
            currentLevel: numberField(0),
            // Skill name -> whether it's a career skill and its maximum.
            // Filled with the active game's skills when the career is created.
            adventuringSkills: new fields.TypedObjectField(new fields.SchemaField({
                isCareerSkill: booleanField(false),
                maximumLevel: numberField(0),
            })),
            // Wetwired p27: the main etiquette, extras the career also grants,
            // and, for a career that offers a choice, the etiquettes to pick from.
            etiquette: new fields.SchemaField({
                value: stringField(),
                additional: stringListField(),
                options: stringListField(),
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

export class EquipmentData extends ResourceCostItemData {
    /** @override */
    static defineSchema() {
        return { ...super.defineSchema(), quantity: numberField(1) };
    }
}

export class WeaponData extends ResourceCostItemData {
    /** @override */
    static defineSchema() {
        return {
            ...super.defineSchema(),
            isEquipped: booleanField(false),
            type: valueField(""),
            damage: new fields.SchemaField({
                roll: stringField(),
                type: valueField(""),
            }),
            skill: valueField("—"),
            ammo: resourceField(0),
            modes: stringField(),
            conceal: stringField(),
        };
    }

    /** @override */
    static migrateData(source) {
        // Wrap bare strings first, then rename: Warpstar! "Heavy" weapons
        // became "Large" in 2.0.0.
        const data = super.migrateData(source);
        if (data.type?.value === "Heavy") data.type.value = "Large";
        return data;
    }
}

export class ContactData extends WarlockItemData {
    /** @override */
    static defineSchema() {
        return {
            ...super.defineSchema(),
            etiquette: valueField("Street"),
            role: stringField(),
        };
    }
}

export class CyberdeckData extends ResourceCostItemData {
    /** @override */
    static defineSchema() {
        return { ...super.defineSchema(), quality: numberField(1) };
    }
}

export class CyberwareData extends ResourceCostItemData {
    /** @override */
    static defineSchema() {
        return {
            ...super.defineSchema(),
            category: valueField("Bodyware"),
            points: numberField(0),
            isInstalled: booleanField(true),
        };
    }
}

export class ProgramData extends ResourceCostItemData {
    /** @override */
    static defineSchema() {
        return {
            ...super.defineSchema(),
            programType: valueField("Attack"),
            rating: numberField(1),
        };
    }
}
