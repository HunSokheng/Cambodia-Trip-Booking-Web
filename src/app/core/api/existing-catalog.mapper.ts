import type { ExistingDestinationDto, ExistingTripDto } from './existing-backend.contracts';
import { ApiError } from './api-error';

export type CatalogDestinationCategory = 'heritage' | 'island' | 'nature' | 'city' | 'culture';

export interface CatalogDestination {
  readonly slug: string;
  readonly name: string;
  readonly nameKm: string | null;
  readonly province: string;
  readonly category: CatalogDestinationCategory;
  readonly summary: string;
  readonly imageAsset: string | null;
  readonly bestTimeToVisit: string | null;
  readonly suggestedStay: string | null;
  readonly gettingThere: string | null;
  readonly entryInfo: string | null;
  readonly highlights: readonly string[];
  readonly travelTips: readonly string[];
  readonly featured: boolean;
}

export interface CatalogTrip {
  readonly slug: string;
  readonly destinationSlug: string;
  readonly title: string;
  readonly summary: string;
  readonly imageAsset: string | null;
  readonly pricePerPerson: number;
  readonly currency: 'USD' | 'KHR';
  readonly durationLabel: string | null;
  readonly durationDays: number;
  readonly departurePoint: string | null;
  readonly departureTime: string | null;
  readonly departureWeekdays: readonly number[];
  readonly maxGroupSize: number;
  readonly hostName: string | null;
  readonly hostBio: string | null;
  readonly languages: readonly string[];
  readonly included: readonly string[];
  readonly notIncluded: readonly string[];
  readonly itinerary: ExistingTripDto['itinerary'];
  readonly popular: boolean;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isText = (value: unknown, min = 0, max = 10000): value is string =>
  typeof value === 'string' && value.length >= min && value.length <= max;
const isNullableText = (value: unknown, max = 10000): value is string | null =>
  value === null || isText(value, 0, max);
const isStringArray = (value: unknown, maxItems = 100, maxLength = 2000): value is string[] =>
  Array.isArray(value) &&
  value.length <= maxItems &&
  value.every((item) => isText(item, 0, maxLength));
const isSlug = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-z0-9][a-z0-9_-]{0,79}$/.test(value);
const isCategory = (value: unknown): value is string =>
  value === 'temples' ||
  value === 'beaches' ||
  value === 'nature' ||
  value === 'city' ||
  value === 'culture';

function isDestination(value: unknown): value is ExistingDestinationDto {
  if (!isRecord(value)) return false;
  return (
    isSlug(value['id']) &&
    isText(value['name'], 1, 160) &&
    isNullableText(value['khmer_name'], 160) &&
    isText(value['province'], 1, 100) &&
    isCategory(value['category']) &&
    isNullableText(value['tagline'], 240) &&
    isNullableText(value['description']) &&
    isNullableText(value['image_asset'], 512) &&
    isNullableText(value['best_time_to_visit'], 200) &&
    isNullableText(value['suggested_stay'], 120) &&
    isNullableText(value['getting_there'], 2000) &&
    isNullableText(value['entry_info'], 500) &&
    isStringArray(value['highlights'], 30, 500) &&
    isStringArray(value['travel_tips'], 30, 500) &&
    typeof value['is_featured'] === 'boolean' &&
    typeof value['is_published'] === 'boolean'
  );
}

function isTrip(value: unknown): value is ExistingTripDto {
  if (!isRecord(value)) return false;
  const weekdays = value['departure_weekdays'];
  const itinerary = value['itinerary'];
  return (
    isSlug(value['id']) &&
    isSlug(value['destination_id']) &&
    isText(value['title'], 1, 180) &&
    isNullableText(value['summary'], 5000) &&
    isNullableText(value['image_asset'], 512) &&
    typeof value['price_per_person'] === 'number' &&
    Number.isFinite(value['price_per_person']) &&
    value['price_per_person'] >= 0 &&
    (value['currency'] === 'USD' || value['currency'] === 'KHR') &&
    isNullableText(value['duration_label'], 100) &&
    Number.isInteger(value['duration_days']) &&
    (value['duration_days'] as number) >= 1 &&
    (value['duration_days'] as number) <= 365 &&
    isNullableText(value['departure_point'], 240) &&
    isNullableText(value['departure_time'], 30) &&
    Array.isArray(weekdays) &&
    weekdays.length <= 7 &&
    weekdays.every((day) => Number.isInteger(day) && day >= 1 && day <= 7) &&
    new Set(weekdays).size === weekdays.length &&
    Number.isInteger(value['max_group_size']) &&
    (value['max_group_size'] as number) >= 1 &&
    (value['max_group_size'] as number) <= 100 &&
    isNullableText(value['host_name'], 120) &&
    isNullableText(value['host_bio'], 2000) &&
    isStringArray(value['languages'], 30, 120) &&
    isStringArray(value['included'], 30, 240) &&
    isStringArray(value['not_included'], 30, 240) &&
    Array.isArray(itinerary) &&
    itinerary.length <= 50 &&
    itinerary.every(
      (step) =>
        isRecord(step) &&
        Object.keys(step).every((key) => ['time', 'title', 'detail'].includes(key)) &&
        isText(step['title'], 1, 240) &&
        (step['time'] === undefined || isText(step['time'], 0, 40)) &&
        (step['detail'] === undefined || isText(step['detail'], 0, 1000)),
    ) &&
    typeof value['is_popular'] === 'boolean' &&
    (value['status'] === 'draft' ||
      value['status'] === 'published' ||
      value['status'] === 'archived')
  );
}

function invalidResponse(resource: string): never {
  throw new ApiError(
    `The ${resource} response did not match the supported API contract.`,
    502,
    'API_RESPONSE_INVALID',
  );
}

export function parseDestinationCollection(value: unknown): readonly ExistingDestinationDto[] {
  if (!Array.isArray(value) || !value.every(isDestination)) invalidResponse('destination catalog');
  return value;
}

export function parseTripCollection(value: unknown): readonly ExistingTripDto[] {
  if (!Array.isArray(value) || !value.every(isTrip)) invalidResponse('trip catalog');
  return value;
}

export function toCatalogDestination(dto: ExistingDestinationDto): CatalogDestination {
  const categories: Record<string, CatalogDestinationCategory> = {
    temples: 'heritage',
    beaches: 'island',
    nature: 'nature',
    city: 'city',
    culture: 'culture',
  };
  return {
    slug: dto.id,
    name: dto.name,
    nameKm: dto.khmer_name,
    province: dto.province,
    category: categories[dto.category] ?? 'culture',
    summary: dto.description ?? dto.tagline ?? '',
    imageAsset: dto.image_asset,
    bestTimeToVisit: dto.best_time_to_visit,
    suggestedStay: dto.suggested_stay,
    gettingThere: dto.getting_there,
    entryInfo: dto.entry_info,
    highlights: dto.highlights,
    travelTips: dto.travel_tips,
    featured: dto.is_featured,
  };
}

export function toCatalogTrip(dto: ExistingTripDto): CatalogTrip {
  return {
    slug: dto.id,
    destinationSlug: dto.destination_id,
    title: dto.title,
    summary: dto.summary ?? '',
    imageAsset: dto.image_asset,
    pricePerPerson: dto.price_per_person,
    currency: dto.currency,
    durationLabel: dto.duration_label,
    durationDays: dto.duration_days,
    departurePoint: dto.departure_point,
    departureTime: dto.departure_time,
    departureWeekdays: dto.departure_weekdays,
    maxGroupSize: dto.max_group_size,
    hostName: dto.host_name,
    hostBio: dto.host_bio,
    languages: dto.languages,
    included: dto.included,
    notIncluded: dto.not_included,
    itinerary: dto.itinerary,
    popular: dto.is_popular,
  };
}
