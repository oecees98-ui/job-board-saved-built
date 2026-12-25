// Saved job ids, kept in a JSON file. The calls are synchronous on purpose:
// a read and its write can't be interleaved with another request.
import { readFileSync, renameSync, writeFileSync } from "node:fs";

export function createSavedStore(file) {
  function list() {
    try {
      return JSON.parse(readFileSync(file, "utf8"));
    } catch (err) {
      if (err.code === "ENOENT") return []; // nothing saved yet
      throw err;
    }
  }

  function write(ids) {
    // Write then rename, so a crash can't leave a half-written file.
    const tmp = new URL(`${file.href}.tmp`);
    writeFileSync(tmp, JSON.stringify(ids));
    renameSync(tmp, file);
  }

  return {
    list,
    /** True if the job was newly saved. */
    add(id) {
      const ids = list();
      if (ids.includes(id)) return false;
      write([...ids, id]);
      return true;
    },
    /** True if the job had been saved. */
    remove(id) {
      const ids = list();
      if (!ids.includes(id)) return false;
      write(ids.filter((saved) => saved !== id));
      return true;
    },
  };
}
