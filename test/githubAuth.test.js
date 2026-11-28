import assert from 'node:assert/strict'
import test from 'node:test'
import { authVisibility, githubAuthorizeUrl, githubScope, githubStart } from '../src/githubAuth.js'
import { canReadPrivate } from '../src/github.js'
import { readPayload } from '../src/cryptoBox.js'

test('public-only sign-in asks GitHub for public repositories only', () => {
  assert.equal(githubScope('public'), 'read:user user:email public_repo')
  assert.equal(canReadPrivate(githubScope('public')), false)
  const url = new URL(githubAuthorizeUrl('n1', 'public'))
  assert.equal(url.searchParams.get('scope'), 'read:user user:email public_repo')
  assert.equal(url.searchParams.get('state'), 'n1')
})

test('any other visibility keeps the private grant', () => {
  for (const value of ['all', undefined, '', 'private', 'PUBLIC']) {
    assert.equal(authVisibility(value), 'all')
    assert.equal(githubScope(value), 'read:user user:email repo')
  }
  assert.equal(canReadPrivate(githubScope('all')), true)
})

test('the start cookie remembers which grant was asked for', () => {
  for (const visibility of ['public', 'all']) {
    const started = githubStart(visibility)
    const raw = decodeURIComponent(started.cookie.split(';')[0].split('=').slice(1).join('='))
    assert.equal(readPayload(raw).visibility, visibility)
    assert.equal(new URL(started.location).searchParams.get('scope'), githubScope(visibility))
  }
})
