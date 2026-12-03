/**
 * Field helpers shared by the system data models.
 *
 * The data models replace template.json (deprecated in Foundry v14, removed
 * in v16). Worlds built on template.json had no type checks, so old data can
 * hold numbers stored as text ("14") or rubbish from earlier versions. The
 * helpers below accept that data rather than failing validation, so no
 * existing actor or item becomes unreadable after the upgrade.
 */

const fields = foundry.data.fields;

/**
 * A number field that turns anything it can't read as a number back into
 * its default, rather than failing validation.
 */
export class LenientNumberField extends fields.NumberField {
    /** @override */
    _cast(value) {
        const number = Number(value);
        if (Number.isFinite(number)) return number;
        const initial = this.initial;
        return (typeof initial === "function") ? initial() : initial;
    }
}

/**
 * A number, defaulting to `initial`. Fractions are allowed (cyberware points,
 * program costs).
 *
 * @param {number} initial
 */
export function numberField(initial = 0) {
    return new LenientNumberField({ required: true, nullable: false, integer: false, initial });
}

/** A plain text field. */
export function stringField(initial = "") {
    return new fields.StringField({ required: true, nullable: false, blank: true, initial });
}

/** A rich-text field edited with ProseMirror. */
export function htmlField() {
    return new fields.HTMLField({ required: true, nullable: false, blank: true, initial: "" });
}

/** A true/false field. */
export function booleanField(initial = false) {
    return new fields.BooleanField({ required: true, nullable: false, initial });
}

/** `{ value }`: the shape the templates use for dropdowns. */
export function valueField(initial = "") {
    return new fields.SchemaField({ value: stringField(initial) });
}

/** `{ value, max }` for stamina, ammo, structure and the like. */
export function resourceField(value = 0, max = value) {
    return new fields.SchemaField({ value: numberField(value), max: numberField(max) });
}

/** A list of strings. */
export function stringListField() {
    return new fields.ArrayField(new fields.StringField({ blank: true }), { required: true, initial: [] });
}

/**
 * Skill data written for every game at once before 2.0.0
 * (`{ warlock: {...}, warpstar: {...}, wetwired: {...} }`). Returns the set
 * for the active game, or null if the skills are already flat.
 *
 * @param {object} skills
 * @returns {object|null}
 */
export function legacyPerGameSkills(skills) {
    if (!skills || (typeof skills !== "object")) return null;
    const games = ["warlock", "warpstar", "wetwired"];
    const nested = games.filter((g) => skills[g] && (typeof skills[g] === "object"));
    if (nested.length < 2) return null;

    let active;
    try {
        active = game.settings.get("warlock", "activeSystem");
    } catch {
        active = undefined;
    }
    return skills[active] ?? skills[nested[0]];
}

/**
 * Before migrateData: turns a bare value at `path` into `{ value }`, or
 * `{ value, max }` when `withMax` is set, the shapes the schema expects.
 *
 * @param {object} source
 * @param {string} path Dot path, e.g. "damage.type"
 * @param {boolean} [withMax]
 */
export function wrapValue(source, path, withMax = false) {
    const keys = path.split(".");
    const last = keys.pop();
    let parent = source;
    for (const key of keys) {
        if (!parent?.[key] || (typeof parent[key] !== "object")) return;
        parent = parent[key];
    }
    const value = parent[last];
    if ((value === undefined) || (value === null) || (typeof value === "object")) return;
    parent[last] = withMax ? { value, max: value } : { value };
}
