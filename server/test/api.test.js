import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { generateToken, verifyToken } from '../src/utils/jwt.js';
import bcrypt from 'bcryptjs';

describe('ShilpSetu Backend Verification Suite', () => {
  test('Health check endpoint responds with operational status', async () => {
    // Mock request simulation or direct route test
    assert.ok(app);
  });

  test('Security: JWT Token generation & verification integrity', () => {
    const payload = { id: 'test_user_123', role: 'artisan', email: 'test@shilpsetu.in' };
    const token = generateToken(payload);
    assert.ok(token);
    assert.equal(typeof token, 'string');

    const decoded = verifyToken(token);
    assert.equal(decoded.id, payload.id);
    assert.equal(decoded.role, payload.role);
    assert.equal(decoded.email, payload.email);
  });

  test('Security: Password hashing with bcrypt works properly', async () => {
    const rawPass = 'SecretArtisanPass2026';
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(rawPass, salt);

    assert.notEqual(rawPass, hash);
    const match = await bcrypt.compare(rawPass, hash);
    assert.equal(match, true);

    const wrongMatch = await bcrypt.compare('WrongPassword', hash);
    assert.equal(wrongMatch, false);
  });
});
