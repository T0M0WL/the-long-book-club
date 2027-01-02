export interface AuthorProfile {
    slug: string;
    name: string;
    editorialBio?: string;
    referenceUrl?: string;
    referenceLabel?: string;
    amazonUrl?: string;
    startHereSlug?: string;
    relatedCollectionSlugs?: string[];
    recommendedBookIds?: string[];
}

export const authorProfiles: Record<string, AuthorProfile> = {
    'brandon-sanderson': {
        slug: 'brandon-sanderson',
        name: 'Brandon Sanderson',
        editorialBio: "The undisputed modern architect of hard magic systems and interconnected epic fantasy, Brandon Sanderson builds vast Cosmere worlds where every arcane law has tangible physics and devastating stakes. Across marathon landmarks like *The Way of Kings* and *The Final Empire*—brought to thunderous life by legendary narration duo Michael Kramer and Kate Reading—Sanderson delivers unmatched credit value and unforgettable 'Sanderlanche' finales.",
        referenceUrl: 'https://www.brandonsanderson.com/',
        referenceLabel: 'Official Website',
        startHereSlug: 'the-final-empire-brandon-sanderson',
        relatedCollectionSlugs: ['hard-magic-systems'],
        recommendedBookIds: ['492', '494', '14']
    },
    'neil-gaiman': {
        slug: 'neil-gaiman',
        name: 'Neil Gaiman',
        editorialBio: "Literary icon, master mythologist, and celebrated narrator Neil Gaiman crafts darkly whimsical, folkloric masterpieces that reawaken ancient oral traditions. Renowned for his distinctively warm, hypnotic British vocal cadence, Gaiman brings timeless vitality, sly wit, and profound poetic gravity to the gods, monsters, and mortals of ancient Norse myth and modern fantasy.",
        referenceUrl: 'https://www.neilgaiman.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['mythology-epics'],
        recommendedBookIds: ['508', '197', '205']
    },
    'james-islington': {
        slug: 'james-islington',
        name: 'James Islington',
        editorialBio: "Australian fantasy sensation James Islington constructs monumental, labyrinthine epics defined by clockwork plotting, ancient mysteries, and morally complex protagonists. His acclaimed Hierarchy saga—anchored by *The Will of the Many* and *The Strength of the Few*—blends Roman-inspired academy intrigue with terrifying pyramidal power systems, brought to life through Euan Morton's aristocratic vocal brilliance.",
        referenceUrl: 'https://jamesislington.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['hard-magic-systems', 'grimdark-fantasy'],
        recommendedBookIds: ['492', '493', '13']
    },
    'brent-weeks': {
        slug: 'brent-weeks',
        name: 'Brent Weeks',
        editorialBio: "New York Times bestselling titan Brent Weeks is a master of relentless pacing, gritty tactical warfare, and innovative, rule-driven magic systems. Across his celebrated five-volume Lightbringer quintet—narrated with peerless versatility by Audie Award winner Simon Vance—Weeks crafts a kaleidoscopic world where light itself is transformed into weaponized matter through the science of Chromaturgy.",
        referenceUrl: 'https://www.brentweeks.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['hard-magic-systems', 'grimdark-fantasy'],
        recommendedBookIds: ['494', '495', '496']
    },
    'robert-jackson-bennett': {
        slug: 'robert-jackson-bennett',
        name: 'Robert Jackson Bennett',
        editorialBio: "Shirley Jackson and World Fantasy Award winner Robert Jackson Bennett writes high-octane speculative fiction featuring razor-sharp social commentary, cyberpunk sensibilities, and inventive industrial magic. His acclaimed Founders Trilogy—narrated with gritty underworld energy by Tara Sands—imagines a world where reality itself is hacked through the ancient programming language of scriving.",
        referenceUrl: 'https://www.robertjacksonbennett.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['hard-magic-systems'],
        recommendedBookIds: ['499', '500', '501']
    },
    'andrew-rowe': {
        slug: 'andrew-rowe',
        name: 'Andrew Rowe',
        editorialBio: "Game designer and progression fantasy pioneer Andrew Rowe crafts deeply analytical, puzzle-solving audio epics where magic operates with the systematic precision of computer code and tactical RPGs. His beloved Arcane Ascension saga—brought to life with infectious comedic charm and emotional sincerity by Nick Podehl—turns tower climbing, enchanting, and spire survival into an addictive modern listening obsession.",
        referenceUrl: 'https://andrewkrowe.wordpress.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['hard-magic-systems', 'litrpg-gamelit'],
        recommendedBookIds: ['502', '503', '504']
    },
    'alexandre-dumas': {
        slug: 'alexandre-dumas',
        name: 'Alexandre Dumas',
        editorialBio: "The undisputed titan of nineteenth-century French serial adventure, Alexandre Dumas transformed high-stakes political intrigue, swashbuckling swordplay, and elaborate vendettas into immortal epics. In unabridged audio performed with aristocratic flair by John Lee, masterworks like *The Count of Monte Cristo* and *The Three Musketeers* become breathtaking, marathon listening experiences filled with unforgettable duelists, palace conspiracies, and fierce brotherhood.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Alexandre_Dumas',
        referenceLabel: 'Alexandre Dumas on Wikipedia',
        relatedCollectionSlugs: ['bucket-list'],
        recommendedBookIds: ['15', '31', '21'] // Les Misérables (15), Don Quixote (31), The Pillars of the Earth (21)
    },
    'doris-kearns-goodwin': {
        slug: 'doris-kearns-goodwin',
        name: 'Doris Kearns Goodwin',
        editorialBio: "Pulitzer Prize-winning presidential historian Doris Kearns Goodwin crafts monumental biographical tapestries that reveal the human relationships, political rivalries, and moral convictions driving America's most transformative leadership eras. In exhaustive, narrative-driven epics like *Team of Rivals* and *The Bully Pulpit*, executive statecraft becomes an intimate, gripping masterclass in moral courage, coalition building, and national resilience.",
        referenceUrl: 'https://doriskearnsgoodwin.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['bucket-list'],
        recommendedBookIds: ['2', '232', '444'] // The Power Broker (2), Nicholas and Alexandra (232), The Romanovs (444)
    },
    'patrick-rothfuss': {
        slug: 'patrick-rothfuss',
        name: 'Patrick Rothfuss',
        editorialBio: "Patrick Rothfuss redefined modern heroic fantasy with The Kingkiller Chronicle, weaving lyrical prose, intricate sympathy magic, and an unforgettable unreliable narrator in Kvothe the Bloodless. Revered across the audiobook community for Nick Podehl's emotive pacing and Rupert Degas's chameleonic characterizations, Rothfuss's expansive audio editions reward immersive, patient listening with poetic resonance and deep narrative craft.",
        referenceUrl: 'https://www.patrickrothfuss.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['grimdark-fantasy'],
        recommendedBookIds: ['13', '182', '181'] // The Way of Kings (13), The Lies of Locke Lamora (182), The Blade Itself (181)
    },
    'samantha-shannon': {
        slug: 'samantha-shannon',
        name: 'Samantha Shannon',
        editorialBio: "Samantha Shannon crafts ambitious, richly feminist high fantasy set across the sweeping tapestry of the Roots of Chaos universe. Featuring complex political alliances, distinct dragon cultures, and profound sapphic relationships, her standalone epics—such as *The Priory of the Orange Tree* and *A Day of Fallen Night*—deliver expansive, mythic audio journeys narrated with breathtaking grandeur by Liyah Summers.",
        referenceUrl: 'https://www.samanthashannon.co.uk/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['dark-academia'],
        recommendedBookIds: ['56', '108', '464'] // Babel (56), The Secret History (108), She Who Became the Sun (464)
    },
    'callie-hart': {
        slug: 'callie-hart',
        name: 'Callie Hart',
        editorialBio: "Callie Hart delivers scorching, dark-edged romantasy propelled by fierce heroines, morally gray fae warriors, and relentless enemies-to-lovers tension. Set against brutal elemental trials and ancient blood magic in the Fae & Alchemy saga, her expansive audio editions combine breathless emotional stakes with magnetic chemistry for an addictive marathon listen.",
        referenceUrl: 'https://calliehart.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['romantasy'],
        recommendedBookIds: ['127', '111', '225'] // Fourth Wing (127), Iron Flame (111), A Court of Thorns and Roses (225)
    },
    'bryce-oconnor-luke-chmilenko': {
        slug: 'bryce-oconnor-luke-chmilenko',
        name: "Bryce O'Connor & Luke Chmilenko",
        editorialBio: "Collaborating on the blockbuster *Warformed: Stormweaver* saga, Bryce O'Connor and Luke Chmilenko engineered a benchmark in military sci-fi progression fantasy. Brought to life through Luke Daniels's kinetic, multi-voiced vocal delivery, Rei Hidaka's underdog journey through the Galens Institute blends high-octane CAD cybernetic arena combat with fiercely loyal squad camaraderie.",
        referenceUrl: 'https://www.wraithmarked.com/',
        referenceLabel: 'Wraithmarked Official',
        startHereSlug: 'iron-prince-bryce-oconnor-luke-chmilenko',
        relatedCollectionSlugs: ['litrpg-gamelit'],
        recommendedBookIds: ['166', '168', '167'] // Dungeon Crawler Carl (166), Defiance of the Fall (168), He Who Fights with Monsters (167)
    },
    'victoria-goddard': {
        slug: 'victoria-goddard',
        name: 'Victoria Goddard',
        editorialBio: "Victoria Goddard writes quiet, monumental masterpieces of cozy political fantasy and found family across the Nine Worlds. Chronicling the life and service of Kip, the diligent Lord Chancellor who gently reforms an entire world-spanning empire, Goddard's audiobooks celebrate platonic love, administrative heroism, and deep cultural bridge-building, narrated with immense dignity and warmth by Grant Cartwright.",
        referenceUrl: 'https://www.victoriagoddard.ca/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['cozy-fantasy'],
        recommendedBookIds: ['192', '194', '193'] // Legends & Lattes (192), Can't Spell Treason Without Tea (194), The Goblin Emperor (193)
    },
    'travis-baldree': {
        slug: 'travis-baldree',
        name: 'Travis Baldree',
        editorialBio: "Both a prolific, award-winning audiobook narrator and the New York Times bestselling author who ignited the global cozy fantasy movement, Travis Baldree crafts low-stakes, high-comfort stories of found family and reinvention. Narrating his own work with signature comedic timing and gravelly warmth, Viv the orc's journey from veteran warrior to coffeehouse pioneer is the ultimate warm-hug listening experience.",
        referenceUrl: 'https://travisbaldree.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['cozy-fantasy'],
        recommendedBookIds: ['190', '194', '193'] // The Hands of the Emperor (190), Can't Spell Treason Without Tea (194), The Goblin Emperor (193)
    },
    'rebecca-thorne': {
        slug: 'rebecca-thorne',
        name: 'Rebecca Thorne',
        editorialBio: "Rebecca Thorne blends cozy fantasy charm with witty banter, small-town sleuthing, and cozy sapphic romance in the beloved Tomes & Tea series. Following a royal battle-mage and the queen's chief bodyguard who leave palace intrigue behind to open a quiet remote tea shop, Thorne's audiobooks deliver delightful escapism brimming with tea magic, grumpy townsfolk, and sweet domestic bliss.",
        referenceUrl: 'https://rebeccathorne.net/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['cozy-fantasy'],
        recommendedBookIds: ['192', '190', '193'] // Legends & Lattes (192), The Hands of the Emperor (190), The Goblin Emperor (193)
    },
    'madeline-miller': {
        slug: 'madeline-miller',
        name: 'Madeline Miller',
        editorialBio: "Madeline Miller transforms ancient classical mythology into luminous, deeply human modern audio epics. With peerless lyrical precision, *The Song of Achilles* and *Circe* unearth the intimate emotional vulnerabilities and fiercely enduring loves beneath legendary epics, brought to transcendent life through award-winning, hypnotic narration by Frazer Douglas and Perdita Weeks.",
        referenceUrl: 'https://madelinemiller.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['mythology-epics'],
        recommendedBookIds: ['204', '199', '200'] // Ithaca (204), Mythos (199), Clytemnestra (200)
    },
    'claire-north': {
        slug: 'claire-north',
        name: 'Claire North',
        editorialBio: "Writing under the pen name Claire North, Catherine Webb crafts fiercely original speculative fiction exploring the emotional and moral weight of memory, immortality, and agency. From the time-looping, mnemonic brilliance of *The First Fifteen Lives of Harry August* to the mythic, matriarchal cunning of *Ithaca*, North's audiobooks challenge perception with razor-sharp philosophical wit and rich atmosphere.",
        referenceUrl: 'https://www.clairenorth.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['time-travel'],
        recommendedBookIds: ['7', '475', '472'] // 11/22/63 (7), Doomsday Book (475), The Ministry of Time (472)
    },
    'arkady-martine': {
        slug: 'arkady-martine',
        name: 'Arkady Martine',
        editorialBio: "Historian and city planner Arkady Martine made science fiction history by winning back-to-back Hugo Awards for Best Novel with her Teixcalaan space opera duology. Navigating the treacherous poetry, neural memories, and imperial court intrigues of a rapacious galactic empire, Martine's razor-sharp prose—performed with crystalline elegance by Amy Landon—is a masterclass in political intrigue and cultural identity.",
        referenceUrl: 'https://www.arkadymartine.net/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['space-opera'],
        recommendedBookIds: ['212', '64', '213'] // Ancillary Justice (212), Leviathan Wakes (64), Children of Time (213)
    },
    'karin-smirnoff': {
        slug: 'karin-smirnoff',
        name: 'Karin Smirnoff',
        editorialBio: "Selected by the Stieg Larsson estate to carry forward the worldwide Millennium phenomenon, Swedish literary author Karin Smirnoff injects fierce Nordic noir grit and sharp environmental urgency into Lisbeth Salander and Mikael Blomkvist's contemporary investigations. Set against the freezing, wind-scoured expanses of northern Sweden, Smirnoff's audiobooks deliver uncompromising suspense, corruption, and righteous vengeance.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Karin_Smirnoff',
        referenceLabel: 'Karin Smirnoff on Wikipedia',
        relatedCollectionSlugs: ['nordic-noir'],
        recommendedBookIds: ['173', '175', '176'] // The Girl with the Dragon Tattoo (173), The Chestnut Man (175), The Hypnotist (176)
    },
    'shelley-parker-chan': {
        slug: 'shelley-parker-chan',
        name: 'Shelley Parker-Chan',
        editorialBio: "Shelley Parker-Chan reimagines the rise of China's Ming Dynasty in the extraordinary, queer silkpunk duology *The Radiant Emperor*. Through intense psychological examinations of ruthless political ambition, bodily autonomy, and prophesied greatness, Parker-Chan's gripping audiobooks—narrated with dramatic gravitas by Natalie Naudus—deliver a ferocious epic of survival and imperial destiny.",
        referenceUrl: 'https://shelleyparkerchan.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['silkpunk'],
        recommendedBookIds: ['454', '185', '468'] // The Grace of Kings (454), The Poppy War (185), Jade City (468)
    },
    'mary-shelley': {
        slug: 'mary-shelley',
        name: 'Mary Shelley',
        editorialBio: "At just eighteen years old during the volcanic 'Year Without a Summer' of 1816, Mary Wollstonecraft Shelley invented modern science fiction with *Frankenstein*—replacing divine creation with human hubris and moral reckoning. A decade later in 1826, she performed an equally astonishing feat by publishing *The Last Man*, inventing the secular post-apocalyptic novel and following a solitary wanderer across a plague-emptied Europe. In audio format, Shelley's sweeping Romantic prose sheds its nineteenth-century schoolroom intimidation, transforming into intimate, psychologically devastating marathons of isolation, ambition, and humanity.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Mary_Shelley',
        referenceLabel: 'Mary Shelley on Wikipedia',
        relatedCollectionSlugs: ['post-apocalyptic-survival'],
        recommendedBookIds: ['487', '3', '155'] // Wool (487), The Stand (3), Dracula (155)
    },
    'pirateaba': {
        slug: 'pirateaba',
        name: 'Pirateaba',
        editorialBio: "Web-serial titan Pirateaba created *The Wandering Inn*, one of the longest and most emotionally expansive portal-fantasy sagas ever recorded in audio. Blending slice-of-life tavern warmth with continent-shaking LitRPG warfare across 40-to-60-hour volumes, Pirateaba's marathon worldbuilding becomes pure theatrical alchemy through Andrea Parsneau's extraordinary multi-species vocal range.",
        referenceUrl: 'https://wanderinginn.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['litrpg-gamelit', 'longest-ever']
    },
    'thefirstdefier-jf-brink': {
        slug: 'thefirstdefier-jf-brink',
        name: 'TheFirstDefier & JF Brink',
        editorialBio: "Writing as TheFirstDefier, J.F. Brink engineered *Defiance of the Fall*—a relentless System-apocalypse LitRPG juggernaut combining Eastern cultivation philosophy with Western axe-wielding survival. Performed with gritty, propulsive energy by Pavi Proczko, Zac Atwood's rise from lone island survivor to cosmic empire-builder delivers colossal progression value per credit.",
        referenceUrl: 'https://www.royalroad.com/fiction/24709/defiance-of-the-fall',
        referenceLabel: 'Defiance of the Fall Portal',
        relatedCollectionSlugs: ['litrpg-gamelit']
    },
    'zogarth': {
        slug: 'zogarth',
        name: 'Zogarth',
        editorialBio: "Danish LitRPG sensation Zogarth transformed solitary archery, dungeon delving, and multiversal power-scaling into an addictive audio phenomenon with *The Primal Hunter*. Anchored by Travis Baldree's razor-sharp tactical delivery and deadpan comedic timing, Jake Thayne's evolution across an unforgiving cosmic System rewards marathon listeners who crave constant, crunchy progression.",
        referenceUrl: 'https://www.patreon.com/Zogarth',
        referenceLabel: 'Official Author Page',
        relatedCollectionSlugs: ['litrpg-gamelit']
    },
    'jo-nesbo': {
        slug: 'jo-nesbo',
        name: 'Jo Nesbø',
        editorialBio: "Norway's reigning king of Nordic noir, Jo Nesbø crafts intricately plotted, ice-cold psychological thrillers anchored by haunted Oslo detective Harry Hole. Across marathon entries from *The Bat* to *The Snowman* and *Knife*, Nesbø's relentless twists and atmospheric Scandinavian dread come alive through Sean Barrett's gravelly, noir-soaked narration.",
        referenceUrl: 'https://jonesbo.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['nordic-noir']
    },
    'shirtaloon-travis-deverell': {
        slug: 'shirtaloon-travis-deverell',
        name: 'Shirtaloon & Travis Deverell',
        editorialBio: "Australian author Travis Deverell—known across the LitRPG community as Shirtaloon—redefined portal fantasy with the irreverent, fast-talking blockbuster *He Who Fights with Monsters*. Narrated with infectious Aussie wit and effortless character distinction by Heath Miller, Jason Asano's satirical clash against magical aristocracies and cosmic threats is peak long-form escapism.",
        referenceUrl: 'https://www.royalroad.com/fiction/26294/he-who-fights-with-monsters',
        referenceLabel: 'Official Series Page',
        relatedCollectionSlugs: ['litrpg-gamelit']
    },
    'robert-jordan': {
        slug: 'robert-jordan',
        name: 'Robert Jordan',
        editorialBio: "Robert Jordan reshaped modern epic fantasy with *The Wheel of Time*, a sweeping fourteen-book tapestry of prophecy, political intrigue, and elemental Channeling that set the gold standard for marathon worldbuilding. In unabridged audio—performed by the iconic husband-and-wife duo Michael Kramer and Kate Reading—Jordan's richly textured cultures unfold like a grand oral chronicle.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Robert_Jordan',
        referenceLabel: 'Robert Jordan on Wikipedia',
        relatedCollectionSlugs: ['longest-ever', 'bucket-list']
    },
    'camilla-lackberg': {
        slug: 'camilla-lackberg',
        name: 'Camilla Läckberg',
        editorialBio: "Dubbed Sweden's rock star of crime fiction, Camilla Läckberg sets her bestselling *Fjällbacka* mystery series along a picturesque coastal fishing village hiding generations of dark family secrets. Interweaving present-day police investigations with haunting historical flashbacks, Läckberg's gripping audiobooks pair cozy seaside atmosphere with chilling psychological suspense.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Camilla_L%C3%A4ckberg',
        referenceLabel: 'Camilla Läckberg on Wikipedia',
        relatedCollectionSlugs: ['nordic-noir']
    },
    'henning-mankell': {
        slug: 'henning-mankell',
        name: 'Henning Mankell',
        editorialBio: "A founding architect of modern Scandinavian crime fiction, Henning Mankell introduced the world to brooding, melancholic Inspector Kurt Wallander in *Faceless Killers* and its acclaimed successors. Performed with weary warmth and understated gravitas by Sean Barrett, Mankell's slow-burn procedurals blend humane social critique with windswept Swedish coastal noir.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Henning_Mankell',
        referenceLabel: 'Henning Mankell on Wikipedia',
        relatedCollectionSlugs: ['nordic-noir']
    },
    'jussi-adler-olsen': {
        slug: 'jussi-adler-olsen',
        name: 'Jussi Adler-Olsen',
        editorialBio: "Danish thriller maestro Jussi Adler-Olsen brings pitch-black gallows humor and relentless cold-case suspense to Copenhagen's basement *Department Q* unit. Following curmudgeonly Detective Carl Mørck and his enigmatic assistant Assad from *Mercy* onward, these twist-laden audiobooks shine with Steven Pacey's sardonic, razor-edged vocal mastery.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Jussi_Adler-Olsen',
        referenceLabel: 'Jussi Adler-Olsen on Wikipedia',
        relatedCollectionSlugs: ['nordic-noir']
    },
    'lars-kepler': {
        slug: 'lars-kepler',
        name: 'Lars Kepler',
        editorialBio: "The acclaimed husband-and-wife writing duo Alexandra Coelho Ahndoril and Alexander Ahndoril publish under the pseudonym Lars Kepler, crafting white-knuckle Swedish crime thrillers led by Detective Inspector Joona Linna. Beginning with *The Hypnotist* and *The Nightmare*, their relentlessly paced audiobooks—voiced with chilling tension by Saul Reichlin—deliver cinematic Nordic suspense.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Lars_Kepler',
        referenceLabel: 'Lars Kepler on Wikipedia',
        relatedCollectionSlugs: ['nordic-noir']
    },
    'mick-herron': {
        slug: 'mick-herron',
        name: 'Mick Herron',
        editorialBio: "CWA Diamond Dagger winner Mick Herron revitalized modern British espionage with the razor-tongued *Slough House* series, beginning with *Slow Horses*. Centering on MI5's disgraced rejects and their magnificently foul-mouthed boss Jackson Lamb, Herron's darkly satirical thrillers are elevated to comedic and suspenseful perfection by Sean Barrett's iconic narration.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Mick_Herron',
        referenceLabel: 'Mick Herron on Wikipedia',
        relatedCollectionSlugs: ['british-espionage']
    },
    'steven-erikson': {
        slug: 'steven-erikson',
        name: 'Steven Erikson',
        editorialBio: "Trained archaeologist and anthropologist Steven Erikson built one of speculative fiction's most staggering achievements in *The Malazan Book of the Fallen*. Opening with *Gardens of the Moon* and spanning ten massive volumes of fallen gods, tactical military fantasy, and tragic compassion, Erikson's marathon audiobooks—voiced by Ralph Lister and Michael Page—reward patient, deeply attentive listeners.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Steven_Erikson',
        referenceLabel: 'Steven Erikson on Wikipedia',
        relatedCollectionSlugs: ['grimdark-fantasy', 'longest-ever']
    },
    'diana-gabaldon': {
        slug: 'diana-gabaldon',
        name: 'Diana Gabaldon',
        editorialBio: "Blending meticulous eighteenth-century Scottish historical research with sweeping time-travel romance, Diana Gabaldon's *Outlander* saga is one of audiobook publishing's ultimate comfort marathons. Spanning 30-to-55-hour installments performed with lush accents and unforgettable emotional poise by Davina Porter, Claire and Jamie Fraser's epic journey rewards listeners with decades of immersive history.",
        referenceUrl: 'https://dianagabaldon.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['time-travel', 'longest-ever']
    },
    'glen-cook': {
        slug: 'glen-cook',
        name: 'Glen Cook',
        editorialBio: "Widely credited as the godfather of modern grimdark fantasy, Glen Cook traded shining prophecies for mud-caked mercenary survival in *The Black Company*. Told through the wry, laconic annals of company physician Croaker, Cook's influential military-fantasy audiobooks—brought to weathered, cynical life by Marc Vietor—inspired a generation of dark fantasy giants.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Glen_Cook',
        referenceLabel: 'Glen Cook on Wikipedia',
        relatedCollectionSlugs: ['grimdark-fantasy']
    },
    'james-sa-corey': {
        slug: 'james-sa-corey',
        name: 'James S.A. Corey',
        editorialBio: "The collaborative pen name of Daniel Abraham and Ty Franck, James S.A. Corey delivered the twenty-first century's defining hard-edged space opera in *The Expanse*. Beginning with *Leviathan Wakes*, their grounded orbital physics, solar-system geopolitics, and found-family crew dynamics become an unmissable nine-book audio triumph through Jefferson Mays's commanding narration.",
        referenceUrl: 'https://www.jamessacorey.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['space-opera']
    },
    'joe-abercrombie': {
        slug: 'joe-abercrombie',
        name: 'Joe Abercrombie',
        editorialBio: "Universally hailed as 'Lord Grimdark,' Joe Abercrombie pairs savage gallows humor with unforgettable, morally compromised antiheroes across *The First Law* universe. Beginning with *The Blade Itself*, Abercrombie's razor-sharp dialogue and brutal battle sequences form arguably the greatest author-narrator partnership in audio history alongside the peerless Steven Pacey.",
        referenceUrl: 'https://joeabercrombie.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['grimdark-fantasy']
    },
    'travis-bagwell': {
        slug: 'travis-bagwell',
        name: 'Travis Bagwell',
        editorialBio: "One of LitRPG's defining pioneers, Travis Bagwell launched the wildly popular *Awaken Online* series with *Catharsis*, placing a bullied teenager inside an ultra-realistic VRMMO where he embraces the role of a necromancer villain. Narrated with dark theatrical punch by David Stifel, Bagwell's sprawling virtual-reality epics balance base-building mechanics with high-stakes psychological drama.",
        referenceUrl: 'https://www.travisbagwell.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['litrpg-gamelit']
    },
    'matt-dinniman': {
        slug: 'matt-dinniman',
        name: 'Matt Dinniman',
        editorialBio: "Matt Dinniman turned alien-televised dungeon survival into an explosive cultural phenomenon with *Dungeon Crawler Carl*. Pairing absurd dark comedy, razor-sharp satire, and surprising emotional heart, Dinniman's marathon series is transformed into a full-blown audio sensation by Jeff Hays and Soundbooth Theater's astonishing multi-voiced performances.",
        referenceUrl: 'https://mattdinniman.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['litrpg-gamelit']
    },
    'sarah-j-maas': {
        slug: 'sarah-j-maas',
        name: 'Sarah J. Maas',
        editorialBio: "Global romantasy juggernaut Sarah J. Maas builds lush, high-stakes magical realms defined by fierce heroines, intricate fae courts, and slow-burn emotional intensity. Across sprawling audio epics from *A Court of Thorns and Roses* to the towering *Crescent City* trilogy—brought vividly to life by Elizabeth Evans and Jennifer Ikeda—Maas delivers binge-worthy marathon listening.",
        referenceUrl: 'https://sarahjmaas.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['romantasy']
    },
    'adrian-tchaikovsky': {
        slug: 'adrian-tchaikovsky',
        name: 'Adrian Tchaikovsky',
        editorialBio: "Arthur C. Clarke and Hugo Award winner Adrian Tchaikovsky is one of modern speculative fiction's most wildly inventive minds, moving effortlessly from evolutionary hard sci-fi in *Children of Time* to sweeping space opera in *The Final Architecture*. Performed with crisp clarity and dramatic scope by Mel Hudson and Sophie Aldred, his audiobooks brim with unforgettable non-human intelligence.",
        referenceUrl: 'https://adriantchaikovsky.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['space-opera']
    },
    'cj-sansom': {
        slug: 'cj-sansom',
        name: 'C.J. Sansom',
        editorialBio: "Trained historian and bestselling author C.J. Sansom brought Tudor England's mud, incense, and political terror to astonishing life in the beloved *Matthew Shardlake* historical mystery series. Beginning with *Dissolution* and culminating in the massive *Tombland*, Sansom's deeply researched legal thrillers become spellbinding historical audio dramas through Steven Crossley and Anton Lesser's narration.",
        referenceUrl: 'https://en.wikipedia.org/wiki/C._J._Sansom',
        referenceLabel: 'C.J. Sansom on Wikipedia',
        relatedCollectionSlugs: ['bucket-list']
    },
    'christopher-ruocchio': {
        slug: 'christopher-ruocchio',
        name: 'Christopher Ruocchio',
        editorialBio: "Christopher Ruocchio fuses Roman imperial grandeur, gothic philosophy, and deep-time science fiction in the monumental *Sun Eater* saga. Opening with *Empire of Silence*, Hadrian Marlowe's first-person memoir of how he came to destroy a sun unfolds with operatic prose and brooding aristocratic weight through Samuel Roukin's extraordinary narration.",
        referenceUrl: 'https://www.sollanempire.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['space-opera']
    },
    'jk-rowling': {
        slug: 'jk-rowling',
        name: 'J.K. Rowling',
        editorialBio: "J.K. Rowling's *Harry Potter* heptalogy remains one of the most beloved coming-of-age fantasy journeys ever written, evolving from cozy boarding-school wonder into a sweeping, high-stakes magical war. In the landmark full-cast Audible studio editions featuring an ensemble led by Hugh Laurie, Matthew Macfadyen, and Riz Ahmed, Hogwarts springs to vivid cinematic audio life.",
        referenceUrl: 'https://www.jkrowling.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['bucket-list']
    },
    'sj-parris': {
        slug: 'sj-parris',
        name: 'S.J. Parris',
        editorialBio: "Writing as S.J. Parris, journalist and historian Stephanie Merritt sends real-life heretic philosopher Giordano Bruno into the treacherous spy rings of Elizabethan England. Starting with *Heresy* and *Prophecy*, Parris's atmospheric historical thrillers blend Oxford academia, religious conspiracy, and sharp detective work—voiced with richly dramatic authority by Laurence Kennedy.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Stephanie_Merritt',
        referenceLabel: 'S.J. Parris on Wikipedia',
        relatedCollectionSlugs: ['dark-academia']
    },
    'dan-simmons': {
        slug: 'dan-simmons',
        name: 'Dan Simmons',
        editorialBio: "Genre-defying literary chameleon Dan Simmons commands science fiction, arctic survival horror, and historical epics with equal literary ambition. From the Canterbury-Tales space opera brilliance of *Hyperion* (brought to life by a celebrated full cast) to the freezing dread of *The Terror* and *Carrion Comfort*, Simmons crafts towering audiobooks that linger long after the final hour.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Dan_Simmons',
        referenceLabel: 'Dan Simmons on Wikipedia',
        relatedCollectionSlugs: ['space-opera', 'bucket-list']
    },
    'frank-herbert': {
        slug: 'frank-herbert',
        name: 'Frank Herbert',
        editorialBio: "Frank Herbert forever altered speculative fiction with *Dune*, weaving desert ecology, feudal politics, religious messianism, and human evolution into science fiction's grandest dynasty. Across the original six-book chronicle—anchored in audio by Simon Vance, Scott Brick, and ensemble casts—Herbert's intricate internal monologues gain hypnotic, mythic resonance.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Frank_Herbert',
        referenceLabel: 'Frank Herbert on Wikipedia',
        relatedCollectionSlugs: ['space-opera', 'bucket-list']
    },
    'ken-follett': {
        slug: 'ken-follett',
        name: 'Ken Follett',
        editorialBio: "Master of the generational historical saga, Ken Follett turns cathedral architecture, medieval power struggles, and twentieth-century espionage into compulsively listenable 40-hour epics. Anchored by *The Pillars of the Earth* and the sweeping *Kingsbridge* chronicle—performed with silky, commanding warmth by John Lee—Follett is the gold standard for immersive historical marathons.",
        referenceUrl: 'https://ken-follett.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['bucket-list', 'longest-ever']
    },
    'kyle-kirrin': {
        slug: 'kyle-kirrin',
        name: 'Kyle Kirrin',
        editorialBio: "Kyle Kirrin injects rapid-fire banter, razor-sharp raid tactics, and a delightfully neurotic talking axe named Frank into *The Ripple System* LitRPG saga. Starting with *Shadeslinger*, Kirrin's clever VRMMO mechanics and laugh-out-loud buddy chemistry become pure audio gold in the hands of Travis Baldree.",
        referenceUrl: 'https://www.kylekirrin.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['litrpg-gamelit']
    },
    'neal-stephenson': {
        slug: 'neal-stephenson',
        name: 'Neal Stephenson',
        editorialBio: "Speculative polymath Neal Stephenson builds dazzling, encyclopedic doorstoppers where cryptography, orbital mechanics, monastic philosophy, and historical adventure collide. Whether diving into the WWII codebreaking sweep of *Cryptonomicon*, the planetary survival epic *Seveneves*, or the speculative cloisters of *Anathem*, Stephenson rewards curious audiobook listeners with unmatched intellectual scale.",
        referenceUrl: 'https://www.nealstephenson.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['bucket-list', 'longest-ever']
    },
    'pierce-brown': {
        slug: 'pierce-brown',
        name: 'Pierce Brown',
        editorialBio: "Pierce Brown turbocharged modern dystopian space opera with *Red Rising*, chronicling Helldiver Darrow's explosive infiltration of a Roman-styled interplanetary caste empire. Escalating from ruthless academy trials into fleet-shattering galactic warfare, Brown's white-knuckle saga is brought to roaring, unforgettable life by Tim Gerard Reynolds's fiery Irish cadence.",
        referenceUrl: 'https://www.piercebrown.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['space-opera']
    },
    'shemer-kuznits': {
        slug: 'shemer-kuznits',
        name: 'Shemer Kuznits',
        editorialBio: "Israeli LitRPG author Shemer Kuznits sparked the monster-protagonist and settlement-building craze with *Life Reset* (*New Era Online*), trapping a betrayed top-tier guild leader inside the body of a lowly goblin. Elevated into a kinetic Soundbooth Theater audio showcase by Jeff Hays and full-cast collaborators, the series blends crunchy town-building with high-stakes dungeon defense.",
        referenceUrl: 'https://www.facebook.com/ShemerKuznitsAuthor/',
        referenceLabel: 'Official Author Page',
        relatedCollectionSlugs: ['litrpg-gamelit']
    },
    'deborah-harkness': {
        slug: 'deborah-harkness',
        name: 'Deborah Harkness',
        editorialBio: "Historian of science Deborah Harkness brings scholarly alchemy, Bodleian Library atmosphere, and sweeping time-slip romance to the bestselling *All Souls* trilogy. Beginning with *A Discovery of Witches*, Harkness's richly textured blend of dark academia and supernatural history is performed with luminous poise by Jennifer Ikeda.",
        referenceUrl: 'https://deborahharkness.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['dark-academia', 'time-travel']
    },
    'george-rr-martin': {
        slug: 'george-rr-martin',
        name: 'George R.R. Martin',
        editorialBio: "George R.R. Martin revolutionized epic fantasy with *A Song of Ice and Fire*, replacing tidy fairy-tale heroism with ruthless dynastic politics, deeply flawed characters, and devastating plot turns. Spanning 33-to-49-hour audio titans from *A Game of Thrones* onward, Westeros unfolds as an endlessly relistenable feast of court intrigue and winter dread.",
        referenceUrl: 'https://georgerrmartin.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['grimdark-fantasy', 'bucket-list', 'longest-ever']
    },
    'peter-f-hamilton': {
        slug: 'peter-f-hamilton',
        name: 'Peter F. Hamilton',
        editorialBio: "Britain's undisputed heavyweight champion of widescreen space opera, Peter F. Hamilton constructs sprawling, 40-hour star-spanning epics teeming with wormhole railways, post-human tech, and cosmic mysteries. Performed with authoritative British sweep by John Lee, landmarks like *Pandora's Star* and *The Reality Dysfunction* deliver colossal sci-fi scale per credit.",
        referenceUrl: 'https://www.peterfhamilton.co.uk/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['space-opera', 'longest-ever']
    },
    'peter-mclean': {
        slug: 'peter-mclean',
        name: 'Peter McLean',
        editorialBio: "Peter McLean fuses *Peaky Blinders*-style street gang brutality with gritty low-magic dark fantasy in the acclaimed *War for the Rose Throne* quartet, opening with *Priest of Bones*. Narrated with raw, gravel-edged menace by David Morley Hale, Tomas Piety's ruthless reclamation of his wartime turf hits like a punch to the jaw.",
        referenceUrl: 'https://www.petermclean.co.uk/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['grimdark-fantasy']
    },
    'rf-kuang': {
        slug: 'rf-kuang',
        name: 'R.F. Kuang',
        editorialBio: "Bestselling literary powerhouse R.F. Kuang channels razor-sharp historical scholarship into searing speculative fiction—from the brutal military-fantasy reckoning of *The Poppy War* trilogy to the linguistic dark-academia masterpiece *Babel*. Performed with ferocious emotional intensity on audio, Kuang's epics confront empire, translation, and power head-on.",
        referenceUrl: 'https://rfkuang.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['dark-academia', 'silkpunk']
    },
    'carlos-ruiz-zafon': {
        slug: 'carlos-ruiz-zafon',
        name: 'Carlos Ruiz Zafón',
        editorialBio: "Beloved Spanish novelist Carlos Ruiz Zafón conjured a fog-draped, gothic postwar Barcelona in *The Cemetery of Forgotten Books* quartet, launched by the modern classic *The Shadow of the Wind*. Lush with secret libraries, cursed authors, and tragic love stories, Zafón's lyrical audiobooks—performed with velvet mystery by Daniel Weyman and Dan Stevens—are pure atmospheric enchantment.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Carlos_Ruiz_Zaf%C3%B3n',
        referenceLabel: 'Carlos Ruiz Zafón on Wikipedia',
        relatedCollectionSlugs: ['magical-realism', 'bucket-list']
    },
    'charles-dickens': {
        slug: 'charles-dickens',
        name: 'Charles Dickens',
        editorialBio: "The supreme showman of Victorian literature, Charles Dickens originally wrote his serial novels to be read aloud—making *David Copperfield*, *Bleak House*, and *Great Expectations* tailor-made for marathon audiobooks. Brought to exuberant, tear-jerking life by celebrated British actors like Richard Armitage, Miriam Margolyes, and Martin Jarvis, Dickens's teeming London never loses its sparkle.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Charles_Dickens',
        referenceLabel: 'Charles Dickens on Wikipedia',
        relatedCollectionSlugs: ['bucket-list', 'longest-ever']
    },
    'connie-willis': {
        slug: 'connie-willis',
        name: 'Connie Willis',
        editorialBio: "Eleven-time Hugo Award winner and SFWA Grand Master Connie Willis crafts brilliantly researched Oxford time-travel epics that swing effortlessly from Victorian screwball comedy in *To Say Nothing of the Dog* to devastating historical drama in *Doomsday Book*, *Blackout*, and *All Clear*. Performed with sparkling wit and deep humanity, her audiobooks are essential listening for history lovers.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Connie_Willis',
        referenceLabel: 'Connie Willis on Wikipedia',
        relatedCollectionSlugs: ['time-travel']
    },
    'domagoj-kurmaic': {
        slug: 'domagoj-kurmaic',
        name: 'Domagoj Kurmaić',
        editorialBio: "Croatian author Domagoj Kurmaić—known online as nobody103—created *Mother of Learning*, widely hailed as the gold standard of time-loop progression fantasy. Following prickly teenage mage Zorian Kazinski as he repeats a single fateful month to unravel a sprawling arcane conspiracy, the four-arc saga is propelled by Jack Voraces's energetic, distinctive character voices.",
        referenceUrl: 'https://www.royalroad.com/fiction/21220/mother-of-learning',
        referenceLabel: 'Official Series Page',
        relatedCollectionSlugs: ['hard-magic-systems', 'time-travel']
    },
    'john-le-carre': {
        slug: 'john-le-carre',
        name: 'John le Carré',
        editorialBio: "Drawing on his own service inside MI5 and MI6, John le Carré elevated espionage fiction into enduring literary tragedy across the *Karla Trilogy* (*Tinker Tailor Soldier Spy*, *The Honourable Schoolboy*, *Smiley's People*) and *A Perfect Spy*. In audio, Simon Russell Beale, Michael Jayston, and Rory Kinnear capture every whispered betrayal and bureaucratic silence with theatrical perfection.",
        referenceUrl: 'https://en.wikipedia.org/wiki/John_le_Carr%C3%A9',
        referenceLabel: 'John le Carré on Wikipedia',
        relatedCollectionSlugs: ['british-espionage', 'bucket-list']
    },
    'josiah-bancroft': {
        slug: 'josiah-bancroft',
        name: 'Josiah Bancroft',
        editorialBio: "Josiah Bancroft captivated fantasy readers with *The Books of Babel*—a dazzling, steampunk-tinged odyssey beginning with *Senlin Ascends*, where a mild-mannered schoolmaster climbs a labyrinthine tower of bizarre ringdoms to rescue his missing wife. Voiced with warm eccentricity and poetic charm by John Banks, Bancroft's prose shimmers on audio.",
        referenceUrl: 'https://www.thebooksofbabel.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['magical-realism']
    },
    'katherine-addison': {
        slug: 'katherine-addison',
        name: 'Katherine Addison',
        editorialBio: "Writing as Katherine Addison, Sarah Monette won hearts across fantasy with *The Goblin Emperor* and its atmospheric sequel cycle *The Cemeteries of Amalo*. Centering on gentle decency, court protocol, and quiet spectral sleuthing across the Steampunk-meets-elven realm of Osreth, Addison's audiobooks—performed by Kyle McCarley and Liam Gerrard—are deeply comforting listens.",
        referenceUrl: 'https://www.katherineaddison.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['cozy-fantasy']
    },
    'ken-liu': {
        slug: 'ken-liu',
        name: 'Ken Liu',
        editorialBio: "Hugo, Nebula, and World Fantasy Award winner Ken Liu coined the genre of 'silkpunk' with his monumental *Dandelion Dynasty* quartet, opening with *The Grace of Kings*. Blending Han-dynasty historical grandeur, bamboo-and-silk airship engineering, and philosophical depth, Liu's sweeping saga comes alive through Kevin Shen's resonant narration.",
        referenceUrl: 'https://kenliu.name/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['silkpunk']
    },
    'samuel-bjork': {
        slug: 'samuel-bjork',
        name: 'Samuel Bjørk',
        editorialBio: "Norwegian playwright and novelist Frode Sander Øien writes gripping Scandinavian crime fiction as Samuel Bjørk, pairing veteran Oslo investigator Holger Munch with brilliant, haunted analyst Mia Krüger. Starting with *I'm Travelling Alone*, Bjørk's taut psychological puzzles—voiced with icy poise by Laura Paton and Rachel Bavidge—keep listeners hooked through every dark twist.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Samuel_Bj%C3%B8rk',
        referenceLabel: 'Samuel Bjørk on Wikipedia',
        relatedCollectionSlugs: ['nordic-noir']
    },
    'stephen-fry': {
        slug: 'stephen-fry',
        name: 'Stephen Fry',
        editorialBio: "Actor, polymath, and national treasure Stephen Fry reimagines the classical Greek canon with infectious wit, scholarly affection, and theatrical mischief across *Mythos*, *Heroes*, *Troy*, and *Odyssey*. Narrated by Fry himself in his unmistakable velvet baritone, this four-volume mythological feast feels like an unforgettable fireside lecture from the world's most entertaining classicist.",
        referenceUrl: 'https://www.stephenfry.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['mythology-epics']
    },
    'stephen-king': {
        slug: 'stephen-king',
        name: 'Stephen King',
        editorialBio: "The undisputed master of American horror and small-town epics, Stephen King writes sprawling 30-to-48-hour audiobooks that immerse listeners in unforgettable communities under supernatural siege. From the post-apocalyptic grandeur of *The Stand* and the chilling nostalgia of *It* to the poignant time-travel sweep of *11/22/63*, King's doorstoppers are among the finest long-form listens ever recorded.",
        referenceUrl: 'https://stephenking.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['post-apocalyptic-survival', 'time-travel', 'bucket-list']
    },
    'victor-hugo': {
        slug: 'victor-hugo',
        name: 'Victor Hugo',
        editorialBio: "Titan of French Romanticism Victor Hugo poured operatic moral passion, sweeping Parisian history, and fierce compassion for the outcast into immortal epics like *Les Misérables* and *The Hunchback of Notre-Dame*. Performed in unabridged audio by master voice actors Bill Homewood and Simon Vance, Hugo's monumental chapters surge with orchestral emotional power.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Victor_Hugo',
        referenceLabel: 'Victor Hugo on Wikipedia',
        relatedCollectionSlugs: ['bucket-list', 'longest-ever']
    },
    'ann-leckie': {
        slug: 'ann-leckie',
        name: 'Ann Leckie',
        editorialBio: "Ann Leckie swept the Hugo, Nebula, and Arthur C. Clarke Awards with *Ancillary Justice*, launching the groundbreaking *Imperial Radch* space opera trilogy. Following Breq—the last surviving human-bodied fragment of a betrayed starship AI—Leckie's tea-ceremony court intrigue and questions of identity shine through Adjoa Andoh's incisive, unforgettable narration.",
        referenceUrl: 'https://annleckie.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['space-opera']
    },
    'anthony-horowitz': {
        slug: 'anthony-horowitz',
        name: 'Anthony Horowitz',
        editorialBio: "Master mystery architect Anthony Horowitz crafts ingenious, puzzle-box whodunits inside whodunits across the *Susan Ryeland* trilogy (*Magpie Murders*, *Moonflower Murders*, *Marble Hall Murders*). Pairing dual-timeline golden-age detective homage with sharp modern publishing satire, Horowitz's audiobooks sparkle through star-studded dual narration by Lesley Manville, Allan Corduner, and Samantha Bond.",
        referenceUrl: 'https://anthonyhorowitz.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['cozy-crime']
    },
    'brian-mcclellan': {
        slug: 'brian-mcclellan',
        name: 'Brian McClellan',
        editorialBio: "A former student of Brandon Sanderson, Brian McClellan spearheaded flintlock fantasy with *The Powder Mage* trilogy, opening with *Promise of Blood*. Replacing medieval swords with revolutionary coups, black-powder sorcery, and tactical musket warfare, McClellan's explosive trilogy is brought to roaring, gravelly life by Christian Rodska.",
        referenceUrl: 'https://www.brianmcclellan.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['hard-magic-systems', 'grimdark-fantasy']
    },
    'china-mieville': {
        slug: 'china-mieville',
        name: 'China Miéville',
        editorialBio: "Pioneering 'New Weird' visionary China Miéville conjured one of speculative fiction's most astonishingly baroque worlds in the *Bas-Lag* trilogy (*Perdido Street Station*, *The Scar*, *Iron Council*). Overflowing with cactus-folk, remade criminals, thaumaturgic engines, and radical urban politics, Miéville's lush, Dickensian prose becomes hypnotic audio theater through John Lee and Gildart Jackson.",
        referenceUrl: 'https://en.wikipedia.org/wiki/China_Mi%C3%A9ville',
        referenceLabel: 'China Miéville on Wikipedia',
        relatedCollectionSlugs: ['magical-realism']
    },
    'cixin-liu': {
        slug: 'cixin-liu',
        name: 'Cixin Liu',
        editorialBio: "Hugo Award winner Cixin Liu stunned the world with *Remembrance of Earth's Past* (*The Three-Body Problem*, *The Dark Forest*, *Death's End*) alongside standalone hard-sci-fi triumphs *Ball Lightning*, *The Wandering Earth*, *The Supernova Era*, and *Hold Up the Sky*. Spanning seven audiobooks and over 119 hours of cosmic sociology, quantum weapons, and planetary mega-engineering, Liu's library delivers unmatched intellectual awe in audio.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Liu_Cixin',
        referenceLabel: 'Cixin Liu on Wikipedia',
        startHereSlug: 'the-three-body-problem-cixin-liu',
        relatedCollectionSlugs: ['space-opera', 'bucket-list']
    },
    'david-lagercrantz': {
        slug: 'david-lagercrantz',
        name: 'David Lagercrantz',
        editorialBio: "Acclaimed Swedish journalist and biographer David Lagercrantz revived Lisbeth Salander and Mikael Blomkvist across three high-stakes *Millennium* thrillers beginning with *The Girl in the Spider's Web*. Weaving cutting-edge cybersecurity, NSA surveillance, and family betrayals into classic Nordic noir, Lagercrantz's trilogy stays razor-taut in Saul Reichlin's gripping narration.",
        referenceUrl: 'https://en.wikipedia.org/wiki/David_Lagercrantz',
        referenceLabel: 'David Lagercrantz on Wikipedia',
        relatedCollectionSlugs: ['nordic-noir']
    },
    'donna-tartt': {
        slug: 'donna-tartt',
        name: 'Donna Tartt',
        editorialBio: "Pulitzer Prize winner Donna Tartt publishes only once a decade—and every single novel is an event. From defining dark academia with *The Secret History* to the sweeping, Dickensian heartache of *The Goldfinch* and the Southern Gothic mystery of *The Little Friend*, Tartt's hypnotic, atmospheric prose rewards slow, unhurried audio immersion—highlighted by David Pittu's tour-de-force performance and Tartt's own velvety reading of *The Secret History*.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Donna_Tartt',
        referenceLabel: 'Donna Tartt on Wikipedia',
        relatedCollectionSlugs: ['dark-academia', 'bucket-list']
    },
    'fonda-lee': {
        slug: 'fonda-lee',
        name: 'Fonda Lee',
        editorialBio: "World Fantasy Award winner Fonda Lee fused *The Godfather*-style crime family drama with martial-arts urban fantasy in the acclaimed *Green Bone Saga* (*Jade City*, *Jade War*, *Jade Legacy*). Spanning decades of clan honor, geopolitical intrigue, and jade-enhanced combat across the island of Kekon, Lee's trilogy hits with cinematic punch via Andrew Kishino's fierce, resonant narration.",
        referenceUrl: 'https://www.fondalee.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['hard-magic-systems', 'grimdark-fantasy']
    },
    'fyodor-dostoevsky': {
        slug: 'fyodor-dostoevsky',
        name: 'Fyodor Dostoevsky',
        editorialBio: "Russian literary giant Fyodor Dostoevsky plumbed the darkest fever dreams of human conscience, faith, guilt, and redemption across monumental masterworks like *Crime and Punishment*, *The Brothers Karamazov*, and *The Idiot*. In unabridged audio, Dostoevsky's impassioned philosophical debates and razor-sharp psychological intensity transform into gripping, intimate dramatic performances.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Fyodor_Dostoevsky',
        referenceLabel: 'Fyodor Dostoevsky on Wikipedia',
        relatedCollectionSlugs: ['bucket-list']
    },
    'haruki-murakami': {
        slug: 'haruki-murakami',
        name: 'Haruki Murakami',
        editorialBio: "Internationally celebrated Japanese novelist Haruki Murakami conjures dreamlike, jazz-inflected labyrinths where lonely modern lives slip quietly into parallel worlds. Across surreal marathon listens like *1Q84*, *The Wind-Up Bird Chronicle*, and *The City and Its Uncertain Walls*, Murakami's hypnotic cadence and uncanny solitude feel tailor-made for late-night headphone listening.",
        referenceUrl: 'https://www.harukimurakami.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['magical-realism', 'bucket-list']
    },
    'jrr-tolkien': {
        slug: 'jrr-tolkien',
        name: 'J.R.R. Tolkien',
        editorialBio: "Philologist and mythmaker J.R.R. Tolkien forged the bedrock of modern high fantasy with *The Lord of the Rings*, infusing Middle-earth with invented languages, elegiac history, and enduring fellowship. Whether experienced through Rob Inglis's timeless fireside warmth or Andy Serkis's thunderous, theatrical vocal artistry, Tolkien's trilogy remains the quintessential marathon audiobook pilgrimage.",
        referenceUrl: 'https://www.tolkienestate.com/',
        referenceLabel: 'The Tolkien Estate',
        relatedCollectionSlugs: ['bucket-list']
    },
    'jay-kristoff': {
        slug: 'jay-kristoff',
        name: 'Jay Kristoff',
        editorialBio: "Australian dark-fantasy sensation Jay Kristoff unleashes gothic blood-soaked grandeur in *Empire of the Vampire* and its towering sequels, chronicling the last silversaint's grim confession in a world locked in eternal night. Performed with brooding, razor-edged swagger by Damian Lynch, Kristoff's lushly profane epics deliver relentless gothic thrills.",
        referenceUrl: 'https://jaykristoff.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['grimdark-fantasy']
    },
    'john-steinbeck': {
        slug: 'john-steinbeck',
        name: 'John Steinbeck',
        editorialBio: "Nobel laureate John Steinbeck captured the dust, dignity, and moral wrestling of twentieth-century America in towering generational sagas like *East of Eden* and *The Grapes of Wrath*. Spoken aloud in rich, unhurried audio editions, Steinbeck's spare, biblical prose and sweeping California valleys carry breathtaking emotional resonance.",
        referenceUrl: 'https://en.wikipedia.org/wiki/John_Steinbeck',
        referenceLabel: 'John Steinbeck on Wikipedia',
        relatedCollectionSlugs: ['bucket-list', 'long-life-stories']
    },
    'justin-cronin': {
        slug: 'justin-cronin',
        name: 'Justin Cronin',
        editorialBio: "Justin Cronin blended literary character craft with blockbuster post-apocalyptic horror in *The Passage* trilogy—spanning a century after a botched military experiment unleashes an apocalyptic viral plague. Performed with cinematic gravitas and gripping suspense by Scott Brick, Cronin's 30-hour volumes rank among modern survival fiction's grandest marathons.",
        referenceUrl: 'https://enterthepassage.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['post-apocalyptic-survival']
    },
    'leigh-bardugo': {
        slug: 'leigh-bardugo',
        name: 'Leigh Bardugo',
        editorialBio: "New York Times bestselling author Leigh Bardugo traded high fantasy for occult Ivy League grit in her *Alex Stern* dark-academia series, beginning with *Ninth House* and *Hell Bent*. Set among Yale's secret societies and restless ghosts, Bardugo's razor-sharp urban gothic comes alive through Lauren Fortgang's gritty, atmospheric narration.",
        referenceUrl: 'https://www.leighbardugo.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['dark-academia']
    },
    'len-deighton': {
        slug: 'len-deighton',
        name: 'Len Deighton',
        editorialBio: "A master of Cold War authenticity and dry British understatement, Len Deighton built one of espionage fiction's sharpest sagas in the *Bernard Samson* trilogy (*Berlin Game*, *Mexico Set*, *London Match*). Navigating divided Berlin's shadows and Whitehall's backstabbing corridors, Deighton's witty, razor-plotted thrillers shine through James Lailey's crisp narration.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Len_Deighton',
        referenceLabel: 'Len Deighton on Wikipedia',
        relatedCollectionSlugs: ['british-espionage']
    },
    'leo-tolstoy': {
        slug: 'leo-tolstoy',
        name: 'Leo Tolstoy',
        editorialBio: "Count Leo Tolstoy achieved unrivaled panoramic realism in *War and Peace* and *Anna Karenina*, capturing both Napoleon's sweeping campaigns and the quietest trembling of the human heart. In unabridged marathon audio—including Maggie Gyllenhaal's luminous *Anna Karenina*—Tolstoy's 35-to-60-hour epics shed their intimidating reputation and become deeply intimate companions.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Leo_Tolstoy',
        referenceLabel: 'Leo Tolstoy on Wikipedia',
        relatedCollectionSlugs: ['bucket-list', 'longest-ever']
    },
    'mark-lawrence': {
        slug: 'mark-lawrence',
        name: 'Mark Lawrence',
        editorialBio: "Mark Lawrence pairs surgical, unforgettable opening lines with razor-sharp action and found-family fiercely forged in the *Book of the Ancestor* trilogy (*Red Sister*, *Grey Sister*, *Holy Sister*). Set on a dying ice-locked world where warrior nuns train deadly prodigies, Lawrence's taut fantasy shines through Helen Duff's fierce, expressive narration.",
        referenceUrl: 'https://www.marklawrence.buzz/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['grimdark-fantasy', 'dark-academia']
    },
    'olivie-blake': {
        slug: 'olivie-blake',
        name: 'Olivie Blake',
        editorialBio: "Olivie Blake sparked a global dark-academia obsession with *The Atlas Six* trilogy, locking six ruthlessly ambitious young magicians inside the secretive Alexandrian Society for a deadly year of arcane initiation. Performed by an acclaimed full-cast ensemble led by Steve West, Damian Lynch, and Caitlin Kelly, Blake's philosophical mind-games play like addictive prestige drama.",
        referenceUrl: 'https://www.olivieblake.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['dark-academia']
    },
    'rebecca-yarros': {
        slug: 'rebecca-yarros',
        name: 'Rebecca Yarros',
        editorialBio: "Rebecca Yarros ignited the modern romantasy explosion with *The Empyrean* series—*Fourth Wing*, *Iron Flame*, and *Onyx Storm*—throwing fragile-boned Violet Sorrengail into the lethal dragon-rider gauntlet of Basgiath War College. Propelled by breathless dual narration from Rebecca Soler and Teddy Hamilton, Yarros delivers high-adrenaline trials and scorching slow-burn tension.",
        referenceUrl: 'https://rebeccayarros.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['romantasy']
    },
    'robert-jordan-brandon-sanderson': {
        slug: 'robert-jordan-brandon-sanderson',
        name: 'Robert Jordan, Brandon Sanderson',
        editorialBio: "Selected to complete Robert Jordan's legendary *Wheel of Time* from Jordan's extensive notes, Brandon Sanderson brought the fourteen-book saga to a thunderous, deeply moving climax across *The Gathering Storm*, *Towers of Midnight*, and *A Memory of Light*. Voiced by longtime series stewards Michael Kramer and Kate Reading, this monumental finale trilogy delivers over 115 hours of unforgettable payoff.",
        referenceUrl: 'https://en.wikipedia.org/wiki/The_Wheel_of_Time',
        referenceLabel: 'The Wheel of Time on Wikipedia',
        relatedCollectionSlugs: ['longest-ever', 'bucket-list']
    },
    'robert-k-massie': {
        slug: 'robert-k-massie',
        name: 'Robert K. Massie',
        editorialBio: "Pulitzer Prize-winning historian Robert K. Massie turned three centuries of Russian imperial grandeur, revolution, and tragedy into spellbinding narrative biographies across *Peter the Great*, *Catherine the Great*, and *Nicholas and Alexandra*. Performed with stately historical authority by Frederick Davidson, Mark Deakins, and Orlando Wells, Massie's histories listen like grand Tolstoy epics.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Robert_K._Massie',
        referenceLabel: 'Robert K. Massie on Wikipedia',
        relatedCollectionSlugs: ['long-life-stories', 'bucket-list']
    },
    'robin-hobb': {
        slug: 'robin-hobb',
        name: 'Robin Hobb',
        editorialBio: "Revered for the deepest character psychology in modern fantasy, Robin Hobb expands her beloved *Realm of the Elderlings* onto the high seas in *The Liveship Traders* trilogy (*Ship of Magic*, *Mad Ship*, *Ship of Destiny*). Featuring sentient wizardwood vessels, ruthless pirates, and aching family drama, Hobb's 35-hour nautical epics unfold richly in Anne Flosnik's unhurried narration.",
        referenceUrl: 'https://www.robinhobb.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['bucket-list']
    },
    'ron-chernow': {
        slug: 'ron-chernow',
        name: 'Ron Chernow',
        editorialBio: "Pulitzer Prize-winning biographer Ron Chernow is the gold standard of monumental American narrative biography, dedicating 35-to-48-hour portraits to titanic figures in *Hamilton*, *Grant*, and *Titan*. Rich with archival detail, dramatic storytelling, and keen moral insight, Chernow's audiobooks turn sweeping economic and political history into deeply absorbing human journeys.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Ron_Chernow',
        referenceLabel: 'Ron Chernow on Wikipedia',
        relatedCollectionSlugs: ['long-life-stories', 'bucket-list']
    },
    'scott-lynch': {
        slug: 'scott-lynch',
        name: 'Scott Lynch',
        editorialBio: "Scott Lynch dazzled fantasy fans with the *Gentleman Bastard* sequence—*The Lies of Locke Lamora*, *Red Seas Under Red Skies*, and *The Republic of Thieves*—following a silver-tongued gang of Renaissance-Venice con artists pulling impossible heists. Brought to profane, side-splitting, heartbreaking life by Michael Page, it is one of fantasy audio's crown jewels.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Scott_Lynch',
        referenceLabel: 'Scott Lynch on Wikipedia',
        relatedCollectionSlugs: ['grimdark-fantasy']
    },
    'stieg-larsson': {
        slug: 'stieg-larsson',
        name: 'Stieg Larsson',
        editorialBio: "Investigative journalist Stieg Larsson launched the global Nordic noir wave with his iconic *Millennium* trilogy (*The Girl with the Dragon Tattoo*, *The Girl Who Played with Fire*, *The Girl Who Kicked the Hornets' Nest*). Introducing fierce hacker antiheroine Lisbeth Salander, Larsson's meticulously plotted Swedish thrillers remain utterly riveting in Saul Reichlin and Simon Vance's narration.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Stieg_Larsson',
        referenceLabel: 'Stieg Larsson on Wikipedia',
        relatedCollectionSlugs: ['nordic-noir', 'bucket-list']
    },
    'tj-klune': {
        slug: 'tj-klune',
        name: 'TJ Klune',
        editorialBio: "New York Times bestselling author TJ Klune crafts tender, witty, found-family fantasies overflowing with quirky charm and big-hearted empathy—from *The House in the Cerulean Sea* and *Somewhere Beyond the Sea* to *In the Lives of Puppets*. Brought to sparkling, comedic, tear-jerking life by Daniel Henning, Klune's audiobooks are pure restorative comfort.",
        referenceUrl: 'https://www.tjklunebooks.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['cozy-fantasy']
    },
    'walter-isaacson': {
        slug: 'walter-isaacson',
        name: 'Walter Isaacson',
        editorialBio: "Renowned journalist and biographer Walter Isaacson illuminates the restless curiosity linking art, science, and invention across bestselling lives of *Steve Jobs*, *Leonardo da Vinci*, and *Benjamin Franklin*. Performed by master narrators Dylan Baker, Alfred Molina, and Nelson Runger, Isaacson's brisk, lucid audiobooks turn centuries of creative genius into effortless listening.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Walter_Isaacson',
        referenceLabel: 'Walter Isaacson on Wikipedia',
        relatedCollectionSlugs: ['long-life-stories']
    },
    'kim-stanley-robinson': {
        slug: 'kim-stanley-robinson',
        name: 'Kim Stanley Robinson',
        editorialBio: "Hugo and Nebula Award winner Kim Stanley Robinson is the preeminent literary architect of cli-fi, hard terraforming epics, and solarpunk futures—spanning his monumental *Mars Trilogy* (*Red Mars*, *Green Mars*, *Blue Mars*), the foundational eco-utopian blueprint *Pacific Edge*, and his polyphonic climate landmarks *New York 2140* and *The Ministry for the Future*. Across weathered solo narration by Richard Ferrone and Stefan Rudnicki alongside rich multi-voice full casts, Robinson transforms planetary engineering and ecological hope into deeply absorbing marathon listening.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Kim_Stanley_Robinson',
        referenceLabel: 'Kim Stanley Robinson on Wikipedia',
        startHereSlug: 'red-mars-kim-stanley-robinson'
    },
    'ml-wang': {
        slug: 'ml-wang',
        name: 'M.L. Wang',
        editorialBio: "Acclaimed fantasy author M.L. Wang delivers blistering emotional devastation, razor-sharp elemental magic systems, and unforgettable character arcs in standalone masterpieces *The Sword of Kaigen* and *Blood Over Bright Haven*. Performed with fierce intensity by Andrew Tell and Moira Quirk, Wang's tightly focused epics pack the punch of an entire trilogy into a single credit.",
        referenceUrl: 'https://mlwangbooks.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['hard-magic-systems', 'dark-academia']
    },
    'tigest-girma': {
        slug: 'tigest-girma',
        name: 'Tigest Girma',
        editorialBio: "Ethiopian-Australian author Tigest Girma blends lush gothic vampire lore, fierce sibling devotion, and East African mythology in her intoxicating dark-academia fantasy duology *Immortal Dark* and *Eternal Ruin*. Performed with hypnotic menace and atmospheric heat by Jordan Cobb and ensemble narrators, Girma's secret-society intrigues make for spellbinding late-night listening.",
        referenceUrl: 'https://www.tigestgirma.com/',
        referenceLabel: 'Official Website',
        relatedCollectionSlugs: ['dark-academia', 'romantasy']
    },
    'adam-nevill': {
        slug: 'adam-nevill',
        name: 'Adam Nevill',
        editorialBio: "Four-time August Derleth Award-winning British horror master Adam Nevill is one of modern folk horror's defining voices—turning primeval Scandinavian forests (*The Ritual*) and mist-shrouded Devon coastlines (*The Reddening*) into relentless survival nightmares steeped in ancient pagan dread. Delivered with gritty British tension by Matthew Lloyd Davies and Conner Goff, Nevill's audiobooks excel at slow-burn paranoia and unforgettable late-night chills.",
        referenceUrl: 'https://www.adamlgnevill.com/',
        referenceLabel: 'Official Website',
        startHereSlug: 'the-ritual-adam-nevill'
    },
    'katherine-arden': {
        slug: 'katherine-arden',
        name: 'Katherine Arden',
        editorialBio: "New York Times bestselling author Katherine Arden weaves frostbitten fourteenth-century Russian history with haunting pagan folklore in her beloved *Winternight* trilogy (*The Bear and the Nightingale*, *The Girl in the Tower*, and *The Winter of the Witch*). Performed with musical authenticity and fireside warmth by Kathleen Gati, Arden's audiobooks bridge fairy-tale beauty and creeping folk horror.",
        referenceUrl: 'https://katherinearden.com/',
        referenceLabel: 'Official Website',
        startHereSlug: 'the-bear-and-the-nightingale-katherine-arden'
    },
    'jeff-shaara': {
        slug: 'jeff-shaara',
        name: 'Jeff Shaara',
        editorialBio: "New York Times bestselling historical novelist Jeff Shaara expanded his Pulitzer-winning father Michael Shaara's Gettysburg classic *The Killer Angels* into a monumental three-volume Civil War saga with *Gods and Generals* and *The Last Full Measure*. Narrated with crisp, authoritative stamina by Mark Bramhall, Shaara's character-driven military epics turn decisive nineteenth-century campaigns into deeply human marathon listening.",
        referenceUrl: 'https://www.jeffshaara.com/',
        referenceLabel: 'Official Website',
        startHereSlug: 'gods-and-generals-jeff-shaara'
    },
    'tana-french': {
        slug: 'tana-french',
        name: 'Tana French',
        editorialBio: "Bestselling Irish crime novelist Tana French brings literary depth, razor-sharp dialogue, and brooding small-town atmosphere to her acclaimed *Cal Hooper* trilogy (*The Searcher*, *The Hunter*, and the 2026 finale *The Keeper*). Performed across more than fifty gripping hours by Roger Clark, French's rural western Irish mysteries trade procedural cliches for unforgettable character study and slow-burning suspense.",
        referenceUrl: 'https://tanafrench.com/',
        referenceLabel: 'Official Website',
        startHereSlug: 'the-searcher-tana-french',
        relatedCollectionSlugs: ['best-long-books-2026']
    },
    'emily-st-john-mandel': {
        slug: 'emily-st-john-mandel',
        name: 'Emily St. John Mandel',
        editorialBio: "Award-winning Canadian novelist Emily St. John Mandel weaves haunting post-collapse worlds, interconnected timelines, and quiet human grace across modern speculative classics like *Station Eleven* and her 2026 multiverse thriller *Exit Party*. Brought to life by Kirsten Potter and standout ensemble casts, her audiobooks pair page-turning mystery with luminous literary atmosphere.",
        referenceUrl: 'https://www.emilymandel.com/',
        referenceLabel: 'Official Website',
        startHereSlug: 'station-eleven-emily-st-john-mandel',
        relatedCollectionSlugs: ['best-long-books-2026', 'post-apocalyptic-survival']
    },
    'phil-tucker': {
        slug: 'phil-tucker',
        name: 'Phil Tucker',
        editorialBio: "Acclaimed indie epic fantasy author Phil Tucker built a devoted readership with his SPFBO-finalist *Chronicles of the Black Gate* saga (*The Path of Flames*, *The Black Shriving*, and *The Siege of Abythos*), blending rigid caste-based world-building, forbidden sorcery, and high-stakes siege warfare. Performed with rich theatrical range by Audie Award winner Noah Michael Levine, Tucker's multi-POV epics deliver relentless momentum and serious marathon listening value.",
        referenceUrl: 'https://www.worldsoftucker.com/',
        referenceLabel: 'Official Website',
        startHereSlug: 'the-path-of-flames-phil-tucker'
    },
    'david-mitchell': {
        slug: 'david-mitchell',
        name: 'David Mitchell',
        editorialBio: "Two-time Booker Prize-shortlisted British novelist David Mitchell is the master architect of modern genre-bending fiction, weaving all seven of his full-length novels (from *Ghostwritten* and *Cloud Atlas* to *The Thousand Autumns of Jacob de Zoet*, *The Bone Clocks*, and *Utopia Avenue*) into one dazzling interconnected universe. Spanning over 140 hours of full-cast and prestige UK narration by Andrew Wincott, Jemma Redgrave, and Kristopher Milnes, Mitchell's library is pure gold for long-form audiobook listeners.",
        referenceUrl: 'https://en.wikipedia.org/wiki/David_Mitchell_(author)',
        referenceLabel: 'Author Profile',
        startHereSlug: 'cloud-atlas-david-mitchell',
        relatedCollectionSlugs: ['magical-realism']
    },
    'kristin-hannah': {
        slug: 'kristin-hannah',
        name: 'Kristin Hannah',
        editorialBio: "Multi-million-copy bestselling novelist Kristin Hannah crafts emotionally gripping survival epics, World War II dramas, and contemporary family sagas built around resilience and fierce human courage. Spanning her WWII phenomenon *The Nightingale* (hitting cinemas March 2027), her Alaskan classic *The Great Alone*, and her May 2027 release *The Fire*, Hannah delivers unforgettable marathon listening.",
        referenceUrl: 'https://kristinhannah.com/',
        referenceLabel: 'Official Website',
        startHereSlug: 'the-nightingale-kristin-hannah'
    },
    'richard-swan': {
        slug: 'richard-swan',
        name: 'Richard Swan',
        editorialBio: "British dark fantasy author Richard Swan pairs razor-sharp legal and diplomatic intrigue with flintlock warfare and creeping gothic dread across his *Empire of the Wolf* universe and *The Great Silence* trilogy (*Grave Empire*, *Steel Gods*, and 2027's finale *Blood Dynasty*). Anchored in audio by Nathaniel Priestley and Zoe Mills, Swan's sprawling imperial epics deliver gripping suspense and standout credit value.",
        referenceUrl: 'https://www.richardswan.co.uk/',
        referenceLabel: 'Official Website',
        startHereSlug: 'grave-empire-richard-swan',
        relatedCollectionSlugs: ['grimdark-fantasy']
    },
    'william-gibson': {
        slug: 'william-gibson',
        name: 'William Gibson',
        editorialBio: "The visionary godfather of cyberpunk who coined the term cyberspace, William Gibson shaped modern speculative fiction across his landmark *Sprawl Trilogy* (*Neuromancer*, *Count Zero*, *Mona Lisa Overdrive*), the *Blue Ant* trilogy, and *The Peripheral*. Spanning nine sleek, atmospheric audiobooks across solo noir and multi-voice UK productions, Gibson's catalog is mandatory listening ahead of Apple TV+'s 2027 *Neuromancer* series.",
        referenceUrl: 'https://williamgibsonbooks.com/',
        referenceLabel: 'Official Website',
        startHereSlug: 'neuromancer-william-gibson'
    },
    'tomi-adeyemi': {
        slug: 'tomi-adeyemi',
        name: 'Tomi Adeyemi',
        editorialBio: "Nigerian-American bestselling fantasy novelist Tomi Adeyemi took the world by storm with her West African-inspired *Legacy of Orïsha* trilogy (*Children of Blood and Bone*, *Children of Virtue and Vengeance*, and *Children of Anguish and Anarchy*). Spanning over 41 hours of powerhouse narration by Audie Hall of Famer Bahni Turpin and Cynthia Erivo, her saga delivers fierce emotional momentum ahead of Paramount's 2027 theatrical film.",
        referenceUrl: 'https://www.tomiadeyemi.com/',
        referenceLabel: 'Official Website',
        startHereSlug: 'children-of-blood-and-bone-tomi-adeyemi'
    },
    'michael-connelly': {
        slug: 'michael-connelly',
        name: 'Michael Connelly',
        editorialBio: "Master of Los Angeles crime and courtroom suspense, Michael Connelly turned defense attorney Mickey Haller (*The Lincoln Lawyer* series) and detective Harry Bosch into modern thriller institutions. Spanning all eight volumes (93+ hours) anchored by Adam Grupper, Peter Giles, and Titus Welliver, Connelly's razor-sharp legal marathons deliver propulsive, twist-packed listening ahead of Netflix's 2027 *Resurrection Walk* Season 5.",
        referenceUrl: 'https://www.michaelconnelly.com/',
        referenceLabel: 'Official Website',
        startHereSlug: 'the-lincoln-lawyer-michael-connelly'
    },
    'julia-quinn': {
        slug: 'julia-quinn',
        name: 'Julia Quinn',
        editorialBio: "New York Times bestselling Regency romance phenomenon Julia Quinn created the global sensation *Bridgerton*, chronicling all eight sharp-tongued Bridgerton siblings across ninety-seven hours of sparkling, unbroken narration by Rosalyn Landor. From *The Duke and I* to Netflix's May 2027 Season 5 source novel *When He Was Wicked*, Quinn's catalog is pure ballroom escapism in audio.",
        referenceUrl: 'https://juliaquinn.com/',
        referenceLabel: 'Official Website',
        startHereSlug: 'the-duke-and-i-julia-quinn'
    },
    'jacques-vallee': {
        slug: 'jacques-vallee',
        name: 'Jacques Vallée',
        editorialBio: "Pioneering French-American computer scientist, ARPANET alumnus, venture capitalist, and renowned UAP researcher Jacques Vallée transformed how scientists and defense insiders study anomalous contact. Spanning over thirty-four hours across his foundational casebook *Dimensions* and his private Silicon Valley journals *Forbidden Science 5: Pacific Heights*, Vallée brings rigorous analytical clarity to high strangeness.",
        referenceUrl: 'https://en.wikipedia.org/wiki/Jacques_Vall%C3%A9e',
        referenceLabel: 'Jacques Vallée Profile',
        startHereSlug: 'dimensions-jacques-vallee'
    }
};
