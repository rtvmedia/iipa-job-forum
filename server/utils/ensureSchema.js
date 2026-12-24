// sequelize.sync() creates missing TABLES but never adds new COLUMNS to existing ones. This runs at
// startup and adds any column that a model defines but the database lacks (it only ever ADDS —
// nothing is altered or dropped), so deploying new model fields can no longer break a live database.

// One-off data fix-ups that must happen exactly when a column is first created.
const AFTER_ADD = {
  // Accounts that already exist must not be locked out by the new email-verification rule.
  'users.emailVerified': async (sequelize) => { await sequelize.query('UPDATE users SET emailVerified = 1'); },
  // Seed the public contact email once; the admin can change or clear it afterwards.
  'site_settings.contactEmail': async (sequelize) => {
    await sequelize.query("UPDATE site_settings SET contactEmail = 'info@iipajobs.co.in' WHERE contactEmail IS NULL");
  },
};

async function ensureSchema(sequelize) {
  const qi = sequelize.getQueryInterface();
  const added = [];
  for (const model of Object.values(sequelize.models)) {
    const table = model.getTableName();
    const existing = await qi.describeTable(table);
    for (const [name, attr] of Object.entries(model.rawAttributes)) {
      if (existing[name] || attr.field && existing[attr.field]) continue;
      await qi.addColumn(table, name, attr);
      added.push(`${table}.${name}`);
      if (AFTER_ADD[`${table}.${name}`]) await AFTER_ADD[`${table}.${name}`](sequelize);
    }
  }
  if (added.length) console.log('Schema: added columns ->', added.join(', '));
  else console.log('Schema: up to date.');

  await ensureUniqueIndexes(sequelize, qi);
  return added;
}

// Adds any unique index a model defines but the live table lacks. Only ever adds — never
// drops or alters an existing index, and never touches row data. sequelize.sync() does not
// add indexes to tables that already exist, so this is the same kind of self-migration as
// the column-adding loop above. If duplicate rows already exist (e.g. applications created
// before this constraint existed), the database will reject the index and this logs the
// failure rather than silently deleting anything — that cleanup is a deliberate, one-off
// admin/DB action, not something this startup routine should do unattended.
async function ensureUniqueIndexes(sequelize, qi) {
  for (const model of Object.values(sequelize.models)) {
    const table = model.getTableName();
    const modelIndexes = model.options.indexes || [];
    if (!modelIndexes.length) continue;

    let existingIndexes;
    try { existingIndexes = await qi.showIndex(table); } catch { continue; }

    for (const idx of modelIndexes) {
      if (!idx.unique || !idx.fields?.length) continue;
      const covered = existingIndexes.some(i => {
        const cols = existingIndexes.filter(x => x.name === i.name).map(x => x.attribute || x.field);
        return cols.length === idx.fields.length && idx.fields.every(f => cols.includes(f));
      });
      if (covered) continue;

      try {
        await qi.addIndex(table, idx.fields, { unique: true });
        console.log(`Schema: added unique index on ${table}(${idx.fields.join(', ')})`);
      } catch (err) {
        console.error(`Schema: could not add unique index on ${table}(${idx.fields.join(', ')}) — likely duplicate rows already exist and need manual cleanup:`, err.message);
      }
    }
  }
}

module.exports = ensureSchema;
