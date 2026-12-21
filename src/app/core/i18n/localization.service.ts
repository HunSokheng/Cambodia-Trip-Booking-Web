import { DOCUMENT } from '@angular/common';
import { computed, inject, Injectable, signal } from '@angular/core';

export type SupportedLocale = 'en' | 'km';
export type SupportedCurrency = 'USD' | 'KHR';

const STORAGE_KEY = 'ctb-locale';

const messages: Record<SupportedLocale, Record<string, string>> = {
  en: {
    skipToContent: 'Skip to content',
    navHome: 'Home',
    navDestinations: 'Destinations',
    navPackages: 'Tour packages',
    navAbout: 'About',
    navContact: 'Contact',
    navFaq: 'FAQs',
    navSignIn: 'Sign in',
    navPrimary: 'Primary navigation',
    menuOpen: 'Open navigation menu',
    menuClose: 'Close navigation menu',
    themeDark: 'Dark mode',
    themeLight: 'Light mode',
    languageSwitch: 'Switch language to Khmer',
    heroCaption: 'THE KINGDOM OF WONDER',
    breadcrumbLabel: 'Breadcrumb',
    paginationLabel: 'Pagination',
    previousPage: 'Previous page',
    nextPage: 'Next page',
    loadingContent: 'Loading content',
    notFoundDescription: 'The page may have moved or the address may be incorrect.',
    footerTagline: 'Discover Cambodia, one meaningful journey at a time.',
    footerExplore: 'Explore',
    footerCompany: 'Company',
    footerLegal: 'Legal',
    footerCopyright: 'Cambodia Trip Booking. All rights reserved.',
    homeEyebrow: 'YOUR JOURNEY STARTS HERE',
    homeTitle: 'Find your own',
    homeTitleAccent: 'way to wonder.',
    homeDescription:
      'Ancient temples, quiet islands and vibrant cities. Discover Cambodia at your own pace.',
    searchPlaceholder: 'Where would you like to go?',
    searchAction: 'Search trips',
    exploreDestinations: 'Explore destinations',
    viewPackages: 'Browse tour packages',
    quickSearches: 'Quick searches',
    planningEyebrow: 'PLAN WITH CLARITY',
    planningTitle: 'Your next step, made simple.',
    planningDescription:
      'Explore real destination information, review available trip ideas and find answers before making plans.',
    planningExploreTitle: 'Discover places',
    planningExploreBody:
      'Browse destinations across Cambodia and open each place for more details.',
    planningExploreAction: 'Explore destinations',
    planningPackagesTitle: 'Review trip ideas',
    planningPackagesBody:
      'See the published tour package information and check what is confirmed.',
    planningPackagesAction: 'Browse packages',
    planningHelpTitle: 'Get the details',
    planningHelpBody:
      'Read practical answers about listings, prices, dates and booking readiness.',
    planningHelpAction: 'Read FAQs',
    planningNote:
      'Availability, schedules and prices are shown only when confirmed by the booking service.',
    sortLabel: 'Sort by',
    sortRecommended: 'Recommended order',
    sortNameAsc: 'Name: A to Z',
    sortNameDesc: 'Name: Z to A',
    statProvinces: 'Provinces to explore',
    statCountry: 'Beautiful country',
    statStories: 'Ways to discover',
    featuredEyebrow: 'A COUNTRY OF CONTRASTS',
    featuredTitle: 'One destination.',
    featuredTitleAccent: 'A thousand stories.',
    featuredDescription:
      'From ancient stone to the rhythm of the Mekong, Cambodia rewards the curious.',
    destinationAngkor: 'Angkor Wat',
    destinationIsland: 'Koh Rong',
    destinationCity: 'Phnom Penh',
    heritage: 'TIMELESS HERITAGE',
    islandEscape: 'ISLAND ESCAPE',
    capitalStory: 'THE CAPITAL STORY',
    catalogEyebrow: 'CAMBODIA · TRAVEL DISCOVERY',
    brandName: 'CAMBODIA TRIP BOOKING',
    countryLabel: 'CAMBODIA · 10° NORTH',
    provinceSiemReap: 'SIEM REAP',
    provinceKohRong: 'KOH RONG',
    provincePhnomPenh: 'PHNOM PENH',
    imageFallbackDestination: 'DESTINATION IMAGE',
    imageFallbackTrip: 'TRIP IMAGE',
    catalogUnavailable:
      'Live destination and trip listings will appear after the verified catalog service is connected.',
    homeCatalogError:
      'Featured destinations could not be loaded. Check your connection and try again.',
    catalogRetry: 'Try again',
    catalogLoadError: 'The catalog could not be loaded. Check your connection and try again.',
    catalogEmptyTitle: 'No destinations are published yet',
    catalogEmptyBody: 'Published destinations will appear here when the catalog is ready.',
    previewLabel: 'DEVELOPMENT PREVIEW',
    natureEscape: 'NATURE ESCAPE',
    cultureCategory: 'CULTURE & TRADITION',
    termsIntro: 'Review the approved terms before using booking services.',
    privacyIntro: 'Learn how personal information will be handled when services launch.',
    previewNotice:
      'Preview content: these destinations and trips are development fixtures, not live listings or confirmed availability.',
    destinationsTitle: 'Discover destinations',
    destinationsIntro:
      'Explore places across Cambodia. Listing content is a preview until a verified catalog service is connected.',
    packagesTitle: 'Tour packages',
    packagesIntro:
      'Explore sample trip ideas. Dates, prices, hosts and availability are not confirmed.',
    searchTitle: 'Search Cambodia trips',
    searchIntro: 'Search the preview catalog by destination, province or trip name.',
    searchLabel: 'Search',
    categoryLabel: 'Category',
    allCategories: 'All categories',
    allRegions: 'All provinces',
    regionLabel: 'Province',
    noResultsTitle: 'No matching results',
    noResultsBody: 'Try a different search term or clear the filters.',
    clearFilters: 'Clear filters',
    seeDetails: 'View details',
    destinationDetail: 'Destination details',
    tripDetail: 'Trip details',
    highlights: 'Highlights',
    itinerary: 'Suggested itinerary',
    tripDuration: 'Duration',
    pricePending: 'Price to be confirmed',
    backToDestinations: 'Back to destinations',
    backToPackages: 'Back to tour packages',
    aboutTitle: 'About Cambodia Trip Booking',
    aboutIntro: 'A place to discover journeys across Cambodia.',
    aboutBody:
      'Our goal is to help travellers discover Cambodia through thoughtful destination information and clear trip choices. This website is being prepared for direct travel booking. Live operators, schedules and booking services will only appear after the relevant services have been verified.',
    contactTitle: 'Contact us',
    contactIntro: 'We are preparing our official customer contact channels.',
    contactPending:
      'Contact details and message delivery are not configured yet. No contact request is sent from this preview.',
    faqTitle: 'Frequently asked questions',
    faqIntro: 'Helpful information about this website preview.',
    faqQ1: 'Can I make a real booking now?',
    faqA1:
      'Not yet. The current public catalog uses development fixtures. Real reservations will be enabled only after the booking API and operator workflows are verified.',
    faqQ2: 'Are the trip prices and dates confirmed?',
    faqA2:
      'No. Prices, schedules, hosts and availability shown in preview content are illustrative and are not offers or confirmed inventory.',
    faqQ3: 'Which currencies will be supported?',
    faqA3:
      'The approved product currencies are USD and KHR. Conversion, rounding and settlement rules are still being finalized.',
    faqQ4: 'Can I use Khmer and English?',
    faqA4:
      'Yes. The website supports Khmer and English. Your language choice is saved in this browser.',
    termsTitle: 'Terms and conditions',
    privacyTitle: 'Privacy policy',
    legalPending:
      'This legal page is a publication placeholder and requires approved legal content and review before launch.',
    pageUnavailable: 'This page is not available yet.',
    pageUnavailableBody: 'The content will be published after it has been reviewed and approved.',
    pageNotFound: 'This page could not be found.',
    footerAbout: 'About us',
    footerTerms: 'Terms',
    footerPrivacy: 'Privacy',
    footerHelp: 'Help centre',
  },
  km: {
    skipToContent: 'រំលងទៅមាតិកា',
    navHome: 'ទំព័រដើម',
    navDestinations: 'គោលដៅទេសចរណ៍',
    navPackages: 'កញ្ចប់ដំណើរកម្សាន្ត',
    navAbout: 'អំពីយើង',
    navContact: 'ទំនាក់ទំនង',
    navFaq: 'សំណួរញឹកញាប់',
    navSignIn: 'ចូលគណនី',
    navPrimary: 'ម៉ឺនុយរុករកចម្បង',
    menuOpen: 'បើកម៉ឺនុយរុករក',
    menuClose: 'បិទម៉ឺនុយរុករក',
    themeDark: 'របៀបងងឹត',
    themeLight: 'របៀបភ្លឺ',
    languageSwitch: 'ប្តូរភាសាទៅអង់គ្លេស',
    heroCaption: 'ព្រះរាជាណាចក្រអច្ឆរិយៈ',
    breadcrumbLabel: 'ផ្លូវរុករក',
    paginationLabel: 'ការបែងចែកទំព័រ',
    previousPage: 'ទំព័រមុន',
    nextPage: 'ទំព័របន្ទាប់',
    loadingContent: 'កំពុងផ្ទុកមាតិកា',
    notFoundDescription: 'ទំព័រនេះអាចត្រូវបានផ្លាស់ប្តូរ ឬអាសយដ្ឋានមិនត្រឹមត្រូវ។',
    footerTagline: 'ស្វែងយល់ពីកម្ពុជា តាមរយៈដំណើរកម្សាន្តដ៏មានន័យ។',
    footerExplore: 'ស្វែងយល់',
    footerCompany: 'អំពីក្រុមហ៊ុន',
    footerLegal: 'ឯកសារច្បាប់',
    footerCopyright: 'Cambodia Trip Booking។ រក្សាសិទ្ធិគ្រប់យ៉ាង។',
    homeEyebrow: 'ដំណើរកម្សាន្តរបស់អ្នកចាប់ផ្តើមនៅទីនេះ',
    homeTitle: 'ស្វែងរកផ្លូវផ្ទាល់ខ្លួន',
    homeTitleAccent: 'ទៅកាន់បទពិសោធន៍ថ្មីៗ។',
    homeDescription: 'ប្រាសាទបុរាណ កោះស្ងប់ស្ងាត់ និងទីក្រុងរស់រវើក។ ស្វែងយល់ពីកម្ពុជាតាមល្បឿនដែលអ្នកចូលចិត្ត។',
    searchPlaceholder: 'តើអ្នកចង់ទៅកន្លែងណា?',
    searchAction: 'ស្វែងរកដំណើរកម្សាន្ត',
    exploreDestinations: 'ស្វែងយល់ពីគោលដៅទេសចរណ៍',
    viewPackages: 'មើលកញ្ចប់ដំណើរកម្សាន្ត',
    quickSearches: 'ស្វែងរករហ័ស',
    planningEyebrow: 'រៀបចំផែនការឱ្យបានច្បាស់លាស់',
    planningTitle: 'ជំហានបន្ទាប់ កាន់តែងាយស្រួល។',
    planningDescription:
      'ស្វែងយល់ពីព័ត៌មានគោលដៅ ពិនិត្យគំនិតដំណើរកម្សាន្ត និងស្វែងរកចម្លើយមុនពេលរៀបចំផែនការ។',
    planningExploreTitle: 'ស្វែងរកទីកន្លែង',
    planningExploreBody:
      'មើលគោលដៅទេសចរណ៍នៅទូទាំងកម្ពុជា និងបើកមើលព័ត៌មានលម្អិតនៃទីតាំងនីមួយៗ។',
    planningExploreAction: 'ស្វែងយល់ពីគោលដៅ',
    planningPackagesTitle: 'ពិនិត្យគំនិតដំណើរកម្សាន្ត',
    planningPackagesBody:
      'មើលព័ត៌មានកញ្ចប់ដំណើរកម្សាន្តដែលបានផ្សព្វផ្សាយ និងពិនិត្យព័ត៌មានដែលបានបញ្ជាក់។',
    planningPackagesAction: 'មើលកញ្ចប់ដំណើរកម្សាន្ត',
    planningHelpTitle: 'ស្វែងរកព័ត៌មានលម្អិត',
    planningHelpBody:
      'អានចម្លើយអំពីបញ្ជីគោលដៅ តម្លៃ កាលបរិច្ឆេទ និងស្ថានភាពសេវាកក់។',
    planningHelpAction: 'អានសំណួរញឹកញាប់',
    planningNote:
      'ភាពទំនេរ កាលវិភាគ និងតម្លៃ នឹងបង្ហាញតែនៅពេលសេវាកក់បានបញ្ជាក់ប៉ុណ្ណោះ។',
    sortLabel: 'តម្រៀបតាម',
    sortRecommended: 'លំដាប់ណែនាំ',
    sortNameAsc: 'ឈ្មោះ៖ ក ដល់ អ',
    sortNameDesc: 'ឈ្មោះ៖ អ ដល់ ក',
    statProvinces: 'ខេត្តសម្រាប់ស្វែងយល់',
    statCountry: 'ប្រទេសដ៏ស្រស់ស្អាត',
    statStories: 'វិធីស្វែងយល់ជាច្រើន',
    featuredEyebrow: 'ប្រទេសដែលមានភាពចម្រុះ',
    featuredTitle: 'គោលដៅមួយ។',
    featuredTitleAccent: 'រឿងរ៉ាវរាប់ពាន់។',
    featuredDescription: 'ពីសំណង់ថ្មបុរាណដល់ចង្វាក់ទន្លេមេគង្គ កម្ពុជាតែងមានអ្វីថ្មីសម្រាប់អ្នកចង់ស្វែងយល់។',
    destinationAngkor: 'អង្គរវត្ត',
    destinationIsland: 'កោះរ៉ុង',
    destinationCity: 'ភ្នំពេញ',
    heritage: 'មរតកដ៏អស្ចារ្យ',
    islandEscape: 'ដំណើរកម្សាន្តតាមកោះ',
    capitalStory: 'រឿងរ៉ាវនៃរាជធានី',
    catalogEyebrow: 'កម្ពុជា · ស្វែងយល់ពីដំណើរកម្សាន្ត',
    brandName: 'CAMBODIA TRIP BOOKING',
    countryLabel: 'កម្ពុជា · ១០° ខាងជើង',
    provinceSiemReap: 'សៀមរាប',
    provinceKohRong: 'កោះរ៉ុង',
    provincePhnomPenh: 'ភ្នំពេញ',
    imageFallbackDestination: 'រូបភាពគោលដៅទេសចរណ៍',
    imageFallbackTrip: 'រូបភាពដំណើរកម្សាន្ត',
    catalogUnavailable:
      'បញ្ជីគោលដៅ និងដំណើរកម្សាន្តពិតប្រាកដ នឹងបង្ហាញក្រោយពេលភ្ជាប់សេវាកាតាឡុកដែលបានផ្ទៀងផ្ទាត់រួចរាល់។',
    homeCatalogError: 'មិនអាចផ្ទុកគោលដៅទេសចរណ៍បានទេ។ សូមពិនិត្យការតភ្ជាប់ ហើយព្យាយាមម្តងទៀត។',
    catalogRetry: 'ព្យាយាមម្តងទៀត',
    catalogLoadError: 'មិនអាចផ្ទុកកាតាឡុកបានទេ។ សូមពិនិត្យការតភ្ជាប់ ហើយព្យាយាមម្តងទៀត។',
    catalogEmptyTitle: 'មិនទាន់មានគោលដៅទេសចរណ៍ដែលបានផ្សព្វផ្សាយទេ',
    catalogEmptyBody: 'គោលដៅទេសចរណ៍ដែលបានផ្សព្វផ្សាយ នឹងបង្ហាញនៅទីនេះ នៅពេលកាតាឡុករួចរាល់។',
    previewLabel: 'មាតិកាសាកល្បង',
    natureEscape: 'ស្វែងយល់ពីធម្មជាតិ',
    cultureCategory: 'វប្បធម៌ និងប្រពៃណី',
    termsIntro: 'សូមពិនិត្យលក្ខខណ្ឌដែលបានអនុម័ត មុនពេលប្រើប្រាស់សេវាកក់។',
    privacyIntro: 'ស្វែងយល់ពីរបៀបដែលព័ត៌មានផ្ទាល់ខ្លួននឹងត្រូវបានប្រើប្រាស់ នៅពេលសេវាកម្មចាប់ផ្តើម។',
    previewNotice:
      'មាតិកាសាកល្បង៖ គោលដៅ និងដំណើរកម្សាន្តទាំងនេះជាទិន្នន័យសម្រាប់អភិវឌ្ឍ មិនមែនជាការផ្សាយលក់ ឬការបញ្ជាក់ពីភាពទំនេរពិតប្រាកដទេ។',
    destinationsTitle: 'ស្វែងរកគោលដៅទេសចរណ៍',
    destinationsIntro:
      'ស្វែងយល់ពីទីកន្លែងនានានៅទូទាំងប្រទេសកម្ពុជា។ មាតិកានេះជាការបង្ហាញសាកល្បង រហូតដល់មានសេវាកាតាឡុកដែលបានផ្ទៀងផ្ទាត់។',
    packagesTitle: 'កញ្ចប់ដំណើរកម្សាន្ត',
    packagesIntro: 'ស្វែងយល់ពីគំនិតដំណើរកម្សាន្តគំរូ។ កាលបរិច្ឆេទ តម្លៃ មគ្គុទ្ទេសក៍ និងភាពទំនេរមិនទាន់បានបញ្ជាក់ទេ។',
    searchTitle: 'ស្វែងរកដំណើរកម្សាន្តនៅកម្ពុជា',
    searchIntro: 'ស្វែងរកតាមឈ្មោះគោលដៅ ខេត្ត ឬឈ្មោះដំណើរកម្សាន្តក្នុងទិន្នន័យសាកល្បង។',
    searchLabel: 'ស្វែងរក',
    categoryLabel: 'ប្រភេទ',
    allCategories: 'គ្រប់ប្រភេទ',
    allRegions: 'គ្រប់ខេត្ត',
    regionLabel: 'ខេត្ត',
    noResultsTitle: 'រកមិនឃើញលទ្ធផលដែលត្រូវគ្នាទេ',
    noResultsBody: 'សូមសាកល្បងពាក្យស្វែងរកផ្សេង ឬលុបតម្រង។',
    clearFilters: 'លុបតម្រង',
    seeDetails: 'មើលព័ត៌មានលម្អិត',
    destinationDetail: 'ព័ត៌មានលម្អិតអំពីគោលដៅ',
    tripDetail: 'ព័ត៌មានលម្អិតអំពីដំណើរកម្សាន្ត',
    highlights: 'ចំណុចសំខាន់ៗ',
    itinerary: 'កម្មវិធីដំណើរកម្សាន្តណែនាំ',
    tripDuration: 'រយៈពេល',
    pricePending: 'តម្លៃនឹងជូនដំណឹងពេលក្រោយ',
    backToDestinations: 'ត្រឡប់ទៅគោលដៅទេសចរណ៍',
    backToPackages: 'ត្រឡប់ទៅកញ្ចប់ដំណើរកម្សាន្ត',
    aboutTitle: 'អំពី Cambodia Trip Booking',
    aboutIntro: 'កន្លែងសម្រាប់ស្វែងរកដំណើរកម្សាន្តនៅទូទាំងប្រទេសកម្ពុជា។',
    aboutBody:
      'គោលបំណងរបស់យើងគឺជួយអ្នកធ្វើដំណើរស្វែងយល់ពីកម្ពុជា តាមរយៈព័ត៌មានគោលដៅដែលមានប្រយោជន៍ និងជម្រើសដំណើរកម្សាន្តច្បាស់លាស់។ គេហទំព័រនេះកំពុងត្រូវបានរៀបចំសម្រាប់ការកក់ដំណើរកម្សាន្តដោយផ្ទាល់។ ប្រតិបត្តិករ កាលវិភាគ និងសេវាកក់ពិតប្រាកដ នឹងបង្ហាញតែក្រោយពេលផ្ទៀងផ្ទាត់សេវាពាក់ព័ន្ធរួចរាល់ប៉ុណ្ណោះ។',
    contactTitle: 'ទាក់ទងមកយើង',
    contactIntro: 'យើងកំពុងរៀបចំបណ្តាញទំនាក់ទំនងផ្លូវការសម្រាប់អតិថិជន។',
    contactPending:
      'ព័ត៌មានទំនាក់ទំនង និងការផ្ញើសារមិនទាន់បានកំណត់រចនាសម្ព័ន្ធទេ។ សំណើទំនាក់ទំនងមិនត្រូវបានផ្ញើចេញពីទំព័រសាកល្បងនេះឡើយ។',
    faqTitle: 'សំណួរដែលសួរញឹកញាប់',
    faqIntro: 'ព័ត៌មានមានប្រយោជន៍អំពីគេហទំព័រសាកល្បងនេះ។',
    faqQ1: 'តើខ្ញុំអាចកក់ដំណើរកម្សាន្តពិតប្រាកដឥឡូវនេះបានទេ?',
    faqA1:
      'មិនទាន់បានទេ។ កាតាឡុកសាធារណៈបច្ចុប្បន្នប្រើទិន្នន័យសាកល្បង។ ការកក់ពិតប្រាកដនឹងដំណើរការបន្ទាប់ពីផ្ទៀងផ្ទាត់ API កក់ និងលំហូរការងាររបស់ប្រតិបត្តិកររួចរាល់។',
    faqQ2: 'តើតម្លៃ និងកាលបរិច្ឆេទដំណើរកម្សាន្តត្រូវបានបញ្ជាក់ទេ?',
    faqA2:
      'មិនទាន់ទេ។ តម្លៃ កាលវិភាគ មគ្គុទ្ទេសក៍ និងភាពទំនេរនៅក្នុងមាតិកាសាកល្បងគ្រាន់តែជាឧទាហរណ៍ មិនមែនជាការផ្តល់ជូន ឬចំនួនកន្លែងទំនេរដែលបានបញ្ជាក់ទេ។',
    faqQ3: 'តើរូបិយប័ណ្ណណាខ្លះនឹងត្រូវបានគាំទ្រ?',
    faqA3:
      'រូបិយប័ណ្ណដែលបានអនុម័តសម្រាប់ផលិតផលគឺ USD និង KHR។ គោលការណ៍ប្តូររូបិយប័ណ្ណ ការបង្គត់ និងការទូទាត់កំពុងត្រូវបានកំណត់។',
    faqQ4: 'តើខ្ញុំអាចប្រើភាសាខ្មែរ និងអង់គ្លេសបានទេ?',
    faqA4: 'បាន។ គេហទំព័រគាំទ្រភាសាខ្មែរ និងអង់គ្លេស។ ជម្រើសភាសារបស់អ្នកនឹងត្រូវបានរក្សាទុកក្នុងកម្មវិធីរុករកនេះ។',
    termsTitle: 'លក្ខខណ្ឌប្រើប្រាស់',
    privacyTitle: 'គោលការណ៍ឯកជនភាព',
    legalPending:
      'ទំព័រច្បាប់នេះជាកន្លែងដាក់មាតិកាបណ្តោះអាសន្ន ហើយត្រូវការមាតិកាផ្លូវការដែលបានអនុម័ត និងការត្រួតពិនិត្យ មុនពេលដាក់ឱ្យប្រើប្រាស់។',
    pageUnavailable: 'ទំព័រនេះមិនទាន់មានទេ។',
    pageUnavailableBody: 'មាតិកានឹងត្រូវបានផ្សព្វផ្សាយ បន្ទាប់ពីបានត្រួតពិនិត្យ និងអនុម័តរួចរាល់។',
    pageNotFound: 'រកមិនឃើញទំព័រនេះទេ។',
    footerAbout: 'អំពីយើង',
    footerTerms: 'លក្ខខណ្ឌ',
    footerPrivacy: 'ឯកជនភាព',
    footerHelp: 'មជ្ឈមណ្ឌលជំនួយ',
  },
};

@Injectable({ providedIn: 'root' })
export class LocalizationService {
  private readonly document = inject(DOCUMENT);
  private readonly localeState = signal<SupportedLocale>(this.readLocale());

  readonly locale = this.localeState.asReadonly();
  readonly isKhmer = computed(() => this.localeState() === 'km');

  constructor() {
    this.applyLocale(this.localeState());
  }

  t(key: string): string {
    const locale = this.localeState();
    return messages[locale][key] ?? messages.en[key] ?? key;
  }

  toggleLocale(): void {
    this.setLocale(this.localeState() === 'en' ? 'km' : 'en');
  }

  setLocale(locale: SupportedLocale): void {
    this.localeState.set(locale);
    this.applyLocale(locale);
  }

  digits(value: string | number): string {
    const text = String(value);
    if (this.localeState() === 'en') return text;
    return text.replace(/[0-9]/g, (digit) => '០១២៣៤៥៦៧៨៩'[Number(digit)]);
  }

  formatCurrency(value: number, currency: SupportedCurrency): string {
    const locale = this.localeState() === 'km' ? 'km-KH' : 'en-KH';
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: currency === 'KHR' ? 0 : 2,
      maximumFractionDigits: currency === 'KHR' ? 0 : 2,
    }).format(value);
  }

  private applyLocale(locale: SupportedLocale): void {
    this.document.documentElement.lang = locale;
    this.document.documentElement.dataset['locale'] = locale;
    try {
      this.document.defaultView?.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // Storage may be disabled; the current session still uses the selected locale.
    }
  }

  private readLocale(): SupportedLocale {
    try {
      return this.document.defaultView?.localStorage.getItem(STORAGE_KEY) === 'km' ? 'km' : 'en';
    } catch {
      return 'en';
    }
  }
}
