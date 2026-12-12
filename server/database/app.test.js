const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const { createApp } = require('./app');

const dealers = [
  { id: 1, full_name: 'Best Cars North', state: 'Kansas' },
  { id: 2, full_name: 'Best Cars South', state: 'Texas' },
];
const reviews = [
  {
    id: 1,
    dealership: 1,
    name: 'Taylor',
    review: 'Great service',
    purchase: true,
    purchase_date: '2024-01-01',
    car_make: 'Toyota',
    car_model: 'Camry',
    car_year: 2020,
  },
];

function createModel(rows) {
  return {
    find(filter = {}) {
      let result = rows.filter((row) =>
        Object.entries(filter).every(([key, value]) =>
          value instanceof RegExp ? value.test(row[key]) : row[key] === value
        )
      );
      const query = {
        sort(fields) {
          const [[key, direction]] = Object.entries(fields);
          result = [...result].sort((a, b) => direction * (a[key] - b[key]));
          return query;
        },
        lean: async () => result,
      };
      return query;
    },
    findOne(filter = {}) {
      let result = rows.filter((row) =>
        Object.entries(filter).every(([key, value]) => row[key] === value)
      );
      const query = {
        sort(fields) {
          const [[key, direction]] = Object.entries(fields);
          result = [...result].sort((a, b) => direction * (a[key] - b[key]));
          return query;
        },
        select() {
          return query;
        },
        lean: async () => result[0] || null,
      };
      return query;
    },
    create: async (document) => {
      rows.push(document);
      return document;
    },
  };
}

let server;
let baseUrl;

before(async () => {
  const app = createApp({
    Reviews: createModel(reviews),
    Dealerships: createModel(dealers),
  });
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test('lists all dealerships and filters by state without case sensitivity', async () => {
  const allResponse = await fetch(`${baseUrl}/fetchDealers`);
  assert.equal(allResponse.status, 200);
  assert.equal((await allResponse.json()).length, 2);

  const stateResponse = await fetch(`${baseUrl}/fetchDealers/kAnSaS`);
  assert.equal(stateResponse.status, 200);
  assert.equal((await stateResponse.json())[0].id, 1);
});

test('fetches a dealer by ID and reports missing dealers', async () => {
  const found = await fetch(`${baseUrl}/fetchDealer/1`);
  assert.equal(found.status, 200);
  assert.equal((await found.json()).full_name, 'Best Cars North');

  const missing = await fetch(`${baseUrl}/fetchDealer/999`);
  assert.equal(missing.status, 404);
});

test('lists reviews by dealer and assigns a new review ID', async () => {
  const response = await fetch(`${baseUrl}/fetchReviews/dealer/1`);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).length, 1);

  const createdResponse = await fetch(`${baseUrl}/insert_review`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Alex',
      dealership: 1,
      review: 'Fantastic services',
      purchase_date: '2024-02-01',
      car_make: 'Honda',
      car_model: 'Civic',
      car_year: 2021,
    }),
  });
  assert.equal(createdResponse.status, 201);
  assert.equal((await createdResponse.json()).id, 2);
});

test('rejects review requests that omit required fields', async () => {
  const response = await fetch(`${baseUrl}/insert_review`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ review: 'Incomplete' }),
  });
  assert.equal(response.status, 400);
});
