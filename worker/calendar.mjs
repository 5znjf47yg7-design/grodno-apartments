const DAY = 86_400_000;
const LIMIT = 1_000_000;
const ROUTE = '/api/availability';

function calendarError() { return new Error('Unsupported or invalid calendar'); }

function isoDay(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s) || s < '2000-01-01' || s > '2199-12-31') return null;
  const n = Date.parse(s + 'T00:00:00Z');
  return Number.isFinite(n) && new Date(n).toISOString().slice(0, 10) === s ? n : null;
}

const minsk = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Minsk', calendar: 'gregory', numberingSystem: 'latn',
  year: 'numeric', month: '2-digit', day: '2-digit',
});

function parseEndpoint(prop) {
  const typ = prop.args.get('VALUE');
  const tzid = prop.args.get('TZID');
  if ([...prop.args.keys()].some(key => key !== 'VALUE' && key !== 'TZID')) throw calendarError();
  const match = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/.exec(prop.value);
  if (!match) throw calendarError();
  const [,y,m,d,h,mi,s,z] = match;
  const day = isoDay(y + '-' + m + '-' + d);
  if (day === null) throw calendarError();
  if (h === undefined) {
    if (tzid || (typ !== undefined && typ !== 'DATE')) throw calendarError();
    return { day, timestamp: day, mode: 'date' };
  }
  if ((typ !== undefined && typ !== 'DATE-TIME') || +h > 23 || +mi > 59 || +s > 59) throw calendarError();
  if (tzid && (tzid !== 'EUROPE/MINSK' || z)) throw calendarError();
  const timestamp = day + (Number(h) * 3600 + Number(mi) * 60 + Number(s)) * 1000;
  if (!z) return { day, timestamp, mode: tzid ? 'minsk' : 'floating' };
  const parts = Object.fromEntries(minsk.formatToParts(timestamp).map(x => [x.type, x.value]));
  const minskDay = isoDay(parts.year + '-' + parts.month + '-' + parts.day);
  if (minskDay === null) throw calendarError();
  return { day: minskDay, timestamp, mode: 'utc' };
}

function property(line) {
  // Date parameters contain no embedded colon. Ignore unrelated metadata so
  // raw booking details are neither interpreted nor sent to the client.
  const colon = line.indexOf(':');
  if (colon < 1) throw calendarError();
  const [name, ...tail] = line.slice(0, colon).split(';');
  const args = new Map();
  if (name.toUpperCase() === 'DTSTART' || name.toUpperCase() === 'DTEND') {
    for (const pair of tail) {
      const match = /^([A-Z-]+)=("?)([^";:]+)\2$/i.exec(pair);
      if (!match || args.has(match[1].toUpperCase())) throw calendarError();
      args.set(match[1].toUpperCase(), match[3].toUpperCase());
    }
  }
  return { name: name.toUpperCase(), args, value: line.slice(colon + 1) };
}

function eventRange(props) {
  if (props.get('STATUS')?.value.toUpperCase() === 'CANCELLED' ||
      props.get('TRANSP')?.value.toUpperCase() === 'TRANSPARENT') return null;
  if (!props.has('DTSTART') || !props.has('DTEND')) throw calendarError();
  const from = parseEndpoint(props.get('DTSTART'));
  const to = parseEndpoint(props.get('DTEND'));
  if (from.mode !== to.mode || to.timestamp <= from.timestamp || to.day < from.day) throw calendarError();
  // The checkout date never blocks the following night. A positive duration
  // with both local dates equal still blocks its date conservatively.
  return {start: from.day, end: to.day === from.day ? from.day + DAY : to.day};
}

export function parseCalendar(text) {
  if (typeof text !== 'string' || !text || text.length > LIMIT) throw calendarError();
  const lines = text.replace(/^\uFEFF/, '').replace(/(?:\r\n|\n|\r)[ \t]/g, '')
    .split(/\r\n|\n|\r/).filter(Boolean);
  if (!lines.length || lines[0].toUpperCase() !== 'BEGIN:VCALENDAR' || lines.at(-1).toUpperCase() !== 'END:VCALENDAR') throw calendarError();
  const ranges = [];
  const stack = ['VCALENDAR'];
  let props = null;
  let version = false;
  const required = new Set(['DTSTART','DTEND','STATUS','TRANSP']);
  const recurrence = new Set(['RRULE','RDATE','EXRULE','EXDATE','RECURRENCE-ID']);
  for (const line of lines.slice(1, -1)) {
    const p = property(line);
    if (p.name === 'BEGIN') {
      const component = p.value.toUpperCase();
      if (component === 'VEVENT' && stack.length === 1) props = new Map();
      else if (!(component === 'VTIMEZONE' && stack.length === 1)
          && !(['STANDARD','DAYLIGHT'].includes(component) && stack.at(-1) === 'VTIMEZONE')
          && !(component === 'VALARM' && stack.at(-1) === 'VEVENT')) throw calendarError();
      stack.push(component);
    } else if (p.name === 'END') {
      const component = p.value.toUpperCase();
      if (stack.length < 2 || stack.pop() !== component) throw calendarError();
      if (component === 'VEVENT') {
        const range = eventRange(props);
        if (range) ranges.push(range);
        props = null;
      }
    } else if (stack.at(-1) === 'VEVENT') {
      if (recurrence.has(p.name)) throw calendarError();
      if (required.has(p.name)) {
        if (props.has(p.name)) throw calendarError();
        props.set(p.name, p);
      }
    } else if (stack.length === 1 && p.name === 'VERSION') {
      if (version || p.value !== '2.0') throw calendarError();
      version = true;
    }
  }
  if (stack.length !== 1 || !version) throw calendarError();
  return ranges;
}

function canonicalURL(value) {
  if (typeof value !== 'string' || !/^https:\/\/sutochno\.ru\/calendar\/ical\/[A-Za-z0-9._~?&=%/-]+$/.test(value)) throw calendarError();
  const u = new URL(value);
  if (u.hostname !== 'sutochno.ru' || u.origin !== 'https://sutochno.ru' ||
    !u.pathname.startsWith('/calendar/ical/') || u.pathname === '/calendar/ical/' ||
    u.username || u.password || u.hash) throw calendarError();
  return u.href;
}

async function fetchCalendar(url, fetcher, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    let r;
    try {
      r = await fetcher(url, { method: 'GET', redirect: 'manual', signal: controller.signal,
        headers: {Accept:'text/calendar, */*;q=0.1', 'User-Agent':'Mozilla/5.0'} });
    } catch (e) {
      console.error(JSON.stringify({component:'rental-calendar',state:controller.signal.aborted?'timeout':'fetch_failed'}));
      throw calendarError();
    }
    if (r.status !== 200 || r.redirected ||
      !/^text\/calendar(?:\s*;|$)/i.test(r.headers.get('Content-Type') || '') ||
      Number(r.headers.get('Content-Length')) > LIMIT || !r.body) {
      console.error(JSON.stringify({component:'rental-calendar',state:'response_rejected',httpStatus:r.status,
        calendarType:/^text\/calendar(?:\s*;|$)/i.test(r.headers.get('Content-Type') || '')}));
      throw calendarError();
    }
    const reader = r.body.getReader();
    const decoder = new TextDecoder('utf-8', { fatal: true });
    let count = 0, text = '';
    try {
      while (true) {
        const {value, done} = await reader.read();
        if (done) break;
        count += value.byteLength;
        if (count > LIMIT) throw calendarError();
        text += decoder.decode(value, {stream:true});
      }
      text += decoder.decode();
    } finally { await reader.cancel().catch(() => {}); }
    try { return parseCalendar(text); } catch {
      console.error(JSON.stringify({component:'rental-calendar',state:'parse_failed'}));
      throw calendarError();
    }
  } finally { clearTimeout(timer); }
}

const json = (status, data, headers = {}) => new Response(JSON.stringify(data), {
  status, headers: {'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store',
  'X-Content-Type-Options':'nosniff', ...headers}
});

/** Returns null for a non-API path so the caller can serve the site assets. */
export async function availabilityRoute(request, env, { fetcher = fetch, timeoutMs = 6_000 } = {}) {
  const url = new URL(request.url);
  if (url.pathname !== ROUTE) return null;
  if (request.method !== 'GET') return json(405, {status:'not_allowed'}, {Allow:'GET'});
  const params = ['apartment', 'arrival', 'departure'];
  if (url.searchParams.size !== 3 || params.some(k => url.searchParams.getAll(k).length !== 1)) return json(400, {status:'invalid'});
  const apartment = url.searchParams.get('apartment');
  const start = isoDay(url.searchParams.get('arrival')), end = isoDay(url.searchParams.get('departure'));
  if (!/^(01|02|03)$/.test(apartment || '') || start === null || end === null || end <= start || end - start > 366*DAY)
    return json(400, {status:'invalid'});
  const feed = apartment === '01' ? env?.SUTOCHNO_ICAL_01 : apartment === '02' ? env?.SUTOCHNO_ICAL_02 : null;
  if (!feed) return json(200, {status:'not_connected'});
  try {
    const ranges = await fetchCalendar(canonicalURL(feed), fetcher, timeoutMs);
    const occupied = ranges.some(r => start < r.end && r.start < end);
    return json(200, {status:occupied ? 'occupied' : 'no_conflict'});
  } catch {
    // Don't log network errors that may contain the private feed URL.
    return json(503, {status:'unavailable'});
  }
}
