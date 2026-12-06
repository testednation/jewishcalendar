import {
  HDate,
  Location,
  HebrewCalendar,
  Molad,
  flags,
  getHolidaysOnDate,
} from '@hebcal/core';
import {
  calculateCoreDayZmanim,
  fetchBrowserGeolocation,
  queryGeolocationPermission,
  type GeoTelemetry,
} from './zmanimEngine';

export interface CalendarLocation {
  id: string;
  name: string;
  city: string;
  countryCode: string;
  latitude: number;
  longitude: number;
  elevation: number;
  tzid: string;
}

export type MinhagType = 'chabad' | 'ashkenazi' | 'sefardi';
export type ZmanimProfileType = 'chabad' | 'gra' | 'ovadia-yosef';
export type CalendarCycleType = 'secular' | 'hebrew';

export type HolidayCategory =
  | 'major'
  | 'roshchodesh'
  | 'cholhamoed'
  | 'fast'
  | 'minor'
  | 'special-shabbat'
  | 'chabad'
  | 'modern';

export type FastDayId =
  | 'tzom-gedaliah'
  | 'asara-btevet'
  | 'taanit-esther'
  | 'taanit-bechorot'
  | 'shiva-asar-btamuz'
  | 'behab'
  | 'yom-kippur-katan'
  | 'shovavim'
  | 'tisha-bav'
  | 'yom-kippur';

export interface FastDayDescriptor {
  id: FastDayId;
  name: string;
  shortName: string;
  hebrewName: string;
  hebrewDateLabel: string;
  kind: 'minor-rabbinic' | 'minor-customary' | 'major';
  durationLabel: string;
  description: string;
  defaultEnabled: boolean;
}

export const FAST_DAY_CATALOG: FastDayDescriptor[] = [
  {
    id: 'tzom-gedaliah',
    name: 'Tzom Gedaliah (Fast of Gedaliah)',
    shortName: 'Tzom Gedaliah',
    hebrewName: 'צום גדליה',
    hebrewDateLabel: '3 Tishrei (or 4 Tishrei)',
    kind: 'minor-rabbinic',
    durationLabel: 'Dawn (Alot) to Nightfall (Tzeit)',
    description: 'Minor fast day mourning the assassination of Gedaliah ben Achikam after the First Temple destruction.',
    defaultEnabled: true,
  },
  {
    id: 'asara-btevet',
    name: "Asara B'Tevet (Tenth of Tevet)",
    shortName: "Asara B'Tevet",
    hebrewName: 'עשרה בטבת',
    hebrewDateLabel: '10 Tevet',
    kind: 'minor-rabbinic',
    durationLabel: 'Dawn (Alot) to Nightfall (Tzeit)',
    description: 'Minor fast day marking the beginning of the Babylonian siege of Jerusalem.',
    defaultEnabled: true,
  },
  {
    id: 'taanit-esther',
    name: "Ta'anit Esther (Fast of Esther)",
    shortName: "Ta'anit Esther",
    hebrewName: 'תענית אסתר',
    hebrewDateLabel: '13 Adar (or 11 Adar)',
    kind: 'minor-rabbinic',
    durationLabel: 'Dawn (Alot) to Nightfall (Tzeit)',
    description: 'Minor fast on Erev Purim commemorating Queen Esther and the Jewish people fasting before approaching King Achashverosh.',
    defaultEnabled: true,
  },
  {
    id: 'taanit-bechorot',
    name: "Ta'anit Bechorot (Fast of the Firstborn)",
    shortName: "Ta'anit Bechorot",
    hebrewName: 'תענית בכורות',
    hebrewDateLabel: '14 Nisan (Erev Pesach)',
    kind: 'minor-rabbinic',
    durationLabel: 'Dawn (Alot) to Siyum Masechet',
    description: 'Minor fast observed by firstborn males on Erev Pesach (customarily concluded early via a Talmudic Siyum).',
    defaultEnabled: true,
  },
  {
    id: 'shiva-asar-btamuz',
    name: "Shiva Asar B'Tammuz (17th of Tammuz)",
    shortName: "17th of Tammuz",
    hebrewName: 'שבעה עשר בתמוז',
    hebrewDateLabel: '17 Tamuz',
    kind: 'minor-rabbinic',
    durationLabel: 'Dawn (Alot) to Nightfall (Tzeit)',
    description: 'Minor fast day marking the breach of Jerusalem’s walls and the start of the Three Weeks.',
    defaultEnabled: true,
  },
  {
    id: 'behab',
    name: 'BeHaB Fasts (Mon–Thu–Mon after Sukkot & Pesach)',
    shortName: 'Ta’anit BeHaB',
    hebrewName: 'תענית בה״ב',
    hebrewDateLabel: 'Cheshvan & Iyyar',
    kind: 'minor-customary',
    durationLabel: 'Dawn (Alot) to Nightfall (Tzeit)',
    description: 'Customary communal minor fasts (Monday, Thursday, Monday) recited with Selichot after the autumn and spring festivals.',
    defaultEnabled: false,
  },
  {
    id: 'yom-kippur-katan',
    name: 'Yom Kippur Katan (Erev Rosh Chodesh)',
    shortName: 'Yom Kippur Katan',
    hebrewName: 'יום כיפור קטן',
    hebrewDateLabel: '29th of Hebrew Month',
    kind: 'minor-customary',
    durationLabel: 'Dawn (Alot) to Mincha / Nightfall',
    description: 'Customary monthly minor fast and afternoon atonement prayers on the day preceding Rosh Chodesh.',
    defaultEnabled: false,
  },
  {
    id: 'shovavim',
    name: 'Ta’anit Shovavim (Winter Parshiyot)',
    shortName: 'Ta’anit Shovavim',
    hebrewName: 'תענית שובבי״ם',
    hebrewDateLabel: 'Thursdays in Shemot–Mishpatim',
    kind: 'minor-customary',
    durationLabel: 'Dawn (Alot) to Nightfall (Tzeit)',
    description: 'Customary winter minor fast days observed on Thursdays during the Torah readings of Shemot through Mishpatim.',
    defaultEnabled: false,
  },
  {
    id: 'tisha-bav',
    name: "Tisha B'Av (Ninth of Av)",
    shortName: "Tisha B'Av",
    hebrewName: 'תשעה באב',
    hebrewDateLabel: '9 Av',
    kind: 'major',
    durationLabel: 'Sunset (Erev) to Nightfall (25 hrs)',
    description: 'Full 25-hour fast mourning the destruction of both the First and Second Temples in Jerusalem.',
    defaultEnabled: true,
  },
  {
    id: 'yom-kippur',
    name: 'Yom Kippur (Day of Atonement)',
    shortName: 'Yom Kippur',
    hebrewName: 'יום הכיפורים',
    hebrewDateLabel: '10 Tishrei',
    kind: 'major',
    durationLabel: 'Candle Lighting to Nightfall (25 hrs)',
    description: 'Biblical 25-hour fast day of awe, prayer, and atonement.',
    defaultEnabled: true,
  },
];

export const DEFAULT_ENABLED_FAST_DAYS: Record<FastDayId, boolean> = {
  'tzom-gedaliah': true,
  'asara-btevet': true,
  'taanit-esther': true,
  'taanit-bechorot': true,
  'shiva-asar-btamuz': true,
  behab: false,
  'yom-kippur-katan': false,
  shovavim: false,
  'tisha-bav': true,
  'yom-kippur': true,
};

export interface JewishInfoOptions {
  // Torah & Study
  parsha?: boolean;
  pirkeiAvot?: boolean;
  omer?: boolean;
  birkatHaChodesh?: boolean;
  kiddushLevana?: boolean;
  chitas?: boolean;
  hayomYom?: boolean;
  dafYomi?: boolean;
  rambam?: boolean;
  fastDetails?: boolean;

  // Daily Halachic Zmanim
  showDailyZmanim?: boolean;
  showCandleLighting?: boolean;
  showHavdalah?: boolean;
  showSunTimes?: boolean;
  dualZmanim?: boolean;

  // Holiday Categories
  holidayMajor?: boolean;
  holidayRoshChodesh?: boolean;
  holidayCholHaMoed?: boolean;
  holidayFast?: boolean;
  holidayMinor?: boolean;
  holidaySpecialShabbat?: boolean;
  holidayChabad?: boolean;
  holidayModern?: boolean;

  // Individual Fast Days & Community Category Toggles
  enabledFastDays?: Partial<Record<FastDayId, boolean>>;
  enabledCommunityCategories?: Partial<Record<'community' | 'shiur' | 'simcha' | 'holiday-program' | 'reminder', boolean>>;

  // Personal & Visuals
  showYahrzeits?: boolean;
  showCustomEvents?: boolean;
  moonPhase?: boolean;
}

export type ClutterPresetKey = 'all' | 'clean' | 'essential' | 'zmanim-focus';

export interface ClutterPreset {
  id: ClutterPresetKey;
  label: string;
  badge: string;
  description: string;
  options: Partial<JewishInfoOptions>;
}

export const CLUTTER_PRESETS: ClutterPreset[] = [
  {
    id: 'all',
    label: 'Full Luach',
    badge: 'All Visible',
    description: 'Complete display of all holidays, Torah portions, study tracks, and daily prayer times.',
    options: {
      parsha: true,
      pirkeiAvot: true,
      omer: true,
      birkatHaChodesh: true,
      kiddushLevana: true,
      chitas: true,
      fastDetails: true,
      showDailyZmanim: true,
      showCandleLighting: true,
      showHavdalah: true,
      showSunTimes: true,
      dualZmanim: true,
      holidayMajor: true,
      holidayRoshChodesh: true,
      holidayCholHaMoed: true,
      holidayFast: true,
      holidayMinor: true,
      holidaySpecialShabbat: true,
      holidayChabad: true,
      showYahrzeits: true,
      showCustomEvents: true,
      moonPhase: true,
    },
  },
  {
    id: 'clean',
    label: 'Clean / Low Clutter',
    badge: 'Recommended',
    description: 'Hides secondary study tracks and sunrise/sunset. Keeps Parsha, Major Yom Tov, Fast Days, and Candle/Havdalah.',
    options: {
      parsha: true,
      pirkeiAvot: false,
      omer: true,
      birkatHaChodesh: true,
      kiddushLevana: false,
      chitas: false,
      hayomYom: false,
      dafYomi: false,
      rambam: false,
      fastDetails: true,
      showDailyZmanim: true,
      showCandleLighting: true,
      showHavdalah: true,
      showSunTimes: false,
      dualZmanim: false,
      holidayMajor: true,
      holidayRoshChodesh: true,
      holidayCholHaMoed: true,
      holidayFast: true,
      holidayMinor: false,
      holidaySpecialShabbat: true,
      holidayChabad: false,
      showYahrzeits: true,
      showCustomEvents: true,
      moonPhase: false,
    },
  },
  {
    id: 'essential',
    label: 'Minimalist Essential',
    badge: 'Poster Print',
    description: 'Cleanest poster layout: dates, Major Biblical Holidays (Yom Tov), and Shabbat Candle Lighting only.',
    options: {
      parsha: false,
      pirkeiAvot: false,
      omer: false,
      birkatHaChodesh: false,
      kiddushLevana: false,
      chitas: false,
      hayomYom: false,
      dafYomi: false,
      rambam: false,
      fastDetails: true,
      showDailyZmanim: true,
      showCandleLighting: true,
      showHavdalah: false,
      showSunTimes: false,
      dualZmanim: false,
      holidayMajor: true,
      holidayRoshChodesh: false,
      holidayCholHaMoed: false,
      holidayFast: true,
      holidayMinor: false,
      holidaySpecialShabbat: false,
      holidayChabad: false,
      showYahrzeits: false,
      showCustomEvents: true,
      moonPhase: false,
    },
  },
  {
    id: 'zmanim-focus',
    label: 'Zmanim Focused',
    badge: 'Halachic Times',
    description: 'Maximizes prayer and halachic sun times; hides study tracks and minor announcements.',
    options: {
      parsha: true,
      pirkeiAvot: false,
      omer: true,
      birkatHaChodesh: true,
      kiddushLevana: true,
      chitas: false,
      hayomYom: false,
      dafYomi: false,
      rambam: false,
      fastDetails: true,
      showDailyZmanim: true,
      showCandleLighting: true,
      showHavdalah: true,
      showSunTimes: true,
      dualZmanim: true,
      holidayMajor: true,
      holidayRoshChodesh: true,
      holidayCholHaMoed: true,
      holidayFast: true,
      holidayMinor: true,
      holidaySpecialShabbat: false,
      holidayChabad: false,
      showYahrzeits: true,
      showCustomEvents: true,
      moonPhase: true,
    },
  },
];

export const DEFAULT_ENABLED_COMMUNITY_CATEGORIES: Record<
  'community' | 'shiur' | 'simcha' | 'holiday-program' | 'reminder',
  boolean
> = {
  community: true,
  shiur: true,
  simcha: true,
  'holiday-program': true,
  reminder: true,
};

export const DEFAULT_JEWISH_OPTIONS: JewishInfoOptions = {
  parsha: true,
  pirkeiAvot: true,
  omer: true,
  birkatHaChodesh: true,
  kiddushLevana: true,
  chitas: true,
  hayomYom: false,
  dafYomi: false,
  rambam: false,
  fastDetails: true,

  showDailyZmanim: true,
  showCandleLighting: true,
  showHavdalah: true,
  showSunTimes: true,
  dualZmanim: false,

  holidayMajor: true,
  holidayRoshChodesh: true,
  holidayCholHaMoed: true,
  holidayFast: true,
  holidayMinor: true,
  holidaySpecialShabbat: true,
  holidayChabad: true,
  holidayModern: false,

  enabledFastDays: { ...DEFAULT_ENABLED_FAST_DAYS },
  enabledCommunityCategories: { ...DEFAULT_ENABLED_COMMUNITY_CATEGORIES },

  showYahrzeits: true,
  showCustomEvents: true,
  moonPhase: true,
};

export interface CalendarSettings {
  year: number;
  cycle: CalendarCycleType;
  minhag: MinhagType;
  zmanimProfile: ZmanimProfileType;
  hour12: boolean;
  useElevation: boolean;
  tzeitMinutes: number;
  candleMinutes: number;
  bilingual: boolean;
}

export interface PersonalHebrewEvent {
  id: string;
  title: string;
  category: 'yahrzeit' | 'birthday' | 'anniversary' | 'community';
  hebrewDay: number;
  hebrewMonth: number; // 1 = Nissan ... 7 = Tishrei ... 12 = Adar
  hebrewMonthName: string;
  notes?: string;
  relationship?: string;
  englishName?: string;
  hebrewName?: string;
  dateOfPassing?: string; // ISO date string YYYY-MM-DD
  afterSunset?: boolean;
  hebrewYearOfPassing?: number;
  observances?: string[];
  enabled?: boolean;
}

export type CustomEventRecurrence =
  | 'one-time'
  | 'weekly'
  | 'monthly-gregorian'
  | 'monthly-hebrew'
  | 'yearly-gregorian'
  | 'yearly-hebrew';

export interface CustomCalendarEvent {
  id: string;
  title: string;
  timeLabel?: string;
  category: 'community' | 'shiur' | 'simcha' | 'holiday-program' | 'reminder';
  recurrence: CustomEventRecurrence;
  dateKey?: string; // YYYY-MM-DD for 'one-time'
  weekday?: number; // 0..6 for 'weekly'
  gregMonth?: number; // 0..11 for 'yearly-gregorian'
  gregDay?: number; // 1..31 for 'monthly-gregorian' | 'yearly-gregorian'
  hebrewMonth?: number; // 1..12 for 'yearly-hebrew'
  hebrewMonthName?: string;
  hebrewDay?: number; // 1..30 for 'monthly-hebrew' | 'yearly-hebrew'
  enabled?: boolean;
  description?: string;
}

export interface DayZmanim {
  alot: Date | null;
  misheyakir: Date | null;
  sunrise: Date | null;
  sofZmanShmaMGA: Date | null;
  sofZmanShma: Date | null;
  sofZmanTfilla: Date | null;
  chatzot: Date | null;
  minchaGedola: Date | null;
  minchaKetana: Date | null;
  plagHaMincha: Date | null;
  sunset: Date | null;
  tzeit: Date | null;
  rabbeinuTam: Date | null;
  candleLighting: Date | null;
  candleLightingType?: 'before-sunset' | 'after-nightfall' | null;
  havdalah: Date | null;
  havdalahType?: 'shabbat' | 'yom-tov' | 'yaknahaz' | null;
}

export interface DayHolidayItem {
  name: string;
  isYomTov: boolean;
  isFastDay: boolean;
  isMajorFast?: boolean;
  fastId?: FastDayId;
  isChabad?: boolean;
  category: HolidayCategory;
}

export interface DayJewishInfo {
  parsha?: string;
  pirkeiAvot?: string;
  omer?: string;
  birkatHaChodesh?: string;
  kiddushLevana?: string;
  kiddushLevanaCompact?: string;
  chitas?: string;
  hayomYom?: string;
  dafYomi?: string;
  rambam?: string;
  fastDetails?: string;
  fastCompact?: string;
  fastStart?: string;
  fastEnd?: string;
  isMajorFast?: boolean;
}

export type LunarPhaseKind =
  | 'new'
  | 'waxing-crescent'
  | 'first-quarter'
  | 'waxing-gibbous'
  | 'full'
  | 'waning-gibbous'
  | 'last-quarter'
  | 'waning-crescent';

export interface LunarPhaseInfo {
  kind: LunarPhaseKind;
  label: string;
  shortLabel: string;
  heLabel: string;
  illuminationPct: number;
  ageFraction: number;
  isKeyPhase: boolean;
  isKiddushLevanaWindow: boolean;
}

export interface CalendarDay {
  date: Date;
  gregDay: number;
  gregMonth: number;
  gregYear: number;
  weekday: number;
  hebrewDay: number;
  hebrewMonthNum: number;
  hebrewMonth: string;
  hebrewYear: number;
  hebrewDate: string;
  hebrewGematriya: string;
  lunarPhase: LunarPhaseInfo;
  holidays: DayHolidayItem[];
  jewishInfo: DayJewishInfo;
  zmanim: DayZmanim;
  isFriday: boolean;
  isSaturday: boolean;
  isToday: boolean;
}

export interface MoladInfo {
  hebrewMonth: string;
  hebrewYear: number;
  date: Date;
  hour: number;
  minutes: number;
  chalakim: number;
}

export interface CalendarMonth {
  gregMonth: number;
  gregYear: number;
  name: string;
  hebrewLabel: string;
  molads: MoladInfo[];
  weeks: (CalendarDay | null)[][];
}

export interface GeneratedCalendar {
  year: number;
  cycle: CalendarCycleType;
  location: CalendarLocation;
  months: CalendarMonth[];
  hebrewYearLabel: string;
}

export const PRESET_LOCATIONS: CalendarLocation[] = [
  {
    id: 'crown-heights',
    name: 'Crown Heights, Brooklyn, NY',
    city: 'Crown Heights',
    countryCode: 'US',
    latitude: 40.668,
    longitude: -73.9453,
    elevation: 15,
    tzid: 'America/New_York',
  },
  {
    id: 'new-york',
    name: 'New York, NY',
    city: 'New York',
    countryCode: 'US',
    latitude: 40.7128,
    longitude: -74.006,
    elevation: 10,
    tzid: 'America/New_York',
  },
  {
    id: 'los-angeles',
    name: 'Los Angeles, CA',
    city: 'Los Angeles',
    countryCode: 'US',
    latitude: 34.0522,
    longitude: -118.2437,
    elevation: 71,
    tzid: 'America/Los_Angeles',
  },
  {
    id: 'miami',
    name: 'Miami Beach, FL',
    city: 'Miami Beach',
    countryCode: 'US',
    latitude: 25.7907,
    longitude: -80.13,
    elevation: 1,
    tzid: 'America/New_York',
  },
  {
    id: 'chicago',
    name: 'Chicago, IL',
    city: 'Chicago',
    countryCode: 'US',
    latitude: 41.8781,
    longitude: -87.6298,
    elevation: 181,
    tzid: 'America/Chicago',
  },
  {
    id: 'baltimore',
    name: 'Baltimore, MD',
    city: 'Baltimore',
    countryCode: 'US',
    latitude: 39.2904,
    longitude: -76.6122,
    elevation: 10,
    tzid: 'America/New_York',
  },
  {
    id: 'boston',
    name: 'Boston, MA',
    city: 'Boston',
    countryCode: 'US',
    latitude: 42.3601,
    longitude: -71.0589,
    elevation: 14,
    tzid: 'America/New_York',
  },
  {
    id: 'philadelphia',
    name: 'Philadelphia, PA',
    city: 'Philadelphia',
    countryCode: 'US',
    latitude: 39.9526,
    longitude: -75.1652,
    elevation: 12,
    tzid: 'America/New_York',
  },
  {
    id: 'san-diego',
    name: 'San Diego, CA',
    city: 'San Diego',
    countryCode: 'US',
    latitude: 32.7157,
    longitude: -117.1611,
    elevation: 19,
    tzid: 'America/Los_Angeles',
  },
  {
    id: 'toronto',
    name: 'Toronto, ON, Canada',
    city: 'Toronto',
    countryCode: 'CA',
    latitude: 43.6532,
    longitude: -79.3832,
    elevation: 76,
    tzid: 'America/Toronto',
  },
  {
    id: 'montreal',
    name: 'Montreal, QC, Canada',
    city: 'Montreal',
    countryCode: 'CA',
    latitude: 45.5017,
    longitude: -73.5673,
    elevation: 36,
    tzid: 'America/Toronto',
  },
  {
    id: 'london',
    name: 'London, UK',
    city: 'London',
    countryCode: 'GB',
    latitude: 51.5074,
    longitude: -0.1278,
    elevation: 11,
    tzid: 'Europe/London',
  },
  {
    id: 'paris',
    name: 'Paris, France',
    city: 'Paris',
    countryCode: 'FR',
    latitude: 48.8566,
    longitude: 2.3522,
    elevation: 35,
    tzid: 'Europe/Paris',
  },
  {
    id: 'jerusalem',
    name: 'Jerusalem, Israel',
    city: 'Jerusalem',
    countryCode: 'IL',
    latitude: 31.7683,
    longitude: 35.2137,
    elevation: 754,
    tzid: 'Asia/Jerusalem',
  },
  {
    id: 'tel-aviv',
    name: 'Tel Aviv, Israel',
    city: 'Tel Aviv',
    countryCode: 'IL',
    latitude: 32.0853,
    longitude: 34.7818,
    elevation: 5,
    tzid: 'Asia/Jerusalem',
  },
  {
    id: 'sao-paulo',
    name: 'São Paulo, Brazil',
    city: 'São Paulo',
    countryCode: 'BR',
    latitude: -23.5505,
    longitude: -46.6333,
    elevation: 760,
    tzid: 'America/Sao_Paulo',
  },
  {
    id: 'melbourne',
    name: 'Melbourne, Australia',
    city: 'Melbourne',
    countryCode: 'AU',
    latitude: -37.8136,
    longitude: 144.9631,
    elevation: 31,
    tzid: 'Australia/Melbourne',
  },
  {
    id: 'buenos-aires',
    name: 'Buenos Aires, Argentina',
    city: 'Buenos Aires',
    countryCode: 'AR',
    latitude: -34.6037,
    longitude: -58.3816,
    elevation: 25,
    tzid: 'America/Argentina/Buenos_Aires',
  },
  {
    id: 'johannesburg',
    name: 'Johannesburg, South Africa',
    city: 'Johannesburg',
    countryCode: 'ZA',
    latitude: -26.2041,
    longitude: 28.0473,
    elevation: 1753,
    tzid: 'Africa/Johannesburg',
  },
];

export function getPresetLocation(id: string): CalendarLocation | undefined {
  return PRESET_LOCATIONS.find((loc) => loc.id === id);
}

export const DEFAULT_SETTINGS: CalendarSettings = {
  year: new Date().getFullYear(),
  cycle: 'secular',
  minhag: 'chabad',
  zmanimProfile: 'chabad',
  hour12: true,
  useElevation: false,
  tzeitMinutes: 50,
  candleMinutes: 18,
  bilingual: false,
};

export const CHABAD_SPECIAL_DATES: {
  day: number;
  month: number;
  name: string;
  type: 'yahrzeit' | 'anniversary' | 'chag' | 'birthday';
}[] = [
  { day: 6, month: 7, name: 'Vav Tishrei · Yahrzeit of Rebbetzin Chana', type: 'yahrzeit' },
  { day: 13, month: 7, name: 'Yud Gimmel Tishrei · Yahrzeit of the Rebbe Maharash', type: 'yahrzeit' },
  { day: 14, month: 9, name: 'Yud Daled Kislev · Wedding Anniversary of the Rebbe', type: 'anniversary' },
  { day: 19, month: 9, name: 'Yud Tes Kislev · Chag HaGeulah of the Alter Rebbe', type: 'chag' },
  { day: 5, month: 10, name: 'Hei Tevet · Didan Notzach (Victory of the Seforim)', type: 'chag' },
  { day: 24, month: 10, name: 'Chof Daled Tevet · Yahrzeit of the Alter Rebbe', type: 'yahrzeit' },
  { day: 10, month: 11, name: 'Yud Shvat · Histalkus of the Previous Rebbe & Kabbalas HaNesius', type: 'chag' },
  { day: 22, month: 11, name: 'Chof Beis Shvat · Yahrzeit of Rebbetzin Chaya Mushka', type: 'yahrzeit' },
  { day: 11, month: 1, name: 'Yud Alef Nissan · Birthday of the Rebbe', type: 'birthday' },
  { day: 18, month: 2, name: 'Lag BaOmer · Hillula of Rabbi Shimon bar Yochai', type: 'chag' },
  { day: 3, month: 4, name: 'Gimmel Tammuz · Yom HaHilula of the Rebbe', type: 'yahrzeit' },
  { day: 12, month: 4, name: 'Yud Beis Tammuz · Liberation of the Previous Rebbe', type: 'chag' },
  { day: 13, month: 4, name: 'Yud Gimmel Tammuz · Second Day of Redemption', type: 'chag' },
  { day: 20, month: 5, name: 'Chof Av · Yahrzeit of Rabbi Levi Yitzchak of Schneersohn', type: 'yahrzeit' },
  { day: 18, month: 6, name: 'Chai Elul · Birthday of the Baal Shem Tov & Alter Rebbe', type: 'birthday' },
];

export const GREGORIAN_MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const SHORT_MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const HEBREW_WEEKDAY_LETTERS = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];

export type ZmanTimeKey = Exclude<keyof DayZmanim, 'candleLightingType' | 'havdalahType'>;

export const ZMANIM_LIST: { key: ZmanTimeKey; label: string; heLabel: string }[] = [
  { key: 'alot', label: 'Alot HaShachar (Dawn)', heLabel: 'עלות השחר' },
  { key: 'misheyakir', label: 'Misheyakir (Earliest Tallit)', heLabel: 'משיכיר' },
  { key: 'sunrise', label: 'Sunrise (Netz HaChama)', heLabel: 'נץ החמה' },
  { key: 'sofZmanShmaMGA', label: 'Sof Zman Krias Shema (MGA)', heLabel: 'סוף זמן ק״ש (מג״א)' },
  { key: 'sofZmanShma', label: 'Sof Zman Krias Shema (Baal HaTanya / GRA)', heLabel: 'סוף זמן ק״ש (אדה״ז / גר״א)' },
  { key: 'sofZmanTfilla', label: 'Sof Zman Tefillah', heLabel: 'סוף זמן תפילה' },
  { key: 'chatzot', label: 'Chatzot (Midday)', heLabel: 'חצות היום' },
  { key: 'minchaGedola', label: 'Mincha Gedolah', heLabel: 'מנחה גדולה' },
  { key: 'minchaKetana', label: 'Mincha Ketana', heLabel: 'מנחה קטנה' },
  { key: 'plagHaMincha', label: 'Plag HaMincha', heLabel: 'פלג המנחה' },
  { key: 'sunset', label: 'Sunset (Shkiah)', heLabel: 'שקיעה' },
  { key: 'tzeit', label: 'Tzeit HaKochavim (Nightfall)', heLabel: 'צאת הכוכבים' },
  { key: 'rabbeinuTam', label: 'Tzeit Rabbeinu Tam (72 min)', heLabel: 'צאת רבינו תם (72 דק׳)' },
];

export const HEBREW_MONTH_OPTIONS: { num: number; name: string }[] = [
  { num: 7, name: 'Tishrei' },
  { num: 8, name: 'Cheshvan' },
  { num: 9, name: 'Kislev' },
  { num: 10, name: 'Tevet' },
  { num: 11, name: 'Shvat' },
  { num: 12, name: 'Adar' },
  { num: 1, name: 'Nisan' },
  { num: 2, name: 'Iyyar' },
  { num: 3, name: 'Sivan' },
  { num: 4, name: 'Tamuz' },
  { num: 5, name: 'Av' },
  { num: 6, name: 'Elul' },
];

const ROMAN_MAP: Record<string, string> = {
  I: '1',
  II: '2',
  III: '3',
  IV: '4',
  V: '5',
  VI: '6',
  VII: '7',
  VIII: '8',
  IX: '9',
  X: '10',
};

const ADAR_MAP: Record<string, string> = {
  'Adar I': 'Adar 1',
  'Adar II': 'Adar 2',
  'Adar III': 'Adar 3',
};

export function normalizeHebrewName(str: string): string {
  let out = str;
  for (const [k, v] of Object.entries(ADAR_MAP)) {
    out = out.replace(new RegExp(`\\b${k}\\b`, 'g'), v);
  }
  return out.replace(/\s+([IVX]+)(?=\b|[^A-Za-z]|$)/g, (full, rom) => {
    const mapped = ROMAN_MAP[rom];
    return mapped ? ` ${mapped}` : full;
  });
}

function isValidDate(d: Date | null | undefined): d is Date {
  return !!d && !Number.isNaN(d.getTime());
}

export function formatZmanTime(date: Date | null | undefined, tzid: string, hour12: boolean, stripAmPm = false): string {
  if (!isValidDate(date)) return '—';
  try {
    const formatted = new Intl.DateTimeFormat('en-US', {
      timeZone: tzid,
      hour: 'numeric',
      minute: '2-digit',
      hour12,
    }).format(date);
    return stripAmPm ? formatted.replace(/\s*(AM|PM)$/i, '') : formatted;
  } catch {
    const formatted = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12,
    }).format(date);
    return stripAmPm ? formatted.replace(/\s*(AM|PM)$/i, '') : formatted;
  }
}

export function formatDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function isSameCalendarDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function computeDayZmanim(
  loc: Location,
  date: Date,
  settings: CalendarSettings,
  isYomTovToday: boolean,
  isYomTovTomorrow: boolean
): DayZmanim {
  return calculateCoreDayZmanim(loc, date, settings, isYomTovToday, isYomTovTomorrow);
}

const TEHILLIM_MONTHLY_RANGES: Record<number, string> = {
  1: 'Psalms 1–9',
  2: 'Psalms 10–17',
  3: 'Psalms 18–22',
  4: 'Psalms 23–28',
  5: 'Psalms 29–34',
  6: 'Psalms 35–38',
  7: 'Psalms 39–43',
  8: 'Psalms 44–48',
  9: 'Psalms 49–54',
  10: 'Psalms 55–59',
  11: 'Psalms 60–65',
  12: 'Psalms 66–68',
  13: 'Psalms 69–71',
  14: 'Psalms 72–76',
  15: 'Psalms 77–78',
  16: 'Psalms 79–82',
  17: 'Psalms 83–87',
  18: 'Psalms 88–89',
  19: 'Psalms 90–96',
  20: 'Psalms 97–103',
  21: 'Psalms 104–105',
  22: 'Psalms 106–107',
  23: 'Psalms 108–112',
  24: 'Psalms 113–118',
  25: 'Psalms 119:1–96',
  26: 'Psalms 119:97–176',
  27: 'Psalms 120–134',
  28: 'Psalms 135–139',
  29: 'Psalms 140–144',
  30: 'Psalms 145–150',
};

const ALIYAH_NAMES = ['Rishon', 'Sheni', 'Shlishi', 'Revii', 'Chamishi', 'Shishi', 'Shvii'];

const BAVLI_TRACTATES = [
  'Berakhot',
  'Shabbat',
  'Eruvin',
  'Pesachim',
  'Shekalim',
  'Yoma',
  'Sukkah',
  'Beitzah',
  'Rosh Hashanah',
  'Taanit',
  'Megillah',
  'Moed Katan',
  'Chagigah',
  'Yevamot',
  'Ketubot',
  'Nedarim',
  'Nazir',
  'Sotah',
  'Gittin',
  'Kiddushin',
  'Bava Kamma',
  'Bava Metzia',
  'Bava Batra',
  'Sanhedrin',
  'Makkot',
  'Shevuot',
  'Avodah Zarah',
  'Horayot',
  'Zevachim',
  'Menachot',
  'Chullin',
  'Bekhorot',
  'Arakhin',
  'Temurah',
  'Keritot',
  'Meilah',
  'Niddah',
];

const RAMBAM_BOOKS = [
  'Sefer HaMada',
  'Sefer Ahavah',
  'Sefer Zemanim',
  'Sefer Nashim',
  'Sefer Kedushah',
  'Sefer Haflaah',
  'Sefer Zeraim',
  'Sefer Avodah',
  'Sefer Korbanot',
  'Sefer Taharah',
  'Sefer Nezikim',
  'Sefer Kinyan',
  'Sefer Mishpatim',
  'Sefer Shoftim',
];

function computeDayJewishInfo(
  date: Date,
  hd: HDate,
  isIsrael: boolean,
  settings: CalendarSettings,
  zmanim: DayZmanim,
  holidays: DayHolidayItem[],
  tzid: string
): DayJewishInfo {
  const info: DayJewishInfo = {};
  const yearEvents = HebrewCalendar.calendar({
    start: hd,
    end: hd,
    il: isIsrael,
    sedrot: true,
    omer: true,
  });

  for (const ev of yearEvents) {
    const desc = ev.render('en');
    if (ev.getFlags() & flags.PARSHA_HASHAVUA) {
      info.parsha = settings.minhag === 'sefardi' ? `${desc} (Sephardi Haftarah)` : desc;
    }
    if (ev.getFlags() & flags.OMER_COUNT) {
      info.omer = desc;
    }
  }

  // Pirkei Avot on Shabbat between Pesach and Rosh Hashanah
  const hMonth = hd.getMonth();
  if (hMonth >= 1 && hMonth <= 6 && date.getDay() === 6) {
    let firstShabbatAfterPesach = new HDate(isIsrael ? 22 : 23, 1, hd.getFullYear());
    while (firstShabbatAfterPesach.getDay() !== 6) {
      firstShabbatAfterPesach = firstShabbatAfterPesach.next();
    }
    if (hd.abs() >= firstShabbatAfterPesach.abs()) {
      const weeksDiff = Math.max(0, Math.floor((hd.abs() - firstShabbatAfterPesach.abs()) / 7));
      info.pirkeiAvot = `Pirkei Avot · Chapter ${(weeksDiff % 6) + 1}`;
    }
  }

  if (date.getDay() === 6 && hd.getDate() >= 23 && hd.getDate() <= 29 && hMonth !== 6) {
    info.birkatHaChodesh = 'Shabbat Mevarchim · Birkat HaChodesh';
  }

  const hDayNum = hd.getDate();
  if (hDayNum >= 3 && hDayNum <= 14) {
    if (hMonth === 7 && hDayNum <= 10) {
      // Tishrei: custom is to wait until Motzei Yom Kippur
      info.kiddushLevana = 'Kiddush Levana deferred until Motzei Yom Kippur (11 Tishrei)';
      info.kiddushLevanaCompact = 'Kiddush Levana after Yom Kippur';
    } else if (hMonth === 5 && hDayNum <= 9) {
      // Av: custom is to wait until after Tisha B'Av
      info.kiddushLevana = "Kiddush Levana deferred until after Tisha B'Av (10 Av)";
      info.kiddushLevanaCompact = "Kiddush Levana after Tisha B'Av";
    } else if (hDayNum === 14) {
      info.kiddushLevana = 'Kiddush Levana Reminder · Last night (14th night of month)';
      info.kiddushLevanaCompact = 'Last night: Kiddush Levana';
    } else if (hMonth === 7 && hDayNum === 11) {
      info.kiddushLevana = 'Kiddush Levana Reminder · Opens tonight (after Yom Kippur)';
      info.kiddushLevanaCompact = 'Kiddush Levana begins';
    } else if (hMonth === 5 && hDayNum === 10) {
      info.kiddushLevana = "Kiddush Levana Reminder · Opens tonight (after Tisha B'Av)";
      info.kiddushLevanaCompact = 'Kiddush Levana begins';
    } else if (hDayNum === 3) {
      info.kiddushLevana = 'Kiddush Levana Reminder · 3rd night (earliest; 7-day custom starts 7th)';
      info.kiddushLevanaCompact = 'Kiddush Levana (3rd night)';
    } else if (hDayNum === 7) {
      info.kiddushLevana = 'Kiddush Levana Reminder · 7th night (Ashkenazi/Chabad earliest)';
      info.kiddushLevanaCompact = 'Kiddush Levana (7th night)';
    } else if (date.getDay() === 6) {
      info.kiddushLevana = `Kiddush Levana Reminder · Motzei Shabbat (Night ${hDayNum} of 14)`;
      info.kiddushLevanaCompact = 'Kiddush Levana · Motzei Shabbat';
    } else {
      info.kiddushLevana = `Kiddush Levana Reminder (Night ${hDayNum} of 14)`;
      info.kiddushLevanaCompact = `Kiddush Levana (Night ${hDayNum})`;
    }
  }

  if (settings.minhag === 'sefardi' && hMonth === 6 && hDayNum >= 2) {
    info.kiddushLevana = info.kiddushLevana
      ? `${info.kiddushLevana} · Selichot season`
      : 'Selichot season (Sephardi)';
  }

  // Daily study tracks: Chitas, Hayom Yom, Daf Yomi, Rambam, Fast Details
  const hDay = hd.getDate();
  const aliyah = ALIYAH_NAMES[date.getDay()] ?? 'Rishon';
  const tehillim = TEHILLIM_MONTHLY_RANGES[hDay] ?? 'Psalms 145–150';
  info.chitas = `Chumash (${aliyah}) · ${tehillim} · Tanya Daily Portion`;
  info.hayomYom = `Hayom Yom for ${hDay} ${normalizeHebrewName(hd.getMonthName())}`;

  const absDay = hd.abs();
  const dafCycleOffset = ((absDay - 737425) % 2711 + 2711) % 2711;
  const tractate = BAVLI_TRACTATES[dafCycleOffset % BAVLI_TRACTATES.length];
  const dafPage = (dafCycleOffset % 62) + 2;
  info.dafYomi = `Daf Yomi: ${tractate} ${dafPage}`;

  const rambamBook = RAMBAM_BOOKS[Math.floor((absDay % 339) / 25) % RAMBAM_BOOKS.length];
  const rambamCh = ((absDay * 3) % 24) + 1;
  info.rambam = `Rambam: ${rambamBook}, Ch. ${rambamCh}–${rambamCh + 2}`;

  const isFast = holidays.some((h) => h.isFastDay);
  if (isFast) {
    const isMajorFast = holidays.some(
      (h) =>
        h.isMajorFast ||
        h.name.includes('Yom Kippur') ||
        h.name.includes("Tish'a B'Av") ||
        h.name.includes('Tisha B')
    );
    const isErevTishaBav = holidays.some((h) => h.name.toLowerCase().includes('erev tish'));
    const startStr = isMajorFast
      ? isErevTishaBav
        ? formatZmanTime(zmanim.sunset, tzid, settings.hour12)
        : 'Prev. evening sunset'
      : formatZmanTime(zmanim.alot, tzid, settings.hour12);
    const endStr = formatZmanTime(zmanim.tzeit, tzid, settings.hour12);
    const startCompact = formatZmanTime(zmanim.alot, tzid, settings.hour12, true);
    const endCompact = formatZmanTime(zmanim.tzeit, tzid, settings.hour12, true);
    const sunsetCompact = formatZmanTime(zmanim.sunset, tzid, settings.hour12, true);

    info.isMajorFast = isMajorFast;
    info.fastStart = startStr;
    info.fastEnd = endStr;

    if (isErevTishaBav) {
      info.fastDetails = `Fast begins at sunset: ${startStr}`;
      info.fastCompact = `Fast begins ${sunsetCompact}`;
    } else if (isMajorFast) {
      info.fastDetails = `Fast ends at nightfall: ${endStr}`;
      info.fastCompact = `Fast ends ${endCompact}`;
    } else {
      info.fastDetails = `Fast: Dawn (${startStr}) – Nightfall (${endStr})`;
      info.fastCompact = `Fast ${startCompact}–${endCompact}`;
    }
  }

  return info;
}

function resolveFastDayId(desc: string, rendered: string): { fastId?: FastDayId; isMajorFast?: boolean } {
  const combined = `${desc} ${rendered}`.toLowerCase();
  if (combined.includes('gedaliah')) {
    return { fastId: 'tzom-gedaliah', isMajorFast: false };
  }
  if (combined.includes('tevet')) {
    return { fastId: 'asara-btevet', isMajorFast: false };
  }
  if (combined.includes('esther')) {
    return { fastId: 'taanit-esther', isMajorFast: false };
  }
  if (combined.includes('bechorot') || combined.includes('firstborn')) {
    return { fastId: 'taanit-bechorot', isMajorFast: false };
  }
  if (combined.includes('tammuz') || combined.includes('tamuz')) {
    return { fastId: 'shiva-asar-btamuz', isMajorFast: false };
  }
  if (combined.includes("tish'a b'av") || combined.includes('tisha b')) {
    return { fastId: 'tisha-bav', isMajorFast: true };
  }
  if (combined.includes('yom kippur') && !combined.includes('katan')) {
    return { fastId: 'yom-kippur', isMajorFast: true };
  }
  return {};
}

function getCustomaryMinorFastsForDay(date: Date, hd: HDate): DayHolidayItem[] {
  const extraFasts: DayHolidayItem[] = [];
  const weekday = date.getDay();
  const hDay = hd.getDate();
  const hMonth = hd.getMonth();

  // 1. BeHaB: Monday, Thursday, Monday after Rosh Chodesh Cheshvan (month 8) and Iyyar (month 2)
  if (hMonth === 8 || hMonth === 2) {
    // First Monday strictly after Rosh Chodesh (days 2..8)
    let firstMonDay = 2;
    while (firstMonDay <= 8) {
      const testHd = new HDate(firstMonDay, hMonth, hd.getFullYear());
      if (testHd.greg().getDay() === 1) break;
      firstMonDay++;
    }
    const thuDay = firstMonDay + 3;
    const secondMonDay = firstMonDay + 7;

    if (hDay === firstMonDay) {
      extraFasts.push({
        name: "Ta'anit BeHaB (First Monday Fast)",
        isYomTov: false,
        isFastDay: true,
        isMajorFast: false,
        fastId: 'behab',
        category: 'fast',
      });
    } else if (hDay === thuDay) {
      extraFasts.push({
        name: "Ta'anit BeHaB (Thursday Fast)",
        isYomTov: false,
        isFastDay: true,
        isMajorFast: false,
        fastId: 'behab',
        category: 'fast',
      });
    } else if (hDay === secondMonDay) {
      extraFasts.push({
        name: "Ta'anit BeHaB (Second Monday Fast)",
        isYomTov: false,
        isFastDay: true,
        isMajorFast: false,
        fastId: 'behab',
        category: 'fast',
      });
    }
  }

  // 2. Yom Kippur Katan: Erev Rosh Chodesh (29th of month, or moved back to Thursday 27th/28th if 29th is Fri/Sat)
  // Observed in months except Tishrei (7), Kislev (9 - Chanukah), Nissan (1), Elul (6)
  const ykkMonths = new Set([8, 10, 11, 12, 13, 2, 3, 4, 5]);
  if (ykkMonths.has(hMonth)) {
    try {
      const day29 = new HDate(29, hMonth, hd.getFullYear());
      const day29Dow = day29.greg().getDay();
      const targetYkkDay = day29Dow === 5 ? 28 : day29Dow === 6 ? 27 : 29;
      if (hDay === targetYkkDay) {
        extraFasts.push({
          name: 'Yom Kippur Katan (Erev Rosh Chodesh)',
          isYomTov: false,
          isFastDay: true,
          isMajorFast: false,
          fastId: 'yom-kippur-katan',
          category: 'fast',
        });
      }
    } catch {
      // ignore invalid month length
    }
  }

  // 3. Ta'anit Shovavim: Thursdays during Tevet (from 15 Tevet) and Shvat (up to 22 Shvat)
  if (weekday === 4 && ((hMonth === 10 && hDay >= 15) || (hMonth === 11 && hDay <= 22 && hDay !== 15))) {
    extraFasts.push({
      name: "Ta'anit Shovavim (Thursday Fast)",
      isYomTov: false,
      isFastDay: true,
      isMajorFast: false,
      fastId: 'shovavim',
      category: 'fast',
    });
  }

  return extraFasts;
}

function getHolidaysForDay(
  date: Date,
  hd: HDate,
  isIsrael: boolean,
  minhag: MinhagType
): DayHolidayItem[] {
  const list: DayHolidayItem[] = [];

  if (minhag === 'chabad') {
    for (const special of CHABAD_SPECIAL_DATES) {
      if (special.day === hd.getDate() && special.month === hd.getMonth()) {
        list.push({
          name: special.name,
          isYomTov: false,
          isFastDay: false,
          isChabad: true,
          category: 'chabad',
        });
      }
    }
  }

  const hebHolidays = getHolidaysOnDate(hd, isIsrael) ?? [];
  for (const ev of hebHolidays) {
    const f = ev.getFlags();
    let rendered = normalizeHebrewName(ev.render('en'));
    if (minhag === 'sefardi') {
      rendered = rendered.replace(/Rosh Hashana/g, 'Rosh HaShanah');
    }

    const desc = ev.getDesc();
    const isYomTov = (f & flags.CHAG) !== 0 || desc === 'Yom Kippur';
    const isFastDay = (f & (flags.MAJOR_FAST | flags.MINOR_FAST)) !== 0 || desc === 'Yom Kippur';
    const { fastId, isMajorFast } = isFastDay ? resolveFastDayId(desc, rendered) : {};

    let category: HolidayCategory = 'minor';
    if (isYomTov) {
      category = 'major';
    } else if ((f & flags.ROSH_CHODESH) !== 0) {
      category = 'roshchodesh';
    } else if ((f & flags.CHOL_HAMOED) !== 0) {
      category = 'cholhamoed';
    } else if (isFastDay) {
      category = 'fast';
    } else if ((f & flags.SPECIAL_SHABBAT) !== 0) {
      category = 'special-shabbat';
    } else if ((f & flags.MODERN_HOLIDAY) !== 0) {
      category = 'modern';
    } else {
      category = 'minor';
    }

    list.push({
      name: rendered,
      isYomTov,
      isFastDay,
      isMajorFast,
      fastId,
      category,
    });
  }

  // Append customary minor fasts (BeHaB, Yom Kippur Katan, Shovavim) if no standard fast already on this day
  if (!list.some((h) => h.isFastDay)) {
    list.push(...getCustomaryMinorFastsForDay(date, hd));
  }

  return list;
}

export function isHolidayVisible(holiday: DayHolidayItem, options?: JewishInfoOptions): boolean {
  if (holiday.isChabad) {
    return options?.holidayChabad ?? true;
  }

  // Check individual Fast Day selection if this holiday is a fast day
  if (holiday.isFastDay || holiday.fastId) {
    const masterFastEnabled = options?.holidayFast ?? true;
    if (!masterFastEnabled && !holiday.isYomTov) {
      return false;
    }
    if (holiday.fastId) {
      const individualToggle =
        options?.enabledFastDays?.[holiday.fastId] ??
        DEFAULT_ENABLED_FAST_DAYS[holiday.fastId] ??
        true;
      if (!individualToggle) {
        return false;
      }
      // If an optional customary fast (BeHaB, Yom Kippur Katan, Shovavim) is explicitly toggled on, show it!
      if (
        holiday.fastId === 'behab' ||
        holiday.fastId === 'yom-kippur-katan' ||
        holiday.fastId === 'shovavim'
      ) {
        return individualToggle && masterFastEnabled;
      }
    }
  }

  switch (holiday.category) {
    case 'major':
      return options?.holidayMajor ?? true;
    case 'roshchodesh':
      return options?.holidayRoshChodesh ?? true;
    case 'cholhamoed':
      return options?.holidayCholHaMoed ?? true;
    case 'fast':
      return options?.holidayFast ?? true;
    case 'special-shabbat':
      return options?.holidaySpecialShabbat ?? true;
    case 'modern':
      return options?.holidayModern ?? false;
    case 'chabad':
      return options?.holidayChabad ?? true;
    case 'minor':
    default:
      return options?.holidayMinor ?? true;
  }
}

function buildMoladInfo(hYear: number, hMonth: number): MoladInfo {
  const m = new Molad(hYear, hMonth);
  return {
    hebrewMonth: normalizeHebrewName(m.getMonthName()),
    hebrewYear: hYear,
    date: m.getMoladDate().greg(),
    hour: m.getHour(),
    minutes: m.getMinutes(),
    chalakim: m.getChalakim(),
  };
}

export function formatMoladAnnouncement(molad: MoladInfo, hour12: boolean): string {
  const timeStr = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12,
  }).format(new Date(2000, 0, 1, molad.hour, molad.minutes));

  const dateStr = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(molad.date);

  const chalakimPart = molad.chalakim === 0 ? '' : ` and ${molad.chalakim} chalakim`;
  return `Molad ${molad.hebrewMonth} ${molad.hebrewYear}: ${dateStr}, ${timeStr}${chalakimPart}`;
}

export function computeLunarPhase(hebrewDay: number): LunarPhaseInfo {
  const synodicDays = 29.53059;
  const isKiddushLevanaWindow = hebrewDay >= 3 && hebrewDay <= 14;
  // Offset by ~0.5 day so evening moon visibility on Night 3 through Night 14 matches astronomical crescent-to-full arc
  const normalizedDay = hebrewDay === 30 ? 0.2 : Math.max(0, hebrewDay - 0.5);
  const ageFraction = Math.max(0, Math.min(1, normalizedDay / synodicDays));
  const illuminationPct = Math.round(((1 - Math.cos(ageFraction * 2 * Math.PI)) / 2) * 100);

  let kind: LunarPhaseKind = 'waxing-crescent';
  let label = 'Waxing Crescent';
  let shortLabel = `Night ${hebrewDay}`;
  let heLabel = 'סהר מתמלא';

  if (hebrewDay === 1 || hebrewDay === 30) {
    kind = 'new';
    label = 'New Moon (Rosh Chodesh)';
    shortLabel = 'New Moon';
    heLabel = 'מולד הלבנה';
  } else if (hebrewDay >= 2 && hebrewDay <= 6) {
    kind = 'waxing-crescent';
    label = 'Waxing Crescent';
    shortLabel = hebrewDay === 3 ? '3rd' : `Night ${hebrewDay}`;
    heLabel = 'סהר מתמלא';
  } else if (hebrewDay === 7 || hebrewDay === 8) {
    kind = 'first-quarter';
    label = 'First Quarter Moon';
    shortLabel = '1st Qtr';
    heLabel = 'רבע ראשון';
  } else if (hebrewDay >= 9 && hebrewDay <= 13) {
    kind = 'waxing-gibbous';
    label = 'Waxing Gibbous';
    shortLabel = `Night ${hebrewDay}`;
    heLabel = 'ירח מתמלא';
  } else if (hebrewDay >= 14 && hebrewDay <= 16) {
    kind = 'full';
    label = hebrewDay === 14 ? 'Full Moon (14th Night)' : 'Full Moon';
    shortLabel = hebrewDay === 14 ? '14th' : 'Full Moon';
    heLabel = 'ירח מלא';
  } else if (hebrewDay >= 17 && hebrewDay <= 21) {
    kind = 'waning-gibbous';
    label = 'Waning Gibbous';
    shortLabel = 'Waning';
    heLabel = 'ירח מתמעט';
  } else if (hebrewDay === 22 || hebrewDay === 23) {
    kind = 'last-quarter';
    label = 'Last Quarter Moon';
    shortLabel = 'Last Qtr';
    heLabel = 'רבע אחרון';
  } else {
    kind = 'waning-crescent';
    label = 'Waning Crescent';
    shortLabel = 'Waning';
    heLabel = 'סהר מתמעט';
  }

  return {
    kind,
    label,
    shortLabel,
    heLabel,
    illuminationPct,
    ageFraction,
    isKeyPhase: hebrewDay === 3 || hebrewDay === 8 || hebrewDay === 14,
    isKiddushLevanaWindow,
  };
}

export function generateCalendar(
  year: number,
  location: CalendarLocation,
  settings: CalendarSettings
): GeneratedCalendar {
  const isIsrael = location.countryCode === 'IL';
  const hebcalLoc = new Location(
    location.latitude,
    location.longitude,
    isIsrael,
    location.tzid,
    location.name,
    location.countryCode,
    location.elevation,
    location.elevation
  );

  const today = new Date();
  const months: CalendarMonth[] = [];
  const hebrewYearsSet = new Set<number>();

  // If cycle is 'hebrew' (Tishrei–Elul), start in September of (year - 1) through August of (year)
  // so the 12 months cover the full Jewish year starting with Rosh Hashanah (Tishrei)!
  const monthSequence: { gYear: number; gMonth: number }[] = [];
  if (settings.cycle === 'hebrew') {
    for (let i = 0; i < 12; i++) {
      const m = (8 + i) % 12; // starts at September (index 8)
      const y = m >= 8 ? year : year + 1;
      monthSequence.push({ gYear: y, gMonth: m });
    }
  } else {
    for (let m = 0; m < 12; m++) {
      monthSequence.push({ gYear: year, gMonth: m });
    }
  }

  for (const { gYear, gMonth } of monthSequence) {
    const firstDay = new Date(gYear, gMonth, 1);
    const lastDay = new Date(gYear, gMonth + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startWeekday = firstDay.getDay();

    const weeks: (CalendarDay | null)[][] = [];
    const roshChodeshList: { hyear: number; hmonth: number }[] = [];

    let currentWeek: (CalendarDay | null)[] = new Array(7).fill(null);
    let col = startWeekday;

    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(gYear, gMonth, d, 12, 0, 0);
      const hd = new HDate(dateObj);
      hebrewYearsSet.add(hd.getFullYear());

      const holidaysToday = getHolidaysForDay(dateObj, hd, isIsrael, settings.minhag);
      const nextDateObj = new Date(gYear, gMonth, d + 1, 12, 0, 0);
      const holidaysTomorrow = getHolidaysForDay(nextDateObj, new HDate(nextDateObj), isIsrael, settings.minhag);

      const isYomTovToday = holidaysToday.some((h) => h.isYomTov);
      const isYomTovTomorrow = holidaysTomorrow.some((h) => h.isYomTov);

      const prevHd = new HDate(new Date(gYear, gMonth, d - 1, 12, 0, 0));
      if (hd.getDate() === 1 && prevHd.getDate() !== 1) {
        roshChodeshList.push({ hyear: hd.getFullYear(), hmonth: hd.getMonth() });
      }

      const zmanim = computeDayZmanim(hebcalLoc, dateObj, settings, isYomTovToday, isYomTovTomorrow);
      const jewishInfo = computeDayJewishInfo(
        dateObj,
        hd,
        isIsrael,
        settings,
        zmanim,
        holidaysToday,
        location.tzid
      );
      const lunarPhase = computeLunarPhase(hd.getDate());

      const dayItem: CalendarDay = {
        date: dateObj,
        gregDay: d,
        gregMonth: gMonth,
        gregYear: gYear,
        weekday: dateObj.getDay(),
        hebrewDay: hd.getDate(),
        hebrewMonthNum: hd.getMonth(),
        hebrewMonth: normalizeHebrewName(hd.getMonthName()),
        hebrewYear: hd.getFullYear(),
        hebrewDate: `${hd.getDate()} ${normalizeHebrewName(hd.getMonthName())}`,
        hebrewGematriya: hd.renderGematriya(),
        lunarPhase,
        holidays: holidaysToday,
        jewishInfo,
        zmanim,
        isFriday: dateObj.getDay() === 5,
        isSaturday: dateObj.getDay() === 6,
        isToday: isSameCalendarDay(dateObj, today),
      };

      currentWeek[col] = dayItem;
      if (col === 6) {
        weeks.push(currentWeek);
        currentWeek = new Array(7).fill(null);
        col = 0;
      } else {
        col++;
      }
    }

    if (currentWeek.some(Boolean)) {
      weeks.push(currentWeek);
    }

    const startHd = new HDate(firstDay);
    const endHd = new HDate(lastDay);
    const startM = normalizeHebrewName(startHd.getMonthName());
    const endM = normalizeHebrewName(endHd.getMonthName());
    const startY = startHd.getFullYear();
    const endY = endHd.getFullYear();

    const hebrewLabel =
      startM === endM
        ? `${startM} ${startY}`
        : startY === endY
        ? `${startM}–${endM} ${startY}`
        : `${startM} ${startY} – ${endM} ${endY}`;

    let molads = roshChodeshList.map(({ hyear, hmonth }) => buildMoladInfo(hyear, hmonth));
    if (molads.length === 0) {
      let probe = new HDate(lastDay).next();
      while (probe.getDate() !== 1) {
        probe = probe.next();
      }
      molads = [buildMoladInfo(probe.getFullYear(), probe.getMonth())];
    }

    months.push({
      gregMonth: gMonth,
      gregYear: gYear,
      name: GREGORIAN_MONTH_NAMES[gMonth],
      hebrewLabel,
      molads,
      weeks,
    });
  }

  const sortedHebYears = [...hebrewYearsSet].sort((a, b) => a - b);
  return {
    year,
    cycle: settings.cycle,
    location,
    months,
    hebrewYearLabel: sortedHebYears.join('/'),
  };
}

export function doesHebrewEventMatchDay(
  ev: PersonalHebrewEvent,
  day: CalendarDay
): boolean {
  if (ev.enabled === false) return false;
  if (ev.hebrewDay !== day.hebrewDay) return false;
  // Adar (12) matches Adar in regular years and Adar I (12) or Adar II (13) in leap years
  if (ev.hebrewMonth === 12 && (day.hebrewMonthNum === 12 || day.hebrewMonthNum === 13)) {
    return true;
  }
  return ev.hebrewMonth === day.hebrewMonthNum;
}

export function getYahrzeitsForDay(
  day: CalendarDay,
  personalHebrewEvents: PersonalHebrewEvent[] = []
): PersonalHebrewEvent[] {
  return personalHebrewEvents.filter((ev) => doesHebrewEventMatchDay(ev, day));
}

export function findYahrzeitOccurrencesInCalendar(
  ev: PersonalHebrewEvent,
  calendar: GeneratedCalendar
): { day: CalendarDay; monthIndex: number; monthName: string }[] {
  const matches: { day: CalendarDay; monthIndex: number; monthName: string }[] = [];
  calendar.months.forEach((month, mIdx) => {
    for (const week of month.weeks) {
      for (const day of week) {
        if (day && doesHebrewEventMatchDay(ev, day)) {
          matches.push({ day, monthIndex: mIdx, monthName: month.name });
        }
      }
    }
  });
  return matches;
}

export interface ConvertedHebrewPassingDate {
  hebrewDay: number;
  hebrewMonth: number;
  hebrewMonthName: string;
  hebrewYear: number;
  hebrewDateString: string;
  hebrewGematriya: string;
}

export function calculateHebrewDateOfPassing(
  gregDateStr: string,
  afterSunset = false
): ConvertedHebrewPassingDate | null {
  if (!gregDateStr) return null;
  const parts = gregDateStr.split('-');
  if (parts.length !== 3) return null;
  const y = Number.parseInt(parts[0], 10);
  const m = Number.parseInt(parts[1], 10) - 1;
  const d = Number.parseInt(parts[2], 10);
  const parsed = new Date(y, m, d, 12, 0, 0);
  if (Number.isNaN(parsed.getTime())) return null;

  let hd = new HDate(parsed);
  if (afterSunset) {
    hd = hd.next();
  }

  const hDay = hd.getDate();
  const hMonth = hd.getMonth() === 13 ? 12 : hd.getMonth();
  const hMonthName = normalizeHebrewName(hd.getMonthName());
  const hYear = hd.getFullYear();

  return {
    hebrewDay: hDay,
    hebrewMonth: hMonth,
    hebrewMonthName: hMonthName,
    hebrewYear: hYear,
    hebrewDateString: `${hDay} ${hMonthName} ${hYear}`,
    hebrewGematriya: hd.renderGematriya(),
  };
}

export interface YahrzeitYearOccurrence {
  gregDate: Date;
  dateKey: string;
  weekdayName: string;
  formattedDate: string;
  eveFormattedDate: string;
  yearsOfRemembrance?: number;
  ordinalYearsString?: string;
  observanceNotes: string;
}

export function calculateYahrzeitOccurrenceForYear(
  hebrewDay: number,
  hebrewMonth: number,
  targetSecularYear: number,
  passingHebrewYear?: number
): YahrzeitYearOccurrence | null {
  try {
    const hebrewYearForMonth =
      hebrewMonth >= 7 ? targetSecularYear + 3761 : targetSecularYear + 3760;

    let hd: HDate;
    try {
      hd = new HDate(hebrewDay, hebrewMonth, hebrewYearForMonth);
    } catch {
      hd = new HDate(Math.min(hebrewDay, 29), hebrewMonth, hebrewYearForMonth);
    }

    const greg = hd.greg();
    const eveDate = new Date(greg);
    eveDate.setDate(eveDate.getDate() - 1);

    const years = passingHebrewYear ? hebrewYearForMonth - passingHebrewYear : undefined;

    const ord = (n: number) => {
      const s = ['th', 'st', 'nd', 'rd'];
      const v = n % 100;
      return n + (s[(v - 20) % 10] || s[v] || s[0]);
    };

    const ordinalStr = years && years > 0 ? `${ord(years)} Yahrzeit` : undefined;

    return {
      gregDate: greg,
      dateKey: formatDateKey(greg),
      weekdayName: WEEKDAY_NAMES[greg.getDay()],
      formattedDate: greg.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      eveFormattedDate: eveDate.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }),
      yearsOfRemembrance: years && years > 0 ? years : undefined,
      ordinalYearsString: ordinalStr,
      observanceNotes: `Memorial candle lit at sunset on ${eveDate.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      })}; Kaddish and Mishnayot recited throughout ${WEEKDAY_NAMES[greg.getDay()]}.`,
    };
  } catch {
    return null;
  }
}


export function doesCustomEventMatchDay(
  ev: CustomCalendarEvent,
  day: CalendarDay,
  options?: JewishInfoOptions
): boolean {
  if (ev.enabled === false) return false;
  if (options?.showCustomEvents === false) return false;
  if (
    options?.enabledCommunityCategories &&
    options.enabledCommunityCategories[ev.category] === false
  ) {
    return false;
  }
  switch (ev.recurrence) {
    case 'one-time':
      return Boolean(ev.dateKey && formatDateKey(day.date) === ev.dateKey);
    case 'weekly':
      return ev.weekday !== undefined && day.weekday === ev.weekday;
    case 'monthly-gregorian':
      return ev.gregDay !== undefined && day.gregDay === ev.gregDay;
    case 'monthly-hebrew':
      return ev.hebrewDay !== undefined && day.hebrewDay === ev.hebrewDay;
    case 'yearly-gregorian':
      return (
        ev.gregMonth !== undefined &&
        ev.gregDay !== undefined &&
        day.gregMonth === ev.gregMonth &&
        day.gregDay === ev.gregDay
      );
    case 'yearly-hebrew':
      if (ev.hebrewDay !== day.hebrewDay || ev.hebrewMonth === undefined) return false;
      if (ev.hebrewMonth === 12 && (day.hebrewMonthNum === 12 || day.hebrewMonthNum === 13)) {
        return true;
      }
      return ev.hebrewMonth === day.hebrewMonthNum;
    default:
      return false;
  }
}

export function getCustomEventsForDay(
  day: CalendarDay,
  customEvents: CustomCalendarEvent[] = [],
  options?: JewishInfoOptions
): CustomCalendarEvent[] {
  return customEvents.filter((ev) => doesCustomEventMatchDay(ev, day, options));
}

export function findCustomEventOccurrencesInCalendar(
  ev: CustomCalendarEvent,
  calendar: GeneratedCalendar
): { day: CalendarDay; monthIndex: number; monthName: string }[] {
  const matches: { day: CalendarDay; monthIndex: number; monthName: string }[] = [];
  // Ignore `enabled === false` when previewing occurrences in the manager list so users can see when a disabled event would occur
  const probeEvent: CustomCalendarEvent = { ...ev, enabled: true };
  calendar.months.forEach((month, mIdx) => {
    for (const week of month.weeks) {
      for (const day of week) {
        if (day && doesCustomEventMatchDay(probeEvent, day)) {
          matches.push({ day, monthIndex: mIdx, monthName: month.name });
        }
      }
    }
  });
  return matches;
}

export function findFastDayOccurrencesInCalendar(
  fastId: FastDayId,
  calendar: GeneratedCalendar
): { day: CalendarDay; holiday: DayHolidayItem; monthIndex: number; monthName: string }[] {
  const matches: {
    day: CalendarDay;
    holiday: DayHolidayItem;
    monthIndex: number;
    monthName: string;
  }[] = [];
  calendar.months.forEach((month, mIdx) => {
    for (const week of month.weeks) {
      for (const day of week) {
        if (!day) continue;
        const found = day.holidays.find((h) => h.fastId === fastId && !h.name.toLowerCase().includes('erev'));
        if (found) {
          matches.push({ day, holiday: found, monthIndex: mIdx, monthName: month.name });
        }
      }
    }
  });
  return matches;
}

export function formatCustomEventDisplay(ev: CustomCalendarEvent): string {
  const timeSuffix = ev.timeLabel?.trim() ? ` (${ev.timeLabel.trim()})` : '';
  return `${ev.title}${timeSuffix}`;
}

export interface DayEventItem {
  id: string;
  kind: 'custom' | 'special' | 'hebrew';
  label: string;
  customEventId?: string;
  specialIndex?: number;
  category?: string;
  isOneTimeCustom?: boolean;
}

export function getStructuredEventsForDay(
  day: CalendarDay,
  specialEvents: Record<string, string[]>,
  personalHebrewEvents: PersonalHebrewEvent[] = [],
  customEvents: CustomCalendarEvent[] = [],
  dayEventOrder?: Record<string, string[]>,
  options?: JewishInfoOptions
): DayEventItem[] {
  const key = formatDateKey(day.date);

  const recurringHebrew: DayEventItem[] = personalHebrewEvents
    .filter((ev) => doesHebrewEventMatchDay(ev, day))
    .map((ev) => {
      const prefix =
        ev.category === 'yahrzeit'
          ? 'Yahrzeit:'
          : ev.category === 'birthday'
          ? 'Birthday:'
          : ev.category === 'anniversary'
          ? 'Anniversary:'
          : 'Event:';
      return {
        id: `hebrew:${ev.id}`,
        kind: 'hebrew',
        label: `${prefix} ${ev.title}`,
        category: ev.category,
      };
    });

  const matchedCustom: DayEventItem[] = customEvents
    .filter((ev) => doesCustomEventMatchDay(ev, day, options))
    .map((ev) => ({
      id: `custom:${ev.id}`,
      kind: 'custom',
      label: formatCustomEventDisplay(ev),
      customEventId: ev.id,
      category: ev.category,
      isOneTimeCustom: ev.recurrence === 'one-time',
    }));

  const direct: DayEventItem[] = (specialEvents[key] ?? []).map((text, idx) => ({
    id: `special:${text}`,
    kind: 'special',
    label: text,
    specialIndex: idx,
  }));

  const combined: DayEventItem[] = [...matchedCustom, ...recurringHebrew, ...direct];
  const explicitOrder = dayEventOrder?.[key];
  if (!explicitOrder || explicitOrder.length === 0 || combined.length <= 1) {
    return combined;
  }

  const orderMap = new Map<string, number>();
  explicitOrder.forEach((id, idx) => {
    orderMap.set(id, idx);
  });

  return [...combined].sort((a, b) => {
    const idxA = orderMap.has(a.id) ? orderMap.get(a.id)! : Number.MAX_SAFE_INTEGER;
    const idxB = orderMap.has(b.id) ? orderMap.get(b.id)! : Number.MAX_SAFE_INTEGER;
    if (idxA !== idxB) return idxA - idxB;
    return 0;
  });
}

export function getEventsForDay(
  day: CalendarDay,
  specialEvents: Record<string, string[]>,
  personalHebrewEvents: PersonalHebrewEvent[] = [],
  customEvents: CustomCalendarEvent[] = [],
  dayEventOrder?: Record<string, string[]>,
  options?: JewishInfoOptions
): string[] {
  return getStructuredEventsForDay(
    day,
    specialEvents,
    personalHebrewEvents,
    customEvents,
    dayEventOrder,
    options
  ).map((item) => item.label);
}

// Geocoding & Timezone Utilities
export interface CitySearchResult {
  name: string;
  latitude: number;
  longitude: number;
  countryCode: string;
}

export async function searchCities(query: string): Promise<CitySearchResult[]> {
  try {
    const url = new URL('https://photon.komoot.io/api/');
    url.searchParams.set('q', query);
    url.searchParams.set('limit', '8');
    url.searchParams.set('lang', 'en');
    const res = await fetch(url.toString());
    if (!res.ok) throw new Error('City search unavailable');
    const data = await res.json();
    const out: CitySearchResult[] = [];
    for (const f of data.features ?? []) {
      const props = f.properties ?? {};
      const coords = f.geometry?.coordinates;
      if (!Array.isArray(coords) || coords.length < 2) continue;
      const [lon, lat] = coords;
      const city = props.city ?? props.name;
      if (!city) continue;
      const parts = [props.name && props.name !== city ? `${props.name}, ${city}` : city, props.state, props.country]
        .filter(Boolean)
        .join(', ');
      out.push({
        name: parts,
        latitude: lat,
        longitude: lon,
        countryCode: (props.countrycode ?? 'US').toUpperCase(),
      });
    }
    return out.slice(0, 8);
  } catch {
    const url = new URL('https://nominatim.openstreetmap.org/search');
    url.searchParams.set('q', query);
    url.searchParams.set('format', 'jsonv2');
    url.searchParams.set('limit', '8');
    url.searchParams.set('addressdetails', '1');
    const res = await fetch(url.toString(), { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error('City search unavailable');
    const list = await res.json();
    const out: CitySearchResult[] = [];
    for (const item of list ?? []) {
      const lat = parseFloat(item.lat ?? '');
      const lon = parseFloat(item.lon ?? '');
      if (Number.isNaN(lat) || Number.isNaN(lon)) continue;
      out.push({
        name: item.display_name ?? item.name ?? 'Custom City',
        latitude: lat,
        longitude: lon,
        countryCode: (item.address?.country_code ?? 'US').toUpperCase(),
      });
    }
    return out.slice(0, 8);
  }
}

export async function reverseGeocode(lat: number, lon: number): Promise<CitySearchResult> {
  try {
    const bdcUrl = new URL('https://api.bigdatacloud.net/data/reverse-geocode-client');
    bdcUrl.searchParams.set('latitude', String(lat));
    bdcUrl.searchParams.set('longitude', String(lon));
    bdcUrl.searchParams.set('localityLanguage', 'en');
    const bdcRes = await fetch(bdcUrl.toString());
    if (bdcRes.ok) {
      const bdc = await bdcRes.json();
      const city = bdc.city || bdc.locality || bdc.principalSubdivision || 'Detected Location';
      const name = [city, bdc.principalSubdivision, bdc.countryName]
        .filter((v, idx, arr) => Boolean(v) && arr.indexOf(v) === idx)
        .join(', ');
      return {
        name,
        latitude: lat,
        longitude: lon,
        countryCode: (bdc.countryCode || 'US').toUpperCase(),
      };
    }
  } catch {
    // Fallback to Nominatim below
  }

  const url = new URL('https://nominatim.openstreetmap.org/reverse');
  url.searchParams.set('lat', String(lat));
  url.searchParams.set('lon', String(lon));
  url.searchParams.set('format', 'jsonv2');
  const res = await fetch(url.toString(), { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error('Location lookup unavailable');
  const data = await res.json();
  const addr = data.address;
  const city = addr?.city ?? addr?.town ?? addr?.village ?? data.name ?? 'Detected Location';
  const name = [city, addr?.state, addr?.country].filter(Boolean).join(', ');
  return {
    name,
    latitude: lat,
    longitude: lon,
    countryCode: (addr?.country_code ?? 'US').toUpperCase(),
  };
}

export async function resolveTimezone(lat: number, lon: number): Promise<string> {
  try {
    const url = new URL('https://timeapi.io/api/Time/current/coordinate');
    url.searchParams.set('latitude', String(lat));
    url.searchParams.set('longitude', String(lon));
    const res = await fetch(url.toString());
    if (res.ok) {
      const data = await res.json();
      if (data.timeZone) return data.timeZone;
    }
  } catch {
    // Fallback to nearest preset or browser timezone
  }
  let closest = PRESET_LOCATIONS[0];
  let bestDist = Infinity;
  for (const loc of PRESET_LOCATIONS) {
    const d = Math.hypot(loc.latitude - lat, loc.longitude - lon);
    if (d < bestDist) {
      bestDist = d;
      closest = loc;
    }
  }
  if (bestDist < 12) return closest.tzid;
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York';
}

export function isValidTimezone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function formatAutoOrgName(city: string): string {
  const cleanCity = city.split(',')[0].trim() || 'Your Community';
  return `Jewish Calendar of ${cleanCity}`;
}

export function isAutoGeneratedOrgName(name: string): boolean {
  const trimmed = name.trim();
  if (!trimmed) return true;
  return /^Jewish Calendar of\s+/i.test(trimmed);
}

export interface DetailedGeoResult {
  location: CalendarLocation | null;
  telemetry: GeoTelemetry;
}

export async function detectUserGeoLocationDetailed(
  preferBrowserGps = true
): Promise<DetailedGeoResult> {
  const permissionState = await queryGeolocationPermission();
  let gpsErrorMessage: string | null = null;

  // 1. Try browser Geolocation API first when available
  if (preferBrowserGps) {
    const { fix, error } = await fetchBrowserGeolocation();
    if (fix) {
      const latitude = Number(fix.latitude.toFixed(4));
      const longitude = Number(fix.longitude.toFixed(4));
      const elevation = fix.altitudeMeters ?? 0;
      const [rev, tz] = await Promise.all([
        reverseGeocode(latitude, longitude),
        resolveTimezone(latitude, longitude),
      ]);
      const shortCity = rev.name.split(',')[0].trim();
      return {
        location: {
          id: 'geo-auto',
          name: rev.name,
          city: shortCity,
          countryCode: rev.countryCode,
          latitude,
          longitude,
          elevation,
          tzid: tz,
        },
        telemetry: {
          source: 'browser-gps',
          accuracyMeters: fix.accuracyMeters,
          altitudeMeters: fix.altitudeMeters,
          detectedAt: fix.timestamp,
          errorMessage: null,
          permissionState: 'granted',
        },
      };
    }
    if (error) {
      gpsErrorMessage = error.message;
    }
  }

  // 2. Fallback to zero-prompt IP geolocation (works even if GPS permission is denied or inside restricted iframes)
  try {
    const res = await fetch('https://get.geojs.io/v1/ip/geo.json');
    if (res.ok) {
      const data = await res.json();
      const lat = parseFloat(data.latitude);
      const lon = parseFloat(data.longitude);
      if (!Number.isNaN(lat) && !Number.isNaN(lon) && data.city) {
        const city = String(data.city).trim();
        const region = data.region ? String(data.region).trim() : '';
        const country = data.country ? String(data.country).trim() : '';
        const fullName = [city, region, country].filter(Boolean).join(', ');
        const tz =
          data.timezone && isValidTimezone(data.timezone)
            ? data.timezone
            : await resolveTimezone(lat, lon);
        return {
          location: {
            id: 'geo-auto',
            name: fullName || city,
            city,
            countryCode: (data.country_code || 'US').toUpperCase(),
            latitude: lat,
            longitude: lon,
            elevation: 0,
            tzid: tz,
          },
          telemetry: {
            source: 'ip-fallback',
            accuracyMeters: null,
            altitudeMeters: null,
            detectedAt: Date.now(),
            errorMessage: gpsErrorMessage,
            permissionState,
          },
        };
      }
    }
  } catch {
    // Try secondary IP geo provider
  }

  try {
    const res = await fetch('https://ipwho.is/');
    if (res.ok) {
      const data = await res.json();
      if (data.success !== false && typeof data.latitude === 'number' && data.city) {
        const city = String(data.city).trim();
        const region = data.region ? String(data.region).trim() : '';
        const country = data.country ? String(data.country).trim() : '';
        const tzCandidate = data.timezone?.id;
        const tz =
          tzCandidate && isValidTimezone(tzCandidate)
            ? tzCandidate
            : await resolveTimezone(data.latitude, data.longitude);
        return {
          location: {
            id: 'geo-auto',
            name: [city, region, country].filter(Boolean).join(', '),
            city,
            countryCode: (data.country_code || 'US').toUpperCase(),
            latitude: data.latitude,
            longitude: data.longitude,
            elevation: 0,
            tzid: tz,
          },
          telemetry: {
            source: 'ip-fallback',
            accuracyMeters: null,
            altitudeMeters: null,
            detectedAt: Date.now(),
            errorMessage: gpsErrorMessage,
            permissionState,
          },
        };
      }
    }
  } catch {
    // Fall through to browser timezone preset match
  }

  // 3. Final fallback: match browser's IANA timezone to a preset or city name
  try {
    const browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (browserTz) {
      const matchingPreset = PRESET_LOCATIONS.find((p) => p.tzid === browserTz);
      if (matchingPreset) {
        return {
          location: { ...matchingPreset, id: 'geo-auto' },
          telemetry: {
            source: 'timezone-fallback',
            accuracyMeters: null,
            altitudeMeters: null,
            detectedAt: Date.now(),
            errorMessage: gpsErrorMessage,
            permissionState,
          },
        };
      }
    }
  } catch {
    // ignore
  }

  return {
    location: null,
    telemetry: {
      source: 'manual',
      accuracyMeters: null,
      altitudeMeters: null,
      detectedAt: Date.now(),
      errorMessage:
        gpsErrorMessage ?? 'Unable to determine your location automatically.',
      permissionState,
    },
  };
}

export async function detectUserGeoLocation(
  preferBrowserGps = true
): Promise<CalendarLocation | null> {
  const { location } = await detectUserGeoLocationDetailed(preferBrowserGps);
  return location;
}

// Export Functions: CSV, ICS, Print, PDF
const CSV_HEADERS = [
  'Date',
  'Weekday',
  'Hebrew Date',
  'Hebrew Year',
  'Holiday',
  'Parsha / Omer',
  'Alot HaShachar',
  'Misheyakir',
  'Sunrise',
  'Sof Zman Shma (MGA)',
  'Sof Zman Shma (GRA/Baal HaTanya)',
  'Sof Zman Tefillah',
  'Chatzot',
  'Mincha Gedolah',
  'Mincha Ketana',
  'Plag HaMincha',
  'Sunset',
  'Candle Lighting',
  'Havdalah',
  'Tzeit',
  'Special Events',
];

function escapeCsvCell(val: string): string {
  return /[",\n]/.test(val) ? `"${val.replace(/"/g, '""')}"` : val;
}

export function generateCsvContent(
  calendar: GeneratedCalendar,
  settings: CalendarSettings,
  specialEvents: Record<string, string[]>,
  personalHebrewEvents: PersonalHebrewEvent[] = [],
  customEvents: CustomCalendarEvent[] = []
): string {
  const fmt = (d: Date | null) => formatZmanTime(d, calendar.location.tzid, settings.hour12);
  const rows: string[][] = [CSV_HEADERS];

  for (const month of calendar.months) {
    for (const week of month.weeks) {
      for (const day of week) {
        if (!day) continue;
        const dayEvents = getEventsForDay(
          day,
          specialEvents,
          personalHebrewEvents,
          customEvents
        );
        rows.push([
          formatDateKey(day.date),
          WEEKDAY_NAMES[day.weekday],
          day.hebrewDate,
          String(day.hebrewYear),
          day.holidays.map((h) => h.name).join('; '),
          [
            day.jewishInfo.parsha,
            day.jewishInfo.omer,
            day.jewishInfo.kiddushLevanaCompact ?? day.jewishInfo.kiddushLevana,
          ]
            .filter(Boolean)
            .join('; '),
          fmt(day.zmanim.alot),
          fmt(day.zmanim.misheyakir),
          fmt(day.zmanim.sunrise),
          fmt(day.zmanim.sofZmanShmaMGA),
          fmt(day.zmanim.sofZmanShma),
          fmt(day.zmanim.sofZmanTfilla),
          fmt(day.zmanim.chatzot),
          fmt(day.zmanim.minchaGedola),
          fmt(day.zmanim.minchaKetana),
          fmt(day.zmanim.plagHaMincha),
          fmt(day.zmanim.sunset),
          fmt(day.zmanim.candleLighting),
          fmt(day.zmanim.havdalah),
          fmt(day.zmanim.tzeit),
          dayEvents.join('; '),
        ]);
      }
    }
  }

  return '\uFEFF' + rows.map((r) => r.map(escapeCsvCell).join(',')).join('\n');
}

function formatIcsLocalDateTime(date: Date, tzid: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tzid,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
    .formatToParts(date)
    .reduce<Record<string, string>>((acc, p) => {
      if (p.type !== 'literal') acc[p.type] = p.value;
      return acc;
    }, {});
  return `${parts.year}${parts.month}${parts.day}T${parts.hour}${parts.minute}${parts.second}`;
}

function formatIcsDateOnly(date: Date): string {
  return `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
}

export function generateIcsContent(
  calendar: GeneratedCalendar,
  specialEvents: Record<string, string[]>,
  personalHebrewEvents: PersonalHebrewEvent[] = [],
  customEvents: CustomCalendarEvent[] = []
): string {
  const tzid = calendar.location.tzid;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Luach//Year Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:Luach ${calendar.year} (${calendar.location.city})`,
  ];
  let uidCounter = 0;
  const dtstamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

  const pushTimed = (dt: Date, summary: string) => {
    lines.push(
      'BEGIN:VEVENT',
      `UID:luach-${formatIcsDateOnly(dt)}-${uidCounter++}@luach.app`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART;TZID=${tzid}:${formatIcsLocalDateTime(dt, tzid)}`,
      `SUMMARY:${summary}`,
      'END:VEVENT'
    );
  };

  const pushAllDay = (dt: Date, summary: string) => {
    lines.push(
      'BEGIN:VEVENT',
      `UID:luach-${formatIcsDateOnly(dt)}-${uidCounter++}@luach.app`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART;VALUE=DATE:${formatIcsDateOnly(dt)}`,
      `SUMMARY:${summary}`,
      'TRANSP:TRANSPARENT',
      'END:VEVENT'
    );
  };

  for (const month of calendar.months) {
    for (const week of month.weeks) {
      for (const day of week) {
        if (!day) continue;
        for (const h of day.holidays) {
          pushAllDay(day.date, h.name);
        }
        if (day.zmanim.candleLighting) {
          const candleSummary =
            day.zmanim.candleLightingType === 'after-nightfall'
              ? `Yom Tov Candle Lighting - After Nightfall (${calendar.location.city})`
              : `Candle Lighting (${calendar.location.city})`;
          pushTimed(day.zmanim.candleLighting, candleSummary);
        }
        if (day.zmanim.havdalah) {
          const havdalahSummary =
            day.zmanim.havdalahType === 'yom-tov'
              ? `Yom Tov Havdalah (${calendar.location.city})`
              : day.zmanim.havdalahType === 'yaknahaz'
              ? `Havdalah - Yaknahaz (${calendar.location.city})`
              : `Havdalah (${calendar.location.city})`;
          pushTimed(day.zmanim.havdalah, havdalahSummary);
        }
        for (const ev of getEventsForDay(
          day,
          specialEvents,
          personalHebrewEvents,
          customEvents
        )) {
          pushAllDay(day.date, ev);
        }
      }
    }
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function triggerFileDownload(filename: string, content: string, mime = 'text/plain'): void {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function slugify(text: string): string {
  return text
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

export type PrintMarginPreset = 'minimal' | 'narrow' | 'normal' | 'wide';

export const PRINT_MARGIN_PRESETS: {
  id: PrintMarginPreset;
  label: string;
  shortLabel: string;
  inches: number;
  mm: number;
  pt: number;
  description: string;
}[] = [
  {
    id: 'minimal',
    label: 'Minimal (0.2 in / 5 mm)',
    shortLabel: '0.2" Minimal',
    inches: 0.2,
    mm: 5,
    pt: 14.4,
    description: 'Maximum grid area for borderless-capable printers',
  },
  {
    id: 'narrow',
    label: 'Narrow (0.3 in / 7.5 mm)',
    shortLabel: '0.3" Narrow',
    inches: 0.3,
    mm: 7.5,
    pt: 21.6,
    description: 'Compact border for modern home & office printers',
  },
  {
    id: 'normal',
    label: 'Standard (0.4 in / 10 mm)',
    shortLabel: '0.4" Standard',
    inches: 0.4,
    mm: 10,
    pt: 28.8,
    description: 'Recommended safe margin for all printers',
  },
  {
    id: 'wide',
    label: 'Wide / Binder (0.65 in / 16.5 mm)',
    shortLabel: '0.65" Wide',
    inches: 0.65,
    mm: 16.5,
    pt: 46.8,
    description: 'Extra room for 3-hole punch, spiral binding, or framing',
  },
];

/**
 * Parses a human-friendly 1-based page range string (e.g. "1-3, 5, 8-10")
 * into a sorted array of 0-based page indices within [0, totalPages - 1].
 */
export function parsePageRangeString(input: string, totalPages: number): number[] {
  if (totalPages <= 0) return [];
  const trimmed = input.trim();
  if (!trimmed) {
    return Array.from({ length: totalPages }, (_, i) => i);
  }
  const indices = new Set<number>();
  const parts = trimmed.split(/[,;]+/);
  for (const rawPart of parts) {
    const part = rawPart.trim();
    if (!part) continue;
    const rangeMatch = part.match(/^(\d+)\s*[-–—]\s*(\d+)$/);
    if (rangeMatch) {
      const a = parseInt(rangeMatch[1], 10);
      const b = parseInt(rangeMatch[2], 10);
      const start = Math.max(1, Math.min(a, b));
      const end = Math.min(totalPages, Math.max(a, b));
      for (let p = start; p <= end; p++) {
        indices.add(p - 1);
      }
    } else if (/^\d+$/.test(part)) {
      const p = parseInt(part, 10);
      if (p >= 1 && p <= totalPages) {
        indices.add(p - 1);
      }
    }
  }
  return Array.from(indices).sort((a, b) => a - b);
}

export interface PdfExportOptions {
  paperSize: 'letter' | 'legal';
  orientation: 'portrait' | 'landscape';
  fitToPage: boolean;
  monthsPerPage: 1 | 4;
  marginPreset?: PrintMarginPreset;
  customMarginInches?: number;
  selectedPageIndices?: number[];
  printSafeMode?: boolean;
  showCropMarks?: boolean;
  backgroundColor?: string;
  title?: string;
  resolution?: 'high' | 'standard';
  onProgress?: (currentPage: number, totalPages: number, label: string) => void;
}

function replaceFormInputsForPrint(root: HTMLElement): void {
  root.querySelectorAll('input[type="text"], input:not([type])').forEach((inp) => {
    const inputEl = inp as HTMLInputElement;
    const val = inputEl.value.trim();
    const div = document.createElement('div');
    div.className = inputEl.className;
    div.textContent = val;
    inputEl.replaceWith(div);
  });

  root.querySelectorAll('textarea').forEach((ta) => {
    const textAreaEl = ta as HTMLTextAreaElement;
    const val = textAreaEl.value.trim();
    const p = document.createElement('p');
    p.className = textAreaEl.className;
    p.style.whiteSpace = 'pre-wrap';
    p.textContent = val;
    textAreaEl.replaceWith(p);
  });
}

export async function exportCalendarToPdf(
  element: HTMLElement,
  filename: string,
  options: PdfExportOptions
): Promise<void> {
  const [{ jsPDF }, html2canvasModule] = await Promise.all([
    import('jspdf'),
    import('html2canvas-pro'),
  ]);
  const html2canvas = html2canvasModule.default;

  const computedStyle = window.getComputedStyle(element);
  const themeStyleAttr = element.getAttribute('style') ?? '';
  const paperBg = options.printSafeMode
    ? '#ffffff'
    : options.backgroundColor ||
      computedStyle.getPropertyValue('--background').trim() ||
      computedStyle.backgroundColor ||
      '#ffffff';

  const stageWidthPx = options.orientation === 'landscape' ? 1360 : 1040;

  const clone = element.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('.print\\:hidden').forEach((el) => el.remove());
  replaceFormInputsForPrint(clone);

  const holder = document.createElement('div');
  holder.className = 'pdf-export-stage calendar-print';
  holder.style.cssText = `${themeStyleAttr}; position: fixed; left: -100000px; top: 0; width: ${stageWidthPx}px; background: ${paperBg}; color: var(--foreground, #1c2130); z-index: 9999; opacity: 1; padding: 0; margin: 0;`;
  if (options.printSafeMode) {
    holder.style.setProperty('--background', '#ffffff');
    holder.style.setProperty('--card', '#ffffff');
    holder.style.setProperty('--foreground', '#09090b');
    holder.style.setProperty('--muted', '#f4f4f5');
    holder.style.setProperty('--muted-foreground', '#1f2937');
    holder.style.setProperty('--border', '#18181b');
  }
  document.body.appendChild(holder);

  try {
    const pdf = new jsPDF({
      orientation: options.orientation,
      unit: 'pt',
      format: options.paperSize,
      compress: true,
    });

    if (options.title) {
      pdf.setProperties({
        title: options.title,
        subject: 'Halachic Jewish Year Calendar & Zmanim',
        creator: 'Luach Calendar Studio',
      });
    }

    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    // Compute margin in points (1 inch = 72pt) from marginPreset or customMarginInches
    const presetObj = PRINT_MARGIN_PRESETS.find((p) => p.id === (options.marginPreset ?? 'normal'));
    const baseMarginPt =
      typeof options.customMarginInches === 'number' && !Number.isNaN(options.customMarginInches)
        ? Math.max(7.2, Math.min(108, options.customMarginInches * 72))
        : (presetObj?.pt ?? 28.8);
    const margin = options.showCropMarks ? Math.max(36, baseMarginPt) : baseMarginPt;
    const availW = pageW - margin * 2;
    const availH = pageH - margin * 2;

    const drawVectorCropMarksAndBleed = () => {
      if (!options.showCropMarks) return;
      const bleedPt = 9; // 0.125 in = 9pt
      const tickLen = 14;
      const trimLeft = margin;
      const trimRight = pageW - margin;
      const trimTop = margin;
      const trimBottom = pageH - margin;

      pdf.setDrawColor(90, 98, 115);
      pdf.setLineWidth(0.5);

      // Top-Left corner crop ticks
      pdf.line(trimLeft - tickLen - 3, trimTop, trimLeft - 3, trimTop);
      pdf.line(trimLeft, trimTop - tickLen - 3, trimLeft, trimTop - 3);
      // Top-Right corner crop ticks
      pdf.line(trimRight + 3, trimTop, trimRight + tickLen + 3, trimTop);
      pdf.line(trimRight, trimTop - tickLen - 3, trimRight, trimTop - 3);
      // Bottom-Left corner crop ticks
      pdf.line(trimLeft - tickLen - 3, trimBottom, trimLeft - 3, trimBottom);
      pdf.line(trimLeft, trimBottom + 3, trimLeft, trimBottom + tickLen + 3);
      // Bottom-Right corner crop ticks
      pdf.line(trimRight + 3, trimBottom, trimRight + tickLen + 3, trimBottom);
      pdf.line(trimRight, trimBottom + 3, trimRight, trimBottom + tickLen + 3);

      // Subtle 0.125" bleed guide box outside trim box
      pdf.setDrawColor(160, 170, 190);
      pdf.setLineWidth(0.35);
      pdf.rect(
        trimLeft - bleedPt,
        trimTop - bleedPt,
        availW + bleedPt * 2,
        availH + bleedPt * 2
      );
    };

    const fillPagePaperBackground = () => {
      if (paperBg && paperBg.startsWith('#') && (paperBg.length === 7 || paperBg.length === 4)) {
        pdf.setFillColor(paperBg);
        pdf.rect(0, 0, pageW, pageH, 'F');
      }
    };

    // Exact target stage height matching the chosen Portrait or Landscape paper aspect ratio
    const stageHeightPx = Math.round(stageWidthPx * (availH / availW));

    const applyAutoStretchStyles = (sheetEl: HTMLElement) => {
      if (!options.fitToPage) return;
      sheetEl.style.minHeight = `${stageHeightPx}px`;
      sheetEl.style.display = 'flex';
      sheetEl.style.flexDirection = 'column';
      sheetEl.style.justifyContent = 'space-between';

      const months = Array.from(sheetEl.querySelectorAll('.print-month')) as HTMLElement[];
      months.forEach((m) => {
        m.style.display = 'flex';
        m.style.flexDirection = 'column';
        m.style.flex = '1';
        const cardInner = m.querySelector(':scope > div') as HTMLElement | null;
        if (cardInner) {
          cardInner.style.display = 'flex';
          cardInner.style.flexDirection = 'column';
          cardInner.style.flex = '1';
        }
      });

      const gridViews = Array.from(sheetEl.querySelectorAll('.print-grid-view')) as HTMLElement[];
      gridViews.forEach((gv) => {
        gv.style.display = 'flex';
        gv.style.flexDirection = 'column';
        gv.style.flex = '1';
      });

      const daysGrids = Array.from(sheetEl.querySelectorAll('.print-days-grid')) as HTMLElement[];
      daysGrids.forEach((dg) => {
        dg.style.display = 'grid';
        dg.style.flex = '1';
        dg.style.gridAutoRows = 'minmax(72px, 1fr)';
      });
    };

    // Build discrete page DOM sheets to render one per PDF page
    const pageSheets: { node: HTMLElement; label: string }[] = [];

    const existingPageSheets = Array.from(
      clone.querySelectorAll('.print-page-sheet')
    ) as HTMLElement[];

    if (existingPageSheets.length > 0) {
      existingPageSheets.forEach((sheet, idx) => {
        const sheetClone = sheet.cloneNode(true) as HTMLElement;
        sheetClone.style.maxWidth = '100%';
        sheetClone.style.width = '100%';
        sheetClone.style.boxShadow = 'none';
        sheetClone.style.border = 'none';
        sheetClone.style.flex = '1';
        sheetClone.style.display = 'flex';
        sheetClone.style.flexDirection = 'column';
        const wrapper = document.createElement('div');
        wrapper.className = 'print-area';
        wrapper.style.cssText = `width: ${stageWidthPx}px; background: ${paperBg}; padding: 16px; box-sizing: border-box;`;
        wrapper.appendChild(sheetClone);
        applyAutoStretchStyles(wrapper);
        pageSheets.push({ node: wrapper, label: `Page ${idx + 1}` });
      });
    } else {
      const mastheadNode = clone.querySelector('.print-masthead') as HTMLElement | null;
      const legendNode = clone.querySelector('.print-legend') as HTMLElement | null;
      const monthAndInterNodes = Array.from(
        clone.querySelectorAll('.print-month, .inter-month-page')
      ) as HTMLElement[];

      if (monthAndInterNodes.length === 0) {
        const cloneEl = clone.cloneNode(true) as HTMLElement;
        cloneEl.style.maxWidth = '100%';
        cloneEl.style.width = '100%';
        const wrapper = document.createElement('div');
        wrapper.className = 'print-area';
        wrapper.style.cssText = `width: ${stageWidthPx}px; background: ${paperBg}; padding: 16px; box-sizing: border-box;`;
        wrapper.appendChild(cloneEl);
        applyAutoStretchStyles(wrapper);
        pageSheets.push({ node: wrapper, label: 'Page 1' });
      } else {
        const step = options.monthsPerPage === 4 ? 4 : 1;
        let currentMonthBatch: HTMLElement[] = [];
        let isFirstMonthSheet = true;

        const flushMonthBatch = (isFinalBatch: boolean) => {
          if (currentMonthBatch.length === 0) return;
          const sheet = document.createElement('div');
          sheet.className = 'print-area';
          sheet.style.cssText = `width: ${stageWidthPx}px; background: ${paperBg}; padding: 16px; box-sizing: border-box; display: flex; flex-direction: column; gap: 16px;`;

          if (isFirstMonthSheet && mastheadNode) {
            sheet.appendChild(mastheadNode.cloneNode(true));
            isFirstMonthSheet = false;
          }

          if (step === 4) {
            const grid = document.createElement('div');
            grid.style.cssText =
              'display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: 1fr; flex: 1; gap: 16px; width: 100%;';
            currentMonthBatch.forEach((m) => grid.appendChild(m.cloneNode(true)));
            sheet.appendChild(grid);
          } else {
            currentMonthBatch.forEach((m) => sheet.appendChild(m.cloneNode(true)));
          }

          if (isFinalBatch && legendNode) {
            sheet.appendChild(legendNode.cloneNode(true));
          }

          applyAutoStretchStyles(sheet);

          pageSheets.push({
            node: sheet,
            label: `Month Page ${pageSheets.length + 1}`,
          });
          currentMonthBatch = [];
        };

        for (let i = 0; i < monthAndInterNodes.length; i++) {
          const item = monthAndInterNodes[i];
          if (item.classList.contains('inter-month-page')) {
            flushMonthBatch(false);
            const interSheet = document.createElement('div');
            interSheet.className = 'print-area';
            interSheet.style.cssText = `width: ${stageWidthPx}px; min-height: ${stageHeightPx}px; background: ${paperBg}; padding: 24px; box-sizing: border-box; display: flex; flex-direction: column; justify-content: center;`;
            interSheet.appendChild(item.cloneNode(true));
            pageSheets.push({
              node: interSheet,
              label: `Dedication Page ${pageSheets.length + 1}`,
            });
          } else {
            currentMonthBatch.push(item);
            if (currentMonthBatch.length === step) {
              const hasMoreMonths = monthAndInterNodes
                .slice(i + 1)
                .some((n) => n.classList.contains('print-month'));
              flushMonthBatch(!hasMoreMonths);
            }
          }
        }
        flushMonthBatch(true);
      }
    }

    // Filter pageSheets by selectedPageIndices if specified
    const filteredSheets =
      options.selectedPageIndices && options.selectedPageIndices.length > 0
        ? options.selectedPageIndices
            .filter((idx) => idx >= 0 && idx < pageSheets.length)
            .map((idx) => pageSheets[idx])
        : pageSheets;

    const sheetsToExport = filteredSheets.length > 0 ? filteredSheets : pageSheets;
    const totalPages = sheetsToExport.length;

    for (let pIdx = 0; pIdx < totalPages; pIdx++) {
      const { node, label } = sheetsToExport[pIdx];
      options.onProgress?.(pIdx + 1, totalPages, label);

      if (pIdx > 0) {
        pdf.addPage(options.paperSize, options.orientation);
      }

      fillPagePaperBackground();

      holder.innerHTML = '';
      holder.appendChild(node);

      const renderScale = options.resolution === 'standard' ? 1.75 : 2.5;
      const jpegQuality = options.resolution === 'standard' ? 0.9 : 0.97;

      const canvas = await html2canvas(node, {
        scale: renderScale,
        useCORS: true,
        backgroundColor: paperBg,
        logging: false,
      });

      const imgData = canvas.toDataURL('image/jpeg', jpegQuality);
      const naturalRatio = canvas.height / canvas.width;

      let drawW = availW;
      let drawH = drawW * naturalRatio;

      if (options.fitToPage) {
        // Auto-stretch to fill the printable Portrait or Landscape page cleanly
        drawW = availW;
        drawH = availH;
      } else if (drawH > availH) {
        // Scale down proportionally so the month/page never clips vertically
        drawH = availH;
        drawW = drawH / naturalRatio;
      }

      const xOffset = margin + Math.max(0, (availW - drawW) / 2);
      const yOffset = options.fitToPage
        ? margin + Math.max(0, (availH - drawH) / 2)
        : margin;

      pdf.addImage(imgData, 'JPEG', xOffset, yOffset, drawW, drawH);
      drawVectorCropMarksAndBleed();
    }

    pdf.save(filename);
  } finally {
    holder.remove();
  }
}

