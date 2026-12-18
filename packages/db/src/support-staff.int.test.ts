import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createDb, type Database } from './client';
import { platformStaff } from './schema';
import { verifyPassword } from './security';
import { upsertSupportStaff } from './support-staff';
import { testDatabaseUrl } from './testing';

/** Support accounts from `staff:add` and the break-glass `support:bootstrap` (DEC-061). */
let db: Database;
let close: () => Promise<void>;

beforeAll(() => {
  const connection = createDb(testDatabaseUrl(), { connectionLimit: 2 });
  db = connection.db;
  close = () => connection.pool.end();
});

afterAll(async () => {
  await close();
});

const staffByEmail = async (email: string) => {
  const [row] = await db.select().from(platformStaff).where(eq(platformStaff.email, email));
  return row;
};

describe('upsertSupportStaff', () => {
  const email = 'break-glass@dinolabs.test';

  it('creates an active account with the email in lower case and only a hash of the password', async () => {
    const result = await upsertSupportStaff(db, {
      email: '  Break-Glass@DinoLabs.test ',
      password: 'first-password-123',
      displayName: 'Break Glass',
    });
    expect(result).toBe('created');
    const staff = await staffByEmail(email);
    expect(staff?.isActive).toBe(true);
    expect(staff?.displayName).toBe('Break Glass');
    expect(staff?.passwordHash).not.toContain('first-password-123');
    expect(await verifyPassword(staff!.passwordHash, 'first-password-123')).toBe(true);
  });

  it('gives an existing account a new password, turns it on again and keeps its name', async () => {
    await db.update(platformStaff).set({ isActive: false }).where(eq(platformStaff.email, email));
    const result = await upsertSupportStaff(db, { email, password: 'second-password-456' });
    expect(result).toBe('updated');
    const staff = await staffByEmail(email);
    expect(staff?.isActive).toBe(true);
    expect(staff?.displayName).toBe('Break Glass');
    expect(await verifyPassword(staff!.passwordHash, 'second-password-456')).toBe(true);
    expect(await verifyPassword(staff!.passwordHash, 'first-password-123')).toBe(false);
  });
});
