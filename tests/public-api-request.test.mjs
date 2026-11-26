// Run with: node --test tests/
import assert from "node:assert/strict"
import { test } from "node:test"
import { publicApiRequest } from "../src/lib/public-api-request.ts"

const env = { PUBLIC_API_KEY: "key-1" }
const sameOrigin = new Headers({ host: "web.example", origin: "https://web.example" })

const call = (overrides = {}) =>
  publicApiRequest({ url: "/public/member/appointments", method: "get", incoming: sameOrigin, token: "tok", env, ...overrides })

test("member routes carry the API key and the member token", () => {
  assert.deepEqual(call(), { headers: { "X-Public-Api-Key": "key-1", Authorization: "Bearer tok" } })
})

test("without a session member routes are refused before reaching Laravel", () => {
  for (const url of ["/public/member/appointments", "/public/member/absences/3/cancel", "/public/member/auth/me", "/public/member/lookup"]) {
    assert.equal(call({ url, token: undefined }).rejectWith, 401, url)
  }
})

test("signing in, registering and open routes work without a session", () => {
  for (const url of ["/public/member", "/public/member/auth/request-code", "/public/member/auth/verify-code", "/public/churches"]) {
    assert.deepEqual(call({ url, token: undefined, method: "post" }), { headers: { "X-Public-Api-Key": "key-1" } }, url)
  }
})

test("writes from another origin are refused", () => {
  for (const origin of ["https://evil.example", "https://sub.web.example", "null"]) {
    const incoming = new Headers({ host: "web.example", origin })
    assert.equal(call({ method: "delete", incoming }).rejectWith, 403, origin)
  }
})

test("a write without an Origin header is refused when the browser says it is cross-site", () => {
  const incoming = new Headers({ host: "web.example", "sec-fetch-site": "cross-site" })
  assert.equal(call({ method: "post", incoming }).rejectWith, 403)
})

test("behind a reverse proxy the forwarded host is the web origin", () => {
  const incoming = new Headers({ host: "app:3000", "x-forwarded-host": "web.example", origin: "https://web.example" })
  assert.equal(call({ method: "patch", incoming }).rejectWith, undefined)
})

test("reads are not subject to the origin check", () => {
  const incoming = new Headers({ host: "web.example", origin: "https://evil.example" })
  assert.equal(call({ incoming }).rejectWith, undefined)
})

test("the previous API key variable still works", () => {
  assert.equal(call({ env: { NEXT_PUBLIC_API_KEY: "old" } }).headers["X-Public-Api-Key"], "old")
})
