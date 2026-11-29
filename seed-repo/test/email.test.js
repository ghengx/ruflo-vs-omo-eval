import test from 'node:test';
import assert from 'node:assert/strict';
import { orderEmail } from '../src/email.js';

test('builds an order email', () => {
  const mail = orderEmail({ id: 7, customer: 'Mei', total: 12 });
  assert.equal(mail.subject, 'Order 7 confirmed');
  assert.equal(mail.body, 'Thanks Mei! Your total is $12.00.');
});
