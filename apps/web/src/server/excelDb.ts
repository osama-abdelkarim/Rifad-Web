import fs from 'node:fs/promises';
import path from 'node:path';
import ExcelJS from 'exceljs';

/**
 * قاعدة بيانات بسيطة داخل ملف Excel (.xlsx) على السيرفر.
 * المسار الافتراضي: apps/web/data/rifad-db.xlsx (غيّره بمتغير EXCEL_DB_PATH).
 * ملاحظة: يعمل على سيرفر بقرص دائم (جهازك أو VPS)، وليس على استضافات serverless.
 */
const FILE = process.env.EXCEL_DB_PATH
  ? path.resolve(process.env.EXCEL_DB_PATH)
  : path.join(process.cwd(), 'data', 'rifad-db.xlsx');

const SHEETS = {
  Users: ['id', 'fullName', 'email', 'passwordHash', 'createdAt'],
  Orders: [
    'id',
    'createdAt',
    'userId',
    'customerName',
    'email',
    'phone',
    'city',
    'address',
    'payment',
    'subtotal',
    'shipping',
    'total',
  ],
  OrderItems: ['orderId', 'slug', 'nameAr', 'nameEn', 'unitPrice', 'quantity', 'lineTotal'],
} as const;

type SheetName = keyof typeof SHEETS;

export type UserRecord = {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  createdAt: string;
};

export type OrderRecord = {
  id: string;
  createdAt: string;
  userId: string;
  customerName: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  payment: string;
  subtotal: number;
  shipping: number;
  total: number;
  items: {
    slug: string;
    nameAr: string;
    nameEn: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }[];
};

// طابور يمنع تعارض الكتابة في الملف أثناء الطلبات المتزامنة
let queue: Promise<unknown> = Promise.resolve();

function withLock<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.catch(() => undefined);
  return run;
}

async function openWorkbook() {
  const workbook = new ExcelJS.Workbook();
  let exists = true;
  try {
    await fs.access(FILE);
  } catch {
    exists = false;
  }
  if (exists) await workbook.xlsx.readFile(FILE);

  let changed = !exists;
  for (const [name, columns] of Object.entries(SHEETS)) {
    if (!workbook.getWorksheet(name)) {
      const sheet = workbook.addWorksheet(name);
      sheet.columns = columns.map((key) => ({ header: key, key, width: 22 }));
      sheet.getRow(1).font = { bold: true };
      changed = true;
    }
  }
  if (changed) await saveWorkbook(workbook);
  return workbook;
}

async function saveWorkbook(workbook: ExcelJS.Workbook) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const temp = `${FILE}.tmp`;
  await workbook.xlsx.writeFile(temp);
  await fs.rename(temp, FILE);
}

function text(value: ExcelJS.CellValue | undefined) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'object') {
    if ('text' in value && typeof value.text === 'string') return value.text;
    if ('result' in value && value.result !== undefined) return String(value.result);
    return '';
  }
  return String(value);
}

function sheetOf(workbook: ExcelJS.Workbook, name: SheetName) {
  const sheet = workbook.getWorksheet(name);
  if (!sheet) throw new Error(`Sheet ${name} is missing`);
  return sheet;
}

function readUsers(workbook: ExcelJS.Workbook): UserRecord[] {
  const users: UserRecord[] = [];
  sheetOf(workbook, 'Users').eachRow((row, index) => {
    if (index === 1) return;
    const id = text(row.getCell(1).value);
    if (!id) return;
    users.push({
      id,
      fullName: text(row.getCell(2).value),
      email: text(row.getCell(3).value).toLowerCase(),
      passwordHash: text(row.getCell(4).value),
      createdAt: text(row.getCell(5).value),
    });
  });
  return users;
}

export function findUserByEmail(email: string) {
  return withLock(async () => {
    const wanted = email.trim().toLowerCase();
    return readUsers(await openWorkbook()).find((user) => user.email === wanted) ?? null;
  });
}

export function findUserById(id: string) {
  return withLock(async () => readUsers(await openWorkbook()).find((user) => user.id === id) ?? null);
}

/** يرجع null لو البريد مسجّل من قبل. */
export function createUser(input: { fullName: string; email: string; passwordHash: string }) {
  return withLock(async () => {
    const workbook = await openWorkbook();
    const email = input.email.trim().toLowerCase();
    if (readUsers(workbook).some((user) => user.email === email)) return null;

    const user: UserRecord = {
      id: crypto.randomUUID(),
      fullName: input.fullName,
      email,
      passwordHash: input.passwordHash,
      createdAt: new Date().toISOString(),
    };
    sheetOf(workbook, 'Users').addRow([
      user.id,
      user.fullName,
      user.email,
      user.passwordHash,
      user.createdAt,
    ]);
    await saveWorkbook(workbook);
    return user;
  });
}

export function addOrder(order: OrderRecord) {
  return withLock(async () => {
    const workbook = await openWorkbook();
    sheetOf(workbook, 'Orders').addRow([
      order.id,
      order.createdAt,
      order.userId,
      order.customerName,
      order.email,
      order.phone,
      order.city,
      order.address,
      order.payment,
      order.subtotal,
      order.shipping,
      order.total,
    ]);
    const items = sheetOf(workbook, 'OrderItems');
    for (const item of order.items) {
      items.addRow([
        order.id,
        item.slug,
        item.nameAr,
        item.nameEn,
        item.unitPrice,
        item.quantity,
        item.lineTotal,
      ]);
    }
    await saveWorkbook(workbook);
  });
}
