import React, { useState, useMemo, useEffect } from 'react';
import {
  Clock,
  Flame,
  Sun,
  BookOpen,
  CalendarPlus,
  Check,
  Copy,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  LocateFixed,
  Compass,
  Mountain,
  AlertCircle,
  Moon,
  Calendar as CalendarIcon,
} from 'lucide-react';
import { HDate } from '@hebcal/core';
import {
  CalendarDay,
  CalendarSettings,
  CustomCalendarEvent,
  GeneratedCalendar,
  PersonalHebrewEvent,
  WEEKDAY_NAMES,
  ZmanimProfileType,
  formatDateKey,
  getEventsForDay,
  normalizeHebrewName,
} from '../lib/calendarEngine';
import {
  GeoTelemetry,
  ZmanPhaseCategory,
  calculateZmanimForDate,
  computeNextZmanCountdown,
  formatDurationMinutes,
  formatZmanClock,
} from '../lib/zmanimEngine';
import { useSimpleMode } from '../context/SimpleModeContext';

const PROFILE_OPTIONS: { id: ZmanimProfileType; label: string; shortLabel: string }[] = [
  { id: 'chabad', label: 'Baal HaTanya / Chabad', shortLabel: 'Baal HaTanya' },
  { id: 'gra', label: 'Vilna Gaon (GRA)', shortLabel: 'Vilna Gaon' },
  { id: 'ovadia-yosef', label: 'Sephardi / Ovadia Yosef', shortLabel: 'Ovadia Yosef' },
];

type PhaseFilter = 'all' | 'morning' | 'afternoon' | 'evening';

function parseIsoDateLocal(iso: string): Date | null {
  const parts = iso.split('-');
  if (parts.length !== 3) return null;
  const y = Number.parseInt(parts[0], 10);
  const m = Number.parseInt(parts[1], 10) - 1;
  const d = Number.parseInt(parts[2], 10);
  const dt = new Date(y, m, d, 12, 0, 0);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

function isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function TodayZmanimView({
  calendar,
  settings,
  specialEvents,
  personalHebrewEvents,
  customEvents = [],
  onExportIcs,
  onDetectLocation,
  detectingGeo = false,
  geoTelemetry,
  onChangeZmanimProfile,
  onToggleElevation,
  onToggleHour12,
}: {
  calendar: GeneratedCalendar;
  settings: CalendarSettings;
  specialEvents: Record<string, string[]>;
  personalHebrewEvents: PersonalHebrewEvent[];
  customEvents?: CustomCalendarEvent[];
  onExportIcs: () => void;
  onDetectLocation?: () => void;
  detectingGeo?: boolean;
  geoTelemetry?: GeoTelemetry;
  onChangeZmanimProfile?: (profile: ZmanimProfileType) => void;
  onToggleElevation?: (useElevation: boolean) => void;
  onToggleHour12?: (hour12: boolean) => void;
}) {
  const { simpleMode } = useSimpleMode();
  const allDays = useMemo(
    () =>
      calendar.months.flatMap((m) =>
        m.weeks.flat().filter((d): d is CalendarDay => d !== null)
      ),
    [calendar]
  );

  const dayLookupByKey = useMemo(() => {
    const map = new Map<string, CalendarDay>();
    for (const d of allDays) {
      map.set(formatDateKey(d.date), d);
    }
    return map;
  }, [allDays]);

  const [selectedDateKey, setSelectedDateKey] = useState<string>(() => {
    const todayMatch = allDays.find((d) => d.isToday);
    if (todayMatch) return formatDateKey(todayMatch.date);
    return formatDateKey(new Date());
  });
  const [now, setNow] = useState<Date>(() => new Date());
  const [phaseFilter, setPhaseFilter] = useState<PhaseFilter>('all');
  const [showSeconds, setShowSeconds] = useState<boolean>(false);
  const [copiedWebcal, setCopiedWebcal] = useState<boolean>(false);

  // Live 1-second clock tick for accurate next-Zman countdown & solar altitude
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const selectedDate = useMemo(
    () => parseIsoDateLocal(selectedDateKey) ?? new Date(),
    [selectedDateKey]
  );

  const isViewingToday = isSameLocalDay(selectedDate, now);

  // Match the selected date against the generated calendar year (if in range) for Yom Tov / Parsha / Yahrzeit context
  const matchedCalendarDay = dayLookupByKey.get(selectedDateKey) ?? null;
  const tomorrowKey = useMemo(() => {
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + 1);
    return formatDateKey(next);
  }, [selectedDate]);
  const matchedTomorrowDay = dayLookupByKey.get(tomorrowKey) ?? null;

  const isYomTovToday = matchedCalendarDay?.holidays.some((h) => h.isYomTov) ?? false;
  const isYomTovTomorrow = matchedTomorrowDay?.holidays.some((h) => h.isYomTov) ?? false;

  // Run the dedicated Zmanim Calculation Engine for the active date, coordinates, and method
  const calculation = useMemo(
    () =>
      calculateZmanimForDate(
        selectedDate,
        calendar.location,
        settings,
        now,
        isYomTovToday,
        isYomTovTomorrow
      ),
    [selectedDate, calendar.location, settings, now, isYomTovToday, isYomTovTomorrow]
  );

  // Hebrew date label (works for any arbitrary date, even outside the generated year)
  const hebrewMeta = useMemo(() => {
    if (matchedCalendarDay) {
      return {
        dateStr: `${matchedCalendarDay.hebrewDate}, ${matchedCalendarDay.hebrewYear}`,
        gematriya: matchedCalendarDay.hebrewGematriya,
      };
    }
    const hd = new HDate(selectedDate);
    const monthName = normalizeHebrewName(hd.getMonthName());
    return {
      dateStr: `${hd.getDate()} ${monthName}, ${hd.getFullYear()}`,
      gematriya: hd.renderGematriya(),
    };
  }, [matchedCalendarDay, selectedDate]);

  // 7-day horizontal touch strip centered on selectedDate
  const weekStrip = useMemo(() => {
    const strip: { date: Date; key: string; hebrewDay: number; isToday: boolean }[] = [];
    for (let offset = -3; offset <= 3; offset++) {
      const dt = new Date(selectedDate);
      dt.setDate(dt.getDate() + offset);
      const key = formatDateKey(dt);
      const hd = new HDate(dt);
      strip.push({
        date: dt,
        key,
        hebrewDay: hd.getDate(),
        isToday: isSameLocalDay(dt, now),
      });
    }
    return strip;
  }, [selectedDate, now]);

  const nextZman = useMemo(
    () => computeNextZmanCountdown(calculation.rows, now),
    [calculation.rows, now]
  );

  const filteredRows = useMemo(() => {
    if (phaseFilter === 'all') return calculation.rows;
    const allowed: Record<PhaseFilter, ZmanPhaseCategory[]> = {
      all: ['dawn', 'morning', 'midday', 'afternoon', 'evening', 'shabbat'],
      morning: ['dawn', 'morning', 'midday'],
      afternoon: ['midday', 'afternoon'],
      evening: ['evening', 'shabbat'],
    };
    return calculation.rows.filter((r) => allowed[phaseFilter].includes(r.category));
  }, [calculation.rows, phaseFilter]);

  const shiftSelectedDay = (delta: number) => {
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + delta);
    setSelectedDateKey(formatDateKey(next));
  };

  const webcalUrl = useMemo(() => {
    const host = typeof window !== 'undefined' ? window.location.host : 'luach.app';
    const citySlug = calendar.location.city.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return `webcal://${host}/feeds/${citySlug}-${calendar.year}-${settings.minhag}.ics`;
  }, [calendar.location.city, calendar.year, settings.minhag]);

  const handleCopyWebcal = () => {
    navigator.clipboard?.writeText(webcalUrl);
    setCopiedWebcal(true);
    setTimeout(() => setCopiedWebcal(false), 2200);
  };

  const dayEvents = matchedCalendarDay
    ? getEventsForDay(matchedCalendarDay, specialEvents, personalHebrewEvents, customEvents)
    : [];

  const sourceLabel = useMemo(() => {
    if (!geoTelemetry) return 'Location active';
    switch (geoTelemetry.source) {
      case 'browser-gps':
        return geoTelemetry.accuracyMeters
          ? `Browser GPS (±${geoTelemetry.accuracyMeters} m)`
          : 'Browser GPS';
      case 'ip-fallback':
        return 'IP Geolocation';
      case 'timezone-fallback':
        return 'Browser Timezone';
      case 'preset':
        return 'Community Preset';
      default:
        return 'Manual Coordinates';
    }
  }, [geoTelemetry]);

  const liveClockStr = formatZmanClock(now, calendar.location.tzid, settings.hour12, true);
  const progressClamped = Math.max(0, Math.min(100, calculation.shaahZmanit.daylightProgressPct));

  // Solar arc SVG marker point along a semicircular horizon curve (x: 16..284, y: 74..16)
  const arcTheta = Math.PI * (1 - progressClamped / 100);
  const sunX = 150 + 124 * Math.cos(arcTheta);
  const sunY = 74 - 54 * Math.sin(arcTheta);

  if (simpleMode) {
    const simpleDateHeading = new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(selectedDate);

    const simpleKeyRowIds = new Set([
      'alot',
      'sunrise',
      'sofZmanShma',
      'chatzot',
      'candleLighting',
      'candleLightingAfter',
      'sunset',
      'havdalah',
      'tzeit',
    ]);

    const plainDescriptions: Record<string, { title: string; helper: string }> = {
      alot: { title: 'Dawn', helper: 'First light before sunrise' },
      sunrise: { title: 'Sunrise', helper: 'Morning begins' },
      sofZmanShma: { title: 'Latest Morning Shema', helper: 'Finish morning Shema prayer by this time' },
      chatzot: { title: 'Midday', helper: 'Exact middle of the daytime' },
      candleLighting: { title: 'Light Candles', helper: 'Light Shabbat or holiday candles before sunset' },
      candleLightingAfter: { title: 'Light Holiday Candles', helper: 'Light candles after nightfall from an existing flame' },
      sunset: { title: 'Sunset', helper: 'The next Jewish day begins' },
      havdalah: { title: 'Shabbat / Holiday Ends', helper: 'Regular weekday activities resume' },
      tzeit: { title: 'Nightfall', helper: 'Stars appear in the sky' },
    };

    const simpleRows = calculation.rows.filter((r) => simpleKeyRowIds.has(r.key) && r.time);

    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 pb-12">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-2xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">{simpleDateHeading}</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-chabad sm:text-3xl">
                {hebrewMeta.dateStr}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Times for <strong>{calendar.location.name}</strong>
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => shiftSelectedDay(-1)}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-1 rounded-xl border border-border bg-background px-3 text-sm font-semibold text-foreground hover:bg-accent"
              >
                <ChevronLeft className="size-4" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedDateKey(formatDateKey(new Date()))}
                className="min-h-[42px] cursor-pointer rounded-xl border border-border bg-background px-3 text-sm font-semibold text-foreground hover:bg-accent"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => shiftSelectedDay(1)}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-1 rounded-xl border border-border bg-background px-3 text-sm font-semibold text-foreground hover:bg-accent"
              >
                <span>Next</span>
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>

          {isViewingToday && nextZman && nextZman.row.time && (
            <div className="mt-4 rounded-xl border border-primary/30 bg-primary/[0.06] p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                Coming Up Next
              </p>
              <p className="mt-1 text-base font-bold text-foreground">
                {plainDescriptions[nextZman.row.key]?.title ?? nextZman.row.label} at{' '}
                <span className="font-mono tabular-nums text-primary">
                  {formatZmanClock(nextZman.row.time, calendar.location.tzid, settings.hour12, false)}
                </span>{' '}
                <span className="font-normal text-muted-foreground">
                  (in {nextZman.formattedCountdown})
                </span>
              </p>
            </div>
          )}

          {matchedCalendarDay && matchedCalendarDay.holidays.length > 0 && (
            <div className="mt-4 rounded-xl border border-border bg-muted/35 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-chabad">
                Today on the Jewish Calendar
              </p>
              <p className="mt-1 text-base font-semibold text-foreground">
                {matchedCalendarDay.holidays.map((h) => h.name).join(' · ')}
              </p>
            </div>
          )}

          <div className="mt-5 divide-y divide-border rounded-xl border border-border bg-background">
            {simpleRows.map((row) => {
              const info = plainDescriptions[row.key] ?? {
                title: row.label,
                helper: row.formula,
              };
              const isHighlight =
                row.key === 'candleLighting' ||
                row.key === 'candleLightingAfter' ||
                row.key === 'havdalah';
              return (
                <div
                  key={row.key}
                  className={`flex items-center justify-between gap-4 px-4 py-3.5 ${
                    isHighlight ? 'bg-candle/[0.06]' : ''
                  }`}
                >
                  <div>
                    <p
                      className={`text-base font-semibold ${
                        isHighlight ? 'text-candle' : 'text-foreground'
                      }`}
                    >
                      {info.title}
                    </p>
                    <p className="text-xs text-muted-foreground">{info.helper}</p>
                  </div>
                  <span
                    className={`shrink-0 font-mono text-lg font-bold tabular-nums ${
                      isHighlight ? 'text-candle' : 'text-foreground'
                    }`}
                  >
                    {formatZmanClock(row.time, calendar.location.tzid, settings.hour12, false)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            {onDetectLocation && (
              <button
                type="button"
                onClick={onDetectLocation}
                disabled={detectingGeo}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground hover:bg-accent"
              >
                {detectingGeo ? (
                  <Loader2 className="size-4 animate-spin text-primary" />
                ) : (
                  <LocateFixed className="size-4 text-primary" />
                )}
                <span>Use My Location</span>
              </button>
            )}
            <button
              type="button"
              onClick={onExportIcs}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-95"
            >
              <CalendarPlus className="size-4" />
              <span>Add Times to Phone Calendar</span>
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 pb-16">
      {/* 1. Primary Geolocation & Halachic Clock Header */}
      <section className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
              <span className="font-semibold text-primary">Zmanim Calculation Engine</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-foreground">{calendar.location.name}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[11px] tabular-nums">
                {calendar.location.latitude.toFixed(4)}°{calendar.location.latitude >= 0 ? 'N' : 'S'},{' '}
                {Math.abs(calendar.location.longitude).toFixed(4)}°
                {calendar.location.longitude >= 0 ? 'E' : 'W'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[11px] tabular-nums">{sourceLabel}</span>
            </div>

            <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="font-editorial text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                {hebrewMeta.dateStr}
              </h2>
              <span dir="rtl" className="text-sm font-medium text-chabad">
                {hebrewMeta.gematriya}
              </span>
            </div>

            <p className="mt-1 text-xs text-muted-foreground">
              {selectedDate.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}{' '}
              · {calendar.location.tzid.replace(/_/g, ' ')}
              {settings.useElevation && calendar.location.elevation > 0
                ? ` · ${calendar.location.elevation} m elevation`
                : ' · Sea-level horizon'}
            </p>
          </div>

          {/* Live Local Clock + Primary Browser GPS Trigger */}
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <div className="text-left sm:text-right">
              <span className="block text-[11px] font-medium text-muted-foreground">
                Local Time ({calendar.location.city})
              </span>
              <span className="font-mono text-2xl font-bold tracking-tight tabular-nums text-foreground">
                {liveClockStr}
              </span>
            </div>

            {onDetectLocation && (
              <button
                type="button"
                onClick={onDetectLocation}
                disabled={detectingGeo}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-95 disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {detectingGeo ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <LocateFixed className="size-3.5" />
                )}
                <span>{detectingGeo ? 'Acquiring GPS…' : 'Use Current GPS Location'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Geolocation Permission / Diagnostic Banner when GPS could not lock */}
        {geoTelemetry?.errorMessage && geoTelemetry.source !== 'browser-gps' && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <AlertCircle className="size-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>
                {geoTelemetry.errorMessage} Currently calculating using{' '}
                <strong className="text-foreground">{sourceLabel}</strong>.
              </span>
            </span>
            {onDetectLocation && (
              <button
                type="button"
                onClick={onDetectLocation}
                disabled={detectingGeo}
                className="cursor-pointer font-semibold text-primary hover:underline whitespace-nowrap shrink-0"
              >
                Retry GPS
              </button>
            )}
          </div>
        )}

        {/* Date Picker & Calculation Controls Row */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
          {/* Date Stepper & Arbitrary Date Picker */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              aria-label="Previous day"
              onClick={() => shiftSelectedDay(-1)}
              className="flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <ChevronLeft className="size-4" />
            </button>

            <label className="relative inline-flex items-center">
              <CalendarIcon className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
              <input
                type="date"
                aria-label="Select date for Zmanim calculation"
                value={selectedDateKey}
                onChange={(e) => {
                  if (e.target.value) setSelectedDateKey(e.target.value);
                }}
                className="min-h-[40px] rounded-lg border border-border bg-background pl-8 pr-2.5 font-mono text-xs font-medium tabular-nums text-foreground outline-none focus:ring-2 focus:ring-ring"
              />
            </label>

            <button
              type="button"
              aria-label="Next day"
              onClick={() => shiftSelectedDay(1)}
              className="flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <ChevronRight className="size-4" />
            </button>

            {!isViewingToday && (
              <button
                type="button"
                onClick={() => setSelectedDateKey(formatDateKey(new Date()))}
                className="min-h-[40px] cursor-pointer rounded-lg border border-border bg-background px-3 text-xs font-semibold text-primary transition-colors hover:bg-accent whitespace-nowrap shrink-0"
              >
                Today
              </button>
            )}
          </div>

          {/* Halachic Calculation Method Segmented Control */}
          <div className="flex flex-wrap items-center gap-2">
            {onChangeZmanimProfile && (
              <div
                role="group"
                aria-label="Halachic calculation method"
                className="inline-flex items-center rounded-lg border border-border bg-muted/40 p-0.5"
              >
                {PROFILE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeZmanimProfile(opt.id)}
                    className={`min-h-[34px] cursor-pointer rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      settings.zmanimProfile === opt.id
                        ? 'bg-card text-foreground shadow-2xs font-semibold'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {opt.shortLabel}
                  </button>
                ))}
              </div>
            )}

            {onToggleElevation && (
              <button
                type="button"
                onClick={() => onToggleElevation(!settings.useElevation)}
                aria-pressed={settings.useElevation}
                title="Adjust sunrise & sunset horizon dip for altitude above sea level"
                className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  settings.useElevation
                    ? 'border-primary/40 bg-primary/10 text-primary font-semibold'
                    : 'border-border bg-background text-muted-foreground hover:text-foreground'
                }`}
              >
                <Mountain className="size-3.5" />
                <span>Elevation</span>
              </button>
            )}

            {onToggleHour12 && (
              <button
                type="button"
                onClick={() => onToggleHour12(!settings.hour12)}
                className="min-h-[38px] cursor-pointer rounded-lg border border-border bg-background px-2.5 font-mono text-xs font-semibold text-foreground transition-colors hover:bg-accent whitespace-nowrap shrink-0"
              >
                {settings.hour12 ? '12h' : '24h'}
              </button>
            )}
          </div>
        </div>

        {/* 7-Day Horizontal Touch Scroller */}
        <div className="mt-4 grid grid-cols-7 gap-1.5">
          {weekStrip.map((d) => {
            const isSelected = d.key === selectedDateKey;
            return (
              <button
                key={d.key}
                type="button"
                onClick={() => setSelectedDateKey(d.key)}
                className={`flex min-h-[56px] cursor-pointer flex-col items-center justify-center rounded-xl border px-1 py-2 transition-colors ${
                  isSelected
                    ? 'border-primary bg-primary text-primary-foreground shadow-2xs'
                    : d.isToday
                    ? 'border-primary/45 bg-primary/[0.07] text-foreground'
                    : 'border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground'
                }`}
              >
                <span className="text-[10px] font-medium uppercase">
                  {WEEKDAY_NAMES[d.date.getDay()]}
                </span>
                <span className="mt-0.5 font-mono text-sm font-bold tabular-nums">
                  {d.date.getDate()}
                </span>
                <span
                  className={`text-[9.5px] font-medium tabular-nums ${
                    isSelected ? 'text-primary-foreground/85' : 'text-chabad'
                  }`}
                >
                  {d.hebrewDay}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Key Solar & Halachic Metrics Row (Next Zman + Sunrise/Sunset/Candle) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Next Upcoming Zman Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-2xs">
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
              <Clock className="size-4" />
              <span>{isViewingToday ? 'Next Upcoming Zman' : 'Selected Date Highlight'}</span>
            </span>
            <span className="font-mono font-semibold tabular-nums text-foreground">
              {isViewingToday && nextZman
                ? nextZman.isTomorrow
                  ? 'All passed today'
                  : `in ${nextZman.formattedCountdown}`
                : calculation.shaahZmanit.phaseLabel}
            </span>
          </div>

          <div className="mt-3">
            <p className="font-mono text-3xl font-bold tracking-tight tabular-nums text-foreground">
              {nextZman
                ? formatZmanClock(
                    nextZman.row.time,
                    calendar.location.tzid,
                    settings.hour12,
                    showSeconds
                  )
                : '—'}
            </p>
            <p className="mt-1 text-xs font-medium text-foreground">
              {nextZman?.row.label ?? 'Sunrise (Netz HaChama)'}
              {settings.bilingual && nextZman?.row.heLabel && (
                <span dir="rtl" className="ml-1.5 text-muted-foreground">
                  · {nextZman.row.heLabel}
                </span>
              )}
            </p>
            {nextZman && (
              <p className="mt-0.5 text-[11px] text-muted-foreground">{nextZman.row.formula}</p>
            )}
          </div>
        </div>

        {/* Sunrise, Sunset & Shabbat/Yom Tov Horizon Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-2xs">
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 font-semibold text-candle">
              {calculation.zmanim.candleLighting || calculation.zmanim.havdalah ? (
                <Flame className="size-4" />
              ) : (
                <Sun className="size-4 text-primary" />
              )}
              <span>
                {calculation.zmanim.havdalah && calculation.zmanim.havdalahType === 'yom-tov'
                  ? 'Motzei Yom Tov · Havdalah'
                  : calculation.zmanim.candleLighting
                  ? 'Erev Shabbat / Yom Tov'
                  : calculation.zmanim.havdalah
                  ? 'Motzei Shabbat · Havdalah'
                  : 'Local Sunrise & Sunset'}
              </span>
            </span>
            <span className="font-mono text-[11px] tabular-nums">
              Daylight {formatDurationMinutes(calculation.shaahZmanit.daylightMinutes, 'hm')}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-4">
            {calculation.zmanim.candleLighting && (
              <div>
                <p className="font-mono text-2xl font-bold tabular-nums text-candle sm:text-3xl">
                  {formatZmanClock(
                    calculation.zmanim.candleLighting,
                    calendar.location.tzid,
                    settings.hour12,
                    showSeconds
                  )}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {calculation.zmanim.candleLightingType === 'after-nightfall'
                    ? 'Yom Tov Candle Lighting (after nightfall)'
                    : `Candle Lighting (${settings.candleMinutes} min before sunset)`}
                </p>
              </div>
            )}
            {calculation.zmanim.havdalah && (
              <div>
                <p className="font-mono text-2xl font-bold tabular-nums text-candle sm:text-3xl">
                  {formatZmanClock(
                    calculation.zmanim.havdalah,
                    calendar.location.tzid,
                    settings.hour12,
                    showSeconds
                  )}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {calculation.zmanim.havdalahType === 'yom-tov'
                    ? `Yom Tov Havdalah (${settings.tzeitMinutes}m after sunset)`
                    : calculation.zmanim.havdalahType === 'yaknahaz'
                    ? 'Havdalah · Yaknahaz'
                    : `Shabbat Havdalah (${settings.tzeitMinutes}m after sunset)`}
                </p>
              </div>
            )}
            {!calculation.zmanim.candleLighting && !calculation.zmanim.havdalah && (
              <div className="flex w-full items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-2xl font-bold tabular-nums text-foreground">
                    {formatZmanClock(
                      calculation.zmanim.sunrise,
                      calendar.location.tzid,
                      settings.hour12,
                      showSeconds
                    )}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">Sunrise (Netz HaChama)</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-2xl font-bold tabular-nums text-foreground">
                    {formatZmanClock(
                      calculation.zmanim.sunset,
                      calendar.location.tzid,
                      settings.hour12,
                      showSeconds
                    )}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">Sunset (Shkiah)</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. Astronomical Solar Horizon & Proportional Hours (Shaah Zmanit) Panel */}
      <section className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Compass className="size-4 text-primary" />
            <h3 className="font-display text-base font-semibold">
              Solar Ephemeris &amp; Proportional Hours (Shaah Zmanit)
            </h3>
          </div>
          <span className="font-mono text-xs tabular-nums text-muted-foreground">
            Sun Alt {calculation.solar.altitudeDeg > 0 ? '+' : ''}
            {calculation.solar.altitudeDeg.toFixed(1)}° · Az {calculation.solar.azimuthDeg.toFixed(0)}° · Decl{' '}
            {calculation.solar.declinationDeg > 0 ? '+' : ''}
            {calculation.solar.declinationDeg.toFixed(1)}°
          </span>
        </div>

        <div className="mt-4 grid items-center gap-5 border-t border-border/70 pt-4 md:grid-cols-12">
          {/* Clean SVG Solar Horizon Arc */}
          <div className="md:col-span-5">
            <svg
              viewBox="0 0 300 92"
              className="h-24 w-full"
              role="img"
              aria-label={`Solar arc progress ${progressClamped}% between sunrise and sunset`}
            >
              {/* Horizon line */}
              <line
                x1="12"
                y1="74"
                x2="288"
                y2="74"
                stroke="currentColor"
                strokeOpacity="0.2"
                strokeWidth="1"
              />
              {/* Full daylight arc track */}
              <path
                d="M 26 74 A 124 54 0 0 1 274 74"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.16"
                strokeWidth="2"
                strokeDasharray="3 4"
              />
              {/* Elapsed daylight arc */}
              {progressClamped > 0 && (
                <path
                  d={`M 26 74 A 124 54 0 0 1 ${sunX.toFixed(1)} ${sunY.toFixed(1)}`}
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth="2.5"
                />
              )}
              {/* Sunrise & Sunset endpoint ticks */}
              <circle cx="26" cy="74" r="3" fill="var(--chabad)" />
              <circle cx="274" cy="74" r="3" fill="var(--candle)" />
              {/* Current Solar Position Marker */}
              <circle
                cx={sunX}
                cy={sunY}
                r="5.5"
                fill={calculation.solar.isDaylight ? 'var(--candle)' : 'var(--primary)'}
                stroke="var(--card)"
                strokeWidth="2"
              />
              {/* Labels */}
              <text
                x="26"
                y="88"
                textAnchor="middle"
                className="fill-muted-foreground font-mono text-[9px]"
              >
                {formatZmanClock(calculation.zmanim.sunrise, calendar.location.tzid, settings.hour12)}
              </text>
              <text
                x="150"
                y="88"
                textAnchor="middle"
                className="fill-muted-foreground font-mono text-[9px]"
              >
                Chatzot {formatZmanClock(calculation.zmanim.chatzot, calendar.location.tzid, settings.hour12)}
              </text>
              <text
                x="274"
                y="88"
                textAnchor="middle"
                className="fill-muted-foreground font-mono text-[9px]"
              >
                {formatZmanClock(calculation.zmanim.sunset, calendar.location.tzid, settings.hour12)}
              </text>
            </svg>
          </div>

          {/* Tabular Proportional Hours Breakdown */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-border/70 pt-3 sm:grid-cols-3 md:col-span-7 md:border-l md:border-t-0 md:pl-5 md:pt-0">
            <div>
              <span className="block text-[11px] text-muted-foreground">Shaah Zmanit (GRA)</span>
              <span className="mt-0.5 block font-mono text-sm font-semibold tabular-nums text-foreground">
                {formatDurationMinutes(calculation.shaahZmanit.graMinutes, 'ms')}
              </span>
              <span className="text-[10.5px] text-muted-foreground">Netz → Shkiah ÷ 12</span>
            </div>

            <div>
              <span className="block text-[11px] text-muted-foreground">Shaah Zmanit (MGA)</span>
              <span className="mt-0.5 block font-mono text-sm font-semibold tabular-nums text-foreground">
                {formatDurationMinutes(calculation.shaahZmanit.mgaMinutes, 'ms')}
              </span>
              <span className="text-[10.5px] text-muted-foreground">Alot 72m → Tzeit 72m ÷ 12</span>
            </div>

            <div>
              <span className="block text-[11px] text-muted-foreground">Baal HaTanya Hour</span>
              <span className="mt-0.5 block font-mono text-sm font-semibold tabular-nums text-foreground">
                {formatDurationMinutes(calculation.shaahZmanit.baalHaTanyaMinutes, 'ms')}
              </span>
              <span className="text-[10.5px] text-muted-foreground">1.583° horizon basis</span>
            </div>

            <div>
              <span className="block text-[11px] text-muted-foreground">Daylight Length</span>
              <span className="mt-0.5 block font-mono text-sm font-semibold tabular-nums text-foreground">
                {formatDurationMinutes(calculation.shaahZmanit.daylightMinutes, 'hm')}
              </span>
              <span className="text-[10.5px] text-muted-foreground">
                {progressClamped}% elapsed
              </span>
            </div>

            <div>
              <span className="block text-[11px] text-muted-foreground">Equation of Time</span>
              <span className="mt-0.5 block font-mono text-sm font-semibold tabular-nums text-foreground">
                {calculation.solar.equationOfTimeMinutes > 0 ? '+' : ''}
                {calculation.solar.equationOfTimeMinutes.toFixed(1)} min
              </span>
              <span className="text-[10.5px] text-muted-foreground">Solar noon offset</span>
            </div>

            <div>
              <span className="block text-[11px] text-muted-foreground">Current Phase</span>
              <span className="mt-0.5 block text-xs font-semibold text-primary">
                {calculation.shaahZmanit.phaseLabel}
              </span>
              <span className="text-[10.5px] text-muted-foreground">
                Dip {calculation.solar.horizonDipDeg.toFixed(2)}°
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Complete Calculated Halachic Zmanim Schedule */}
      <section className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
          <div>
            <h3 className="font-display text-base font-semibold">
              Calculated Halachic Timings ({filteredRows.length})
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {PROFILE_OPTIONS.find((p) => p.id === settings.zmanimProfile)?.label} ·{' '}
              {calendar.location.city} ({calendar.location.latitude.toFixed(4)}°,{' '}
              {calendar.location.longitude.toFixed(4)}°)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-lg border border-border bg-muted/40 p-0.5 text-xs">
              {(
                [
                  ['all', 'All'],
                  ['morning', 'Morning'],
                  ['afternoon', 'Afternoon'],
                  ['evening', 'Evening'],
                ] as [PhaseFilter, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPhaseFilter(id)}
                  className={`min-h-[32px] cursor-pointer rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    phaseFilter === id
                      ? 'bg-card text-foreground shadow-2xs font-semibold'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowSeconds((s) => !s)}
              aria-pressed={showSeconds}
              className={`min-h-[34px] cursor-pointer rounded-lg border px-2.5 font-mono text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                showSeconds
                  ? 'border-primary/40 bg-primary/10 text-primary font-semibold'
                  : 'border-border bg-background text-muted-foreground hover:text-foreground'
              }`}
            >
              {showSeconds ? 'HH:MM:SS' : 'HH:MM'}
            </button>
          </div>
        </div>

        <div className="divide-y divide-border/60 border-t border-border/70">
          {filteredRows.map((row) => {
            const isNext =
              isViewingToday && nextZman && !nextZman.isTomorrow && nextZman.row.key === row.key;
            const isPast =
              isViewingToday && row.time !== null && row.time.getTime() < now.getTime();

            return (
              <div
                key={row.key}
                className={`flex min-h-[48px] items-center justify-between gap-4 px-2 py-2.5 transition-colors ${
                  isNext
                    ? 'bg-primary/[0.06]'
                    : row.highlight
                    ? 'bg-candle/[0.05]'
                    : 'hover:bg-accent/35'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                    <span
                      className={`font-semibold ${
                        row.highlight
                          ? 'text-candle'
                          : isNext
                          ? 'text-primary'
                          : isPast
                          ? 'text-muted-foreground'
                          : 'text-foreground'
                      }`}
                    >
                      {row.label}
                    </span>
                    {settings.bilingual && (
                      <span dir="rtl" className="text-[11px] text-muted-foreground">
                        · {row.heLabel}
                      </span>
                    )}
                    {isNext && (
                      <span className="font-mono text-[10.5px] font-semibold text-primary">
                        · Next ({nextZman.formattedCountdown})
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{row.formula}</p>
                </div>

                <span
                  className={`shrink-0 font-mono text-sm font-semibold tabular-nums ${
                    row.highlight
                      ? 'text-candle'
                      : isNext
                      ? 'text-primary'
                      : isPast
                      ? 'text-muted-foreground'
                      : 'text-foreground'
                  }`}
                >
                  {formatZmanClock(row.time, calendar.location.tzid, settings.hour12, showSeconds)}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Daily Torah Study, Holidays & Yahrzeits (when selected date is in calendar range) */}
      {matchedCalendarDay && (
        <section className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
          <h3 className="flex items-center gap-2 font-display text-base font-semibold">
            <BookOpen className="size-4 text-primary" />
            <span>Daily Torah Study, Holidays &amp; Yahrzeits</span>
          </h3>

          <div className="mt-3 grid divide-y divide-border/70 border-t border-border/70 pt-3 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            <div className="pb-3 text-xs sm:pb-0 sm:pr-4">
              <span className="font-semibold text-foreground">Chitas &amp; Parsha</span>
              <p className="mt-1 leading-relaxed text-muted-foreground">
                {matchedCalendarDay.jewishInfo.parsha
                  ? `${matchedCalendarDay.jewishInfo.parsha} · `
                  : ''}
                {matchedCalendarDay.jewishInfo.chitas}
              </p>
            </div>

            <div className="pt-3 text-xs sm:pl-4 sm:pt-0">
              <span className="font-semibold text-foreground">Daf Yomi &amp; Daily Rambam</span>
              <p className="mt-1 leading-relaxed text-muted-foreground">
                {matchedCalendarDay.jewishInfo.dafYomi} · {matchedCalendarDay.jewishInfo.rambam}
              </p>
            </div>
          </div>

          {(matchedCalendarDay.jewishInfo.kiddushLevana ||
            matchedCalendarDay.jewishInfo.birkatHaChodesh ||
            matchedCalendarDay.jewishInfo.omer ||
            matchedCalendarDay.holidays.length > 0 ||
            dayEvents.length > 0) && (
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-border/70 pt-3 text-xs">
              {matchedCalendarDay.jewishInfo.kiddushLevana && (
                <span className="inline-flex items-center gap-1.5 font-semibold text-chabad">
                  <Moon className="size-3.5" />
                  <span>{matchedCalendarDay.jewishInfo.kiddushLevana}</span>
                  {matchedCalendarDay.lunarPhase.isKiddushLevanaWindow && (
                    <span className="font-mono text-[11px] font-medium tabular-nums text-muted-foreground">
                      ({matchedCalendarDay.lunarPhase.label} · {matchedCalendarDay.lunarPhase.illuminationPct}%)
                    </span>
                  )}
                </span>
              )}
              {matchedCalendarDay.jewishInfo.birkatHaChodesh && (
                <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
                  <span>{matchedCalendarDay.jewishInfo.birkatHaChodesh}</span>
                </span>
              )}
              {matchedCalendarDay.jewishInfo.omer && (
                <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                  <span>{matchedCalendarDay.jewishInfo.omer}</span>
                </span>
              )}
              {matchedCalendarDay.holidays.map((h, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 font-semibold text-primary"
                >
                  <Sparkles className="size-3.5" />
                  <span>{h.name}</span>
                </span>
              ))}
              {dayEvents.map((ev, i) => (
                <span
                  key={`ev-${i}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-candle"
                >
                  <span>{ev}</span>
                </span>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 6. Live Webcal Subscription Feed & ICS Sync */}
      <section className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
        <div className="flex items-center gap-2">
          <CalendarPlus className="size-4 text-primary" />
          <h3 className="font-display text-base font-semibold">
            Live Calendar Feed (webcal://) &amp; ICS Sync
          </h3>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          Subscribe in Apple Calendar, Google Calendar, or Outlook to keep local candle lighting,
          holidays, and your tracked Yahrzeits synced on your phone.
        </p>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            readOnly
            value={webcalUrl}
            className="h-11 flex-1 rounded-xl border border-border bg-background px-3 font-mono text-xs text-muted-foreground outline-none"
          />
          <button
            type="button"
            onClick={handleCopyWebcal}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground whitespace-nowrap shrink-0"
          >
            {copiedWebcal ? <Check className="size-4" /> : <Copy className="size-4" />}
            <span>{copiedWebcal ? 'Copied Feed URL' : 'Copy webcal:// URL'}</span>
          </button>
          <button
            type="button"
            onClick={onExportIcs}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-4 text-xs font-semibold text-foreground hover:bg-accent whitespace-nowrap shrink-0"
          >
            <Download className="size-4 text-primary" />
            <span>Download .ICS File</span>
          </button>
        </div>
      </section>
    </div>
  );
}
