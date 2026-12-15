import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getClientIp } from '../client-ip'
import { rejectUnauthorizedCron } from '../cron/auth'

const h = (o: Record<string, string>) => new Headers(o)

function withEnv(vars: Record<string, string | undefined>, fn: () => void | Promise<void>) {
    const saved: Record<string, string | undefined> = {}
    for (const k of Object.keys(vars)) { saved[k] = process.env[k]; if (vars[k] === undefined) delete process.env[k]; else process.env[k] = vars[k] }
    const restore = () => { for (const k of Object.keys(saved)) { if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k] } }
    try { const r = fn(); if (r instanceof Promise) return r.finally(restore); restore() } catch (e) { restore(); throw e }
}

test('getClientIp on Vercel trusts x-real-ip, not a spoofed Netlify header', () => withEnv({ VERCEL: '1' }, () => {
    assert.equal(getClientIp(h({ 'x-real-ip': '1.1.1.1', 'x-nf-client-connection-ip': '6.6.6.6', 'x-forwarded-for': '7.7.7.7' })), '1.1.1.1')
}))

test('getClientIp on Netlify trusts x-nf-client-connection-ip, not a spoofed x-real-ip', () => withEnv({ VERCEL: undefined }, () => {
    assert.equal(getClientIp(h({ 'x-nf-client-connection-ip': '2.2.2.2', 'x-real-ip': '6.6.6.6' })), '2.2.2.2')
}))

test('getClientIp falls back to the first x-forwarded-for entry, then the fallback', () => withEnv({ VERCEL: undefined }, () => {
    assert.equal(getClientIp(h({ 'x-forwarded-for': ' 3.3.3.3 , 10.0.0.1' })), '3.3.3.3')
    assert.equal(getClientIp(h({})), 'unknown')
    assert.equal(getClientIp(h({}), '127.0.0.1'), '127.0.0.1')
}))

test('rejectUnauthorizedCron: 503 when CRON_SECRET is unset', () => withEnv({ CRON_SECRET: undefined }, () => {
    assert.equal(rejectUnauthorizedCron(new Request('https://x/api/cron/agent'))?.status, 503)
}))

test('rejectUnauthorizedCron: 401 on a missing or wrong bearer token, null when it matches', () => withEnv({ CRON_SECRET: 's3cret' }, () => {
    assert.equal(rejectUnauthorizedCron(new Request('https://x/api/cron/agent'))?.status, 401)
    assert.equal(rejectUnauthorizedCron(new Request('https://x/api/cron/agent', { headers: { authorization: 'Bearer nope' } }))?.status, 401)
    assert.equal(rejectUnauthorizedCron(new Request('https://x/api/cron/agent', { headers: { authorization: 'Bearer s3cret' } })), null)
}))
