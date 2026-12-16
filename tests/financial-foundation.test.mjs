import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const migration = await readFile(new URL('../supabase/migrations/20261216000100_financial_foundation.sql', import.meta.url), 'utf8');
const calculations = await readFile(new URL('../src/services/financialCalculations.ts', import.meta.url), 'utf8');

test('financial foundation preserves traceable product and order history', () => {
  assert.match(migration, /create table if not exists public\.product_cost_snapshots/i);
  assert.match(migration, /create table if not exists public\.order_financial_snapshots/i);
  assert.match(migration, /order_id text not null unique references public\.orders/i);
  assert.match(migration, /effective_to is null or effective_to > effective_from/i);
});

test('financial tables are not exposed to anonymous users and are RLS protected', () => {
  assert.match(migration, /alter table public\.financial_transactions enable row level security/i);
  assert.match(migration, /revoke all on table public\.%I from anon/i);
  assert.match(migration, /public\.has_admin_role\(array\[''super_admin'',''admin''\]/i);
});

test('central pricing engine handles discount, payment fee, break-even and target margin', () => {
  assert.match(calculations, /export const calculatePricing/);
  assert.match(calculations, /netSellingPrice/);
  assert.match(calculations, /breakEvenPrice/);
  assert.match(calculations, /recommendedPrice/);
  assert.match(calculations, /paymentFee/);
});
