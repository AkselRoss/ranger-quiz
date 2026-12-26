// Quizzens 10 kategorier.
// Hver kategori har 6 svar, skrevet i KORREKT rækkefølge (nr. 1 først).
// Spillet blander selv rækkefølgen, når kortene vises.
// "wiki" = engelsk Wikipedia-artikel, som billedet hentes fra (bruges kun af fetch_images.py).
// "img"  = billedfilen i mappen img/.

window.QUIZ = [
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
];
