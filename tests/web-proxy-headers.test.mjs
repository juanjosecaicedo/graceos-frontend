// Run with: node --test tests/web-proxy-headers.test.mjs
import assert from "node:assert/strict"
import { test } from "node:test"
import { isPublicApiPath, webProxyHeaders } from "../src/lib/web-proxy-headers.ts"

const env = { WEB_PROXY_SECRET: "s3cret" }
const incoming = (values) => new Headers(values)
const visitor = incoming({ "x-real-ip": "203.0.113.7" })

test("public Laravel calls report the visitor IP with the secret", () => {
  assert.deepEqual(webProxyHeaders("/public/churches", visitor, env), {
    "X-Proxy-Secret": "s3cret",
    "X-End-User-Ip": "203.0.113.7",
  })
})

test("the secret never leaves for other routes or absolute URLs", () => {
  for (const url of ["/members", "/auth/login", "https://evil.example/public/x", "//evil.example/public/x", undefined]) {
    assert.deepEqual(webProxyHeaders(url, visitor, env), {}, String(url))
  }
})

test("nothing is sent without a configured secret", () => {
  assert.deepEqual(webProxyHeaders("/public/churches", visitor, {}), {})
})

test("headers a visitor can choose are not used as their IP", () => {
  const spoofed = incoming({
    "x-client-ip": "198.51.100.1",
    "cf-connecting-ip": "198.51.100.2",
    "x-forwarded-for": "198.51.100.3",
    "x-end-user-ip": "198.51.100.4",
  })

  assert.deepEqual(webProxyHeaders("/public/churches", spoofed, env), {})
})

test("the trusted IP header can be chosen for other proxies", () => {
  const behindCloudflare = incoming({ "x-real-ip": "10.0.0.1", "cf-connecting-ip": " 203.0.113.9 " })

  assert.equal(
    webProxyHeaders("/public/churches", behindCloudflare, { ...env, END_USER_IP_HEADER: "cf-connecting-ip" })["X-End-User-Ip"],
    "203.0.113.9",
  )
})

test("only relative public paths count as the public API", () => {
  assert.equal(isPublicApiPath("/public/member/absences"), true)

  for (const url of ["/members", "https://evil.example/public/x", "//evil.example/public/x", undefined]) {
    assert.equal(isPublicApiPath(url), false, String(url))
  }
})
