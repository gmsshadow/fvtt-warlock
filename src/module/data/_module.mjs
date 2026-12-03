/**
 * System data models, registered in place of template.json.
 */
import { CharacterData, MonsterData, VehicleData } from "./actor-models.mjs";
import {
    AbilityData, ArmourData, CareerData, ContactData, CyberdeckData,
    CyberwareData, EquipmentData, GlyphData, ProgramData, SpellData, WeaponData,
} from "./item-models.mjs";

export const actorDataModels = {
    Character: CharacterData,
    Monster: MonsterData,
    Vehicle: VehicleData,
};

export const itemDataModels = {
    Ability: AbilityData,
    Armour: ArmourData,
    Career: CareerData,
    Contact: ContactData,
    Cyberdeck: CyberdeckData,
    Cyberware: CyberwareData,
    Equipment: EquipmentData,
    Glyph: GlyphData,
    Program: ProgramData,
    Spell: SpellData,
    Weapon: WeaponData,
};

/** Called from the init hook. */
export function registerDataModels() {
    Object.assign(CONFIG.Actor.dataModels, actorDataModels);
    Object.assign(CONFIG.Item.dataModels, itemDataModels);
}
