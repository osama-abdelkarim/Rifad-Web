import fs from 'node:fs/promises';
import path from 'node:path';
import ExcelJS from 'exceljs';
import { createClient } from '@supabase/supabase-js';

function cellText(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'object') {
    if ('text' in value && typeof value.text === 'string') return value.text;
    if ('result' in value && value.result !== undefined) return String(value.result);
    return '';
  }
  return String(value);
}

function cellNumber(value, label) {
  const text = cellText(value).trim();
  if (!text) throw new Error(`Missing numeric value in ${label}`);
  const parsed = typeof value === 'number' ? value : Number(text);
  if (!Number.isFinite(parsed)) throw new Error(`Invalid numeric value in ${label}`);
  return parsed;
}

function cellDate(value, label) {
  const date = value instanceof Date ? value : new Date(cellText(value));
  if (Number.isNaN(date.getTime())) throw new Error(`Invalid date value in ${label}`);
  return date.toISOString();
}

function dataRows(sheet) {
  if (!sheet) return [];
  const rows = [];
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber > 1) rows.push(row);
  });
  return rows;
}

async function upsertRows(supabase, table, rows, onConflict) {
  for (let start = 0; start < rows.length; start += 500) {
    const batch = rows.slice(start, start + 500);
    const { error } = await supabase.from(table).upsert(batch, { onConflict });
    if (error) throw error;
  }
}

async function main() {
  const file = path.resolve(
    process.env.EXCEL_IMPORT_PATH ??
      path.join(process.cwd(), 'apps', 'web', 'data', 'rifad-db.xlsx'),
  );
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before importing.');
  }
  await fs.access(file);

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(file);

  const users = dataRows(workbook.getWorksheet('Users'))
    .map((row) => ({
      id: cellText(row.getCell(1).value),
      full_name: cellText(row.getCell(2).value),
      email: cellText(row.getCell(3).value).trim().toLowerCase(),
      password_hash: cellText(row.getCell(4).value),
      created_at: cellDate(row.getCell(5).value, 'Users.createdAt'),
    }))
    .filter((user) => user.id);

  const orders = dataRows(workbook.getWorksheet('Orders'))
    .map((row) => ({
      id: cellText(row.getCell(1).value),
      created_at: cellDate(row.getCell(2).value, 'Orders.createdAt'),
      user_id: cellText(row.getCell(3).value),
      customer_name: cellText(row.getCell(4).value),
      email: cellText(row.getCell(5).value).trim().toLowerCase(),
      phone: cellText(row.getCell(6).value),
      city: cellText(row.getCell(7).value),
      address: cellText(row.getCell(8).value),
      payment: cellText(row.getCell(9).value),
      subtotal: cellNumber(row.getCell(10).value, 'Orders.subtotal'),
      shipping: cellNumber(row.getCell(11).value, 'Orders.shipping'),
      total: cellNumber(row.getCell(12).value, 'Orders.total'),
    }))
    .filter((order) => order.id);

  const items = dataRows(workbook.getWorksheet('OrderItems'))
    .map((row) => ({
      order_id: cellText(row.getCell(1).value),
      slug: cellText(row.getCell(2).value),
      name_ar: cellText(row.getCell(3).value),
      name_en: cellText(row.getCell(4).value),
      unit_price: cellNumber(row.getCell(5).value, 'OrderItems.unitPrice'),
      quantity: cellNumber(row.getCell(6).value, 'OrderItems.quantity'),
      line_total: cellNumber(row.getCell(7).value, 'OrderItems.lineTotal'),
    }))
    .filter((item) => item.order_id && item.slug);

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  await upsertRows(supabase, 'store_users', users, 'id');
  await upsertRows(supabase, 'store_orders', orders, 'id');
  await upsertRows(supabase, 'store_order_items', items, 'order_id,slug');

  console.log(
    `Imported ${users.length} users, ${orders.length} orders, and ${items.length} order items.`,
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : 'Excel import failed.');
  process.exitCode = 1;
});
