export interface LedgerNewsItem {
    id: string;
    categoryTag: string;
    headline: string;
    dateString: string;
    subHeadline: string;
    paragraph: string;
    ctaText: string;
    ctaLink: string;
    isExternal?: boolean;
}

export const ledgerNewsItems: LedgerNewsItem[] = [
    {
        id: 'dark-academia-purist-vs-expansionist-2026',
        categoryTag: 'CURATOR SPOTLIGHT',
        headline: 'Tweed vs. Tarot: Dark Academia’s Great Schism',
        dateString: 'MON NOV 16th | 2026',
        subHeadline: 'Are Purists or Expansionists winning the war for autumn listening?',
        paragraph: 'Global search interest for Dark Academia has hit its annual November peak, splitting fans between Donna Tartt-style psychological realism and occult campus epics like Babel and Blood Over Bright Haven. We have reorganised our Dark Academia Collection into both camps and added 12 new reviews.',
        ctaText: 'Read our new Journal feature on Dark Academia’s Great Divide →',
        ctaLink: '/journal/tweed-vs-tarot-inside-dark-academias-purist-vs-expansionist-divide/'
    },
    {
        id: 'tigest-girma-infernal-vow-2027',
        categoryTag: 'UPCOMING FINALE',
        headline: 'Tigest Girma Sets Date for Immortal Dark Finale',
        dateString: 'MON NOV 16th | 2026',
        subHeadline: 'Infernal Vow concludes the vampire Dark Academia trilogy on January 7, 2027.',
        paragraph: 'Following her 17-hour breakout Immortal Dark and the 21-hour five-narrator sequel Eternal Ruin, Tigest Girma’s Ethiopian-inspired vampire saga at Uxlay University reaches its blood-soaked conclusion on 7th January 2027—making now the ideal window to catch up on audio.',
        ctaText: 'Read our review and Soundcheck of Immortal Dark →',
        ctaLink: '/book/immortal-dark-tigest-girma/'
    },
    {
        id: 'leigh-bardugo-dead-beat-alex-stern-2026',
        categoryTag: 'SERIES SPOTLIGHT',
        headline: 'Yale’s Occult Secret Societies Reach Fever Pitch',
        dateString: 'MON NOV 16th | 2026',
        subHeadline: 'Lauren Fortgang and Michael David Axtell return in Leigh Bardugo’s Dead Beat.',
        paragraph: 'Galaxy "Alex" Stern’s war against New Haven’s wealthiest magical fraternities escalates in Dead Beat. Narrators Lauren Fortgang and Michael David Axtell reunite for over 15 hours of blood divination, archival heists, and infernal debts across the complete Alex Stern trilogy.',
        ctaText: 'Start at Book 1 with our Ninth House review and Soundcheck →',
        ctaLink: '/book/ninth-house-leigh-bardugo/'
    },
    {
        id: 'peacock-dungeon-crawler-carl-series-2026',
        categoryTag: 'SCREEN ADAPTATION',
        headline: 'Jeff Hays Will Voice Princess Donut in TV Series',
        dateString: 'MON NOV 9th | 2026',
        subHeadline: 'Peacock orders live-action series with Seth MacFarlane producing.',
        paragraph: 'Matt Dinniman’s runaway LitRPG phenomenon is officially headed to television via Seth MacFarlane’s Fuzzy Door Productions and Universal TV. In unprecedented news for audiobook purists, legendary narrator Jeff Hays is attached to voice Princess Donut in the live-action production.',
        ctaText: 'Read our review and Soundcheck of Dungeon Crawler Carl →',
        ctaLink: '/book/dungeon-crawler-carl-matt-dinniman/'
    },
    {
        id: 'the-captives-war-faith-of-beasts-2026',
        categoryTag: 'NEW RELEASE',
        headline: 'The Expanse Creators Expand Alien Empire',
        dateString: 'MON NOV 9th | 2026',
        subHeadline: 'James S.A. Corey and narrator Jefferson Mays return for The Faith of Beasts.',
        paragraph: 'Following the critical triumph of The Mercy of Gods, author duo James S.A. Corey and master narrator Jefferson Mays continue The Captive\'s War saga, plunging deeper into human survival under the terrifying biological hierarchy of the Carryx empire.',
        ctaText: 'Read our review and Soundcheck of The Mercy of Gods →',
        ctaLink: '/book/the-mercy-of-gods-james-sa-corey/'
    },
    {
        id: 'hard-magic-systems-collection-launch-2026',
        categoryTag: 'CURATOR SPOTLIGHT',
        headline: "Why 'Hard Magic' Is Dominating Audiobook Search",
        dateString: 'MON NOV 9th | 2026',
        subHeadline: "From Sanderson's Allomancy to Bennett's Scriving, listeners want magic with rules.",
        paragraph: 'Forget vague hand-waving—today’s marathon listeners are flocking to fantasy worlds where magical systems operate with the rigorous logic of physics, coding, and metallurgy. Explore our brand-new curated collection featuring audio’s most intricate, rule-driven arcane epics.',
        ctaText: 'Explore the Hard Magic Systems Curated Collection →',
        ctaLink: '/collections/hard-magic-systems/'
    },
    {
        id: 'audie-awards-full-cast-categories-2026',
        categoryTag: 'INDUSTRY SHIFT',
        headline: 'The Audie Awards Crown Full-Cast Audio',
        dateString: 'WED NOV 4th | 2026',
        subHeadline: 'Ensemble Performance and Sound Design get their own major categories.',
        paragraph: 'The Audio Publishers Association has officially added four new categories to the Audie Awards—headlined by Ensemble Performance and Production & Sound Design. The shake-up confirms that cinematic, multi-voice audio productions are no longer just prestige experiments, but a dominant pillar of modern publishing.',
        ctaText: 'Explore our collection of the longest cinematic full-cast audiobooks →',
        ctaLink: '/collections/graphic-audio/'
    },
    {
        id: 'audible-full-cast-dracula-2026',
        categoryTag: 'NEW RELEASE',
        headline: 'Gothic Audio Goes Blockbuster',
        dateString: 'WED NOV 4th | 2026',
        subHeadline: 'Jonathan Bailey, Ella Purnell & Maggie Gyllenhaal headline Dracula.',
        paragraph: "Audible has unveiled a star-studded full-cast reimagining of Bram Stoker's Dracula across seven languages. Featuring Jonathan Bailey as Count Dracula, Ella Purnell as Mina, and Maggie Gyllenhaal as Van Helsing, you can <a href=\"https://www.amazon.co.uk/dp/B0H959NDFJ?tag=thelongbookclub-21\" target=\"_blank\" rel=\"noopener noreferrer nofollow\" style=\"color: var(--color-brand-forrest); text-decoration: underline; font-weight: 700;\">listen to the new full-cast dramatization on Audible</a> or explore our definitive 15-hour classic edition below.",
        ctaText: 'Read our review and Soundcheck of Dracula (Audible Edition) →',
        ctaLink: '/book/dracula-audible-edition-bram-stoker/'
    },
    {
        id: 'audible-character-guide-feature-2026',
        categoryTag: 'AUDIO TECH',
        headline: 'Who Is Speaking? Audible Adds Live Character Guides',
        dateString: 'WED NOV 4th | 2026',
        subHeadline: 'Never lose track of sprawling ensemble casts in 30-hour epics again.',
        paragraph: 'To solve one of marathon listening’s biggest headaches—losing track of who is speaking in massive multi-cast dramas—Audible has rolled out an interactive Character Guide. The feature visually highlights which character and voice actor is speaking in real time as the audio plays.',
        ctaText: 'Browse our Full-Cast & GraphicAudio collection →',
        ctaLink: '/collections/graphic-audio/'
    },
    {
        id: 'audible-winter-offer-2026',
        categoryTag: 'CREDIT HACK',
        headline: 'The 99p Audible Winter Offer is Live',
        dateString: 'TUES OCT 27th | 2026',
        subHeadline: 'Secure 3 months of audio for less than a cup of coffee.',
        paragraph: 'Audible UK is currently running their promotional offer giving eligible new (or returning "cooled off") members 3 months of the Standard membership for just 99p a month. The offer runs until December 17, 2026, providing the perfect window to bag your winter heavyweights',
        ctaText: 'Read our strategy guide on how to maximize this offer →',
        ctaLink: '/journal/how-to-squeeze-every-drop-of-value-out-of-your-audible-credits-and-free-trials/'
    },
    {
        id: 'acotar-book-6-announcement',
        categoryTag: 'NEW RELEASE',
        headline: 'The Return to the Night Court',
        dateString: 'TUES OCT 27th | 2026',
        subHeadline: 'Sarah J. Maas releases ACOTAR Book 6',
        paragraph: "The wait is over for romantasy devotees. Sarah J. Maas's highly anticipated sixth installment in the A Court of Thorns and Roses saga, A Court of Splintered Harmony, has officially dropped today, October 27, 2026. Available in both a 12-hour solo narration by Elizabeth Evans and a 10-hour full-cast dramatization, it's an essential credit spend.",
        ctaText: 'Read our review of A Court of Splintered Harmony →',
        ctaLink: '/book/a-court-of-splintered-harmony-sarah-j-maas/'
    },
    {
        id: 'rebecca-yarros-threshing-day',
        categoryTag: 'NEW RELEASE',
        headline: 'The Empyrean Saga Expands',
        dateString: 'TUES OCT 27th | 2026',
        subHeadline: 'Rebecca Yarros drops Threshing Day, but Book 4 remains TBA.',
        paragraph: 'While the internet continues to relentlessly speculate on the release date for Book 4 of the Empyrean series, Rebecca Yarros has surprised fans with Threshing Day. Released late last month, this new audiobook features 13 standalone stories focused on familiar characters and the day their dragon bonds began.',
        ctaText: 'Revisit our review of Onyx Storm to prepare →',
        ctaLink: '/book/onyx-storm-rebecca-yarros/'
    }
];
