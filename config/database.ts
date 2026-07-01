import * as SQLite from 'expo-sqlite';

export const initLocalDb = async () => {
  // 1. I-open ang database file
  const db = await SQLite.openDatabaseAsync('pasture_thoughts.db');
  
  // 2. I-enable ang Foreign Keys
  await db.execAsync('PRAGMA foreign_keys = ON;');
  
  // 3. 🌟 KAUSABAN: Siguroha nga naka-AWAIT kini para mahuman ug create 
  // ang 'users' table sa dili pa ka mag-INSERT sa Register screen!
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      displayName TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      avatarUrl TEXT
    );
    
    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      title TEXT,
      content TEXT,
      imagePath TEXT,
      isSecret INTEGER NOT NULL DEFAULT 0,
      createdAt INTEGER NOT NULL,
      updatedAt INTEGER NOT NULL,
      projectId TEXT,
      FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE,
      FOREIGN KEY (projectId) REFERENCES projects (id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS drawings (
      id TEXT PRIMARY KEY,
      noteId TEXT NOT NULL,
      svgOrBase64 TEXT NOT NULL,
      createdAt INTEGER NOT NULL,
      FOREIGN KEY (noteId) REFERENCES notes (id) ON DELETE CASCADE
    );
  `);
  
  return db;
};