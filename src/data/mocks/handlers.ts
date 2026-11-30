import { http, HttpResponse } from 'msw';
import { parseCsvTransactions } from '../lib/csv';
import { convertMoney } from '../../domain/usecases/convert-money';
import type { CurrencyCode } from '../../domain/value-objects/money';
import {
  seedCards,
  seedLimit,
  seedRecurring,
  seedRules,
  seedSummary,
  seedTransactions,
  seedWallets,
} from './seed';

const transactions = structuredClone(seedTransactions);
const wallets = structuredClone(seedWallets);
const cards = structuredClone(seedCards);
const rules = structuredClone(seedRules);

export const handlers = [
  http.get('/api/summary', ({ request }) => {
    const currency = (new URL(request.url).searchParams.get('currency') ?? 'USD') as CurrencyCode;
    return HttpResponse.json({
      ...seedSummary,
      totalBalance: convertMoney(seedSummary.totalBalance, currency),
      stats: seedSummary.stats.map((stat) => ({
        ...stat,
        value: convertMoney(stat.value, currency),
      })),
    });
  }),

  http.get('/api/wallets', () => HttpResponse.json(wallets)),
  http.post('/api/wallets', async ({ request }) => {
    const wallet = await request.json();
    const created = { ...(wallet as object), id: `wallet-${Date.now()}` };
    wallets.push(created as (typeof wallets)[number]);
    return HttpResponse.json(created, { status: 201 });
  }),
  http.patch('/api/wallets/:id', async ({ request, params }) => {
    const patch = (await request.json()) as Record<string, unknown>;
    const wallet = wallets.find((candidate) => candidate.id === params.id);
    if (!wallet) return HttpResponse.json({ message: 'Wallet not found' }, { status: 404 });
    Object.assign(wallet, patch);
    return HttpResponse.json(wallet);
  }),

  http.get('/api/cards', () => HttpResponse.json(cards)),
  http.post('/api/cards', async ({ request }) => {
    const card = await request.json();
    const created = {
      ...(card as object),
      id: `card-${Date.now()}`,
      cvvMasked: '•••',
    };
    cards.push(created as (typeof cards)[number]);
    return HttpResponse.json(created, { status: 201 });
  }),

  http.get('/api/limit', () => HttpResponse.json(seedLimit)),

  http.get('/api/transactions', ({ request }) => {
    const url = new URL(request.url);
    const search = (url.searchParams.get('search') ?? '').toLowerCase();
    const status = url.searchParams.get('status');
    const category = url.searchParams.get('category');
    const cursor = Number(url.searchParams.get('cursor') ?? 0);
    const limit = Number(url.searchParams.get('limit') ?? transactions.length);
    const filtered = transactions.filter((transaction) => {
      if (search && !`${transaction.title} ${transaction.reference}`.toLowerCase().includes(search)) {
        return false;
      }
      if (status && status !== 'all' && transaction.status !== status) return false;
      if (category && transaction.categoryId !== category) return false;
      return true;
    });
    return HttpResponse.json(filtered.slice(cursor, cursor + limit));
  }),
  http.get('/api/transactions/:id', ({ params }) => {
    const transaction = transactions.find((candidate) => candidate.id === params.id);
    if (!transaction) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    return HttpResponse.json(transaction);
  }),
  http.patch('/api/transactions/:id', async ({ request, params }) => {
    const patch = (await request.json()) as Record<string, unknown>;
    const transaction = transactions.find((candidate) => candidate.id === params.id);
    if (!transaction) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    Object.assign(transaction, patch);
    return HttpResponse.json(transaction);
  }),

  http.get('/api/rules', () => HttpResponse.json(rules)),
  http.post('/api/rules', async ({ request }) => {
    const rule = await request.json();
    const created = { ...(rule as object), id: `rule-${Date.now()}` };
    rules.push(created as (typeof rules)[number]);
    return HttpResponse.json(created, { status: 201 });
  }),
  http.delete('/api/rules/:id', ({ params }) => {
    const index = rules.findIndex((rule) => rule.id === params.id);
    if (index >= 0) rules.splice(index, 1);
    return new HttpResponse(null, { status: 204 });
  }),

  http.get('/api/recurring', () => HttpResponse.json(seedRecurring)),
  http.post('/api/imports/csv', async ({ request }) => {
    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return HttpResponse.json({ message: 'CSV file is required' }, { status: 400 });
    }
    const importedTransactions = parseCsvTransactions(await file.text());
    transactions.push(...importedTransactions);
    return HttpResponse.json({
      imported: importedTransactions.length,
      transactions: importedTransactions,
    });
  }),
];
