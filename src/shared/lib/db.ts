import Dexie, { type Table } from 'dexie'

/** The browser's own storage. Nothing leaves the player's machine. */
class Database extends Dexie {
  saves!: Table<{ id: string; data: unknown }, string>
  photos!: Table<unknown, string>

  constructor() {
    super('vietroam')
    this.version(1).stores({ saves: 'id', photos: 'id' })
  }
}

export const db = new Database()
