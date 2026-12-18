import { eq } from 'drizzle-orm';
import type { Database } from './client';
import { platformStaff } from './schema';
import { hashPassword } from './security';

/**
 * Creates a DINOLABS support account for /support (RF-A10), or gives the one with that email a
 * new password and turns it on again. Shared by `staff:add` and by the deployment's break-glass
 * account (`support:bootstrap`, DEC-061). Nothing here prints or keeps the password.
 */
export async function upsertSupportStaff(
  db: Database,
  input: { email: string; password: string; displayName?: string },
): Promise<'created' | 'updated'> {
  const email = input.email.trim().toLowerCase();
  const passwordHash = await hashPassword(input.password);
  const [existing] = await db
    .select({ id: platformStaff.id })
    .from(platformStaff)
    .where(eq(platformStaff.email, email));
  if (existing) {
    await db
      .update(platformStaff)
      .set({
        passwordHash,
        isActive: true,
        ...(input.displayName ? { displayName: input.displayName } : {}),
      })
      .where(eq(platformStaff.id, existing.id));
    return 'updated';
  }
  await db
    .insert(platformStaff)
    .values({ email, displayName: input.displayName ?? email, passwordHash });
  return 'created';
}
