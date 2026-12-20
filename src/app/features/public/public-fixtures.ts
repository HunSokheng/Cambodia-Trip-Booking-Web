export interface DestinationPreview {
  slug: string;
  name: string;
  nameKm: string;
  province: string;
  provinceKm: string;
  category: 'heritage' | 'island' | 'city' | 'nature' | 'culture';
  summary: string;
  summaryKm: string;
  imageUrl: string;
  highlights: string[];
  highlightsKm: string[];
}

export interface TripPreview {
  slug: string;
  title: string;
  titleKm: string;
  destinationSlug: string;
  duration: string;
  durationKm: string;
  summary: string;
  summaryKm: string;
  imageUrl: string;
  pricePerPerson?: number;
  currency?: 'USD' | 'KHR';
  maxGroupSize?: number;
  departureWeekdays?: readonly number[];
}

export const DESTINATIONS: readonly DestinationPreview[] = [
  {
    slug: 'angkor-wat',
    name: 'Angkor Wat',
    nameKm: 'អង្គរវត្ត',
    province: 'Siem Reap',
    provinceKm: 'សៀមរាប',
    category: 'heritage',
    summary: 'Explore the remarkable temple complex and the history surrounding it.',
    summaryKm: 'ស្វែងយល់ពីប្រាសាទដ៏អស្ចារ្យ និងប្រវត្តិសាស្ត្រដែលនៅជុំវិញទីនោះ។',
    imageUrl:
      'https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?auto=format&fit=crop&w=1100&q=80',
    highlights: ['Temple architecture', 'Ancient history', 'Sunrise viewpoints'],
    highlightsKm: ['ស្ថាបត្យកម្មប្រាសាទ', 'ប្រវត្តិសាស្ត្របុរាណ', 'ទីតាំងទស្សនាព្រះអាទិត្យរះ'],
  },
  {
    slug: 'koh-rong',
    name: 'Koh Rong',
    nameKm: 'កោះរ៉ុង',
    province: 'Preah Sihanouk',
    provinceKm: 'ព្រះសីហនុ',
    category: 'island',
    summary: 'Discover island scenery, quiet beaches and coastal landscapes.',
    summaryKm: 'ស្វែងយល់ពីទេសភាពកោះ ឆ្នេរស្ងប់ស្ងាត់ និងទេសភាពតាមឆ្នេរសមុទ្រ។',
    imageUrl:
      'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=1100&q=80',
    highlights: ['Coastal views', 'Beach walks', 'Island scenery'],
    highlightsKm: ['ទេសភាពឆ្នេរសមុទ្រ', 'ដើរលេងតាមឆ្នេរ', 'ទេសភាពកោះ'],
  },
  {
    slug: 'phnom-penh',
    name: 'Phnom Penh',
    nameKm: 'ភ្នំពេញ',
    province: 'Phnom Penh',
    provinceKm: 'ភ្នំពេញ',
    category: 'city',
    summary: 'Experience the capital through its riverside, markets and cultural landmarks.',
    summaryKm: 'ស្វែងយល់ពីរាជធានីតាមរយៈមាត់ទន្លេ ផ្សារ និងទីតាំងវប្បធម៌។',
    imageUrl:
      'https://images.unsplash.com/photo-1555217851-6141535bd771?auto=format&fit=crop&w=1100&q=80',
    highlights: ['Riverside walks', 'Local markets', 'Cultural landmarks'],
    highlightsKm: ['ដើរលេងមាត់ទន្លេ', 'ផ្សារក្នុងស្រុក', 'ទីតាំងវប្បធម៌'],
  },
  {
    slug: 'kirirom',
    name: 'Kirirom National Park',
    nameKm: 'ឧទ្យានជាតិគិរីរម្យ',
    province: 'Kampong Speu',
    provinceKm: 'កំពង់ស្ពឺ',
    category: 'nature',
    summary: 'Enjoy highland scenery, pine forests and outdoor escapes.',
    summaryKm: 'រីករាយជាមួយទេសភាពតំបន់ខ្ពង់រាប ព្រៃស្រល់ និងធម្មជាតិ។',
    imageUrl:
      'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1100&q=80',
    highlights: ['Pine forest', 'Highland air', 'Nature walks'],
    highlightsKm: ['ព្រៃស្រល់', 'ខ្យល់តំបន់ខ្ពង់រាប', 'ដើរលេងក្នុងធម្មជាតិ'],
  },
];

export const TRIPS: readonly TripPreview[] = [
  {
    slug: 'angkor-cultural-discovery',
    title: 'Angkor cultural discovery',
    titleKm: 'ស្វែងយល់វប្បធម៌អង្គរ',
    destinationSlug: 'angkor-wat',
    duration: '1 day',
    durationKm: '១ ថ្ងៃ',
    summary: 'A sample itinerary focused on temple heritage and local culture.',
    summaryKm: 'កម្មវិធីគំរូដែលផ្តោតលើមរតកប្រាសាទ និងវប្បធម៌ក្នុងតំបន់។',
    imageUrl:
      'https://images.unsplash.com/photo-1603565816030-6b389eeb23cb?auto=format&fit=crop&w=1100&q=80',
  },
  {
    slug: 'koh-rong-island-escape',
    title: 'Koh Rong island escape',
    titleKm: 'ដំណើរកម្សាន្តកោះរ៉ុង',
    destinationSlug: 'koh-rong',
    duration: '2 days',
    durationKm: '២ ថ្ងៃ',
    summary: 'A sample coastal itinerary with time to explore the island.',
    summaryKm: 'កម្មវិធីគំរូតាមឆ្នេរសមុទ្រ ដែលផ្តល់ពេលវេលាសម្រាប់ស្វែងយល់ពីកោះ។',
    imageUrl:
      'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=1100&q=80',
  },
  {
    slug: 'phnom-penh-city-stories',
    title: 'Phnom Penh city stories',
    titleKm: 'រឿងរ៉ាវទីក្រុងភ្នំពេញ',
    destinationSlug: 'phnom-penh',
    duration: 'Half day',
    durationKm: 'កន្លះថ្ងៃ',
    summary: 'A sample city route through riverside and cultural locations.',
    summaryKm: 'ផ្លូវដំណើរកម្សាន្តគំរូក្នុងទីក្រុង តាមមាត់ទន្លេ និងទីតាំងវប្បធម៌។',
    imageUrl:
      'https://images.unsplash.com/photo-1555217851-6141535bd771?auto=format&fit=crop&w=1100&q=80',
  },
];
