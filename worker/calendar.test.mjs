import test from 'node:test';
import assert from 'node:assert/strict';
import {availabilityRoute, parseCalendar} from './calendar.mjs';

const lines = (...events) => ['BEGIN:VCALENDAR','VERSION:2.0', 'PRODID:-//Synthetic Test//EN', ...events.flat(), 'END:VCALENDAR',''].join('\r\n');
const event = (...body) => ['BEGIN:VEVENT',...body,'END:VEVENT'];
const sample = lines(event('DTSTART;VALUE=DATE:20261223','DTEND;VALUE=DATE:20261231', 'SUMMARY:PRIVATE SYNTHETIC DATA'));

const secret = 'https://sutochno.ru/calendar/ical/synthetic-not-real.ics';
const env = {SUTOCHNO_ICAL_01:secret};
const req = (apartment = '01', start = '2026-12-23', end = '2026-12-31', init) => new Request(
  'https://site.test/api/availability?apartment='+apartment+'&arrival='+start+'&departure='+end, init);
const fake = (body=sample, type = 'text/calendar; charset=utf-8') => async (url, opts) => {
  assert.equal(url, secret);
  assert.equal(opts.redirect,'manual');
  return new Response(body, {headers:{'Content-Type':type}});
};
async function assertStatus(request, options, status, code=200, vars=env) {
  const res = await availabilityRoute(request, vars, options);
  assert.equal(res.status, code);
  assert.equal(res.headers.get('Cache-Control'), 'private, no-store');
  assert.deepEqual(await res.json(), {status});
}

test('occupied, partial overlaps, checkout exclusive, prior checkout at next check-in', async () => {
  for (const [a,b,s] of [
    ['2026-12-23','2026-12-31','occupied'], ['2026-12-22','2026-12-25','occupied'],
    ['2026-12-24','2026-12-25','occupied'], ['2026-12-30','2027-01-02','occupied'],
    ['2026-12-31','2027-01-02','no_conflict'], ['2026-12-20','2026-12-23','no_conflict'],
  ]) await assertStatus(req('01',a,b), {fetcher:fake()}, s);
});

test('reject invalid dates, unknown apartments, giant stays, duplicate keys and writes before fetch', async () => {
  const forbidden = async () => assert.fail('must not fetch');
  for (const r of [
    req('01','2026-02-29','2026-03-03'), req('01','2026-12-31','2026-12-23'),
    req('01','2026-12-31','2026-12-31'), req('01','2026-12-31','2028-12-31'), req('04'),
    new Request(req().url+'&arrival=2026-12-23')
  ]) await assertStatus(r, {fetcher:forbidden}, 'invalid',400);
  await assertStatus(req('01',undefined,undefined,{method:'POST'}), {fetcher:forbidden}, 'not_allowed',405);
});

test('unconnected apartments and missing configuration are not declared free', async () => {
  const forbidden = async () => assert.fail('must not fetch');
  for (const a of ['02','03']) await assertStatus(req(a),{fetcher:forbidden},'not_connected');
  await assertStatus(req(),{fetcher:forbidden},'not_connected',200,{});
});

test('empty/cancelled events, optional nested alarm, folded lines, calendar metadata', async () => {
  await assertStatus(req(),{fetcher:fake(lines())},'no_conflict');
  await assertStatus(req(),{fetcher:fake(lines(event('STATUS:CANCELLED'),'BEGIN:VTIMEZONE','TZID:Europe/Minsk','END:VTIMEZONE'))},'no_conflict');
  await assertStatus(req(),{fetcher:fake(lines(event('DTSTART;VALUE=DATE:20261223','DTEND;VALUE=DATE:2026',' 1231','BEGIN:VALARM','ACTION:DISPLAY','END:VALARM')))},'occupied');
});

test('returns unavailable for untrusted URL, redirects, failures, bad calendar, recurring, unsupported timed or oversized feed', async () => {
  for (const x of ['http://sutochno.ru/calendar/ical/u', 'https://sutochno.ru.evil.test/calendar/ical/u',
    'https://sutochno.ru/calendar/ical/%2e%2e/%2e%2e/other']) {
    await assertStatus(req(),{fetcher:async()=>assert.fail('must not fetch')},'unavailable',503,{SUTOCHNO_ICAL_01:x});
  }
  for (const endpoint of [
    async()=>new Response('',{status:302,headers:{Location:'https://else.test'}}),
    async()=>new Response('',{status:500}),
    async()=>{ throw new Error('test network failure'); },
    fake('<html>Error</html>','text/html'), fake('<html>Error</html>'), fake('BEGIN:VCALENDAR'),
    fake(lines(event('DTSTART;VALUE=DATE:20261223','DTEND;VALUE=DATE:20261231','RRULE:FREQ=DAILY'))),
    fake(lines(event('DTSTART;TZID=Europe/London:20261223T150000','DTEND;TZID=Europe/London:20261231T120000'))),
    fake(lines(event('DTSTART;VALUE=DATE:20261223'))),
    fake(lines(event('DTSTART:20261231','DTEND:20261231'))),
    fake(lines(event('DTSTART:20261231','DTEND:20270101','DTEND:20270102'))),
    fake('x'.repeat(1_000_001)),
  ]) await assertStatus(req(),{fetcher:endpoint},'unavailable',503);
});

test('passes abort signal and rejects timeout without leaking data', async () => {
  const slow = async (url,{signal}) => new Promise((resolve,reject) => signal.addEventListener('abort',()=>reject(signal.reason), {once:true}));
  await assertStatus(req(),{fetcher:slow,timeoutMs:8},'unavailable',503);
});

test('static paths remain available to a caller-provided handler', async () => {
  assert.equal(await availabilityRoute(new Request('https://site.test/apartments/01/'), env), null);
  assert.deepEqual(parseCalendar(lines()), []);
});

test('timed floating and explicit Minsk rooms respect checkout date', async () => {
  for (const zone of ['', ';TZID=Europe/Minsk']) {
    const source = fake(lines(event('DTSTART'+zone+':20261223T150000','DTEND'+zone+':20261231T120000')));
    await assertStatus(req(), {fetcher:source}, 'occupied');
    await assertStatus(req('01','2026-12-31','2027-01-02'), {fetcher:source}, 'no_conflict');
  }
});
test('UTC date-times convert to Minsk calendar dates and same-day stays conservatively block one night', async () => {
  const source = fake(lines(event('DTSTART:20261222T220000Z','DTEND:20261224T220000Z')));
  await assertStatus(req('01','2026-12-22','2026-12-23'), {fetcher:source}, 'no_conflict');
  await assertStatus(req('01','2026-12-24','2026-12-25'), {fetcher:source}, 'occupied');
  await assertStatus(req('01','2026-12-25','2026-12-26'), {fetcher:source}, 'no_conflict');
  await assertStatus(req(), {fetcher:fake(lines(event('DTSTART:20261223T090000','DTEND:20261223T130000')))}, 'occupied');
});
test('invalid timed intervals fail closed', async () => {
  for (const [a,b] of [
    ['20261223T250000','20261231T120000'],
    ['20261223T150060','20261231T120000'],
    ['20261223T150000','20261231T120000Z'],
    ['20261223T150000','20261223T120000'],
    ['20261223T150000+0300','20261231T120000+0300'],
    ['20261223','20261223T120000']
  ]) await assertStatus(req(), {fetcher:fake(lines(event('DTSTART:'+a,'DTEND:'+b)))}, 'unavailable', 503);
});
test('02 uses only its own feed, 03 stays manual',async()=>{
 const vars={SUTOCHNO_ICAL_01:secret.replace('synthetic','different'),SUTOCHNO_ICAL_02:secret};
 await assertStatus(req('02'),{fetcher:fake()},'occupied',200,vars);
 await assertStatus(req('02','2026-12-31','2027-01-01'),{fetcher:fake()},'no_conflict',200,vars);
 await assertStatus(req('03'),{fetcher:fake()},'not_connected',200,vars);
 await assertStatus(req('02'),{fetcher:async()=>{throw Error()}},'unavailable',503,vars);
});
