// Alle quizzer. Hver quiz har 10 kategorier.
// Hver kategori har 6 svar, skrevet i KORREKT rækkefølge (nr. 1 først).
// Spillet blander selv rækkefølgen, når kortene vises.
// "wiki" = engelsk Wikipedia-artikel, som billedet hentes fra (bruges kun af fetch_images.py).
// Billedet gemmes som img/<id>.jpg — samme id i flere quizzer genbruger samme billede.

window.QUIZZES = [];

// ---------------------------------------------------------------------------
// QUIZ 1 — spillet første gang i december 2026
// ---------------------------------------------------------------------------
window.QUIZZES.push({
  id: "quiz1",
  title: "Quiz 1",
  note: "Spillet december 2026",
  categories: [
    {
      id: "geografi",
      category: "Geografi",
      emoji: "🌍",
      question: "Ranger landene efter areal",
      order: "Størst øverst",
      source: "Samlet areal inkl. vand",
      items: [
        { id: "canada",    name: "Canada",    value: "9.984.670 km²", wiki: "Moraine_Lake" },
        { id: "australia", name: "Australien", value: "7.692.024 km²", wiki: "Uluru" },
        { id: "india",     name: "Indien",    value: "3.287.263 km²", wiki: "Taj_Mahal" },
        { id: "mexico",    name: "Mexico",    value: "1.964.375 km²", wiki: "Chichen_Itza" },
        { id: "egypt",     name: "Egypten",   value: "1.002.450 km²", wiki: "Giza_pyramid_complex" },
        { id: "spain",     name: "Spanien",   value: "505.990 km²",   wiki: "Sagrada_Família" }
      ]
    },
    {
      id: "bygninger",
      category: "Verdens højeste bygninger",
      emoji: "🏙️",
      question: "Ranger bygningerne efter højde",
      order: "Højest øverst",
      source: "Arkitektonisk højde (uden antenner)",
      items: [
        { id: "burj",     name: "Burj Khalifa (Dubai)",          value: "828 m", wiki: "Burj_Khalifa" },
        { id: "shanghai", name: "Shanghai Tower (Shanghai)",     value: "632 m", wiki: "Shanghai_Tower" },
        { id: "owtc",     name: "One World Trade Center (New York)", value: "541 m", wiki: "One_World_Trade_Center" },
        { id: "taipei",   name: "Taipei 101 (Taipei)",           value: "508 m", wiki: "Taipei_101" },
        { id: "petronas", name: "Petronas Towers (Kuala Lumpur)", value: "452 m", wiki: "Petronas_Towers" },
        { id: "empire",   name: "Empire State Building (New York)", value: "381 m", wiki: "Empire_State_Building" }
      ]
    },
    {
      id: "stadions",
      category: "Stadions",
      emoji: "🏟️",
      question: "Ranger stadionerne efter antal tilskuerpladser",
      order: "Flest pladser øverst",
      source: "Officiel kapacitet",
      items: [
        { id: "modi",     name: "Narendra Modi Stadium (Indien)",   value: "ca. 132.000", wiki: "Narendra_Modi_Stadium" },
        { id: "michigan", name: "Michigan Stadium (USA)",           value: "ca. 107.600", wiki: "Michigan_Stadium" },
        { id: "wembley",  name: "Wembley (London)",                 value: "ca. 90.000",  wiki: "Wembley_Stadium" },
        { id: "signal",   name: "Signal Iduna Park (Dortmund)",     value: "ca. 81.400",  wiki: "Westfalenstadion" },
        { id: "oldtrafford", name: "Old Trafford (Manchester)",     value: "ca. 74.000",  wiki: "Old_Trafford" },
        { id: "parken",   name: "Parken (København)",               value: "ca. 38.000",  wiki: "Parken_Stadium" }
      ]
    },
    {
      id: "danskere",
      category: "Kendte danskere",
      emoji: "🇩🇰",
      question: "Ranger personerne efter fødselsår",
      order: "Ældst øverst",
      source: "Fødselsår",
      items: [
        { id: "hca",        name: "H.C. Andersen",        value: "Født 1805", wiki: "Hans_Christian_Andersen" },
        { id: "kierkegaard", name: "Søren Kierkegaard",   value: "Født 1813", wiki: "Søren_Kierkegaard" },
        { id: "bohr",       name: "Niels Bohr",           value: "Født 1885", wiki: "Niels_Bohr" },
        { id: "borge",      name: "Victor Borge",         value: "Født 1909", wiki: "Victor_Borge" },
        { id: "margrethe",  name: "Dronning Margrethe",   value: "Født 1940", wiki: "Margrethe_II" },
        { id: "mads",       name: "Mads Mikkelsen",       value: "Født 1965", wiki: "Mads_Mikkelsen" }
      ]
    },
    {
      id: "film",
      category: "Film & TV",
      emoji: "🎬",
      question: "Ranger filmene efter hvor meget de har tjent i biografen (globalt)",
      order: "Mest indtjening øverst",
      source: "Samlet billetsalg verden over",
      items: [
        { id: "avatar",   name: "Avatar (2009)",          value: "ca. 2,9 mia. $", wiki: "Avatar_(2009_film)" },
        { id: "titanic",  name: "Titanic (1997)",         value: "ca. 2,3 mia. $", wiki: "Titanic_(1997_film)" },
        { id: "jurassic", name: "Jurassic World (2015)",  value: "ca. 1,7 mia. $", wiki: "Jurassic_World" },
        { id: "barbie",   name: "Barbie (2023)",          value: "ca. 1,45 mia. $", wiki: "Barbie_(film)" },
        { id: "darkknight", name: "The Dark Knight (2008)", value: "ca. 1,0 mia. $", wiki: "The_Dark_Knight" },
        { id: "forrest",  name: "Forrest Gump (1994)",    value: "ca. 0,68 mia. $", wiki: "Forrest_Gump" }
      ]
    },
    {
      id: "musik",
      category: "Musik",
      emoji: "🎵",
      question: "Ranger sangene efter hvornår de udkom",
      order: "Ældst øverst",
      source: "Udgivelsesår",
      items: [
        { id: "yesterday", name: "Yesterday – The Beatles",          value: "1965", wiki: "The_Beatles" },
        { id: "bohemian",  name: "Bohemian Rhapsody – Queen",        value: "1975", wiki: "Queen_(band)" },
        { id: "billie",    name: "Billie Jean – Michael Jackson",    value: "1983", wiki: "Michael_Jackson" },
        { id: "barbiegirl", name: "Barbie Girl – Aqua",              value: "1997", wiki: "Aqua_(band)" },
        { id: "crazy",     name: "Crazy in Love – Beyoncé",          value: "2003", wiki: "Beyoncé" },
        { id: "sevenyears", name: "7 Years – Lukas Graham",          value: "2015", wiki: "Lukas_Graham" }
      ]
    },
    {
      id: "mad",
      category: "Mad & drikke",
      emoji: "🍽️",
      question: "Ranger fødevarerne efter kalorier pr. 100 gram",
      order: "Flest kalorier øverst",
      source: "kcal pr. 100 g (USDA)",
      items: [
        { id: "olive",   name: "Olivenolie",   value: "884 kcal", wiki: "Olive_oil" },
        { id: "butter",  name: "Smør",         value: "717 kcal", wiki: "Butter" },
        { id: "almonds", name: "Mandler",      value: "579 kcal", wiki: "Almond" },
        { id: "fries",   name: "Pommes frites", value: "312 kcal", wiki: "French_fries" },
        { id: "avocado", name: "Avocado",      value: "160 kcal", wiki: "Avocado" },
        { id: "banana",  name: "Banan",        value: "89 kcal",  wiki: "Banana" }
      ]
    },
    {
      id: "sport",
      category: "Sport",
      emoji: "🏅",
      question: "Ranger atleterne efter antal olympiske medaljer i alt",
      order: "Flest medaljer øverst",
      source: "Alle OL-medaljer (guld, sølv og bronze)",
      items: [
        { id: "phelps",   name: "Michael Phelps (svømning)",    value: "28 medaljer", wiki: "Michael_Phelps" },
        { id: "latynina", name: "Larisa Latynina (gymnastik)",  value: "18 medaljer", wiki: "Larisa_Latynina" },
        { id: "bjorgen",  name: "Marit Bjørgen (langrend)",     value: "15 medaljer", wiki: "Marit_Bjørgen" },
        { id: "lewis",    name: "Carl Lewis (atletik)",         value: "10 medaljer", wiki: "Carl_Lewis" },
        { id: "bolt",     name: "Usain Bolt (atletik)",         value: "8 medaljer",  wiki: "Usain_Bolt" },
        { id: "axelsen",  name: "Viktor Axelsen (badminton)",   value: "3 medaljer",  wiki: "Viktor_Axelsen" }
      ]
    },
    {
      id: "virksomheder",
      category: "Danske virksomheder",
      emoji: "🏢",
      question: "Ranger virksomhederne efter omsætning",
      order: "Størst omsætning øverst",
      source: "Årsregnskab 2024, omregnet til kr.",
      items: [
        { id: "maersk",  name: "A.P. Møller-Mærsk", value: "ca. 385 mia. kr.", wiki: "Maersk" },
        { id: "novo",    name: "Novo Nordisk",      value: "ca. 290 mia. kr.", wiki: "Novo_Nordisk" },
        { id: "dsv",     name: "DSV",               value: "ca. 167 mia. kr.", wiki: "Semi-trailer_truck" },
        { id: "arla",    name: "Arla Foods",        value: "ca. 103 mia. kr.", wiki: "Arla_Foods" },
        { id: "lego",    name: "LEGO",              value: "ca. 74 mia. kr.",  wiki: "Lego" },
        { id: "pandora", name: "Pandora",           value: "ca. 32 mia. kr.",  wiki: "Pandora_(jewelry)" }
      ]
    },
    {
      id: "historie",
      category: "Danmarkshistorie",
      emoji: "👑",
      question: "Ranger begivenhederne efter hvornår de skete",
      order: "Ældst øverst",
      source: "Årstal",
      items: [
        { id: "jelling",     name: "Harald Blåtand rejser den store Jellingsten", value: "ca. 965",  wiki: "Jelling_stones" },
        { id: "kalmar",      name: "Kalmarunionen dannes",                          value: "1397",     wiki: "Margaret_I_of_Denmark" },
        { id: "reformation", name: "Reformationen i Danmark",                       value: "1536",     wiki: "Christian_III_of_Denmark" },
        { id: "grundlov",    name: "Danmarks første grundlov",                      value: "1849",     wiki: "Constitution_of_Denmark" },
        { id: "genforening", name: "Genforeningen med Sønderjylland",               value: "1920",     wiki: "Christian_X" },
        { id: "ef",          name: "Danmark træder ind i EF",                       value: "1973",     wiki: "Jens_Otto_Krag" }
      ]
    }
  ]
});

// ---------------------------------------------------------------------------
// QUIZ 2
// ---------------------------------------------------------------------------
window.QUIZZES.push({
  id: "quiz2",
  title: "Quiz 2",
  note: "Bjerge, dyr, rummet, Eurovision, chili …",
  categories: [
    {
      id: "bjerge",
      category: "Bjerge",
      emoji: "🏔️",
      question: "Ranger bjergene efter højde",
      order: "Højest øverst",
      source: "Højde over havet",
      items: [
        { id: "everest",      name: "Mount Everest (Asien)",      value: "8.849 m", wiki: "Mount_Everest" },
        { id: "aconcagua",    name: "Aconcagua (Sydamerika)",     value: "6.961 m", wiki: "Aconcagua" },
        { id: "kilimanjaro",  name: "Kilimanjaro (Afrika)",       value: "5.895 m", wiki: "Mount_Kilimanjaro" },
        { id: "montblanc",    name: "Mont Blanc (Alperne)",       value: "4.806 m", wiki: "Mont_Blanc" },
        { id: "matterhorn",   name: "Matterhorn (Alperne)",       value: "4.478 m", wiki: "Matterhorn" },
        { id: "galdhopiggen", name: "Galdhøpiggen (Norge)",       value: "2.469 m", wiki: "Galdhøpiggen" }
      ]
    },
    {
      id: "dyr",
      category: "Dyr",
      emoji: "🐘",
      question: "Ranger dyrene efter vægt",
      order: "Tungest øverst",
      source: "Typisk vægt for et voksent dyr",
      items: [
        { id: "bluewhale", name: "Blåhval",            value: "ca. 150.000 kg", wiki: "Blue_whale" },
        { id: "elephant",  name: "Afrikansk elefant",  value: "ca. 6.000 kg",   wiki: "African_bush_elephant" },
        { id: "giraffe",   name: "Giraf",              value: "ca. 1.200 kg",   wiki: "Giraffe" },
        { id: "polarbear", name: "Isbjørn",            value: "ca. 450 kg",     wiki: "Polar_bear" },
        { id: "gorilla",   name: "Gorilla",            value: "ca. 160 kg",     wiki: "Gorilla" },
        { id: "penguin",   name: "Kejserpingvin",      value: "ca. 30 kg",      wiki: "Emperor_penguin" }
      ]
    },
    {
      id: "rummet",
      category: "Rummet",
      emoji: "🪐",
      question: "Ranger himmellegemerne efter størrelse (diameter)",
      order: "Størst øverst",
      source: "Diameter ved ækvator",
      items: [
        { id: "jupiter", name: "Jupiter", value: "139.820 km", wiki: "file:Jupiter_and_its_shrunken_Great_Red_Spot.jpg" },
        { id: "uranus",  name: "Uranus",  value: "50.724 km",  wiki: "file:Uranus_as_seen_by_NASA's_Voyager_2_(remastered)_-_JPEG_converted.jpg" },
        { id: "earth",   name: "Jorden",  value: "12.742 km",  wiki: "Earth" },
        { id: "venus",   name: "Venus",   value: "12.104 km",  wiki: "file:Venus-real_color.jpg" },
        { id: "mars",    name: "Mars",    value: "6.779 km",   wiki: "Mars" },
        { id: "moon",    name: "Månen",   value: "3.474 km",   wiki: "Moon" }
      ]
    },
    {
      id: "brands",
      category: "Danske brands",
      emoji: "🏭",
      question: "Ranger virksomhederne efter hvornår de blev grundlagt",
      order: "Ældst øverst",
      source: "Stiftelsesår",
      items: [
        { id: "carlsberg", name: "Carlsberg",          value: "1847", wiki: "Carlsberg_Group" },
        { id: "tuborg",    name: "Tuborg",             value: "1873", wiki: "Tuborg" },
        { id: "maersk",    name: "A.P. Møller-Mærsk",  value: "1904", wiki: "Maersk" },
        { id: "bo",        name: "Bang & Olufsen",     value: "1925", wiki: "Bang_&_Olufsen" },
        { id: "lego",      name: "LEGO",               value: "1932", wiki: "Lego" },
        { id: "pandora",   name: "Pandora",            value: "1982", wiki: "Pandora_(jewelry)" }
      ]
    },
    {
      id: "spilletid",
      category: "Film",
      emoji: "🎬",
      question: "Ranger filmene efter spilletid",
      order: "Længst øverst",
      source: "Biografversionens længde",
      items: [
        { id: "lotr",      name: "Ringenes Herre: Kongen vender tilbage", value: "201 min", wiki: "The_Lord_of_the_Rings:_The_Return_of_the_King" },
        { id: "titanic",   name: "Titanic",              value: "195 min", wiki: "Titanic_(1997_film)" },
        { id: "endgame",   name: "Avengers: Endgame",    value: "181 min", wiki: "Avengers:_Endgame" },
        { id: "godfather", name: "Gudfaderen",           value: "175 min", wiki: "The_Godfather" },
        { id: "frozen",    name: "Frost",                value: "102 min", wiki: "Frozen_(2013_film)" },
        { id: "lionking",  name: "Løvernes Konge (1994)", value: "88 min", wiki: "The_Lion_King" }
      ]
    },
    {
      id: "eurovision",
      category: "Eurovision",
      emoji: "🎤",
      question: "Ranger vindersangene efter hvornår de vandt",
      order: "Ældst øverst",
      source: "Vinderår i Eurovision Song Contest",
      items: [
        { id: "dansevise",  name: "Dansevise – Grethe & Jørgen Ingmann",           value: "1963", wiki: "Grethe_and_Jørgen_Ingmann" },
        { id: "waterloo",   name: "Waterloo – ABBA",                               value: "1974", wiki: "file:ABBA_-_TopPop_1974_5.png" },
        { id: "celine",     name: "Ne partez pas sans moi – Céline Dion",          value: "1988", wiki: "Celine_Dion" },
        { id: "olsen",      name: "Fly on the Wings of Love – Olsen Brothers",     value: "2000", wiki: "Olsen_Brothers" },
        { id: "emmelie",    name: "Only Teardrops – Emmelie de Forest",            value: "2013", wiki: "Emmelie_de_Forest" },
        { id: "maneskin",   name: "Zitti e buoni – Måneskin",                      value: "2021", wiki: "Måneskin" }
      ]
    },
    {
      id: "chili",
      category: "Mad & drikke",
      emoji: "🌶️",
      question: "Ranger chilierne efter styrke",
      order: "Stærkest øverst",
      source: "Scoville-skalaen (SHU)",
      items: [
        { id: "reaper",   name: "Carolina Reaper", value: "op til 2,2 mio. SHU",   wiki: "Carolina_Reaper" },
        { id: "habanero", name: "Habanero",        value: "100.000–350.000 SHU",   wiki: "Habanero" },
        { id: "cayenne",  name: "Cayenne",         value: "30.000–50.000 SHU",     wiki: "Cayenne_pepper" },
        { id: "jalapeno", name: "Jalapeño",        value: "2.500–8.000 SHU",       wiki: "Jalapeño" },
        { id: "poblano",  name: "Poblano",         value: "1.000–1.500 SHU",       wiki: "Poblano" },
        { id: "bellpepper", name: "Peberfrugt",    value: "0 SHU",                 wiki: "Bell_pepper" }
      ]
    },
    {
      id: "tennis",
      category: "Sport",
      emoji: "🎾",
      question: "Ranger tennisspillerne efter antal Grand Slam-titler i single",
      order: "Flest titler øverst",
      source: "Grand Slam-titler i herresingle (karrieren er slut)",
      items: [
        { id: "nadal",   name: "Rafael Nadal",    value: "22 titler", wiki: "Rafael_Nadal" },
        { id: "federer", name: "Roger Federer",   value: "20 titler", wiki: "Roger_Federer" },
        { id: "sampras", name: "Pete Sampras",    value: "14 titler", wiki: "Pete_Sampras" },
        { id: "borg",    name: "Björn Borg",      value: "11 titler", wiki: "Björn_Borg" },
        { id: "agassi",  name: "Andre Agassi",    value: "8 titler",  wiki: "Andre_Agassi" },
        { id: "murray",  name: "Andy Murray",     value: "3 titler",  wiki: "Andy_Murray" }
      ]
    },
    {
      id: "oer",
      category: "Danmark",
      emoji: "🏝️",
      question: "Ranger de danske øer efter areal",
      order: "Størst øverst",
      source: "Øens areal",
      items: [
        { id: "sjaelland", name: "Sjælland",  value: "ca. 7.031 km²", wiki: "Zealand" },
        { id: "fyn",       name: "Fyn",       value: "ca. 2.985 km²", wiki: "Egeskov_Castle" },
        { id: "lolland",   name: "Lolland",   value: "ca. 1.243 km²", wiki: "Lolland" },
        { id: "bornholm",  name: "Bornholm",  value: "ca. 588 km²",   wiki: "Bornholm" },
        { id: "als",       name: "Als",       value: "ca. 321 km²",   wiki: "Als_(island)" },
        { id: "samso",     name: "Samsø",     value: "ca. 114 km²",   wiki: "Samsø" }
      ]
    },
    {
      id: "opfindelser",
      category: "Opfindelser",
      emoji: "💡",
      question: "Ranger begivenhederne efter hvornår de skete",
      order: "Ældst øverst",
      source: "Årstal",
      items: [
        { id: "gutenberg", name: "Gutenbergs trykpresse",                value: "ca. 1450", wiki: "Printing_press" },
        { id: "telephone", name: "Telefonen opfindes",                   value: "1876",     wiki: "Alexander_Graham_Bell" },
        { id: "wright",    name: "Første motorflyvning (brødrene Wright)", value: "1903",   wiki: "file:First_flight2.jpg" },
        { id: "apollo",    name: "Første menneske på Månen",             value: "1969",     wiki: "Apollo_11" },
        { id: "www",       name: "World Wide Web opfindes",              value: "1989",     wiki: "Tim_Berners-Lee" },
        { id: "iphone",    name: "Den første iPhone",                    value: "2007",     wiki: "IPhone_(1st_generation)" }
      ]
    }
  ]
});

// ---------------------------------------------------------------------------
// QUIZ 3
// ---------------------------------------------------------------------------
window.QUIZZES.push({
  id: "quiz3",
  title: "Quiz 3",
  note: "Floder, fart, TV-serier, bands, kroppen …",
  categories: [
    {
      id: "floder",
      category: "Floder",
      emoji: "🌊",
      question: "Ranger floderne efter længde",
      order: "Længst øverst",
      source: "Længde fra kilde til udløb",
      items: [
        { id: "nile",    name: "Nilen (Afrika)",       value: "ca. 6.650 km", wiki: "Nile" },
        { id: "yangtze", name: "Yangtze (Kina)",       value: "ca. 6.300 km", wiki: "Yangtze" },
        { id: "volga",   name: "Volga (Rusland)",      value: "ca. 3.530 km", wiki: "Volga" },
        { id: "danube",  name: "Donau (Europa)",       value: "ca. 2.850 km", wiki: "Danube" },
        { id: "rhine",   name: "Rhinen (Europa)",      value: "ca. 1.230 km", wiki: "Rhine" },
        { id: "thames",  name: "Themsen (England)",    value: "ca. 346 km",   wiki: "River_Thames" }
      ]
    },
    {
      id: "levealder",
      category: "Dyr",
      emoji: "🐢",
      question: "Ranger dyrene efter hvor længe de kan leve",
      order: "Længst levetid øverst",
      source: "Typisk høj levealder for arten",
      items: [
        { id: "greenlandshark", name: "Grønlandshaj",              value: "op til ca. 400 år", wiki: "Greenland_shark" },
        { id: "tortoise",       name: "Galápagos-kæmpeskildpadde", value: "over 100 år",       wiki: "Galápagos_tortoise" },
        { id: "elephant2",      name: "Elefant",                   value: "60–70 år",          wiki: "Elephant" },
        { id: "horse",          name: "Hest",                      value: "25–30 år",          wiki: "Horse" },
        { id: "cat",            name: "Kat",                       value: "12–18 år",          wiki: "Cat" },
        { id: "hamster",        name: "Hamster",                   value: "2–3 år",            wiki: "Golden_hamster" }
      ]
    },
    {
      id: "fart",
      category: "Fart",
      emoji: "🚀",
      question: "Ranger dem efter tophastighed",
      order: "Hurtigst øverst",
      source: "Tophastighed i km/t",
      items: [
        { id: "concorde", name: "Concorde (passagerfly)",       value: "ca. 2.180 km/t", wiki: "Concorde" },
        { id: "tgv",      name: "TGV (fransk tog, rekordtur)",  value: "574,8 km/t",     wiki: "TGV" },
        { id: "f1",       name: "Formel 1-bil",                 value: "ca. 370 km/t",   wiki: "Formula_One_car" },
        { id: "cheetah",  name: "Gepard",                       value: "ca. 110 km/t",   wiki: "Cheetah" },
        { id: "bolt",     name: "Usain Bolt (løb)",             value: "ca. 44,7 km/t",  wiki: "Usain_Bolt" },
        { id: "snail",    name: "Havesnegl",                    value: "ca. 0,05 km/t",  wiki: "Cornu_aspersum" }
      ]
    },
    {
      id: "byer",
      category: "Danske byer",
      emoji: "🏙️",
      question: "Ranger byerne efter indbyggertal",
      order: "Flest indbyggere øverst",
      source: "Indbyggere i byområdet (Danmarks Statistik, afrundet)",
      items: [
        { id: "cph",     name: "København", value: "ca. 1,4 mio.", wiki: "Copenhagen" },
        { id: "odense",  name: "Odense",    value: "ca. 182.000",  wiki: "Odense" },
        { id: "esbjerg", name: "Esbjerg",   value: "ca. 72.000",   wiki: "Esbjerg" },
        { id: "vejle",   name: "Vejle",     value: "ca. 61.000",   wiki: "Vejle" },
        { id: "viborg",  name: "Viborg",    value: "ca. 41.000",   wiki: "Viborg,_Denmark" },
        { id: "skagen",  name: "Skagen",    value: "ca. 7.700",    wiki: "Skagen" }
      ]
    },
    {
      id: "tvserier",
      category: "Danske TV-serier",
      emoji: "📺",
      question: "Ranger serierne efter hvornår de havde premiere",
      order: "Ældst øverst",
      source: "Premiereår",
      items: [
        { id: "matador",     name: "Matador",      value: "1978", wiki: "Matador_(Danish_TV_series)" },
        { id: "riget",       name: "Riget",        value: "1994", wiki: "Rigshospitalet" },
        { id: "taxa",        name: "Taxa",         value: "1997", wiki: "Taxicab" },
        { id: "rejseholdet", name: "Rejseholdet",  value: "2000", wiki: "Mads_Mikkelsen" },
        { id: "forbrydelsen", name: "Forbrydelsen", value: "2007", wiki: "The_Killing_(Danish_TV_series)" },
        { id: "borgen",      name: "Borgen",       value: "2010", wiki: "Borgen_(TV_series)" }
      ]
    },
    {
      id: "bands",
      category: "Musik",
      emoji: "🎸",
      question: "Ranger bandsene efter hvornår de blev dannet",
      order: "Ældst øverst",
      source: "Året bandet blev dannet",
      items: [
        { id: "stones",    name: "The Rolling Stones", value: "1962", wiki: "The_Rolling_Stones" },
        { id: "queen",     name: "Queen",              value: "1970", wiki: "Queen_(band)" },
        { id: "abba",      name: "ABBA",               value: "1972", wiki: "file:ABBA_-_TopPop_1974_5.png" },
        { id: "u2",        name: "U2",                 value: "1976", wiki: "U2" },
        { id: "metallica", name: "Metallica",          value: "1981", wiki: "Metallica" },
        { id: "coldplay",  name: "Coldplay",           value: "1997", wiki: "Coldplay" }
      ]
    },
    {
      id: "vand",
      category: "Mad & drikke",
      emoji: "🍉",
      question: "Ranger fødevarerne efter hvor meget vand de indeholder",
      order: "Mest vand øverst",
      source: "Vandindhold i procent (USDA)",
      items: [
        { id: "cucumber",   name: "Agurk",       value: "ca. 95 %", wiki: "Cucumber" },
        { id: "watermelon", name: "Vandmelon",   value: "ca. 91 %", wiki: "Watermelon" },
        { id: "apple",      name: "Æble",        value: "ca. 86 %", wiki: "Apple" },
        { id: "banana",     name: "Banan",       value: "ca. 75 %", wiki: "Banana" },
        { id: "whitebread", name: "Franskbrød",  value: "ca. 36 %", wiki: "White_bread" },
        { id: "butter",     name: "Smør",        value: "ca. 16 %", wiki: "Butter" }
      ]
    },
    {
      id: "distancer",
      category: "Sport",
      emoji: "🏃",
      question: "Ranger løbene efter distance",
      order: "Længst øverst",
      source: "Samlet distance",
      items: [
        { id: "tdf",      name: "Tour de France (hele løbet)",        value: "ca. 3.400 km", wiki: "Tour_de_France" },
        { id: "ironman",  name: "Ironman (svøm + cykel + løb)",       value: "226 km",       wiki: "Ironman_Triathlon" },
        { id: "marathon", name: "Maraton",                            value: "42,2 km",      wiki: "Marathon" },
        { id: "channel",  name: "Svømme over Den Engelske Kanal",     value: "ca. 34 km",    wiki: "English_Channel" },
        { id: "halfmara", name: "Halvmaraton",                        value: "21,1 km",      wiki: "Half_marathon" },
        { id: "10000m",   name: "10.000 m på stadion",                value: "10 km",        wiki: "10,000_metres" }
      ]
    },
    {
      id: "bygget",
      category: "Bygninger",
      emoji: "🏛️",
      question: "Ranger bygningerne efter hvornår de stod færdige",
      order: "Ældst øverst",
      source: "Årstal for færdiggørelse",
      items: [
        { id: "cheops",     name: "Keops-pyramiden (Egypten)",   value: "ca. 2560 f.Kr.", wiki: "Great_Pyramid_of_Giza" },
        { id: "colosseum",  name: "Colosseum (Rom)",             value: "80 e.Kr.",       wiki: "Colosseum" },
        { id: "hagia",      name: "Hagia Sophia (Istanbul)",     value: "537",            wiki: "Hagia_Sophia" },
        { id: "rundetaarn", name: "Rundetårn (København)",       value: "1642",           wiki: "Rundetårn" },
        { id: "eiffel",     name: "Eiffeltårnet (Paris)",        value: "1889",           wiki: "Eiffel_Tower" },
        { id: "sydneyopera", name: "Operahuset i Sydney",        value: "1973",           wiki: "Sydney_Opera_House" }
      ]
    },
    {
      id: "kroppen",
      category: "Kroppen",
      emoji: "🫀",
      question: "Ranger organerne efter vægt hos en voksen",
      order: "Tungest øverst",
      source: "Typisk vægt hos en voksen",
      items: [
        { id: "skin",    name: "Huden (det største organ)", value: "ca. 4 kg",    wiki: "Human_skin" },
        { id: "liver",   name: "Leveren",                   value: "ca. 1,5 kg",  wiki: "Liver" },
        { id: "brain",   name: "Hjernen",                   value: "ca. 1,35 kg", wiki: "Human_brain" },
        { id: "heart",   name: "Hjertet",                   value: "ca. 300 g",   wiki: "Heart" },
        { id: "kidney",  name: "En nyre",                   value: "ca. 150 g",   wiki: "file:Blausen_0592_KidneyAnatomy_01.png" },
        { id: "thyroid", name: "Skjoldbruskkirtlen",        value: "ca. 20 g",    wiki: "Thyroid" }
      ]
    }
  ]
});

// ---------------------------------------------------------------------------
// QUIZ 4 – Nytårsquizzen (nytårsaften 2026). Tal tjekket 28. dec. 2026.
// ---------------------------------------------------------------------------
window.QUIZZES.push({
  id: "quiz4",
  title: "Quiz 4",
  note: "Nytårsquizzen: øl, fodbold, kvinder, penge, politik …",
  categories: [
    {
      id: "oel",
      category: "Øl",
      emoji: "🍺",
      question: "Ranger øllene efter alkoholprocent",
      order: "Stærkest øverst",
      source: "Alkohol i procent (vol.)",
      items: [
        { id: "cb-elephant", name: "Carlsberg Elephant", value: "7,2 %", wiki: "Carlsberg_Brewery" },
        { id: "julebryg",  name: "Tuborg Julebryg",     value: "5,6 %", wiki: "Tuborg" },
        { id: "heineken",  name: "Heineken",            value: "5,0 %", wiki: "Heineken_Pilsener" },
        { id: "corona",    name: "Corona Extra",        value: "4,5 %", wiki: "Corona_(beer)" },
        { id: "guinness",  name: "Guinness",            value: "4,2 %", wiki: "Guinness" },
        { id: "nordic",    name: "Carlsberg Nordic (alkoholfri)", value: "0,5 %", wiki: "Non-alcoholic_beer" }
      ]
    },
    {
      id: "transfers",
      category: "Rekordhandler",
      emoji: "⚽",
      question: "Ranger skiftene efter transfersum",
      order: "Dyrest øverst",
      source: "Transfersum i euro (Transfermarkt)",
      items: [
        { id: "neymar",   name: "Neymar (Barcelona → PSG, 2017)",          value: "222 mio. €",   wiki: "Neymar" },
        { id: "mbappe",   name: "Mbappé (Monaco → PSG, 2018)",             value: "180 mio. €",   wiki: "Kylian_Mbappé" },
        { id: "grealish", name: "Grealish (Aston Villa → Man City, 2021)", value: "117,5 mio. €", wiki: "Jack_Grealish" },
        { id: "hojlund",  name: "Højlund (Atalanta → Man United, 2023)",   value: "ca. 74 mio. €", wiki: "Rasmus_Højlund" },
        { id: "haaland",  name: "Haaland (Dortmund → Man City, 2022)",     value: "60 mio. €",    wiki: "Erling_Haaland" },
        { id: "eriksen",  name: "Eriksen (Ajax → Tottenham, 2013)",        value: "ca. 13,5 mio. €", wiki: "Christian_Eriksen" }
      ]
    },
    {
      id: "instagram",
      category: "Kvinder på Instagram",
      emoji: "💃",
      question: "Ranger kvinderne efter antal følgere på Instagram",
      order: "Flest følgere øverst",
      source: "Instagram-følgere, december 2026 (ca.)",
      items: [
        { id: "selena",    name: "Selena Gomez",       value: "ca. 400 mio.", wiki: "Selena_Gomez" },
        { id: "taylor",    name: "Taylor Swift",       value: "ca. 270 mio.", wiki: "Taylor_Swift" },
        { id: "dualipa",   name: "Dua Lipa",           value: "ca. 89 mio.",  wiki: "Dua_Lipa" },
        { id: "skriver",   name: "Josephine Skriver",  value: "ca. 8 mio.",   wiki: "Josephine_Skriver" },
        { id: "wozniacki", name: "Caroline Wozniacki", value: "ca. 1,3 mio.", wiki: "Caroline_Wozniacki" },
        { id: "nikita",    name: "Nikita Klæstrup",    value: "ca. 145.000",  wiki: "Nikita_Klæstrup" }
      ]
    },
    {
      id: "rigeste",
      category: "De rigeste",
      emoji: "💰",
      question: "Ranger personerne efter formue",
      order: "Rigest øverst",
      source: "Formue i dollar (Forbes, december 2026, ca.)",
      items: [
        { id: "musk",       name: "Elon Musk (Tesla, SpaceX)",            value: "ca. 970 mia. $", wiki: "Elon_Musk" },
        { id: "zuckerberg", name: "Mark Zuckerberg (Facebook)",           value: "ca. 250 mia. $", wiki: "Mark_Zuckerberg" },
        { id: "gates",      name: "Bill Gates (Microsoft)",               value: "ca. 118 mia. $", wiki: "Bill_Gates" },
        { id: "povlsen",    name: "Anders Holch Povlsen (Bestseller)",    value: "ca. 17 mia. $",  wiki: "Bestseller_(company)" },
        { id: "kirk",       name: "Kjeld Kirk Kristiansen (LEGO)",        value: "ca. 7 mia. $",   wiki: "Kjeld_Kirk_Kristiansen" },
        { id: "kimk",       name: "Kim Kardashian (Skims)",               value: "ca. 1,7 mia. $", wiki: "Kim_Kardashian" }
      ]
    },
    {
      id: "folketinget",
      category: "Folketinget",
      emoji: "🏛️",
      question: "Ranger partierne efter mandater ved valget i 2022",
      order: "Flest mandater øverst",
      source: "Mandater ved folketingsvalget 1. november 2022 (billedet viser partiets formand)",
      items: [
        { id: "p-s",  name: "Socialdemokratiet",        value: "50 mandater", wiki: "Mette_Frederiksen" },
        { id: "p-v",  name: "Venstre",                  value: "23 mandater", wiki: "Troels_Lund_Poulsen" },
        { id: "p-sf", name: "SF",                       value: "15 mandater", wiki: "Pia_Olsen_Dyhr" },
        { id: "p-k",  name: "Det Konservative Folkeparti", value: "10 mandater", wiki: "Mona_Juul_(politician)" },
        { id: "p-rv", name: "Radikale Venstre",         value: "7 mandater",  wiki: "Martin_Lidegaard" },
        { id: "p-df", name: "Dansk Folkeparti",         value: "5 mandater",  wiki: "Morten_Messerschmidt" }
      ]
    },
    {
      id: "landsholdet",
      category: "Landsholdet",
      emoji: "🇩🇰",
      question: "Ranger spillerne efter antal mål for Danmark",
      order: "Flest mål øverst",
      source: "Landskampsmål for herrelandsholdet (Eriksen pr. juni 2026)",
      items: [
        { id: "tomasson",   name: "Jon Dahl Tomasson",  value: "52 mål", wiki: "Jon_Dahl_Tomasson" },
        { id: "eriksen",    name: "Christian Eriksen",  value: "46 mål", wiki: "Christian_Eriksen" },
        { id: "mlaudrup",   name: "Michael Laudrup",    value: "37 mål", wiki: "Michael_Laudrup" },
        { id: "bendtner",   name: "Nicklas Bendtner",   value: "30 mål", wiki: "Nicklas_Bendtner" },
        { id: "ebbesand",   name: "Ebbe Sand",          value: "22 mål", wiki: "Ebbe_Sand" },
        { id: "schmeichel", name: "Peter Schmeichel",   value: "1 mål",  wiki: "Peter_Schmeichel" }
      ]
    },
    {
      id: "ledere",
      category: "Verdensledere",
      emoji: "🌍",
      question: "Ranger lederne efter alder, da de kom til magten",
      order: "Ældst øverst",
      source: "Alder ved tiltrædelse",
      items: [
        { id: "trump",   name: "Donald Trump (1. gang, 2017)", value: "70 år", wiki: "Donald_Trump" },
        { id: "merkel",  name: "Angela Merkel",                value: "51 år", wiki: "Angela_Merkel" },
        { id: "obama",   name: "Barack Obama",                 value: "47 år", wiki: "Barack_Obama" },
        { id: "kennedy", name: "John F. Kennedy",              value: "43 år", wiki: "John_F._Kennedy" },
        { id: "mette",   name: "Mette Frederiksen",            value: "41 år", wiki: "Mette_Frederiksen" },
        { id: "macron",  name: "Emmanuel Macron",              value: "39 år", wiki: "Emmanuel_Macron" }
      ]
    },
    {
      id: "loenninger",
      category: "Sportens lønninger",
      emoji: "🤑",
      question: "Ranger stjernerne efter indtjening på et år",
      order: "Tjener mest øverst",
      source: "Forbes 2026: indtjening maj 2025 – maj 2026, før skat",
      items: [
        { id: "ronaldo", name: "Cristiano Ronaldo", value: "300 mio. $",   wiki: "Cristiano_Ronaldo" },
        { id: "messi",   name: "Lionel Messi",      value: "140 mio. $",   wiki: "Lionel_Messi" },
        { id: "lebron",  name: "LeBron James",      value: "137,8 mio. $", wiki: "LeBron_James" },
        { id: "curry",   name: "Stephen Curry",     value: "124,7 mio. $", wiki: "Stephen_Curry" },
        { id: "mbappe",  name: "Kylian Mbappé",     value: "95 mio. $",    wiki: "Kylian_Mbappé" },
        { id: "haaland", name: "Erling Haaland",    value: "80 mio. $",    wiki: "Erling_Haaland" }
      ]
    },
    {
      id: "cl",
      category: "Champions League",
      emoji: "🏆",
      question: "Ranger klubberne efter antal Champions League-titler",
      order: "Flest titler øverst",
      source: "Europacup/Champions League-titler (inkl. 2026)",
      items: [
        { id: "realmadrid", name: "Real Madrid",       value: "15 titler", wiki: "Santiago_Bernabéu_Stadium" },
        { id: "acmilan",    name: "AC Milan",          value: "7 titler",  wiki: "San_Siro" },
        { id: "barca",      name: "FC Barcelona",      value: "5 titler",  wiki: "Camp_Nou" },
        { id: "ajax",       name: "Ajax",              value: "4 titler",  wiki: "Johan_Cruyff_Arena" },
        { id: "manutd",     name: "Manchester United", value: "3 titler",  wiki: "Old_Trafford" },
        { id: "psg",        name: "Paris Saint-Germain", value: "2 titler (2025, 2026)", wiki: "Parc_des_Princes" }
      ]
    },
    {
      id: "nytaar",
      category: "Godt nytår!",
      emoji: "🎆",
      question: "Hvor rammer de midnat først nytårsaften?",
      order: "Først øverst",
      source: "Tidsforskel til Danmark nytårsaften",
      items: [
        { id: "auckland", name: "New Zealand (Auckland)", value: "12 timer før os", wiki: "Auckland" },
        { id: "sydney",   name: "Australien (Sydney)",    value: "10 timer før os", wiki: "Sydney_Opera_House" },
        { id: "tokyo",    name: "Japan (Tokyo)",          value: "8 timer før os",  wiki: "Tokyo" },
        { id: "bangkok",  name: "Thailand (Bangkok)",     value: "6 timer før os",  wiki: "Bangkok" },
        { id: "denmark",  name: "Danmark (København)",    value: "Kl. 00 – det er nu!", wiki: "Copenhagen_City_Hall" },
        { id: "newyork",  name: "USA (New York)",         value: "6 timer efter os", wiki: "Times_Square" }
      ]
    }
  ]
});
