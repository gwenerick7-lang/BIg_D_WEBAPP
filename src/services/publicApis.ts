import { useEffect, useState } from 'react';

export interface PublicHoliday {
  date: string; // YYYY-MM-DD
  localName: string;
  name: string;
  countryCode: string;
  types?: string[];
}

export interface LiveWeather {
  temperatureC: number;
  conditionLabel: string;
  isDay: boolean;
}

export interface NetworkClockState {
  now: Date;
  syncedSource: 'timeapi.io' | 'worldtimeapi.org' | 'device-pht';
  formattedTime: string; // e.g. 11:30:15 AM
  formattedShortTime: string; // e.g. 11:30 AM
  formattedDate: string; // e.g. Wednesday, December 2, 2026
  formattedShortDate: string; // e.g. Wed, 2 Dec 2026
  phtYear: number;
  phtMonth: number; // 0-indexed (0 = Jan)
  phtDay: number;
  phtHour: number;
}

/**
 * Extract exact Asia/Manila calendar & clock parts from any Date instant
 */
export function getManilaParts(instant: Date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(instant);

  const get = (type: string) =>
    parseInt(parts.find((p) => p.type === type)?.value || '0', 10);

  return {
    year: get('year'),
    monthIndex: get('month') - 1,
    day: get('day'),
    hour: get('hour') % 24,
    minute: get('minute'),
    second: get('second'),
  };
}

export function formatManilaTime(instant: Date, withSeconds = true): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Manila',
    hour: 'numeric',
    minute: '2-digit',
    ...(withSeconds ? { second: '2-digit' } : {}),
    hour12: true,
  }).format(instant);
}

export function formatManilaDate(instant: Date, short = false): string {
  return new Intl.DateTimeFormat(
    'en-US',
    short
      ? {
          timeZone: 'Asia/Manila',
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }
      : {
          timeZone: 'Asia/Manila',
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        }
  ).format(instant);
}

// Shared singleton offset so every component reading useLiveClock shares one network sync
let cachedClockOffsetMs = 0;
let cachedClockSource: NetworkClockState['syncedSource'] = 'device-pht';
let clockSyncPromise: Promise<void> | null = null;

async function syncNetworkClockOnce(): Promise<void> {
  if (clockSyncPromise) return clockSyncPromise;
  clockSyncPromise = (async () => {
    // 1. Primary public Time API: timeapi.io (CORS-friendly)
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      const t0 = Date.now();
      const res = await fetch(
        'https://timeapi.io/api/time/current/zone?timeZone=Asia%2FManila',
        { signal: controller.signal }
      );
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        if (data?.dateTime) {
          // dateTime from timeapi.io is local Manila ISO without offset, append +08:00
          const iso = String(data.dateTime).endsWith('Z') || /[+-]\d\d:\d\d$/.test(data.dateTime)
            ? data.dateTime
            : `${data.dateTime}+08:00`;
          const serverMs = new Date(iso).getTime();
          if (!Number.isNaN(serverMs)) {
            const midpoint = (t0 + Date.now()) / 2;
            cachedClockOffsetMs = serverMs - midpoint;
            cachedClockSource = 'timeapi.io';
            return;
          }
        }
      }
    } catch {
      // Fall through to secondary public API
    }

    // 2. Secondary public Time API: worldtimeapi.org
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      const t0 = Date.now();
      const res = await fetch(
        'https://worldtimeapi.org/api/timezone/Asia/Manila',
        { signal: controller.signal }
      );
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        if (data?.datetime) {
          const serverMs = new Date(data.datetime).getTime();
          if (!Number.isNaN(serverMs)) {
            const midpoint = (t0 + Date.now()) / 2;
            cachedClockOffsetMs = serverMs - midpoint;
            cachedClockSource = 'worldtimeapi.org';
          }
        }
      }
    } catch {
      cachedClockSource = 'device-pht';
    }
  })();
  return clockSyncPromise;
}

export function buildClockState(): NetworkClockState {
  const now = new Date(Date.now() + cachedClockOffsetMs);
  const parts = getManilaParts(now);
  return {
    now,
    syncedSource: cachedClockSource,
    formattedTime: formatManilaTime(now, true),
    formattedShortTime: formatManilaTime(now, false),
    formattedDate: formatManilaDate(now, false),
    formattedShortDate: formatManilaDate(now, true),
    phtYear: parts.year,
    phtMonth: parts.monthIndex,
    phtDay: parts.day,
    phtHour: parts.hour,
  };
}

export function useLiveClock(): NetworkClockState {
  const [clock, setClock] = useState<NetworkClockState>(() => buildClockState());

  useEffect(() => {
    let mounted = true;
    syncNetworkClockOnce().then(() => {
      if (mounted) setClock(buildClockState());
    });

    const interval = setInterval(() => {
      if (mounted) setClock(buildClockState());
    }, 1000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  return clock;
}

// ============================================================================
// PUBLIC HOLIDAYS API (Nager.Date REST API for Philippines `PH`)
// ============================================================================
const holidayCache = new Map<number, PublicHoliday[]>();

const FALLBACK_PH_HOLIDAYS = (year: number): PublicHoliday[] => [
  { date: `${year}-01-01`, localName: "New Year's Day", name: "New Year's Day", countryCode: 'PH' },
  { date: `${year}-04-09`, localName: 'Araw ng Kagitingan', name: 'Day of Valor', countryCode: 'PH' },
  { date: `${year}-05-01`, localName: 'Labor Day', name: 'Labor Day', countryCode: 'PH' },
  { date: `${year}-06-12`, localName: 'Araw ng Kalayaan', name: 'Independence Day', countryCode: 'PH' },
  { date: `${year}-08-21`, localName: 'Ninoy Aquino Day', name: 'Ninoy Aquino Day', countryCode: 'PH' },
  { date: `${year}-08-31`, localName: 'National Heroes Day', name: 'National Heroes Day', countryCode: 'PH' },
  { date: `${year}-11-01`, localName: "All Saints' Day", name: "All Saints' Day", countryCode: 'PH' },
  { date: `${year}-11-30`, localName: 'Bonifacio Day', name: 'Bonifacio Day', countryCode: 'PH' },
  { date: `${year}-12-08`, localName: 'Feast of the Immaculate Conception', name: 'Immaculate Conception', countryCode: 'PH' },
  { date: `${year}-12-24`, localName: 'Christmas Eve', name: 'Christmas Eve', countryCode: 'PH' },
  { date: `${year}-12-25`, localName: 'Christmas Day', name: 'Christmas Day', countryCode: 'PH' },
  { date: `${year}-12-30`, localName: 'Rizal Day', name: 'Rizal Day', countryCode: 'PH' },
  { date: `${year}-12-31`, localName: "New Year's Eve", name: "New Year's Eve", countryCode: 'PH' },
];

export async function fetchPhilippineHolidays(year: number): Promise<PublicHoliday[]> {
  if (holidayCache.has(year)) {
    return holidayCache.get(year)!;
  }
  try {
    const res = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/PH`);
    if (res.ok) {
      const list = (await res.json()) as PublicHoliday[];
      if (Array.isArray(list) && list.length > 0) {
        holidayCache.set(year, list);
        return list;
      }
    }
  } catch {
    // Use built-in Philippine statutory holiday fallback if offline
  }
  const fb = FALLBACK_PH_HOLIDAYS(year);
  holidayCache.set(year, fb);
  return fb;
}

// ============================================================================
// GOOGLE CALENDAR EVENT URL BUILDER
// ============================================================================
export function buildGoogleCalendarUrl(params: {
  title: string;
  year: number;
  monthIndex: number; // 0-indexed
  day: number;
  startHour?: number;
  endHour?: number;
  location: string;
  details: string;
}): string {
  const {
    title,
    year,
    monthIndex,
    day,
    startHour = 7,
    endHour = 15,
    location,
    details,
  } = params;

  const pad = (n: number) => String(n).padStart(2, '0');
  const datePart = `${year}${pad(monthIndex + 1)}${pad(day)}`;
  const dates = `${datePart}T${pad(startHour)}0000/${datePart}T${pad(endHour)}0000`;

  const url = new URL('https://calendar.google.com/calendar/render');
  url.searchParams.set('action', 'TEMPLATE');
  url.searchParams.set('text', title);
  url.searchParams.set('dates', dates);
  url.searchParams.set('ctz', 'Asia/Manila');
  url.searchParams.set('location', location);
  url.searchParams.set('details', details);
  return url.toString();
}

// ============================================================================
// OPEN-METEO LIVE BRANCH WEATHER API (Free Public API, Zero Key Required)
// ============================================================================
function weatherCodeToText(code: number): string {
  if (code === 0) return 'Clear sky';
  if (code <= 3) return 'Partly cloudy';
  if (code <= 49) return 'Hazy';
  if (code <= 67) return 'Light rain';
  if (code <= 82) return 'Rain showers';
  if (code >= 95) return 'Thunderstorm';
  return 'Warm breeze';
}

const weatherCache = new Map<string, { ts: number; data: LiveWeather }>();

export async function fetchBranchWeather(lat: number, lng: number): Promise<LiveWeather | null> {
  const key = `${lat.toFixed(3)},${lng.toFixed(3)}`;
  const cached = weatherCache.get(key);
  if (cached && Date.now() - cached.ts < 10 * 60 * 1000) {
    return cached.data;
  }

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,weather_code,is_day&timezone=Asia%2FManila`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const json = await res.json();
    const cur = json?.current;
    if (!cur || typeof cur.temperature_2m !== 'number') return null;
    const data: LiveWeather = {
      temperatureC: Math.round(cur.temperature_2m),
      conditionLabel: weatherCodeToText(Number(cur.weather_code ?? 1)),
      isDay: Boolean(cur.is_day ?? 1),
    };
    weatherCache.set(key, { ts: Date.now(), data });
    return data;
  } catch {
    return null;
  }
}

// ============================================================================
// GEOLOCATION & HAVERSINE DISTANCE + GOOGLE MAPS URL HELPERS
// ============================================================================
export function computeDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371; // Earth radius km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function kmToMiles(km: number): number {
  return Math.round(km * 0.621371 * 10) / 10;
}

export function getGoogleMapsEmbedUrl(params: {
  lat: number;
  lng: number;
  label: string;
  zoom?: number;
  mapType?: 'm' | 'k'; // m = roadmap, k = satellite/hybrid
}): string {
  const { lat, lng, label, zoom = 16, mapType = 'm' } = params;
  const q = encodeURIComponent(`${lat},${lng} (${label})`);
  return `https://maps.google.com/maps?q=${q}&t=${mapType}&z=${zoom}&ie=UTF8&iwloc=B&output=embed`;
}

export function getGoogleMapsDirectionsUrl(lat: number, lng: number, address: string): string {
  const dest = encodeURIComponent(`${lat},${lng}`);
  const query = encodeURIComponent(address);
  return `https://www.google.com/maps/dir/?api=1&destination=${dest}&destination_place_id=&query=${query}`;
}

export function getGoogleMapsSearchUrl(name: string, address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${name}, ${address}`
  )}`;
}
