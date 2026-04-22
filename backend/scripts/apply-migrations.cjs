const fs = require('node:fs');
const path = require('node:path');
const dotenv = require('dotenv');

dotenv.config({
  path: path.resolve(__dirname, '..', '.env'),
});

process.env.DATABASE_URL = process.env.DATABASE_URL || 'file:./dev.db';

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

function getMigrationStatements(sql) {
  return sql
    .split(';')
    .map((statement) => statement.trim())
    .filter(Boolean);
}

async function main() {
  const migrationsDir = path.resolve(__dirname, '..', 'prisma', 'migrations');

  if (!fs.existsSync(migrationsDir)) {
    console.log('No migrations directory found.');
    return;
  }

  const migrationFolders = fs
    .readdirSync(migrationsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  for (const folder of migrationFolders) {
    const sqlPath = path.join(migrationsDir, folder, 'migration.sql');

    if (!fs.existsSync(sqlPath)) {
      continue;
    }

    const sql = fs.readFileSync(sqlPath, 'utf8');
    const statements = getMigrationStatements(sql);

    for (const statement of statements) {
      await prisma.$executeRawUnsafe(statement);
    }

    console.log(`Applied migration: ${folder}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
