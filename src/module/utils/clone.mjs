/**
 * A copy of a document's system data for sheet templates to read and change
 * freely.
 *
 * `toObject(false)` returns only schema fields, so values the documents add
 * while preparing (dropdown `choices`, a career's etiquette list) are copied
 * across as well. The copy is plain data: nothing written to it reaches the
 * live document.
 *
 * @param {foundry.abstract.DataModel|object} system
 * @returns {object}
 */
export function cloneSystemData(system) {
    if (!(system instanceof foundry.abstract.DataModel)) {
        return foundry.utils.deepClone(system ?? {});
    }
    const data = system.toObject(false);
    copyPrepared(system, data);
    return data;
}

const isPlainObject = (value) => (value !== null)
    && (typeof value === "object")
    && (Object.getPrototypeOf(value) === Object.prototype);

/** Copies keys from `live` that `copy` lacks, descending into plain objects. */
function copyPrepared(live, copy) {
    for (const key of Object.keys(live)) {
        if ((key === "parent") || key.startsWith("_")) continue;
        const value = live[key];
        if (!(key in copy)) {
            copy[key] = (isPlainObject(value) || Array.isArray(value)) ? foundry.utils.deepClone(value) : value;
        } else if (isPlainObject(value) && isPlainObject(copy[key])) {
            copyPrepared(value, copy[key]);
        }
    }
}
