import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_ADMIN_EMAIL,
  extractPrimaryOrFirstEmail,
  extractVerifiedClerkEmails,
  isAuthorizedAdminAccount,
} from './admin-auth';

test('isAuthorizedAdminAccount allows verified dreamcake032@gmail.com case-insensitively', () => {
  assert.equal(
    isAuthorizedAdminAccount({
      userId: 'user_owner_1',
      verifiedEmails: ['DreamCake032@gmail.com'],
    }),
    true
  );
  assert.equal(DEFAULT_ADMIN_EMAIL, 'dreamcake032@gmail.com');
});

test('isAuthorizedAdminAccount rejects any other verified email even when allowlist env is unset', () => {
  assert.equal(
    isAuthorizedAdminAccount({
      userId: 'user_other_1',
      verifiedEmails: ['sknasimpc@gmail.com'],
    }),
    false
  );
  assert.equal(
    isAuthorizedAdminAccount({
      userId: 'user_other_2',
      verifiedEmails: ['visitor@example.com'],
    }),
    false
  );
});

test('isAuthorizedAdminAccount rejects unverified admin email claims', () => {
  const verified = extractVerifiedClerkEmails([
    { emailAddress: 'dreamcake032@gmail.com', verification: { status: 'unverified' } },
  ]);
  assert.deepEqual(verified, []);
  assert.equal(
    isAuthorizedAdminAccount({
      userId: 'user_unverified',
      verifiedEmails: verified,
    }),
    false
  );
});

test('isAuthorizedAdminAccount rejects missing userId and supports ADMIN_CLERK_USER_ID or ADMIN_EMAIL overrides', () => {
  assert.equal(
    isAuthorizedAdminAccount({
      userId: '',
      verifiedEmails: ['dreamcake032@gmail.com'],
    }),
    false
  );

  assert.equal(
    isAuthorizedAdminAccount({
      userId: 'user_custom_id',
      verifiedEmails: [],
      allowedUserIdsEnv: 'user_other, user_custom_id',
    }),
    true
  );

  assert.equal(
    isAuthorizedAdminAccount({
      userId: 'user_staff',
      verifiedEmails: ['baker@dreamcake.in'],
      allowedEmailsEnv: 'dreamcake032@gmail.com, baker@dreamcake.in',
    }),
    true
  );
});

test('extractPrimaryOrFirstEmail selects primary email when present', () => {
  const email = extractPrimaryOrFirstEmail(
    [
      { id: 'em_1', emailAddress: 'secondary@example.com' } as never,
      { id: 'em_2', emailAddress: 'dreamcake032@gmail.com' } as never,
    ],
    'em_2'
  );
  assert.equal(email, 'dreamcake032@gmail.com');
});
