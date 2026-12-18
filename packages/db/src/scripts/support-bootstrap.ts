import { createDb } from '../client';
import { loadRootEnv, requireEnv } from '../env';
import { upsertSupportStaff } from '../support-staff';

/**
 * Break-glass support account (DEC-061), for a deployment whose database nobody can reach by hand,
 * such as Vercel with a sensitive DATABASE_URL. The web build runs it before `next build`:
 *   - without SUPPORT_BOOTSTRAP_EMAIL and SUPPORT_BOOTSTRAP_PASSWORD it does nothing;
 *   - with both, it creates that /support account or gives it this password
 *     (SUPPORT_BOOTSTRAP_NAME, optional, is its display name).
 * The password is chosen by whoever sets the variables and is never printed. Remove the variables
 * once signed in: the account stays.
 */
const MIN_PASSWORD = 12;

loadRootEnv();
const email = process.env.SUPPORT_BOOTSTRAP_EMAIL?.trim().toLowerCase() ?? '';
// Pasted values often carry a trailing newline or space: they are not part of the password.
const password = process.env.SUPPORT_BOOTSTRAP_PASSWORD?.trim() ?? '';
const displayName = process.env.SUPPORT_BOOTSTRAP_NAME?.trim() || undefined;

if (email || password) {
  const fail = (message: string): never => {
    console.error(`✗ support:bootstrap: ${message}. No account was changed.`);
    process.exit(1);
  };
  if (!email.includes('@')) fail('SUPPORT_BOOTSTRAP_EMAIL must be an email address');
  if (password.length < MIN_PASSWORD) {
    fail(`SUPPORT_BOOTSTRAP_PASSWORD needs at least ${MIN_PASSWORD} characters`);
  }

  const { db, pool } = createDb(requireEnv('DATABASE_URL'), { connectionLimit: 1 });
  try {
    const result = await upsertSupportStaff(db, { email, password, displayName });
    console.log(
      `✓ support:bootstrap: support account ${email} ${result}. ` +
        'Sign in at /support, then remove the SUPPORT_BOOTSTRAP_* variables.',
    );
  } finally {
    await pool.end();
  }
}
