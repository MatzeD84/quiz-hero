/** Short-lived page cache; shared by all media tabs, never localStorage. */
export function createCatalogCache(fetchCatalog, { now = () => Date.now(), ttl = 60000 } = {}) {
    const entries = new Map();
    const clear = () => entries.clear();
    const get = action => {
        const previous = entries.get(action);
        if (previous && (previous.pending || now() < previous.expires)) return previous.promise;
        const entry = { pending: true, expires: 0 };
        entry.promise = Promise.resolve().then(() => fetchCatalog(action)).then(result => {
            entry.pending = false;
            entry.expires = now() + ttl;
            if (!result.ok && entries.get(action) === entry) entries.delete(action);
            return result;
        }, error => {
            if (entries.get(action) === entry) entries.delete(action);
            throw error;
        });
        entries.set(action, entry);
        return entry.promise;
    };
    return { get, clear };
}
