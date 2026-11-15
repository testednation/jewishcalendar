import React, { useState } from 'react';
import {
  Calendar,
  CalendarPlus,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Flame,
  MapPin,
  Plus,
  Repeat,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import {
  CalendarDay,
  CustomCalendarEvent,
  CustomEventRecurrence,
  DEFAULT_ENABLED_COMMUNITY_CATEGORIES,
  DEFAULT_ENABLED_FAST_DAYS,
  FAST_DAY_CATALOG,
  FastDayDescriptor,
  FastDayId,
  GeneratedCalendar,
  JewishInfoOptions,
  SHORT_MONTH_NAMES,
  WEEKDAY_NAMES,
  findCustomEventOccurrencesInCalendar,
  findFastDayOccurrencesInCalendar,
} from '../lib/calendarEngine';

export interface CommunityEventTemplate {
  id: string;
  title: string;
  timeLabel: string;
  category: CustomCalendarEvent['category'];
  recurrence: CustomEventRecurrence;
  weekday?: number;
  hebrewDay?: number;
  gregDay?: number;
  description: string;
}

export const COMMUNITY_EVENT_TEMPLATES: CommunityEventTemplate[] = [
  {
    id: 'default-custom-1',
    title: 'Weekly Parsha & Chassidus Shiur',
    timeLabel: '8:00 PM',
    category: 'shiur',
    recurrence: 'weekly',
    weekday: 2,
    description: 'Every Tuesday evening Torah study',
  },
  {
    id: 'default-custom-2',
    title: 'Community Maariv & Farbrengen',
    timeLabel: '9:00 PM',
    category: 'community',
    recurrence: 'weekly',
    weekday: 2,
    description: 'Every Tuesday night communal gathering',
  },
  {
    id: 'default-custom-3',
    title: "Rosh Chodesh Women's Circle",
    timeLabel: '7:30 PM',
    category: 'community',
    recurrence: 'monthly-hebrew',
    hebrewDay: 1,
    description: '1st of every Hebrew month (Rosh Chodesh)',
  },
  {
    id: 'preset-kabbalat-shabbat',
    title: 'Friday Night Kabbalat Shabbat & Kiddush',
    timeLabel: '6:00 PM',
    category: 'community',
    recurrence: 'weekly',
    weekday: 5,
    description: 'Every Friday evening welcome service',
  },
  {
    id: 'preset-shabbat-kiddush',
    title: 'Shabbat Morning Kiddush Luncheon',
    timeLabel: '12:15 PM',
    category: 'simcha',
    recurrence: 'weekly',
    weekday: 6,
    description: 'Every Saturday following Shacharit & Musaf',
  },
  {
    id: 'preset-sunday-bagel',
    title: 'Sunday Minyan & Bagel Breakfast',
    timeLabel: '9:00 AM',
    category: 'community',
    recurrence: 'weekly',
    weekday: 0,
    description: 'Every Sunday morning tefillin & breakfast',
  },
  {
    id: 'preset-youth-shabbat',
    title: 'Youth & Children Shabbat Program',
    timeLabel: '11:00 AM',
    category: 'holiday-program',
    recurrence: 'weekly',
    weekday: 6,
    description: 'Every Saturday morning youth group',
  },
  {
    id: 'preset-full-moon-farbrengen',
    title: 'Mid-Month 15th Full Moon Shiur',
    timeLabel: '8:15 PM',
    category: 'shiur',
    recurrence: 'monthly-hebrew',
    hebrewDay: 15,
    description: '15th of every Hebrew month',
  },
];

const CATEGORY_METADATA: {
  id: CustomCalendarEvent['category'];
  label: string;
  badgeColor: string;
}[] = [
  {
    id: 'community',
    label: 'Community',
    badgeColor: 'bg-primary/12 text-primary border-primary/25',
  },
  {
    id: 'shiur',
    label: 'Torah Shiur',
    badgeColor: 'bg-chabad/12 text-chabad border-chabad/25',
  },
  {
    id: 'simcha',
    label: 'Simcha',
    badgeColor: 'bg-candle/12 text-candle border-candle/25',
  },
  {
    id: 'holiday-program',
    label: 'Holiday Program',
    badgeColor: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
  },
  {
    id: 'reminder',
    label: 'Reminder',
    badgeColor: 'bg-muted text-muted-foreground border-border',
  },
];

function formatRecurrenceBadge(ev: CustomCalendarEvent): string {
  switch (ev.recurrence) {
    case 'one-time':
      return `One-Time · ${ev.dateKey ?? ''}`;
    case 'weekly':
      return `Every ${WEEKDAY_NAMES[ev.weekday ?? 0]}`;
    case 'monthly-gregorian':
      return `Monthly · Day ${ev.gregDay ?? 1}`;
    case 'monthly-hebrew':
      return ev.hebrewDay === 1
        ? 'Monthly · Rosh Chodesh (Day 1)'
        : `Monthly · Hebrew Day ${ev.hebrewDay ?? 1}`;
    case 'yearly-gregorian':
      return `Yearly · ${SHORT_MONTH_NAMES[ev.gregMonth ?? 0]} ${ev.gregDay ?? 1}`;
    case 'yearly-hebrew':
      return `Yearly · ${ev.hebrewDay ?? 1} ${ev.hebrewMonthName ?? 'Tishrei'}`;
    default:
      return 'Custom';
  }
}

export function FastAndCommunitySelectionPanel({
  calendar,
  options,
  onChangeOptions,
  customEvents,
  onToggleCustomEvent,
  onSetAllCustomEventsEnabled,
  onAddCustomEvent,
  onRemoveCustomEvent,
  onLocateDay,
  onNotify,
}: {
  calendar: GeneratedCalendar;
  options: JewishInfoOptions;
  onChangeOptions: (next: JewishInfoOptions) => void;
  customEvents: CustomCalendarEvent[];
  onToggleCustomEvent: (id: string) => void;
  onSetAllCustomEventsEnabled: (enabled: boolean) => void;
  onAddCustomEvent: (ev: CustomCalendarEvent) => void;
  onRemoveCustomEvent: (id: string) => void;
  onLocateDay: (day: CalendarDay, monthIndex: number) => void;
  onNotify?: (msg: string) => void;
}) {
  const [activeView, setActiveView] = useState<'both' | 'fasts' | 'community'>('both');
  const [collapsed, setCollapsed] = useState(false);

  // Quick inline custom community event creator state
  const [quickTitle, setQuickTitle] = useState('');
  const [quickTime, setQuickTime] = useState('7:30 PM');
  const [quickCategory, setQuickCategory] =
    useState<CustomCalendarEvent['category']>('community');
  const [quickRecurrence, setQuickRecurrence] =
    useState<CustomEventRecurrence>('weekly');
  const [quickWeekday, setQuickWeekday] = useState<number>(2);
  const [quickDateKey, setQuickDateKey] = useState<string>(
    `${calendar.year}-${String((calendar.months[0]?.gregMonth ?? 0) + 1).padStart(2, '0')}-15`
  );
  const [quickHebrewDay, setQuickHebrewDay] = useState<number>(1);

  const fastTimesEnabled = options.fastDetails ?? true;
  const masterFastHolidaysEnabled = options.holidayFast ?? true;
  const masterCustomEventsEnabled = options.showCustomEvents ?? true;

  const enabledFastMap: Record<FastDayId, boolean> = {
    ...DEFAULT_ENABLED_FAST_DAYS,
    ...(options.enabledFastDays ?? {}),
  };

  const enabledCategoryMap: Record<CustomCalendarEvent['category'], boolean> = {
    ...DEFAULT_ENABLED_COMMUNITY_CATEGORIES,
    ...(options.enabledCommunityCategories ?? {}),
  };

  const isFastDayActive = (fast: FastDayDescriptor): boolean => {
    if (!masterFastHolidaysEnabled && fast.kind !== 'major') return false;
    return Boolean(enabledFastMap[fast.id]);
  };

  const handleToggleFastTimes = () => {
    const next = !fastTimesEnabled;
    onChangeOptions({
      ...options,
      fastDetails: next,
    });
    onNotify?.(
      next
        ? `Fast begin & end times enabled on calendar (${calendar.location.city})`
        : 'Fast begin & end times hidden on calendar cells'
    );
  };

  const handleToggleSingleFastDay = (fast: FastDayDescriptor) => {
    const currentlyOn = isFastDayActive(fast);
    const nextVal = !currentlyOn;
    const nextMap: Record<FastDayId, boolean> = {
      ...enabledFastMap,
      [fast.id]: nextVal,
    };
    onChangeOptions({
      ...options,
      holidayFast: nextVal ? true : options.holidayFast ?? true,
      enabledFastDays: nextMap,
    });
    onNotify?.(
      nextVal
        ? `Showing ${fast.shortName} on calendar`
        : `Hidden ${fast.shortName} from calendar`
    );
  };

  const handleApplyFastPreset = (mode: 'standard' | 'all-customary' | 'major-only') => {
    if (mode === 'standard') {
      onChangeOptions({
        ...options,
        holidayFast: true,
        fastDetails: true,
        enabledFastDays: { ...DEFAULT_ENABLED_FAST_DAYS },
      });
      onNotify?.('Applied standard Jewish fast days & turned on fast times');
    } else if (mode === 'all-customary') {
      const allTrue = FAST_DAY_CATALOG.reduce(
        (acc, f) => {
          acc[f.id] = true;
          return acc;
        },
        {} as Record<FastDayId, boolean>
      );
      onChangeOptions({
        ...options,
        holidayFast: true,
        fastDetails: true,
        enabledFastDays: allTrue,
      });
      onNotify?.('Enabled all minor & customary fast days (including BeHaB & Yom Kippur Katan)');
    } else {
      const majorOnly = FAST_DAY_CATALOG.reduce(
        (acc, f) => {
          acc[f.id] = f.kind === 'major';
          return acc;
        },
        {} as Record<FastDayId, boolean>
      );
      onChangeOptions({
        ...options,
        holidayFast: true,
        enabledFastDays: majorOnly,
      });
      onNotify?.('Hidden minor fast days (showing only Yom Kippur & Tisha B’Av)');
    }
  };

  const handleToggleCommunityCategory = (cat: CustomCalendarEvent['category']) => {
    const nextVal = !enabledCategoryMap[cat];
    onChangeOptions({
      ...options,
      showCustomEvents: nextVal ? true : options.showCustomEvents ?? true,
      enabledCommunityCategories: {
        ...enabledCategoryMap,
        [cat]: nextVal,
      },
    });
    const label = CATEGORY_METADATA.find((c) => c.id === cat)?.label ?? cat;
    onNotify?.(nextVal ? `Showing ${label} events` : `Hidden ${label} events`);
  };

  const handleToggleTemplateEvent = (tpl: CommunityEventTemplate) => {
    const existing = customEvents.find(
      (e) => e.id === tpl.id || e.title.toLowerCase() === tpl.title.toLowerCase()
    );
    if (existing) {
      onToggleCustomEvent(existing.id);
    } else {
      onAddCustomEvent({
        id: tpl.id,
        title: tpl.title,
        timeLabel: tpl.timeLabel,
        category: tpl.category,
        recurrence: tpl.recurrence,
        weekday: tpl.weekday,
        hebrewDay: tpl.hebrewDay,
        gregDay: tpl.gregDay,
        enabled: true,
        description: tpl.description,
      });
    }
  };

  const handleQuickAddCommunityEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = quickTitle.trim();
    if (!clean) return;
    onAddCustomEvent({
      id: `comm-ev-${Date.now().toString(36)}`,
      title: clean,
      timeLabel: quickTime.trim() || undefined,
      category: quickCategory,
      recurrence: quickRecurrence,
      weekday: quickRecurrence === 'weekly' ? quickWeekday : undefined,
      dateKey: quickRecurrence === 'one-time' ? quickDateKey : undefined,
      hebrewDay: quickRecurrence === 'monthly-hebrew' ? quickHebrewDay : undefined,
      enabled: true,
    });
    setQuickTitle('');
  };

  const activeFastsCount = FAST_DAY_CATALOG.filter((f) => isFastDayActive(f)).length;
  const activeCommunityCount = customEvents.filter(
    (e) =>
      e.enabled !== false &&
      masterCustomEventsEnabled &&
      enabledCategoryMap[e.category] !== false
  ).length;

  const minorRabbinicFasts = FAST_DAY_CATALOG.filter((f) => f.kind === 'minor-rabbinic');
  const minorCustomaryFasts = FAST_DAY_CATALOG.filter((f) => f.kind === 'minor-customary');
  const majorFasts = FAST_DAY_CATALOG.filter((f) => f.kind === 'major');

  const renderFastDayRow = (fast: FastDayDescriptor) => {
    const isOn = isFastDayActive(fast);
    const occurrences = findFastDayOccurrencesInCalendar(fast.id, calendar);
    const firstMatch = occurrences[0];

    return (
      <div
        key={fast.id}
        className={`flex flex-col gap-1.5 rounded-xl border p-2.5 transition-all ${
          isOn
            ? 'border-amber-500/35 bg-amber-500/[0.05] dark:bg-amber-500/[0.08]'
            : 'border-border bg-muted/20 opacity-70 hover:opacity-100'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-foreground">{fast.shortName}</span>
              <span
                dir="rtl"
                className="rounded bg-amber-500/15 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-amber-800 dark:text-amber-300"
              >
                {fast.hebrewName}
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">
                · {fast.hebrewDateLabel}
              </span>
            </div>
            <p className="mt-0.5 line-clamp-1 text-[10.5px] text-muted-foreground">
              {fast.description}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={isOn}
            aria-label={`Toggle ${fast.shortName} on calendar`}
            onClick={() => handleToggleFastTimesAndFast(fast)}
            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
              isOn ? 'bg-primary' : 'bg-muted-foreground/30'
            }`}
          >
            <span
              className={`inline-block size-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                isOn ? 'translate-x-4.5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>

        {/* Live Calculated Date & Fast Start/End Times for Current Year */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-border/60 pt-1.5 text-[10.5px]">
          {firstMatch ? (
            <div className="flex flex-wrap items-center gap-1.5 text-muted-foreground">
              <span className="font-semibold text-foreground">
                {SHORT_MONTH_NAMES[firstMatch.day.gregMonth]} {firstMatch.day.gregDay},{' '}
                {firstMatch.day.gregYear}
                {occurrences.length > 1 ? ` (+${occurrences.length - 1} more)` : ''}
              </span>
              {firstMatch.day.jewishInfo.fastCompact && (
                <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-amber-800 dark:text-amber-300">
                  <Clock className="size-2.5" />
                  <span>{firstMatch.day.jewishInfo.fastCompact}</span>
                </span>
              )}
            </div>
          ) : (
            <span className="text-[10px] text-muted-foreground">{fast.durationLabel}</span>
          )}

          {firstMatch && (
            <button
              type="button"
              onClick={() => onLocateDay(firstMatch.day, firstMatch.monthIndex)}
              title={`Jump to ${fast.shortName} on calendar`}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-card px-2 py-0.5 font-mono text-[10px] font-medium text-foreground hover:bg-accent"
            >
              <MapPin className="size-2.5 text-primary" />
              <span>View Date</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  const handleToggleFastTimesAndFast = (fast: FastDayDescriptor) => {
    handleToggleSingleFastDay(fast);
  };

  return (
    <div
      id="studio-fast-community-selector"
      className="rounded-2xl border border-primary/30 bg-card p-5 shadow-xs"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Flame className="size-4 text-candle" />
            <h2 className="font-display text-base font-semibold">
              Minor Fast Days &amp; Community Events
            </h2>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Toggle specific Jewish minor fast days, local fast begin/end times, and custom community events on your calendar view.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span className="rounded-full bg-amber-500/15 px-2 py-0.5 font-mono text-[10.5px] font-semibold tabular-nums text-amber-800 dark:text-amber-300">
            {activeFastsCount} fasts
          </span>
          <span className="rounded-full bg-primary/12 px-2 py-0.5 font-mono text-[10.5px] font-semibold tabular-nums text-primary">
            {activeCommunityCount} events
          </span>
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? 'Expand selection panel' : 'Collapse selection panel'}
            className="cursor-pointer rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            {collapsed ? <ChevronDown className="size-4" /> : <ChevronUp className="size-4" />}
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="mt-4 flex flex-col gap-4">
          {/* Prominent Fast Times Default-On Banner & Toggle */}
          <div
            className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition-colors ${
              fastTimesEnabled
                ? 'border-amber-500/45 bg-amber-500/[0.09]'
                : 'border-border bg-muted/25'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-amber-700 dark:text-amber-300">
                <Clock className="size-4" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-semibold text-foreground">
                    Show Fast Begin &amp; End Times on Calendar
                  </span>
                  <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                    {fastTimesEnabled ? 'ON (Default)' : 'OFF'}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                  Displays local Dawn (<em>Alot HaShachar</em>) to Nightfall (<em>Tzeit</em>) times inside every fast day cell for <strong>{calendar.location.city}</strong>.
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={fastTimesEnabled}
              onClick={handleToggleFastTimes}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                fastTimesEnabled ? 'bg-amber-600 dark:bg-amber-500' : 'bg-muted-foreground/30'
              }`}
            >
              <span
                className={`inline-block size-4 transform rounded-full bg-white shadow-xs transition-transform ${
                  fastTimesEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Mode Tabs: Both | Minor Fast Days | Community Events */}
          <div className="flex rounded-lg border border-border bg-muted/40 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setActiveView('both')}
              className={`flex-1 cursor-pointer rounded-md py-1.5 font-semibold transition-colors ${
                activeView === 'both'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              All ({activeFastsCount + activeCommunityCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveView('fasts')}
              className={`flex-1 cursor-pointer rounded-md py-1.5 font-semibold transition-colors ${
                activeView === 'fasts'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Minor Fast Days ({activeFastsCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveView('community')}
              className={`flex-1 cursor-pointer rounded-md py-1.5 font-semibold transition-colors ${
                activeView === 'community'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Community Events ({activeCommunityCount})
            </button>
          </div>

          {/* SECTION 1: Minor Jewish Fast Days Selection */}
          {(activeView === 'both' || activeView === 'fasts') && (
            <div className="flex flex-col gap-3 rounded-xl border border-border bg-background p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    <Flame className="size-3.5 text-amber-600 dark:text-amber-400" />
                    <span>Specific Jewish Fast Days</span>
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    Toggle individual rabbinic minor fasts, customary fasts, or major fasts.
                  </p>
                </div>

                {/* Quick Fast Presets */}
                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleApplyFastPreset('standard')}
                    className="cursor-pointer rounded-md border border-border bg-card px-2 py-1 text-[10.5px] font-medium text-foreground hover:bg-accent"
                  >
                    Standard Fasts
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyFastPreset('all-customary')}
                    className="cursor-pointer rounded-md border border-amber-500/35 bg-amber-500/10 px-2 py-1 text-[10.5px] font-semibold text-amber-800 dark:text-amber-300 hover:bg-amber-500/20"
                  >
                    + BeHaB &amp; YKK
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyFastPreset('major-only')}
                    className="cursor-pointer rounded-md border border-border bg-card px-2 py-1 text-[10.5px] font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
                  >
                    Major Only
                  </button>
                </div>
              </div>

              {/* Group A: Standard Minor Fast Days (Dawn to Nightfall) */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground">
                    Minor Fast Days (Dawn to Nightfall)
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {minorRabbinicFasts.filter((f) => isFastDayActive(f)).length} of{' '}
                    {minorRabbinicFasts.length} active
                  </span>
                </div>
                <div className="flex flex-col gap-2">
                  {minorRabbinicFasts.map(renderFastDayRow)}
                </div>
              </div>

              {/* Group B: Customary / Pious Minor Fast Days (BeHaB, Yom Kippur Katan, Shovavim) */}
              <div className="border-t border-border pt-2.5">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground">
                    Customary / Optional Minor Fasts
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {minorCustomaryFasts.filter((f) => isFastDayActive(f)).length} of{' '}
                    {minorCustomaryFasts.length} active
                  </span>
                </div>
                <div className="flex flex-col gap-2">
                  {minorCustomaryFasts.map(renderFastDayRow)}
                </div>
              </div>

              {/* Group C: Major 25-Hour Fast Days */}
              <div className="border-t border-border pt-2.5">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground">
                    Major 25-Hour Fast Days (Sunset to Nightfall)
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {majorFasts.filter((f) => isFastDayActive(f)).length} of {majorFasts.length}{' '}
                    active
                  </span>
                </div>
                <div className="flex flex-col gap-2">{majorFasts.map(renderFastDayRow)}</div>
              </div>
            </div>
          )}

          {/* SECTION 2: Custom Community Events Selection */}
          {(activeView === 'both' || activeView === 'community') && (
            <div className="flex flex-col gap-3 rounded-xl border border-border bg-background p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    <Users className="size-3.5 text-primary" />
                    <span>Custom Community Events Selection</span>
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    Toggle individual community gatherings, Torah classes, or category filters on the calendar grid.
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      onChangeOptions({
                        ...options,
                        showCustomEvents: true,
                        enabledCommunityCategories: { ...DEFAULT_ENABLED_COMMUNITY_CATEGORIES },
                      });
                      onSetAllCustomEventsEnabled(true);
                      onNotify?.('Enabled all custom community events on calendar');
                    }}
                    className="cursor-pointer rounded-md border border-primary/30 bg-primary/10 px-2 py-1 text-[10.5px] font-semibold text-primary hover:bg-primary/15"
                  >
                    Show All
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSetAllCustomEventsEnabled(false);
                      onNotify?.('Hidden all custom community events from calendar');
                    }}
                    className="cursor-pointer rounded-md border border-border bg-card px-2 py-1 text-[10.5px] font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
                  >
                    Hide All
                  </button>
                </div>
              </div>

              {/* Community Category Filter Pills */}
              <div>
                <span className="block text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground">
                  Filter by Event Category
                </span>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {CATEGORY_METADATA.map((cat) => {
                    const isCatOn =
                      masterCustomEventsEnabled && enabledCategoryMap[cat.id] !== false;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleToggleCommunityCategory(cat.id)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-all ${
                          isCatOn
                            ? cat.badgeColor
                            : 'border-border bg-muted/30 text-muted-foreground opacity-60 hover:opacity-100'
                        }`}
                      >
                        {isCatOn && <Check className="size-3" />}
                        <span>{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active / Scheduled Custom Community Events Checklist */}
              <div className="border-t border-border pt-2.5">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground">
                    Your Community Events ({activeCommunityCount}/{customEvents.length} visible)
                  </span>
                  <span className="text-[10px] text-muted-foreground">Toggle ON/OFF</span>
                </div>

                {customEvents.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-border p-3 text-center text-xs text-muted-foreground">
                    No community events added yet. Toggle a preset below or add your own event.
                  </p>
                ) : (
                  <div className="flex max-h-64 flex-col gap-2 overflow-y-auto pr-0.5">
                    {customEvents.map((ev) => {
                      const isEventOn =
                        ev.enabled !== false &&
                        masterCustomEventsEnabled &&
                        enabledCategoryMap[ev.category] !== false;
                      const matches = findCustomEventOccurrencesInCalendar(ev, calendar);
                      const firstMatch = matches[0];
                      const catMeta = CATEGORY_METADATA.find((c) => c.id === ev.category);

                      return (
                        <div
                          key={ev.id}
                          className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 text-xs transition-all ${
                            isEventOn
                              ? 'border-primary/35 bg-primary/[0.04]'
                              : 'border-border bg-muted/20 opacity-65 hover:opacity-100'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {ev.recurrence === 'one-time' ? (
                                <Calendar className="size-3.5 shrink-0 text-primary" />
                              ) : (
                                <Repeat className="size-3.5 shrink-0 text-chabad" />
                              )}
                              <span className="truncate font-semibold text-foreground">
                                {ev.title}
                              </span>
                              {catMeta && (
                                <span
                                  className={`rounded border px-1.5 py-0.5 text-[9.5px] font-semibold ${catMeta.badgeColor}`}
                                >
                                  {catMeta.label}
                                </span>
                              )}
                            </div>

                            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] text-muted-foreground">
                              <span>{formatRecurrenceBadge(ev)}</span>
                              {ev.timeLabel && (
                                <>
                                  <span>·</span>
                                  <span className="font-mono font-medium text-candle">
                                    {ev.timeLabel}
                                  </span>
                                </>
                              )}
                              <span>·</span>
                              <span className="font-mono tabular-nums text-primary">
                                {matches.length} {matches.length === 1 ? 'date' : 'dates'}
                              </span>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5">
                            {firstMatch && (
                              <button
                                type="button"
                                onClick={() => onLocateDay(firstMatch.day, firstMatch.monthIndex)}
                                title="Jump to first occurrence on calendar"
                                className="inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-md border border-border bg-card px-2 py-0.5 font-mono text-[10px] font-medium text-foreground hover:bg-accent"
                              >
                                <MapPin className="size-2.5 text-primary" />
                                <span>
                                  {SHORT_MONTH_NAMES[firstMatch.day.gregMonth]}{' '}
                                  {firstMatch.day.gregDay}
                                </span>
                              </button>
                            )}

                            <button
                              type="button"
                              role="switch"
                              aria-checked={isEventOn}
                              aria-label={`Toggle ${ev.title} on calendar`}
                              onClick={() => {
                                if (!masterCustomEventsEnabled) {
                                  onChangeOptions({
                                    ...options,
                                    showCustomEvents: true,
                                  });
                                }
                                if (enabledCategoryMap[ev.category] === false) {
                                  onChangeOptions({
                                    ...options,
                                    showCustomEvents: true,
                                    enabledCommunityCategories: {
                                      ...enabledCategoryMap,
                                      [ev.category]: true,
                                    },
                                  });
                                }
                                onToggleCustomEvent(ev.id);
                              }}
                              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                                isEventOn ? 'bg-primary' : 'bg-muted-foreground/30'
                              }`}
                            >
                              <span
                                className={`inline-block size-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                                  isEventOn ? 'translate-x-4.5' : 'translate-x-0.5'
                                }`}
                              />
                            </button>

                            <button
                              type="button"
                              aria-label={`Delete ${ev.title}`}
                              onClick={() => onRemoveCustomEvent(ev.id)}
                              className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-border bg-card text-muted-foreground hover:bg-accent hover:text-red-600"
                            >
                              <Trash2 className="size-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 1-Click Popular Community Event Templates */}
              <div className="border-t border-border pt-2.5">
                <span className="block text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground">
                  1-Click Community Event Presets
                </span>
                <p className="mt-0.5 text-[10.5px] text-muted-foreground">
                  Click any community program below to toggle it directly onto your calendar:
                </p>
                <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {COMMUNITY_EVENT_TEMPLATES.map((tpl) => {
                    const matched = customEvents.find(
                      (e) =>
                        e.id === tpl.id || e.title.toLowerCase() === tpl.title.toLowerCase()
                    );
                    const isTplActive = Boolean(
                      matched &&
                        matched.enabled !== false &&
                        masterCustomEventsEnabled &&
                        enabledCategoryMap[matched.category] !== false
                    );

                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => handleToggleTemplateEvent(tpl)}
                        className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-[11px] transition-all ${
                          isTplActive
                            ? 'border-primary bg-primary/[0.08] font-semibold text-foreground ring-1 ring-primary/30'
                            : 'border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground'
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="block truncate">{tpl.title}</span>
                          <span className="block truncate font-mono text-[9.5px] text-muted-foreground">
                            {tpl.description} · {tpl.timeLabel}
                          </span>
                        </div>
                        <span
                          className={`inline-flex size-4 shrink-0 items-center justify-center rounded ${
                            isTplActive
                              ? 'bg-primary text-primary-foreground'
                              : 'border border-border bg-background'
                          }`}
                        >
                          {isTplActive && <Check className="size-2.5" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Inline Add Custom Community Event Form */}
              <form
                onSubmit={handleQuickAddCommunityEvent}
                className="border-t border-border pt-2.5"
              >
                <span className="block text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground">
                  Quick-Add Custom Community Event
                </span>
                <div className="mt-1.5 flex flex-col gap-2">
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                    <input
                      type="text"
                      value={quickTitle}
                      onChange={(e) => setQuickTitle(e.target.value)}
                      placeholder="Event title (e.g. Men's Club Torah & Tea)"
                      className="min-h-[36px] rounded-lg border border-border bg-card px-2.5 text-xs outline-none focus:ring-2 focus:ring-ring sm:col-span-2"
                    />
                    <input
                      type="text"
                      value={quickTime}
                      onChange={(e) => setQuickTime(e.target.value)}
                      placeholder="Time (e.g. 7:30 PM)"
                      className="min-h-[36px] rounded-lg border border-border bg-card px-2.5 font-mono text-xs outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    <select
                      value={quickCategory}
                      onChange={(e) =>
                        setQuickCategory(e.target.value as CustomCalendarEvent['category'])
                      }
                      className="min-h-[36px] rounded-lg border border-border bg-card px-2 text-xs font-medium"
                    >
                      <option value="community">Community</option>
                      <option value="shiur">Torah Shiur</option>
                      <option value="simcha">Simcha</option>
                      <option value="holiday-program">Holiday Program</option>
                      <option value="reminder">Reminder</option>
                    </select>

                    <select
                      value={quickRecurrence}
                      onChange={(e) =>
                        setQuickRecurrence(e.target.value as CustomEventRecurrence)
                      }
                      className="min-h-[36px] rounded-lg border border-border bg-card px-2 text-xs font-medium"
                    >
                      <option value="weekly">Weekly</option>
                      <option value="one-time">One-Time Date</option>
                      <option value="monthly-hebrew">Monthly (Hebrew)</option>
                    </select>

                    {quickRecurrence === 'weekly' && (
                      <select
                        value={quickWeekday}
                        onChange={(e) => setQuickWeekday(Number(e.target.value))}
                        className="min-h-[36px] rounded-lg border border-border bg-card px-2 text-xs font-medium"
                      >
                        {WEEKDAY_NAMES.map((name, idx) => (
                          <option key={name} value={idx}>
                            Every {name}
                          </option>
                        ))}
                      </select>
                    )}

                    {quickRecurrence === 'one-time' && (
                      <input
                        type="date"
                        value={quickDateKey}
                        onChange={(e) => setQuickDateKey(e.target.value)}
                        className="min-h-[36px] rounded-lg border border-border bg-card px-2 font-mono text-xs"
                      />
                    )}

                    {quickRecurrence === 'monthly-hebrew' && (
                      <select
                        value={quickHebrewDay}
                        onChange={(e) => setQuickHebrewDay(Number(e.target.value))}
                        className="min-h-[36px] rounded-lg border border-border bg-card px-2 font-mono text-xs font-medium"
                      >
                        {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => (
                          <option key={d} value={d}>
                            Heb Day {d}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={!quickTitle.trim()}
                    className="inline-flex min-h-[36px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-95 disabled:opacity-50"
                  >
                    <Plus className="size-3.5" />
                    <span>Add &amp; Enable Community Event</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
