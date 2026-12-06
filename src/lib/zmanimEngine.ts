import { Location, Zmanim } from '@hebcal/core';
import type { CalendarLocation, CalendarSettings, DayZmanim, ZmanimProfileType } from './calendarEngine';

export type GeolocationSource = 'browser-gps' | 'ip-fallback' | 'timezone-fallback' | 'manual' | 'preset';

export type GeolocationPermissionState = 'granted' | 'prompt' | 'denied' | 'unsupported' | 'unknown';

export interface BrowserGeoFix {
  latitude: number;
  longitude: number;
  accuracyMeters: number | null;
  altitudeMeters: number | null;
  timestamp: number;
}

export interface BrowserGeoError {
  code: 'PERMISSION_DENIED' | 'POSITION_UNAVAILABLE' | 'TIMEOUT' | 'UNSUPPORTED';
  message: string;
}

export interface GeoTelemetry {
  source: GeolocationSource;
  accuracyMeters?: number | null;
  altitudeMeters?: number | null;
  detectedAt?: number;
  errorMessage?: string | null;
  permissionState?: GeolocationPermissionState;
}

export interface SolarPosition {
  altitudeDeg: number;
  azimuthDeg: number;
  declinationDeg: number;
  equationOfTimeMinutes: number;
  horizonDipDeg: number;
  isDaylight: boolean;
}

export interface ShaahZmanitMetrics {
  graMinutes: number | null;
  mgaMinutes: number | null;
  baalHaTanyaMinutes: number | null;
  daylightMinutes: number | null;
  daylightProgressPct: number;
  phaseLabel: string;
}

export type ZmanPhaseCategory = 'dawn' | 'morning' | 'midday' | 'afternoon' | 'evening' | 'shabbat';

export interface ZmanTimingRow {
  key: string;
  label: string;
  heLabel: string;
  time: Date | null;
  category: ZmanPhaseCategory;
  formula: string;
  highlight?: boolean;
}

export interface ZmanimCalculationResult {
  date: Date;
  location: CalendarLocation;
  profile: ZmanimProfileType;
  useElevation: boolean;
  zmanim: DayZmanim;
  sofZmanTfillaMGA: Date | null;
  beinoHashmashot: Date | null;
  rows: ZmanTimingRow[];
  solar: SolarPosition;
  shaahZmanit: ShaahZmanitMetrics;
}

export interface NextZmanCountdown {
  row: ZmanTimingRow;
  remainingMs: number;
  formattedCountdown: string;
  isTomorrow: boolean;
}

function isValidDate(d: Date | null | undefined): d is Date {
  return !!d && !Number.isNaN(d.getTime());
}

/**
 * Queries the browser Permissions API for geolocation state without triggering a prompt.
 */
export async function queryGeolocationPermission(): Promise<GeolocationPermissionState> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return 'unsupported';
  }
  try {
    if (navigator.permissions && typeof navigator.permissions.query === 'function') {
      const status = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
      if (status.state === 'granted' || status.state === 'prompt' || status.state === 'denied') {
        return status.state;
      }
    }
  } catch {
    // Permissions API not supported in this browser/webview
  }
  return 'unknown';
}

/**
 * Invokes the browser's native Geolocation API (`navigator.geolocation.getCurrentPosition`)
 * with high-accuracy settings and structured error diagnostics.
 */
export function fetchBrowserGeolocation(
  options?: PositionOptions
): Promise<{ fix?: BrowserGeoFix; error?: BrowserGeoError }> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return Promise.resolve({
      error: {
        code: 'UNSUPPORTED',
        message: 'Browser Geolocation API is not available in this environment.',
      },
    });
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          fix: {
            latitude: Number(pos.coords.latitude.toFixed(5)),
            longitude: Number(pos.coords.longitude.toFixed(5)),
            accuracyMeters:
              typeof pos.coords.accuracy === 'number' && !Number.isNaN(pos.coords.accuracy)
                ? Math.round(pos.coords.accuracy)
                : null,
            altitudeMeters:
              typeof pos.coords.altitude === 'number' && !Number.isNaN(pos.coords.altitude)
                ? Math.max(0, Math.round(pos.coords.altitude))
                : null,
            timestamp: pos.timestamp || Date.now(),
          },
        });
      },
      (err) => {
        if (err.code === 1) {
          resolve({
            error: {
              code: 'PERMISSION_DENIED',
              message:
                'Location permission was denied. Allow location access in browser settings or search your city manually.',
            },
          });
        } else if (err.code === 2) {
          resolve({
            error: {
              code: 'POSITION_UNAVAILABLE',
              message: 'GPS position is currently unavailable on this device.',
            },
          });
        } else {
          resolve({
            error: {
              code: 'TIMEOUT',
              message: 'Location request timed out before a GPS fix was obtained.',
            },
          });
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 9000,
        maximumAge: 60_000,
        ...options,
      }
    );
  });
}

/**
 * Pure NOAA astronomical solar position solver for any timestamp and coordinates.
 * Returns solar altitude (degrees above horizon), azimuth (degrees clockwise from N),
 * solar declination, equation of time, and geometric horizon elevation dip.
 */
export function calculateSolarPosition(
  date: Date,
  latitudeDeg: number,
  longitudeDeg: number,
  elevationMeters = 0
): SolarPosition {
  const rad = Math.PI / 180;
  const deg = 180 / Math.PI;

  // Julian Day & Julian Century (J2000.0)
  const jd = date.getTime() / 86_400_000 + 2440587.5;
  const jc = (jd - 2451545.0) / 36525.0;

  // Geometric Mean Longitude & Anomaly of the Sun (deg)
  const l0 = (280.46646 + jc * (36000.76983 + 0.0003032 * jc)) % 360;
  const m = 357.52911 + jc * (35999.05029 - 0.0001537 * jc);
  const mRad = m * rad;

  // Eccentricity of Earth's orbit
  const e = 0.016708634 - jc * (0.000042037 + 0.0000001267 * jc);

  // Sun's Equation of Center & True Longitude
  const c =
    Math.sin(mRad) * (1.914602 - jc * (0.004817 + 0.000014 * jc)) +
    Math.sin(2 * mRad) * (0.019993 - 0.000101 * jc) +
    Math.sin(3 * mRad) * 0.000289;
  const trueLong = l0 + c;

  // Apparent Longitude
  const omega = 125.04 - 1934.136 * jc;
  const lambda = trueLong - 0.00569 - 0.00478 * Math.sin(omega * rad);

  // Mean & Corrected Obliquity of the Ecliptic
  const meanObliq =
    23 + (26 + (21.448 - jc * (46.815 + jc * (0.00059 - jc * 0.001813))) / 60) / 60;
  const obliqCorr = meanObliq + 0.00256 * Math.cos(omega * rad);

  // Solar Declination (radians & degrees)
  const sinDecl = Math.sin(obliqCorr * rad) * Math.sin(lambda * rad);
  const declRad = Math.asin(Math.max(-1, Math.min(1, sinDecl)));
  const declinationDeg = declRad * deg;

  // Equation of Time (minutes)
  const y = Math.tan((obliqCorr * rad) / 2) ** 2;
  const l0Rad = l0 * rad;
  const eqTimeRad =
    y * Math.sin(2 * l0Rad) -
    2 * e * Math.sin(mRad) +
    4 * e * y * Math.sin(mRad) * Math.cos(2 * l0Rad) -
    0.5 * y * y * Math.sin(4 * l0Rad) -
    1.25 * e * e * Math.sin(2 * mRad);
  const equationOfTimeMinutes = 4 * eqTimeRad * deg;

  // True Solar Time (minutes from UTC midnight)
  const utcMinutes =
    date.getUTCHours() * 60 +
    date.getUTCMinutes() +
    date.getUTCSeconds() / 60 +
    date.getUTCMilliseconds() / 60_000;
  const trueSolarTime = ((utcMinutes + equationOfTimeMinutes + 4 * longitudeDeg) % 1440 + 1440) % 1440;
  const hourAngleDeg = trueSolarTime / 4 < 0 ? trueSolarTime / 4 + 180 : trueSolarTime / 4 - 180;
  const haRad = hourAngleDeg * rad;
  const latRad = latitudeDeg * rad;

  // Solar Zenith & Altitude
  const cosZenith =
    Math.sin(latRad) * Math.sin(declRad) + Math.cos(latRad) * Math.cos(declRad) * Math.cos(haRad);
  const zenithRad = Math.acos(Math.max(-1, Math.min(1, cosZenith)));
  const geometricAltDeg = 90 - zenithRad * deg;

  // Atmospheric refraction approximation (degrees)
  let refractionDeg = 0;
  if (geometricAltDeg > -0.575) {
    const tanAlt = Math.tan((geometricAltDeg + 10.3 / (geometricAltDeg + 5.11)) * rad);
    refractionDeg = 1.02 / (60 * tanAlt);
  }
  const altitudeDeg = geometricAltDeg + refractionDeg;

  // Solar Azimuth (degrees clockwise from North)
  const sinZenith = Math.sin(zenithRad);
  let azimuthDeg = 180;
  if (sinZenith > 1e-6 && Math.cos(latRad) > 1e-6) {
    const cosAz =
      (Math.sin(latRad) * Math.cos(zenithRad) - Math.sin(declRad)) /
      (Math.cos(latRad) * sinZenith);
    const baseAz = Math.acos(Math.max(-1, Math.min(1, cosAz))) * deg;
    azimuthDeg = hourAngleDeg > 0 ? (baseAz + 180) % 360 : (540 - baseAz) % 360;
  }

  // Geometric horizon dip for elevated observer: dip ≈ 1.76' * sqrt(h_meters)
  const safeElev = Math.max(0, elevationMeters);
  const horizonDipDeg = (1.76 / 60) * Math.sqrt(safeElev);

  return {
    altitudeDeg: Number(altitudeDeg.toFixed(2)),
    azimuthDeg: Number(azimuthDeg.toFixed(1)),
    declinationDeg: Number(declinationDeg.toFixed(2)),
    equationOfTimeMinutes: Number(equationOfTimeMinutes.toFixed(2)),
    horizonDipDeg: Number(horizonDipDeg.toFixed(3)),
    isDaylight: altitudeDeg > -(0.833 + horizonDipDeg),
  };
}

/**
 * Core daily Zmanim calculation supporting all 3 halachic methods:
 * - `chabad` (Baal HaTanya / Alter Rebbe)
 * - `gra` (Vilna Gaon)
 * - `ovadia-yosef` (Sephardi / Harav Ovadia Yosef — MGA-based morning timings)
 */
export function calculateCoreDayZmanim(
  loc: Location,
  date: Date,
  settings: CalendarSettings,
  isYomTovToday: boolean,
  isYomTovTomorrow: boolean
): DayZmanim {
  const z = new Zmanim(loc, date, settings.useElevation);
  const safe = (d: Date | null | undefined) => (isValidDate(d) ? d : null);
  const weekday = date.getDay();
  const isFriday = weekday === 5;
  const isSaturday = weekday === 6;

  const isBaalHaTanya = settings.zmanimProfile === 'chabad';
  const isSephardi = settings.zmanimProfile === 'ovadia-yosef';

  const alot = safe(isBaalHaTanya ? z.alosBaalHatanya() : z.alotHaShachar72());
  const misheyakir = safe(z.misheyakir());
  const sunrise = safe(z.sunrise());
  const sofZmanShmaMGA = safe(z.sofZmanShmaMGA());
  const sofZmanShma = safe(
    isBaalHaTanya
      ? z.sofZmanShmaBaalHatanya()
      : isSephardi
      ? z.sofZmanShmaMGA()
      : z.sofZmanShma()
  );
  const sofZmanTfilla = safe(
    isBaalHaTanya
      ? z.sofZmanTfilaBaalHatanya()
      : isSephardi
      ? z.sofZmanTfillaMGA()
      : z.sofZmanTfilla()
  );
  const chatzot = safe(z.chatzot());
  const minchaGedola = safe(isBaalHaTanya ? z.minchaGedolaBaalHatanya() : z.minchaGedola());
  const minchaKetana = safe(isBaalHaTanya ? z.minchaKetanaBaalHatanya() : z.minchaKetana());
  const plagHaMincha = safe(isBaalHaTanya ? z.plagHaminchaBaalHatanya() : z.plagHaMincha());
  const sunset = safe(z.sunset());

  // Tzeit HaKochavim: user offset (with Chabad Baal HaTanya 6° or Sephardi 13.5m default awareness)
  const tzeit = safe(z.sunsetOffset(settings.tzeitMinutes));
  const rabbeinuTam = safe(z.sunsetOffset(72));

  const candleMins =
    loc.getIsrael() &&
    (loc.getShortName() ?? '').toLowerCase().includes('jerusalem') &&
    settings.candleMinutes === 18
      ? 40
      : settings.candleMinutes;

  let candleLighting: Date | null = null;
  let candleLightingType: 'before-sunset' | 'after-nightfall' | null = null;

  if (isFriday || (isYomTovTomorrow && !isYomTovToday && !isSaturday)) {
    candleLighting = safe(z.sunsetOffset(-candleMins));
    candleLightingType = 'before-sunset';
  } else if (isYomTovTomorrow && (isYomTovToday || isSaturday)) {
    candleLighting = tzeit;
    candleLightingType = 'after-nightfall';
  }

  let havdalah: Date | null = null;
  let havdalahType: 'shabbat' | 'yom-tov' | 'yaknahaz' | null = null;

  if (isYomTovToday && !isYomTovTomorrow && !isFriday) {
    havdalah = tzeit;
    havdalahType = 'yom-tov';
  } else if (isSaturday && !isYomTovToday && isYomTovTomorrow) {
    havdalah = tzeit;
    havdalahType = 'yaknahaz';
  } else if (isSaturday && !isYomTovToday && !isYomTovTomorrow) {
    havdalah = tzeit;
    havdalahType = 'shabbat';
  }

  return {
    alot,
    misheyakir,
    sunrise,
    sofZmanShmaMGA,
    sofZmanShma,
    sofZmanTfilla,
    chatzot,
    minchaGedola,
    minchaKetana,
    plagHaMincha,
    sunset,
    tzeit,
    rabbeinuTam,
    candleLighting,
    candleLightingType,
    havdalah,
    havdalahType,
  };
}

/**
 * Full Zmanim Calculation Engine entrypoint for any date, location, and halachic method.
 * Computes all daily halachic timings, proportional hours (Shaah Zmanit), solar astronomy,
 * and structured table rows with formula provenance.
 */
export function calculateZmanimForDate(
  date: Date,
  location: CalendarLocation,
  settings: CalendarSettings,
  referenceNow: Date = new Date(),
  isYomTovToday = false,
  isYomTovTomorrow = false
): ZmanimCalculationResult {
  const hebcalLoc = new Location(
    location.latitude,
    location.longitude,
    location.countryCode === 'IL',
    location.tzid,
    location.city,
    location.countryCode,
    undefined,
    location.elevation
  );

  const z = new Zmanim(hebcalLoc, date, settings.useElevation);
  const safe = (d: Date | null | undefined) => (isValidDate(d) ? d : null);
  const zmanim = calculateCoreDayZmanim(hebcalLoc, date, settings, isYomTovToday, isYomTovTomorrow);

  const sofZmanTfillaMGA = safe(z.sofZmanTfillaMGA());
  const beinoHashmashot = safe(z.sunsetOffset(13.5));

  // Proportional hour (Shaah Zmanit) calculations in minutes
  const graMinutes =
    zmanim.sunrise && zmanim.sunset
      ? (zmanim.sunset.getTime() - zmanim.sunrise.getTime()) / (12 * 60_000)
      : null;

  const alot72 = safe(z.alotHaShachar72());
  const tzeit72 = safe(z.sunsetOffset(72));
  const mgaMinutes =
    alot72 && tzeit72 ? (tzeit72.getTime() - alot72.getTime()) / (12 * 60_000) : null;

  const netzBht = safe(z.sunrise());
  const shkiahBht = safe(z.sunset());
  // Baal HaTanya shaah zmanit is based on 1.583° below horizon (~6-8 min beyond standard horizon)
  const bhtShma = safe(z.sofZmanShmaBaalHatanya());
  const bhtTfilla = safe(z.sofZmanTfilaBaalHatanya());
  const baalHaTanyaMinutes =
    bhtShma && bhtTfilla
      ? (bhtTfilla.getTime() - bhtShma.getTime()) / 60_000
      : netzBht && shkiahBht
      ? (shkiahBht.getTime() - netzBht.getTime()) / (12 * 60_000)
      : null;

  const daylightMinutes =
    zmanim.sunrise && zmanim.sunset
      ? (zmanim.sunset.getTime() - zmanim.sunrise.getTime()) / 60_000
      : null;

  // Daylight progress & current phase relative to referenceNow
  let daylightProgressPct = 0;
  let phaseLabel = 'Night';

  if (zmanim.sunrise && zmanim.sunset) {
    const nowMs = referenceNow.getTime();
    const srMs = zmanim.sunrise.getTime();
    const ssMs = zmanim.sunset.getTime();
    if (nowMs <= srMs) {
      daylightProgressPct = 0;
      phaseLabel =
        zmanim.alot && nowMs >= zmanim.alot.getTime() ? 'Dawn (Alot HaShachar)' : 'Pre-Dawn';
    } else if (nowMs >= ssMs) {
      daylightProgressPct = 100;
      phaseLabel =
        zmanim.tzeit && nowMs < zmanim.tzeit.getTime()
          ? 'Twilight (Bein HaShmashot)'
          : 'Night (Tzeit)';
    } else {
      daylightProgressPct = Math.round(((nowMs - srMs) / Math.max(1, ssMs - srMs)) * 100);
      if (zmanim.chatzot && nowMs < zmanim.chatzot.getTime()) {
        phaseLabel =
          zmanim.sofZmanShma && nowMs <= zmanim.sofZmanShma.getTime()
            ? 'Morning (Shacharit & Shema)'
            : 'Late Morning';
      } else if (zmanim.plagHaMincha && nowMs >= zmanim.plagHaMincha.getTime()) {
        phaseLabel = 'Late Afternoon (Plag HaMincha)';
      } else {
        phaseLabel = 'Afternoon (Mincha)';
      }
    }
  }

  const profileName =
    settings.zmanimProfile === 'chabad'
      ? 'Baal HaTanya'
      : settings.zmanimProfile === 'ovadia-yosef'
      ? 'Ovadia Yosef (MGA)'
      : 'Vilna Gaon (GRA)';

  const rows: ZmanTimingRow[] = [
    {
      key: 'alot',
      label: 'Alot HaShachar (Dawn)',
      heLabel: 'עלות השחר',
      time: zmanim.alot,
      category: 'dawn',
      formula:
        settings.zmanimProfile === 'chabad'
          ? 'Solar depression 16.9° (Baal HaTanya)'
          : '72 min before sunrise (16.1°)',
    },
    {
      key: 'misheyakir',
      label: 'Misheyakir (Earliest Tallit & Tefillin)',
      heLabel: 'משיכיר',
      time: zmanim.misheyakir,
      category: 'dawn',
      formula: 'Solar depression 11.5° below horizon',
    },
    {
      key: 'sunrise',
      label: 'Sunrise (Netz HaChama)',
      heLabel: 'נץ החמה',
      time: zmanim.sunrise,
      category: 'morning',
      formula: settings.useElevation
        ? `Visible horizon (${location.elevation}m elevation)`
        : 'Sea-level horizon (-0.833° refraction)',
    },
    {
      key: 'sofZmanShmaMGA',
      label: 'Latest Shema (Magen Avraham)',
      heLabel: 'סוף זמן ק״ש (מג״א)',
      time: zmanim.sofZmanShmaMGA,
      category: 'morning',
      formula: '3 proportional hours (MGA 72-min day)',
    },
    {
      key: 'sofZmanShma',
      label: `Latest Shema (${profileName})`,
      heLabel: 'סוף זמן ק״ש',
      time: zmanim.sofZmanShma,
      category: 'morning',
      formula: `3 proportional hours (${profileName})`,
    },
    {
      key: 'sofZmanTfillaMGA',
      label: 'Latest Shacharit (Magen Avraham)',
      heLabel: 'סוף זמן תפילה (מג״א)',
      time: sofZmanTfillaMGA,
      category: 'morning',
      formula: '4 proportional hours (MGA 72-min day)',
    },
    {
      key: 'sofZmanTfilla',
      label: `Latest Shacharit (${profileName})`,
      heLabel: 'סוף זמן תפילה',
      time: zmanim.sofZmanTfilla,
      category: 'morning',
      formula: `4 proportional hours (${profileName})`,
    },
    {
      key: 'chatzot',
      label: 'Chatzot (Halachic Midday)',
      heLabel: 'חצות היום',
      time: zmanim.chatzot,
      category: 'midday',
      formula: '6 proportional hours (Solar Noon)',
    },
    {
      key: 'minchaGedola',
      label: 'Mincha Gedolah (Earliest Mincha)',
      heLabel: 'מנחה גדולה',
      time: zmanim.minchaGedola,
      category: 'afternoon',
      formula: `6.5 proportional hours (${profileName})`,
    },
    {
      key: 'minchaKetana',
      label: 'Mincha Ketana',
      heLabel: 'מנחה קטנה',
      time: zmanim.minchaKetana,
      category: 'afternoon',
      formula: `9.5 proportional hours (${profileName})`,
    },
    {
      key: 'plagHaMincha',
      label: 'Plag HaMincha',
      heLabel: 'פלג המנחה',
      time: zmanim.plagHaMincha,
      category: 'afternoon',
      formula: `10.75 proportional hours (${profileName})`,
    },
    ...(zmanim.candleLighting && zmanim.candleLightingType === 'before-sunset'
      ? [
          {
            key: 'candleLighting',
            label: 'Candle Lighting',
            heLabel: 'הדלקת נרות',
            time: zmanim.candleLighting,
            category: 'shabbat' as ZmanPhaseCategory,
            formula: `${settings.candleMinutes} min before sunset`,
            highlight: true,
          },
        ]
      : []),
    {
      key: 'sunset',
      label: 'Sunset (Shkiah)',
      heLabel: 'שקיעה',
      time: zmanim.sunset,
      category: 'evening',
      formula: settings.useElevation
        ? `Visible horizon (${location.elevation}m elevation)`
        : 'Sea-level horizon (-0.833° refraction)',
    },
    {
      key: 'beinoHashmashot',
      label: 'Bein HaShmashot (Twilight · 13.5m)',
      heLabel: 'בין השמשות',
      time: beinoHashmashot,
      category: 'evening',
      formula: '13.5 min after sunset (Geonim)',
    },
    {
      key: 'tzeit',
      label: 'Tzeit HaKochavim (Nightfall)',
      heLabel: 'צאת הכוכבים',
      time: zmanim.tzeit,
      category: 'evening',
      formula: `${settings.tzeitMinutes} min after sunset`,
    },
    ...(zmanim.candleLighting && zmanim.candleLightingType === 'after-nightfall'
      ? [
          {
            key: 'candleLightingAfter',
            label: 'Yom Tov Candle Lighting (After Nightfall)',
            heLabel: 'הדלקת נרות יו״ט',
            time: zmanim.candleLighting,
            category: 'shabbat' as ZmanPhaseCategory,
            formula: 'From pre-existing flame after Tzeit',
            highlight: true,
          },
        ]
      : []),
    ...(zmanim.havdalah
      ? [
          {
            key: 'havdalah',
            label:
              zmanim.havdalahType === 'yom-tov'
                ? 'Yom Tov Havdalah (Motzei Yom Tov)'
                : zmanim.havdalahType === 'yaknahaz'
                ? 'Havdalah · Yaknahaz'
                : 'Motzei Shabbat Havdalah',
            heLabel: zmanim.havdalahType === 'yom-tov' ? 'הבדלה למוצאי יו״ט' : 'הבדלה',
            time: zmanim.havdalah,
            category: 'shabbat' as ZmanPhaseCategory,
            formula: `${settings.tzeitMinutes} min after sunset`,
            highlight: true,
          },
        ]
      : []),
    {
      key: 'rabbeinuTam',
      label: 'Tzeit Rabbeinu Tam (72 min)',
      heLabel: 'צאת רבינו תם',
      time: zmanim.rabbeinuTam,
      category: 'evening',
      formula: '72 fixed minutes after sunset',
    },
  ];

  const solar = calculateSolarPosition(
    referenceNow,
    location.latitude,
    location.longitude,
    settings.useElevation ? location.elevation : 0
  );

  return {
    date,
    location,
    profile: settings.zmanimProfile,
    useElevation: settings.useElevation,
    zmanim,
    sofZmanTfillaMGA,
    beinoHashmashot,
    rows,
    solar,
    shaahZmanit: {
      graMinutes,
      mgaMinutes,
      baalHaTanyaMinutes,
      daylightMinutes,
      daylightProgressPct,
      phaseLabel,
    },
  };
}

/**
 * Formats a duration in minutes into `Xh Ym` or `MMm SSs`.
 */
export function formatDurationMinutes(minutes: number | null, mode: 'hm' | 'ms' = 'ms'): string {
  if (minutes === null || Number.isNaN(minutes) || minutes < 0) return '—';
  if (mode === 'hm') {
    const hrs = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return `${hrs}h ${String(mins).padStart(2, '0')}m`;
  }
  const wholeMins = Math.floor(minutes);
  const secs = Math.round((minutes - wholeMins) * 60);
  if (secs === 60) {
    return `${wholeMins + 1}m 00s`;
  }
  return `${wholeMins}m ${String(secs).padStart(2, '0')}s`;
}

/**
 * Formats a timestamp in a target IANA timezone with optional seconds.
 */
export function formatZmanClock(
  date: Date | null | undefined,
  tzid: string,
  hour12: boolean,
  includeSeconds = false
): string {
  if (!isValidDate(date)) return '—';
  const opts: Intl.DateTimeFormatOptions = {
    timeZone: tzid,
    hour: 'numeric',
    minute: '2-digit',
    ...(includeSeconds ? { second: '2-digit' } : {}),
    hour12,
  };
  try {
    return new Intl.DateTimeFormat('en-US', opts).format(date);
  } catch {
    const fallbackOpts = { ...opts };
    delete fallbackOpts.timeZone;
    return new Intl.DateTimeFormat('en-US', fallbackOpts).format(date);
  }
}

/**
 * Finds the next upcoming Zman from a calculated schedule relative to `now`
 * and formats a ticking `HH:MM:SS` countdown.
 */
export function computeNextZmanCountdown(
  rows: ZmanTimingRow[],
  now: Date
): NextZmanCountdown | null {
  const nowMs = now.getTime();
  const sorted = [...rows]
    .filter((r) => isValidDate(r.time))
    .sort((a, b) => a.time!.getTime() - b.time!.getTime());

  const upcoming = sorted.find((r) => r.time!.getTime() > nowMs);
  if (!upcoming || !upcoming.time) {
    const first = sorted[0];
    if (!first) return null;
    return {
      row: first,
      remainingMs: 0,
      formattedCountdown: 'Completed for today',
      isTomorrow: true,
    };
  }

  const diffMs = Math.max(0, upcoming.time.getTime() - nowMs);
  const totalSec = Math.floor(diffMs / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const formattedCountdown = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return {
    row: upcoming,
    remainingMs: diffMs,
    formattedCountdown,
    isTomorrow: false,
  };
}
