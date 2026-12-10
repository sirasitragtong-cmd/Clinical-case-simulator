import initializeSQL from './vendor/sql-asm.mjs';

// Runs in the assessment Worker's dedicated browser thread. IndexedDB owns
// snapshot persistence; the bridge obtains its cross-tab lock before calling us.
let sqlLibrary;

function bindValue(value) {
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  if (value === null || typeof value === 'string' || typeof value === 'number' || value instanceof Uint8Array) return value;
  throw new TypeError('Unsupported database value');
}

export async function openDatabase(bytes, schemaSql) {
  const SQL = await (sqlLibrary ||= initializeSQL());
  const snapshot = bytes == null ? null : new Uint8Array(bytes);
  const connection = snapshot?.byteLength ? new SQL.Database(snapshot) : new SQL.Database();
  try {
    connection.run('PRAGMA foreign_keys=ON');
    if (!snapshot?.byteLength) {
      if (typeof schemaSql !== 'string' || !schemaSql.trim()) throw new Error('Missing MCS database schema');
      connection.run('BEGIN IMMEDIATE');
      connection.exec(schemaSql);
      connection.run('COMMIT');
    }
  } catch (error) {
    connection.close();
    throw error;
  }

  class Statement {
    constructor(sql, values = []) {
      this.sql = sql;
      this.values = values;
    }
    bind(...values) { return new Statement(this.sql, values.map(bindValue)); }
    execute(readRows, firstOnly = false) {
      const statement = connection.prepare(this.sql);
      const rows = [];
      try {
        statement.bind(this.values);
        while (statement.step()) {
          if (readRows) rows.push(statement.getAsObject());
          if (firstOnly) break;
        }
      } finally { statement.free(); }
      return { success: true, results: rows, meta: { changes: connection.getRowsModified() } };
    }
    first(column) {
      const row = this.execute(true, true).results[0];
      if (!row) return null;
      return column === undefined ? row : row[column];
    }
    all() { return this.execute(true); }
    run() { return this.execute(false); }
  }

  const db = {
    prepare(sql) { return new Statement(sql); },
    exec(sql) { return connection.exec(sql); },
    batch(statements) {
      connection.run('BEGIN IMMEDIATE');
      try {
        const results = statements.map(statement => statement.execute(true));
        connection.run('COMMIT');
        return results;
      } catch (error) {
        connection.run('ROLLBACK');
        throw error;
      }
    }
  };

  return {
    db,
    exportBytes() {
      // sql.js resets connection-local PRAGMAs when exporting a database.
      const archive = connection.export();
      connection.run('PRAGMA foreign_keys=ON');
      return archive;
    },
    close() { connection.close(); }
  };
}
