import { createDb } from '../client';
import { loadRootEnv, requireEnv } from '../env';
import { randomToken } from '../security';
import { upsertSupportStaff } from '../support-staff';

/**
 * Adds a DINOLABS support account for /support (RF-A10), or gives an existing one a new
 * password. The password is printed once; there is no other way to read it.
 *   pnpm --filter @pos/db staff:add ana@dinolabs.dev "Ana Muster"
 */
loadRootEnv();
const [email, displayName] = process.argv.slice(2);
if (!email || !email.includes('@')) {
  console.error('Usage: staff:add <email> ["Display name"]');
  process.exit(1);
}
const normalized = email.trim().toLowerCase();
const password = randomToken(12);

const { db, pool } = createDb(requireEnv('DATABASE_URL'), { connectionLimit: 1 });
try {
  const result = await upsertSupportStaff(db, { email: normalized, password, displayName });
  console.log(
    result === 'updated'
      ? `✓ New password for ${normalized}`
      : `✓ Support account ${normalized} created`,
  );
  console.log(`  Password (shown once): ${password}`);
} finally {
  await pool.end();
}
