import { setupTestDatabase } from '@pos/db/testing';

/** A fresh database for the pictures; the restaurant of the guide is created on the screens. */
export default async function globalSetup() {
  await setupTestDatabase();
}
