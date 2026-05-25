(function () {
  "use strict";

  const canvas = document.getElementById("mapCanvas");
  const ctx = canvas.getContext("2d");
  const yearSlider = document.getElementById("yearSlider");
  const yearLabel = document.getElementById("yearLabel");
  const bookLabel = document.getElementById("bookLabel");
  const playButton = document.getElementById("playButton");
  const windowSelect = document.getElementById("windowSelect");
  const eventList = document.getElementById("eventList");
  const selectionDetail = document.getElementById("selectionDetail");
  const referenceList = document.getElementById("referenceList");
  const timelineRail = document.getElementById("timelineRail");
  const mapSelectionCard = document.getElementById("mapSelectionCard");
  const hoverHint = document.getElementById("hoverHint");
  const referenceDialog = document.getElementById("referenceDialog");
  const dialogTitle = document.getElementById("dialogTitle");
  const dialogBody = document.getElementById("dialogBody");
  const dialogClose = document.getElementById("dialogClose");
  const citiesToggle = document.getElementById("citiesToggle");
  const warsToggle = document.getElementById("warsToggle");
  const refsToggle = document.getElementById("refsToggle");

  const W = canvas.width;
  const H = canvas.height;

  let currentYear = -600;
  let isPlaying = false;
  let lastAdvance = 0;
  let selected = null;
  let hitTargets = [];
  let pendingHitTargets = [];
  let pointer = null;
  let lastHoverHint = hoverHint.textContent;

  const refs = {
    officialGeography: {
      ref: "Book of Mormon Geography",
      label: "Official geography position",
      topic: "No official real-world map",
      signal: "The Church takes no position on specific ancient American locations.",
      note: "This app therefore uses an internal textual layout: north/south, seas, rivers, borders, and city relationships found in the text.",
      url: "https://www.churchofjesuschrist.org/study/manual/gospel-topics/book-of-mormon-geography?lang=eng"
    },
    alma22: {
      ref: "Alma 22:27-34",
      label: "Geography backbone",
      topic: "Nephi, Zarahemla, Bountiful, Desolation, Sidon, narrow neck",
      signal: "Narrow wilderness, head of Sidon, Bountiful/Desolation line, and small neck.",
      note: "This is the primary passage used to lay out the map's relative geography.",
      url: "https://www.churchofjesuschrist.org/study/scriptures/bofm/alma/22?lang=eng&id=p27-p34#p27"
    },
    referenceGuide: {
      ref: "Book of Mormon Reference Guide",
      label: "Place reference index",
      topic: "Place names and compact scripture links",
      signal: "Index entries for Bountiful, Desolation, Land Northward, Narrow Neck, Sidon, Zarahemla, and more.",
      note: "Used as a check-list for the app's first curated reference set.",
      url: "https://www.churchofjesuschrist.org/study/scriptures/bofm/reference?lang=eng"
    },
    firstInheritance: {
      ref: "Alma 22:28",
      label: "First inheritance",
      topic: "Lamanite lands by the west sea",
      signal: "The place of their fathers' first inheritance appears near the western seashore.",
      note: "Placed on the southwest/west coast of the land southward.",
      url: "https://www.churchofjesuschrist.org/study/scriptures/bofm/alma/22?lang=eng&id=p28#p28"
    },
    nephiFounded: {
      ref: "2 Nephi 5:6-9",
      label: "Land of Nephi",
      topic: "Nephi separates and names his people's land",
      signal: "Nephi's group journeys in the wilderness and calls the place Nephi.",
      note: "Placed south of Zarahemla because later groups go down from Zarahemla and up toward Nephi.",
      url: "https://www.churchofjesuschrist.org/study/scriptures/bofm/2-ne/5?lang=eng&id=p6-p9#p6"
    },
    zarahemlaOmni: {
      ref: "Omni 1:12-19",
      label: "Mosiah finds Zarahemla",
      topic: "Mosiah's people discover the people of Zarahemla",
      signal: "Mosiah is led from Nephi to Zarahemla; their peoples unite.",
      note: "This is the narrative moment when Zarahemla becomes the main Nephite center.",
      url: "https://www.churchofjesuschrist.org/study/scriptures/bofm/omni/1?lang=eng&id=p12-p19#p12"
    },
    watersMormon: {
      ref: "Mosiah 18:7-8",
      label: "Waters of Mormon",
      topic: "Alma teaches and baptizes",
      signal: "The waters and forest of Mormon are a refuge near the land of Nephi.",
      note: "Placed south of Zarahemla and north of Nephi as part of Alma's flight route.",
      url: "https://www.churchofjesuschrist.org/study/scriptures/bofm/mosiah/18?lang=eng&id=p7-p8#p7"
    },
    almaFlight: {
      ref: "Mosiah 23-24",
      label: "Alma's migration",
      topic: "Helam, bondage, and escape to Zarahemla",
      signal: "Alma's people move from Mormon to Helam, then escape to Zarahemla.",
      note: "Shown as a northward refugee route into Zarahemla.",
      url: "https://www.churchofjesuschrist.org/study/scriptures/bofm/mosiah/23?lang=eng"
    },
    jershon: {
      ref: "Alma 27:22-23",
      label: "Land of Jershon",
      topic: "Anti-Nephi-Lehies receive a land of inheritance",
      signal: "Jershon is given to the people of Ammon for protection.",
      note: "Placed east of Zarahemla and near Antionum because later Zoramite conflict presses on Jershon.",
      url: "https://www.churchofjesuschrist.org/study/scriptures/bofm/alma/27?lang=eng&id=p22-p23#p22"
    },
    amliciteWar: {
      ref: "Alma 2-3",
      label: "Amlicite war",
      topic: "Hill Amnihu, valley Gideon, and River Sidon fighting",
      signal: "The battle moves through Amnihu, Gideon, and the Sidon river corridor.",
      note: "Animated near Zarahemla and the east side of the River Sidon.",
      url: "https://www.churchofjesuschrist.org/study/scriptures/bofm/alma/2?lang=eng"
    },
    ammonihah: {
      ref: "Alma 16:2-3",
      label: "Ammonihah destroyed",
      topic: "The city of Ammonihah is attacked",
      signal: "The city and people of Ammonihah are destroyed.",
      note: "Shown as a western Zarahemla-region city that becomes a ruin marker.",
      url: "https://www.churchofjesuschrist.org/study/scriptures/bofm/alma/16?lang=eng&id=p2-p3#p2"
    },
    fortification: {
      ref: "Alma 50:1-15",
      label: "Captain Moroni fortifies",
      topic: "Defensive cities and border lines",
      signal: "Moroni fortifies cities and strengthens the line between Nephite and Lamanite lands.",
      note: "The eastern and southern city chain appears and grows during this era.",
      url: "https://www.churchofjesuschrist.org/study/scriptures/bofm/alma/50?lang=eng&id=p1-p15#p1"
    },
    eastWar: {
      ref: "Alma 51-62",
      label: "War in the east cities",
      topic: "Mulek, Bountiful, Nephihah, Moroni, Lehi, Morianton",
      signal: "Armies take, defend, and recover cities along the east and north.",
      note: "Animated with opposing forces moving out of cities on the eastern front.",
      url: "https://www.churchofjesuschrist.org/study/scriptures/bofm/alma/51?lang=eng"
    },
    hagoth: {
      ref: "Alma 63:5-10",
      label: "Hagoth ships",
      topic: "Ships depart near Bountiful, Desolation, and the narrow neck",
      signal: "Ships launch into the west sea by the narrow neck.",
      note: "Shown at the west side of the narrow neck.",
      url: "https://www.churchofjesuschrist.org/study/scriptures/bofm/alma/63?lang=eng&id=p5-p10#p5"
    },
    northwardMigration: {
      ref: "Helaman 3:3-12",
      label: "Northward migration",
      topic: "Large migrations into the land northward",
      signal: "Many people travel to inherit the land northward.",
      note: "Shown by new northern settlements growing after the Alma period.",
      url: "https://www.churchofjesuschrist.org/study/scriptures/bofm/hel/3?lang=eng&id=p3-p12#p3"
    },
    samuel: {
      ref: "Helaman 13-16",
      label: "Samuel at Zarahemla",
      topic: "Prophecy on Zarahemla's walls",
      signal: "Samuel prophesies of signs of Christ's birth and death.",
      note: "Zarahemla is highlighted shortly before Christ's birth sign.",
      url: "https://www.churchofjesuschrist.org/study/scriptures/bofm/hel/13?lang=eng"
    },
    birthSign: {
      ref: "3 Nephi 1:8-21",
      label: "Sign of Christ's birth",
      topic: "Night without darkness",
      signal: "The promised sign is given and the people know Christ is born.",
      note: "Shown as a sky signal across the map.",
      url: "https://www.churchofjesuschrist.org/study/scriptures/bofm/3-ne/1?lang=eng&id=p8-p21#p8"
    },
    destruction: {
      ref: "3 Nephi 8-10",
      label: "Destruction and darkness",
      topic: "Cities burn, sink, or are covered before Christ appears",
      signal: "Zarahemla burns; Moroni sinks; other cities are destroyed.",
      note: "Shown with smoke, fissures, and ruin states in AD 34.",
      url: "https://www.churchofjesuschrist.org/study/scriptures/bofm/3-ne/8?lang=eng"
    },
    jesusBountiful: {
      ref: "3 Nephi 11:1-17",
      label: "Christ at Bountiful",
      topic: "Jesus appears at the temple in Bountiful",
      signal: "The multitude gathers at the temple in Bountiful when Christ appears.",
      note: "Bountiful becomes the central highlighted location in AD 34.",
      url: "https://www.churchofjesuschrist.org/study/scriptures/bofm/3-ne/11?lang=eng&id=p1-p17#p1"
    },
    peace: {
      ref: "4 Nephi 1:1-20",
      label: "Peace after Christ's ministry",
      topic: "A long period of unity and prosperity",
      signal: "There are no contentions for many years after the ministry of Christ.",
      note: "War animation quiets and settlements grow during this era.",
      url: "https://www.churchofjesuschrist.org/study/scriptures/bofm/4-ne/1?lang=eng&id=p1-p20#p1"
    },
    treaty: {
      ref: "Mormon 2:28-29",
      label: "Treaty line",
      topic: "Lamanites get the south; Nephites get the north",
      signal: "A treaty divides the land at a north/south boundary.",
      note: "Shown around the narrow neck and land northward transition.",
      url: "https://www.churchofjesuschrist.org/study/scriptures/bofm/morm/2?lang=eng&id=p28-p29#p28"
    },
    cumorah: {
      ref: "Mormon 6:2-15",
      label: "Cumorah",
      topic: "The final Nephite battle",
      signal: "Mormon gathers the people near Cumorah for the final battle.",
      note: "Shown as the final northern battlefield.",
      url: "https://www.churchofjesuschrist.org/study/scriptures/bofm/morm/6?lang=eng&id=p2-p15#p2"
    },
    ramah: {
      ref: "Ether 15:11",
      label: "Ramah and Cumorah",
      topic: "Jaredite final battle location related to Cumorah",
      signal: "Ramah is identified with the place later called Cumorah.",
      note: "The Jaredite layer is indicated as a memory under the northern final-war map.",
      url: "https://www.churchofjesuschrist.org/study/scriptures/bofm/ether/15?lang=eng&id=p11#p11"
    },
    moroniRecord: {
      ref: "Mormon 8:1-5; Moroni 10:1-2",
      label: "Moroni closes the record",
      topic: "Moroni survives and writes after the destruction",
      signal: "Moroni remains to finish the record after his people are destroyed.",
      note: "Shown after the final battle as the timeline fades from geography into record-keeping.",
      url: "https://www.churchofjesuschrist.org/study/scriptures/bofm/morm/8?lang=eng&id=p1-p5#p1"
    }
  };

  const bookPeriods = [
    { name: "1 Nephi", start: -600, end: -590 },
    { name: "2 Nephi-Jacob", start: -589, end: -421 },
    { name: "Omni-Words of Mormon", start: -420, end: -125 },
    { name: "Mosiah", start: -124, end: -91 },
    { name: "Alma", start: -90, end: -52 },
    { name: "Helaman", start: -51, end: 1 },
    { name: "3 Nephi", start: 2, end: 35 },
    { name: "4 Nephi", start: 36, end: 320 },
    { name: "Mormon-Moroni", start: 321, end: 421 }
  ];

  const landSouth = [
    [304, 178], [362, 171], [438, 176], [518, 170], [594, 174], [681, 178],
    [728, 216], [783, 252], [824, 294], [813, 363], [825, 432], [814, 518],
    [829, 610], [846, 760], [118, 760], [112, 680], [126, 616], [138, 560],
    [128, 498], [151, 438], [145, 376], [186, 314], [232, 274], [266, 220]
  ];
  const landNorth = [
    [268, 32], [336, 24], [414, 31], [492, 24], [574, 29], [662, 22],
    [742, 28], [796, 72], [835, 118], [792, 148], [708, 174], [642, 169],
    [620, 190], [548, 196], [468, 186], [388, 184], [320, 170], [274, 156],
    [244, 124], [198, 96], [226, 62]
  ];
  const westIsle = [[168, 248], [204, 256], [238, 280], [230, 328], [224, 376], [184, 388], [151, 397], [122, 360], [116, 318], [138, 282]];

  const regionLabels = [
    { id: "land-northward", name: "Land Northward", type: "land", detail: "The northern land associated with Desolation, migration, and final wars.", x: 515, y: 78, refs: ["alma22", "northwardMigration", "treaty", "cumorah"] },
    { id: "desolation", name: "Desolation", type: "land", detail: "Bordering Bountiful at the narrow neck; also tied to earlier destroyed peoples.", x: 540, y: 128, refs: ["alma22", "ramah"] },
    { id: "narrow-neck", name: "Narrow Neck", type: "border", detail: "A small neck between land northward and land southward, with a Bountiful/Desolation line.", x: 516, y: 190, refs: ["alma22", "hagoth", "treaty"] },
    { id: "bountiful-land", name: "Bountiful Land", type: "land", detail: "Northern defensive land south of Desolation; temple setting in 3 Nephi 11.", x: 438, y: 250, refs: ["alma22", "jesusBountiful"] },
    { id: "zarahemla-land", name: "Zarahemla Land", type: "land", detail: "Central Nephite heartland by the River Sidon.", x: 366, y: 374, refs: ["zarahemlaOmni", "amliciteWar", "samuel", "destruction"] },
    { id: "east-wilderness", name: "East Wilderness", type: "wilderness", detail: "Eastern border/coast zone where several fortified cities appear.", x: 732, y: 392, refs: ["alma22", "fortification", "eastWar"] },
    { id: "west-wilderness", name: "West Wilderness", type: "wilderness", detail: "Western wilderness and coast near first inheritance language.", x: 250, y: 430, refs: ["alma22", "firstInheritance"] },
    { id: "land-nephi", name: "Land of Nephi", type: "land", detail: "Southern land associated with Nephi, Lamanite kings, Zeniff's colony, and missionary journeys.", x: 505, y: 654, refs: ["nephiFounded", "zarahemlaOmni", "watersMormon"] },
    { id: "narrow-strip", name: "Narrow Strip of Wilderness", type: "border", detail: "The east-west wilderness divider between Nephi and Zarahemla described in Alma 22.", x: 490, y: 472, refs: ["alma22"] },
    { id: "river-sidon", name: "River Sidon", type: "river", detail: "The main named river; its head is near Manti in the southern border region.", x: 500, y: 390, refs: ["alma22", "amliciteWar"] }
  ];

  const mapFeatures = [
    {
      id: "west-sea",
      name: "West Sea",
      type: "sea",
      x: 82,
      y: 330,
      detail: "Western sea/coastline language appears in Alma 22 and in the first-inheritance and Hagoth passages.",
      refs: ["alma22", "firstInheritance", "hagoth"],
      hit: { shape: "box", x: 0, y: 218, w: 142, h: 370 }
    },
    {
      id: "east-sea",
      name: "East Sea",
      type: "sea",
      x: 992,
      y: 330,
      detail: "The east sea forms the other side of the internal geography, including the eastern wilderness and war-city corridor.",
      refs: ["alma22", "fortification", "eastWar"],
      hit: { shape: "box", x: 930, y: 210, w: 170, h: 390 }
    },
    {
      id: "river-sidon-line",
      name: "River Sidon",
      type: "river",
      x: 500,
      y: 390,
      detail: "The named river corridor runs from its head near the southern border/Manti region toward the Zarahemla-Bountiful heartland.",
      refs: ["alma22", "amliciteWar"],
      points: [[510, 467], [500, 426], [482, 394], [470, 360], [480, 318], [512, 278], [534, 232], [542, 194]],
      hitWidth: 24
    },
    {
      id: "narrow-strip-line",
      name: "Narrow Strip of Wilderness",
      type: "border",
      x: 490,
      y: 472,
      detail: "The east-west wilderness divider separates Nephi/Lamanite lands from the Zarahemla-centered Nephite lands.",
      refs: ["alma22"],
      points: [[200, 470], [330, 435], [516, 458], [760, 438]],
      hitWidth: 22
    },
    {
      id: "bountiful-desolation-line",
      name: "Bountiful-Desolation Line",
      type: "border",
      x: 516,
      y: 190,
      detail: "The narrow neck and the Bountiful/Desolation line mark the strategic passage between land southward and land northward.",
      refs: ["alma22", "hagoth", "treaty"],
      points: [[382, 188], [454, 208], [560, 206], [636, 188]],
      hitWidth: 24
    },
    {
      id: "treaty-line-feature",
      name: "Late Nephite-Lamanite Treaty Line",
      type: "border",
      x: 516,
      y: 198,
      detail: "Late in Mormon's record, the political division is shown around the same north/south transition zone.",
      refs: ["treaty"],
      starts: 350,
      points: [[382, 198], [456, 218], [560, 218], [640, 198]],
      hitWidth: 22
    }
  ];

  const cities = [
    { id: "first-inheritance", name: "First Inheritance", type: "settlement", faction: "lamanite", x: 250, y: 555, start: -589, peak: -520, end: 421, size: 10, desc: "West/south coastal ancestral landing zone in the internal map.", refs: ["firstInheritance"] },
    { id: "nephi", name: "Nephi / Lehi-Nephi", type: "city", faction: "lamanite", x: 514, y: 574, start: -570, peak: -190, end: 421, size: 18, desc: "Southern city/land of Nephi. It is Nephite in early settlement, then becomes the Lamanite royal center with later Nephite enclaves.", refs: ["nephiFounded", "zarahemlaOmni"] },
    { id: "shilom", name: "Shilom", type: "city", faction: "contested", x: 560, y: 552, start: -200, peak: -150, end: 421, size: 11, desc: "A city near Lehi-Nephi in the Zeniff/Noah/Limhi stories.", refs: ["zarahemlaOmni"] },
    { id: "mormon", name: "Waters of Mormon", type: "sacred", faction: "nephite", x: 432, y: 512, start: -148, peak: -145, end: 421, size: 10, desc: "Refuge setting for Alma's preaching and baptismal covenant.", refs: ["watersMormon", "almaFlight"] },
    { id: "helam", name: "Helam", type: "city", faction: "nephite", x: 424, y: 462, start: -145, peak: -135, end: 421, size: 10, desc: "Settlement of Alma's people before their escape to Zarahemla.", refs: ["almaFlight"] },
    { id: "zarahemla", name: "Zarahemla", type: "capital", faction: "nephite", x: 438, y: 350, start: -180, peak: -80, end: 421, size: 23, desc: "Main Nephite capital in the central land, associated with the people of Zarahemla and the River Sidon.", refs: ["zarahemlaOmni", "amliciteWar", "samuel", "destruction"] },
    { id: "gideon", name: "Gideon", type: "city", faction: "nephite", x: 520, y: 342, start: -91, peak: -74, end: 421, size: 12, desc: "Valley/city east of the River Sidon, active in the Amlicite conflict.", refs: ["amliciteWar"] },
    { id: "manti", name: "Manti", type: "city", faction: "nephite", x: 512, y: 456, start: -91, peak: -72, end: 421, size: 12, desc: "Southern border city near the head of the River Sidon.", refs: ["alma22", "fortification"] },
    { id: "minon", name: "Minon", type: "city", faction: "nephite", x: 470, y: 402, start: -91, peak: -87, end: 421, size: 8, desc: "Location near Zarahemla mentioned during the Amlicite war movement.", refs: ["amliciteWar"] },
    { id: "ammonihah", name: "Ammonihah", type: "city", faction: "nephite", x: 326, y: 323, start: -88, peak: -82, end: -81, ruinAfter: -81, size: 13, desc: "Western city destroyed shortly after rejecting Alma and Amulek.", refs: ["ammonihah"] },
    { id: "noah", name: "Noah", type: "city", faction: "nephite", x: 358, y: 300, start: -82, peak: -73, end: 421, size: 10, desc: "A fortified city associated with the post-Ammonihah war story.", refs: ["fortification"] },
    { id: "melek", name: "Melek", type: "city", faction: "nephite", x: 302, y: 380, start: -88, peak: -82, end: 421, size: 10, desc: "A land west of Sidon where Alma teaches before Ammonihah.", refs: ["ammonihah"] },
    { id: "jershon", name: "Jershon", type: "land", faction: "nephite", x: 660, y: 335, start: -77, peak: -74, end: 421, size: 12, desc: "Inheritance land given to the converted Anti-Nephi-Lehies.", refs: ["jershon"] },
    { id: "antionum", name: "Antionum", type: "city", faction: "zoramite", x: 700, y: 390, start: -75, peak: -74, end: 421, size: 11, desc: "Zoramite land east of Zarahemla, near Jershon in the conflict chain.", refs: ["jershon"] },
    { id: "bountiful", name: "City Bountiful", type: "temple", faction: "nephite", x: 535, y: 226, start: -80, peak: -55, end: 421, size: 20, desc: "Strategic northern city and later temple gathering place for Christ's appearance.", refs: ["alma22", "eastWar", "jesusBountiful"] },
    { id: "mulek", name: "Mulek", type: "city", faction: "nephite", x: 738, y: 232, start: -73, peak: -64, end: 421, size: 12, desc: "East-coast city captured and recovered in the long war chapters.", refs: ["eastWar"] },
    { id: "gid", name: "Gid", type: "city", faction: "nephite", x: 708, y: 266, start: -72, peak: -64, end: 421, size: 10, desc: "Eastern fortified city named among the war cities.", refs: ["eastWar"] },
    { id: "omner", name: "Omner", type: "city", faction: "nephite", x: 756, y: 284, start: -72, peak: -64, end: 421, size: 10, desc: "Eastern fortified city named in the conflict geography.", refs: ["eastWar"] },
    { id: "lehi-city", name: "Lehi", type: "city", faction: "nephite", x: 694, y: 310, start: -72, peak: -64, end: 421, size: 11, desc: "City near Morianton along the east-side city chain.", refs: ["fortification", "eastWar"] },
    { id: "morianton", name: "Morianton", type: "city", faction: "nephite", x: 728, y: 327, start: -72, peak: -64, end: 421, size: 11, desc: "City involved in contention with Lehi before the major eastern war.", refs: ["fortification", "eastWar"] },
    { id: "moroni", name: "Moroni", type: "city", faction: "nephite", x: 796, y: 360, start: -72, peak: -61, end: 34, ruinAfter: 34, sinkAfter: 34, size: 12, desc: "Southern/eastern city later described as sunk in the destruction before Christ appears.", refs: ["fortification", "destruction"] },
    { id: "nephihah", name: "Nephihah", type: "city", faction: "nephite", x: 634, y: 386, start: -72, peak: -61, end: 421, size: 12, desc: "Strategic east/south city recovered in Captain Moroni's campaigns.", refs: ["fortification", "eastWar"] },
    { id: "jacobugath", name: "Jacobugath", type: "city", faction: "gadianton", x: 362, y: 174, start: -20, peak: 20, end: 34, ruinAfter: 34, size: 12, desc: "Northern city destroyed by fire in 3 Nephi's destruction catalog.", refs: ["destruction"] },
    { id: "north-settlement", name: "Northward Settlements", type: "settlement", faction: "mixed", x: 505, y: 104, start: -46, peak: 120, end: 421, size: 15, desc: "Represents the large migration and settlement growth into the land northward.", refs: ["northwardMigration"] },
    { id: "cumorah", name: "Cumorah / Ramah", type: "battlefield", faction: "final", x: 595, y: 112, start: 320, peak: 384, end: 421, size: 15, desc: "Final Nephite battlefield; also linked to the Jaredite Ramah memory.", refs: ["cumorah", "ramah"] }
  ];

  const events = [
    { id: "leave-jerusalem", title: "Lehi leaves Jerusalem", start: -600, end: -592, book: "1 Nephi", kind: "journey", focus: "first-inheritance", summary: "The timeline begins off-map in Jerusalem and moves toward the promised land.", refs: ["officialGeography"] },
    { id: "first-inheritance-event", title: "Land of first inheritance", start: -589, end: -570, book: "1 Nephi", kind: "settlement", focus: "first-inheritance", summary: "Lehi's family arrives in the promised land; the model places first inheritance on the west/south coast.", refs: ["firstInheritance"] },
    { id: "land-nephi-event", title: "Nephi's people establish Nephi", start: -570, end: -545, book: "2 Nephi", kind: "settlement", focus: "nephi", summary: "Nephi separates from his brothers and establishes the land/city called Nephi.", refs: ["nephiFounded"] },
    { id: "zarahemla-union", title: "Mosiah discovers Zarahemla", start: -200, end: -124, book: "Omni", kind: "migration", focus: "zarahemla", summary: "Mosiah's people leave Nephi, find Zarahemla, and the united people become centered there.", refs: ["zarahemlaOmni"] },
    { id: "alma-mormon", title: "Alma at the waters of Mormon", start: -148, end: -145, book: "Mosiah", kind: "sacred", focus: "mormon", summary: "Alma teaches near the waters of Mormon and forms a covenant community.", refs: ["watersMormon"] },
    { id: "alma-escape", title: "Alma's people escape to Zarahemla", start: -145, end: -120, book: "Mosiah", kind: "migration", focus: "helam", summary: "Alma's community moves from Mormon to Helam, then northward into Zarahemla.", refs: ["almaFlight"] },
    { id: "amlicite-war", title: "War at Amnihu, Gideon, and Sidon", start: -87, end: -86, book: "Alma", kind: "war", focus: "gideon", summary: "A battlefield sequence unfolds around Zarahemla, Gideon, and the River Sidon.", refs: ["amliciteWar"] },
    { id: "ammonihah-destroyed", title: "Ammonihah becomes a ruin", start: -81, end: -80, book: "Alma", kind: "destruction", focus: "ammonihah", summary: "Ammonihah is destroyed; the city is rendered as a ruin afterward.", refs: ["ammonihah"] },
    { id: "jershon-event", title: "People of Ammon settle Jershon", start: -77, end: -74, book: "Alma", kind: "settlement", focus: "jershon", summary: "Jershon appears as a protective inheritance east of Zarahemla.", refs: ["jershon"] },
    { id: "moroni-fortifies", title: "Captain Moroni fortifies the borders", start: -74, end: -72, book: "Alma", kind: "construction", focus: "bountiful", summary: "Fortified cities and defensive lines appear from the south border to the east sea.", refs: ["fortification", "alma22"] },
    { id: "east-front-war", title: "Eastern cities change hands in war", start: -67, end: -61, book: "Alma", kind: "war", focus: "mulek", summary: "Mulek, Bountiful, Nephihah, Moroni, and nearby cities become active war targets.", refs: ["eastWar"] },
    { id: "hagoth-event", title: "Hagoth launches ships by the narrow neck", start: -55, end: -54, book: "Alma", kind: "journey", focus: "narrow-neck", summary: "Ships depart into the west sea near Bountiful, Desolation, and the narrow neck.", refs: ["hagoth"] },
    { id: "north-migration", title: "Large migration into the land northward", start: -46, end: -30, book: "Helaman", kind: "migration", focus: "north-settlement", summary: "Settlements begin expanding north of the narrow neck.", refs: ["northwardMigration"] },
    { id: "samuel-event", title: "Samuel prophesies at Zarahemla", start: -6, end: -5, book: "Helaman", kind: "prophecy", focus: "zarahemla", summary: "Samuel's warning and prophecy prepare the map for the signs of Christ's birth and death.", refs: ["samuel"] },
    { id: "birth-sign-event", title: "Sign of Christ's birth", start: 1, end: 1, book: "3 Nephi", kind: "jesus", focus: "zarahemla", summary: "The sign promised by Samuel is fulfilled, marking Christ's birth.", refs: ["birthSign", "samuel"] },
    { id: "destruction-event", title: "Destruction before Christ appears", start: 34, end: 34, book: "3 Nephi", kind: "destruction", focus: "zarahemla", summary: "Earthquakes, fires, darkness, and city destructions reshape the land narrative.", refs: ["destruction"] },
    { id: "bountiful-appearance", title: "Jesus Christ appears at Bountiful", start: 34, end: 35, book: "3 Nephi", kind: "jesus", focus: "bountiful", summary: "The map centers on the temple in Bountiful, where the resurrected Christ ministers.", refs: ["jesusBountiful"] },
    { id: "peace-event", title: "Peace after Christ's ministry", start: 36, end: 200, book: "4 Nephi", kind: "peace", focus: "bountiful", summary: "The animation quiets into a long era of unity and prosperity.", refs: ["peace"] },
    { id: "division-returns", title: "Divisions return", start: 201, end: 321, book: "4 Nephi", kind: "warning", focus: "zarahemla", summary: "The long peace fractures and old divisions return before Mormon's record.", refs: ["peace"] },
    { id: "treaty-event", title: "Treaty divides north and south", start: 350, end: 350, book: "Mormon", kind: "war", focus: "narrow-neck", summary: "The treaty line puts Nephites in the north and Lamanites in the south.", refs: ["treaty"] },
    { id: "cumorah-event", title: "Final battle at Cumorah", start: 384, end: 385, book: "Mormon", kind: "war", focus: "cumorah", summary: "Armies converge in the land northward for the final Nephite battle.", refs: ["cumorah", "ramah"] },
    { id: "moroni-closes", title: "Moroni finishes the record", start: 400, end: 421, book: "Mormon-Moroni", kind: "record", focus: "cumorah", summary: "Moroni survives, writes, and closes the record after the destruction of his people.", refs: ["moroniRecord"] }
  ];

  const warAnimations = [
    {
      id: "amlicite-war",
      start: -87,
      end: -86,
      label: "Amlicite conflict",
      refs: ["amliciteWar"],
      paths: [
        { color: "#7dc3ef", from: [438, 350], to: [520, 342], offset: -8 },
        { color: "#e68652", from: [352, 300], to: [500, 330], offset: 8 }
      ],
      clash: [500, 332]
    },
    {
      id: "east-front-war",
      start: -67,
      end: -61,
      label: "Eastern front",
      refs: ["eastWar"],
      paths: [
        { color: "#7dc3ef", from: [535, 226], to: [738, 232], offset: -8 },
        { color: "#e68652", from: [796, 360], to: [650, 250], offset: 8 },
        { color: "#7dc3ef", from: [634, 386], to: [706, 268], offset: 4 }
      ],
      clash: [700, 265]
    },
    {
      id: "treaty-event",
      start: 350,
      end: 350,
      label: "Treaty pressure",
      refs: ["treaty"],
      paths: [
        { color: "#7dc3ef", from: [505, 104], to: [516, 190], offset: -8 },
        { color: "#e68652", from: [505, 574], to: [516, 190], offset: 8 }
      ],
      clash: [516, 190]
    },
    {
      id: "cumorah-event",
      start: 384,
      end: 385,
      label: "Cumorah final battle",
      refs: ["cumorah"],
      paths: [
        { color: "#7dc3ef", from: [505, 104], to: [595, 112], offset: -7 },
        { color: "#e68652", from: [516, 190], to: [595, 112], offset: 7 },
        { color: "#e68652", from: [694, 310], to: [595, 112], offset: 0 }
      ],
      clash: [595, 112]
    }
  ];

  const railEvents = [
    { year: -589, label: "First Inheritance", caption: "Arrival and coastal land" },
    { year: -570, label: "Nephi", caption: "Southern settlement" },
    { year: -124, label: "Zarahemla", caption: "Mosiah's people unite" },
    { year: -74, label: "Fortified Cities", caption: "Captain Moroni era" },
    { year: -55, label: "Hagoth", caption: "Ships near narrow neck" },
    { year: 34, label: "Bountiful", caption: "Christ appears" },
    { year: 200, label: "Long Peace", caption: "4 Nephi era" },
    { year: 385, label: "Cumorah", caption: "Final battle" }
  ];

  const ownerStyles = {
    nephite: { key: "nephite", label: "Nephite", short: "N", city: "#5fb7ec", roof: "#386d9d", banner: "#bde7ff" },
    lamanite: { key: "lamanite", label: "Lamanite", short: "L", city: "#dc6d3d", roof: "#8f3f28", banner: "#ffd0b8" },
    ammonite: { key: "ammonite", label: "People of Ammon", short: "A", city: "#73c56c", roof: "#4f7f3d", banner: "#d8f5c8" },
    zoramite: { key: "zoramite", label: "Zoramite", short: "Z", city: "#d6a348", roof: "#8d672b", banner: "#f5dda0" },
    gadianton: { key: "gadianton", label: "Gadianton", short: "G", city: "#c96a6a", roof: "#7e343a", banner: "#f1bbbb" },
    contested: { key: "contested", label: "Contested", short: "C", city: "#cfc274", roof: "#857b35", banner: "#f5edb8" },
    mixed: { key: "mixed", label: "Mixed", short: "M", city: "#9ccf86", roof: "#517f48", banner: "#dff3d3" },
    united: { key: "united", label: "United / no -ites", short: "U", city: "#c9dc80", roof: "#788d3d", banner: "#f2f5b8" },
    final: { key: "final", label: "Final war", short: "F", city: "#b8b5ad", roof: "#6d6960", banner: "#ebe3d2" },
    ruin: { key: "ruin", label: "Ruin / destroyed", short: "R", city: "#8f8878", roof: "#595345", banner: "#d5d1c7" }
  };

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function easeOut(value) {
    return 1 - Math.pow(1 - clamp(value, 0, 1), 3);
  }

  function yearText(year) {
    if (year < 0) return `${Math.abs(year)} BC`;
    if (year === 0) return "AD 1";
    return `AD ${year}`;
  }

  function yearDistance(year, item) {
    if (year < item.start) return item.start - year;
    if (year > item.end) return year - item.end;
    return 0;
  }

  function currentBook(year) {
    return bookPeriods.find((period) => year >= period.start && year <= period.end) || bookPeriods[bookPeriods.length - 1];
  }

  function cityVisible(city, year) {
    if (year < city.start) return false;
    if (city.sinkAfter !== undefined && year >= city.sinkAfter) return true;
    if (city.ruinAfter !== undefined && year >= city.ruinAfter) return true;
    return year <= city.end;
  }

  function cityScale(city, year) {
    if (!cityVisible(city, year)) return 0;
    if (city.sinkAfter !== undefined && year >= city.sinkAfter) return 0.7;
    if (city.ruinAfter !== undefined && year >= city.ruinAfter) return 0.72;
    const span = Math.max(1, city.peak - city.start);
    const growth = easeOut((year - city.start) / span);
    const lateBoost = city.type === "capital" && year > -80 && year < 34 ? 1.12 : 1;
    return (0.42 + growth * 0.72) * lateBoost;
  }

  function cityOwnerKey(city, year) {
    if (city.sinkAfter !== undefined && year >= city.sinkAfter) return "ruin";
    if (city.ruinAfter !== undefined && year >= city.ruinAfter) return "ruin";
    if (year >= 36 && year <= 200) return "united";
    if (year >= 350) {
      if (city.id === "cumorah" || city.id === "north-settlement" || city.y <= 198) return "nephite";
      return "lamanite";
    }
    if (city.id === "nephi" && year < -200) return "nephite";
    if (city.id === "jershon") return "ammonite";
    return city.faction || "mixed";
  }

  function cityOwner(city, year) {
    const key = cityOwnerKey(city, year);
    return ownerStyles[key] || ownerStyles.mixed;
  }

  function activeEvents() {
    const windowSize = Number(windowSelect.value);
    return events
      .filter((event) => yearDistance(currentYear, event) <= windowSize)
      .sort((a, b) => yearDistance(currentYear, a) - yearDistance(currentYear, b) || a.start - b.start);
  }

  function uniqueRefs(ids) {
    return [...new Set(ids.filter(Boolean))].filter((id) => refs[id]);
  }

  function referencesForCurrentView() {
    const fromEvents = activeEvents().flatMap((event) => event.refs || []);
    const selectedTarget = lookupTarget(selected);
    const fromSelected = selectedTarget && selectedTarget.refs ? selectedTarget.refs : [];
    const starter = ["officialGeography", "alma22", "referenceGuide"];
    return uniqueRefs([...fromSelected, ...fromEvents, ...starter]).slice(0, 12);
  }

  function lookupTarget(target) {
    if (!target) return null;
    if (target.kind === "city") return cities.find((city) => city.id === target.id);
    if (target.kind === "region") return regionLabels.find((region) => region.id === target.id);
    if (target.kind === "feature") return mapFeatures.find((feature) => feature.id === target.id);
    if (target.kind === "event") return events.find((event) => event.id === target.id);
    if (target.kind === "reference") return refs[target.id];
    return null;
  }

  function focusPoint(id) {
    const city = cities.find((item) => item.id === id);
    if (city) return [city.x, city.y];
    const region = regionLabels.find((item) => item.id === id);
    if (region) return [region.x, region.y];
    const feature = mapFeatures.find((item) => item.id === id);
    if (feature) return [feature.x, feature.y];
    return null;
  }

  function setYear(year) {
    currentYear = clamp(Number(year), -600, 421);
    yearSlider.value = String(currentYear);
    selected = selected && selected.kind === "reference" ? selected : selected;
    updateUI();
  }

  function setSelected(kind, id) {
    selected = { kind, id };
    if (kind === "reference") {
      showReference(id);
    }
    updateUI();
  }

  function setHoverHint(text) {
    if (lastHoverHint === text) return;
    lastHoverHint = text;
    hoverHint.textContent = text;
  }

  function pointInCircle(x, y, target) {
    const dx = x - target.x;
    const dy = y - target.y;
    return Math.sqrt(dx * dx + dy * dy) <= target.r;
  }

  function pointInBox(x, y, target) {
    return x >= target.x && x <= target.x + target.w && y >= target.y && y <= target.y + target.h;
  }

  function distanceToSegment(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const lenSq = dx * dx + dy * dy;
    const t = lenSq ? clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1) : 0;
    const x = ax + dx * t;
    const y = ay + dy * t;
    return Math.hypot(px - x, py - y);
  }

  function pointInPolyline(x, y, target) {
    for (let i = 0; i < target.points.length - 1; i += 1) {
      const a = target.points[i];
      const b = target.points[i + 1];
      if (distanceToSegment(x, y, a[0], a[1], b[0], b[1]) <= target.hitWidth) return true;
    }
    return false;
  }

  function findHit(x, y) {
    for (let i = hitTargets.length - 1; i >= 0; i -= 1) {
      const target = hitTargets[i];
      if (target.shape === "circle" && pointInCircle(x, y, target)) return target;
      if (target.shape === "box" && pointInBox(x, y, target)) return target;
      if (target.shape === "polyline" && pointInPolyline(x, y, target)) return target;
    }
    return null;
  }

  function findCityHit(x, y) {
    let best = null;
    cities.filter((city) => cityVisible(city, currentYear)).forEach((city) => {
      const scale = cityScale(city, currentYear);
      const radius = city.size * scale;
      const dx = x - city.x;
      const dy = y - city.y;
      const distance = Math.hypot(dx, dy);
      const owner = cityOwner(city, currentYear);
      ctx.save();
      ctx.font = "800 12px Inter, sans-serif";
      const cityLabel = ctx.measureText(city.name).width + 10;
      ctx.font = "700 9px Inter, sans-serif";
      const ownerLabel = ctx.measureText(owner.label).width + 28;
      ctx.restore();
      const labelWidth = Math.max(cityLabel, ownerLabel);
      const inLabel = x >= city.x - labelWidth / 2 && x <= city.x + labelWidth / 2 && y >= city.y + radius + 8 && y <= city.y + radius + 40;
      const hitRadius = Math.max(28, radius + 18);
      if (distance <= hitRadius || inLabel) {
        const score = inLabel ? distance + 4 : distance;
        if (!best || score < best.score) best = { score, city };
      }
    });
    return best ? { kind: "city", id: best.city.id } : null;
  }

  function addHitTarget(target) {
    pendingHitTargets.push(target);
  }

  function canvasPoint(evt) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((evt.clientX - rect.left) / rect.width) * W,
      y: ((evt.clientY - rect.top) / rect.height) * H
    };
  }

  function noise(x, y) {
    const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    return n - Math.floor(n);
  }

  function traceCoast(points) {
    const last = points[points.length - 1];
    const first = points[0];
    ctx.moveTo((last[0] + first[0]) / 2, (last[1] + first[1]) / 2);
    points.forEach(([x, y], index) => {
      const next = points[(index + 1) % points.length];
      ctx.quadraticCurveTo(x, y, (x + next[0]) / 2, (y + next[1]) / 2);
    });
    ctx.closePath();
  }

  function drawPolygon(points, fill, stroke) {
    ctx.beginPath();
    traceCoast(points);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }

  function clipLand(callback) {
    ctx.save();
    ctx.beginPath();
    traceCoast(landSouth);
    traceCoast(landNorth);
    traceCoast(westIsle);
    ctx.clip();
    callback();
    ctx.restore();
  }

  function drawSea() {
    const seaGradient = ctx.createLinearGradient(0, 0, W, H);
    seaGradient.addColorStop(0, "#174a58");
    seaGradient.addColorStop(0.48, "#1c5b67");
    seaGradient.addColorStop(1, "#103641");
    ctx.fillStyle = seaGradient;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.globalAlpha = 0.26;
    const seaPatches = [
      [78, 112, 210, 84, -0.38, "#2c7480"],
      [970, 180, 260, 112, 0.24, "#0d313c"],
      [92, 554, 240, 130, 0.18, "#0f3541"],
      [920, 602, 310, 118, -0.18, "#28717d"],
      [542, 682, 520, 78, 0.02, "#0e3440"]
    ];
    seaPatches.forEach(([x, y, rx, ry, angle, color]) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.23;
    ctx.strokeStyle = "#aee4ee";
    ctx.lineWidth = 1.2;
    for (let y = 58; y < H; y += 74) {
      ctx.beginPath();
      for (let x = -20; x <= W + 20; x += 46) {
        const waveY = y + Math.sin((x + y) / 92) * 8 + Math.sin(x / 43) * 3;
        if (x === -20) ctx.moveTo(x, waveY);
        else ctx.lineTo(x, waveY);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawLandTiles() {
    const southGradient = ctx.createLinearGradient(180, 180, 760, 735);
    southGradient.addColorStop(0, "#71864f");
    southGradient.addColorStop(0.42, "#617942");
    southGradient.addColorStop(0.72, "#94764a");
    southGradient.addColorStop(1, "#7a5f3d");
    const northGradient = ctx.createLinearGradient(250, 28, 780, 180);
    northGradient.addColorStop(0, "#566f4b");
    northGradient.addColorStop(0.52, "#7d854f");
    northGradient.addColorStop(1, "#637447");

    drawPolygon(landSouth, southGradient, "rgba(255,255,255,0.16)");
    drawPolygon(landNorth, northGradient, "rgba(255,255,255,0.16)");
    drawPolygon(westIsle, "#687844", "rgba(255,255,255,0.14)");

    clipLand(() => {
      const terrainPatches = [
        [330, 355, 178, 96, -0.3, "rgba(142, 121, 69, 0.34)"],
        [620, 420, 210, 118, 0.18, "rgba(139, 118, 71, 0.32)"],
        [530, 585, 220, 120, -0.1, "rgba(157, 116, 66, 0.34)"],
        [268, 545, 154, 110, 0.3, "rgba(112, 83, 52, 0.28)"],
        [520, 108, 205, 62, 0.04, "rgba(158, 147, 82, 0.3)"],
        [735, 326, 88, 198, -0.06, "rgba(73, 115, 63, 0.3)"],
        [310, 256, 130, 96, -0.46, "rgba(52, 105, 66, 0.3)"],
        [570, 292, 115, 82, 0.24, "rgba(55, 111, 67, 0.26)"]
      ];
      terrainPatches.forEach(([x, y, rx, ry, angle, color]) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.strokeStyle = "#ded398";
      ctx.lineWidth = 1.4;
      const contours = [
        [[232, 474], [345, 442], [488, 452], [684, 430]],
        [[288, 382], [402, 346], [552, 368], [700, 334]],
        [[354, 262], [470, 238], [592, 252], [710, 238]],
        [[262, 596], [410, 642], [588, 614], [746, 632]],
        [[340, 118], [488, 98], [642, 112], [758, 112]]
      ];
      contours.forEach((points) => {
        ctx.beginPath();
        points.forEach(([x, y], index) => {
          if (index === 0) ctx.moveTo(x, y);
          else {
            const prev = points[index - 1];
            ctx.quadraticCurveTo((prev[0] + x) / 2, (prev[1] + y) / 2 - 12, x, y);
          }
        });
        ctx.stroke();
      });
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = 0.38;
      for (let i = 0; i < 34; i += 1) {
        const x = 190 + noise(i * 31, 7) * 615;
        const y = 70 + noise(i * 19, 13) * 625;
        const n = noise(i * 37, i * 17);
        if (n < 0.42) {
          ctx.fillStyle = "rgba(38, 86, 52, 0.36)";
          ctx.beginPath();
          ctx.ellipse(x, y, 10 + n * 14, 5 + n * 9, n * Math.PI, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    });

    ctx.save();
    ctx.globalAlpha = 0.42;
    ctx.strokeStyle = "#d8ca8a";
    ctx.lineWidth = 8;
    drawPolygon(landSouth, "rgba(0,0,0,0)", "rgba(216, 202, 138, 0.22)");
    drawPolygon(landNorth, "rgba(0,0,0,0)", "rgba(216, 202, 138, 0.22)");
    drawPolygon(westIsle, "rgba(0,0,0,0)", "rgba(216, 202, 138, 0.18)");
    ctx.restore();

    drawPolygon(landSouth, "rgba(0,0,0,0)", "rgba(14, 25, 16, 0.72)");
    drawPolygon(landNorth, "rgba(0,0,0,0)", "rgba(14, 25, 16, 0.72)");
    drawPolygon(westIsle, "rgba(0,0,0,0)", "rgba(14, 25, 16, 0.62)");
  }

  function drawRiversAndBorders() {
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const sidon = [[510, 467], [500, 426], [482, 394], [470, 360], [480, 318], [512, 278], [534, 232], [542, 194]];
    ctx.strokeStyle = "rgba(0, 0, 0, 0.42)";
    ctx.lineWidth = 12;
    ctx.beginPath();
    sidon.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
    ctx.stroke();
    ctx.strokeStyle = "#7dd0e1";
    ctx.lineWidth = 7;
    ctx.beginPath();
    sidon.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    sidon.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
    ctx.stroke();

    ctx.setLineDash([12, 9]);
    ctx.strokeStyle = "rgba(250, 229, 164, 0.72)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(200, 470);
    ctx.bezierCurveTo(330, 435, 516, 458, 760, 438);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = "rgba(224, 193, 100, 0.78)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(382, 188);
    ctx.bezierCurveTo(454, 208, 560, 206, 636, 188);
    ctx.stroke();

    if (currentYear >= 350) {
      ctx.setLineDash([8, 6]);
      ctx.strokeStyle = "rgba(217, 101, 76, 0.95)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(382, 198);
      ctx.bezierCurveTo(456, 218, 560, 218, 640, 198);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    mapFeatures.forEach((feature) => {
      if (feature.starts !== undefined && currentYear < feature.starts) return;
      if (feature.hit) {
        addHitTarget({ kind: "feature", id: feature.id, ...feature.hit });
        return;
      }
      addHitTarget({
        shape: "polyline",
        kind: "feature",
        id: feature.id,
        points: feature.points,
        hitWidth: feature.hitWidth || 16
      });
    });

    ctx.restore();
  }

  function drawRegionLabel(region) {
    ctx.save();
    ctx.font = "800 13px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const text = region.name.toUpperCase();
    const metrics = ctx.measureText(text);
    const width = metrics.width + 18;
    const height = 24;
    ctx.fillStyle = "rgba(10, 15, 13, 0.45)";
    ctx.fillRect(region.x - width / 2, region.y - height / 2, width, height);
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.strokeRect(region.x - width / 2 + 0.5, region.y - height / 2 + 0.5, width - 1, height - 1);
    ctx.fillStyle = "rgba(246, 240, 207, 0.92)";
    ctx.fillText(text, region.x, region.y + 1);
    addHitTarget({ shape: "box", kind: "region", id: region.id, x: region.x - width / 2, y: region.y - height / 2, w: width, h: height });
    ctx.restore();
  }

  function drawMapLabels() {
    ctx.save();
    ctx.font = "850 22px Inter, sans-serif";
    ctx.fillStyle = "rgba(201, 238, 244, 0.74)";
    ctx.textAlign = "center";
    ctx.fillText("WEST SEA", 82, 330);
    ctx.fillText("EAST SEA", 992, 330);
    ctx.font = "800 12px Inter, sans-serif";
    ctx.fillStyle = "rgba(201, 238, 244, 0.62)";
    ctx.fillText("westward shore", 96, 386);
    ctx.fillText("eastward shore", 980, 386);
    ctx.restore();

    regionLabels.forEach(drawRegionLabel);
  }

  function drawIsoDiamond(x, y, width, height, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(x, y - height / 2);
    ctx.lineTo(x + width / 2, y);
    ctx.lineTo(x, y + height / 2);
    ctx.lineTo(x - width / 2, y);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  function drawRoofedBuilding(x, y, width, height, wall, roof) {
    const left = x - width / 2;
    const top = y - height;
    ctx.fillStyle = shade(wall, -22);
    ctx.fillRect(left + width * 0.18, top + height * 0.14, width, height * 0.86);
    ctx.fillStyle = wall;
    ctx.fillRect(left, top, width, height);

    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(left - width * 0.14, top + 1);
    ctx.lineTo(x, top - width * 0.42);
    ctx.lineTo(left + width * 1.14, top + 1);
    ctx.lineTo(left + width, top + height * 0.22);
    ctx.lineTo(left, top + height * 0.22);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(255,255,255,0.42)";
    const windowSize = Math.max(1.5, width * 0.16);
    ctx.fillRect(left + width * 0.22, top + height * 0.38, windowSize, windowSize);
    ctx.fillRect(left + width * 0.62, top + height * 0.5, windowSize, windowSize);
  }

  function drawTower(x, y, width, height, wall, roof, banner) {
    const left = x - width / 2;
    const top = y - height;
    ctx.fillStyle = wall;
    ctx.fillRect(left, top, width, height);
    ctx.fillStyle = shade(wall, -26);
    ctx.fillRect(left + width * 0.64, top + height * 0.12, width * 0.36, height * 0.88);
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(left - width * 0.2, top);
    ctx.lineTo(x, top - width * 0.58);
    ctx.lineTo(left + width * 1.2, top);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = banner;
    ctx.fillRect(x + width * 0.1, top - width * 0.92, width * 0.12, width * 0.82);
    ctx.beginPath();
    ctx.moveTo(x + width * 0.22, top - width * 0.9);
    ctx.lineTo(x + width * 0.8, top - width * 0.72);
    ctx.lineTo(x + width * 0.22, top - width * 0.54);
    ctx.closePath();
    ctx.fill();
  }

  function drawTempleSprite(x, y, radius, color) {
    const wall = shade(color, 45);
    const roof = "#d8bf6e";
    ctx.fillStyle = shade(color, -42);
    ctx.fillRect(x - radius * 1.02, y - radius * 0.18, radius * 2.04, radius * 0.38);
    ctx.fillStyle = wall;
    ctx.fillRect(x - radius * 0.82, y - radius * 0.54, radius * 1.64, radius * 0.38);
    ctx.fillStyle = shade(wall, 16);
    ctx.fillRect(x - radius * 0.58, y - radius * 0.9, radius * 1.16, radius * 0.38);
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(x - radius * 0.7, y - radius * 0.9);
    ctx.lineTo(x, y - radius * 1.48);
    ctx.lineTo(x + radius * 0.7, y - radius * 0.9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(40,32,16,0.42)";
    for (let i = -2; i <= 2; i += 1) {
      ctx.fillRect(x + i * radius * 0.22 - radius * 0.035, y - radius * 0.54, radius * 0.07, radius * 0.36);
    }
  }

  function drawSettlementSprite(x, y, radius, color) {
    const roof = shade(color, -25);
    const wall = shade(color, 36);
    drawIsoDiamond(x, y + radius * 0.22, radius * 2.1, radius * 0.8, "rgba(44, 55, 36, 0.74)", "rgba(255,255,255,0.14)");
    for (let i = 0; i < 3; i += 1) {
      const cx = x + (i - 1) * radius * 0.52;
      const cy = y + (i % 2) * radius * 0.18;
      ctx.fillStyle = wall;
      ctx.fillRect(cx - radius * 0.18, cy - radius * 0.25, radius * 0.36, radius * 0.3);
      ctx.fillStyle = roof;
      ctx.beginPath();
      ctx.moveTo(cx - radius * 0.3, cy - radius * 0.24);
      ctx.lineTo(cx, cy - radius * 0.58);
      ctx.lineTo(cx + radius * 0.3, cy - radius * 0.24);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawSacredSprite(x, y, radius) {
    drawIsoDiamond(x, y + radius * 0.16, radius * 2.2, radius * 0.9, "rgba(59, 105, 76, 0.78)", "rgba(220,235,160,0.38)");
    ctx.fillStyle = "#7dd0e1";
    ctx.beginPath();
    ctx.ellipse(x, y - radius * 0.08, radius * 0.62, radius * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.58)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "#254f35";
    ctx.beginPath();
    ctx.arc(x - radius * 0.78, y - radius * 0.34, radius * 0.22, 0, Math.PI * 2);
    ctx.arc(x + radius * 0.72, y - radius * 0.28, radius * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawBattlefieldSprite(x, y, radius) {
    drawIsoDiamond(x, y + radius * 0.18, radius * 2.15, radius * 0.86, "rgba(70,72,67,0.86)", "rgba(216,210,197,0.5)");
    ctx.strokeStyle = "#d8d2c5";
    ctx.lineWidth = Math.max(2, radius * 0.14);
    ctx.beginPath();
    ctx.moveTo(x - radius * 0.58, y + radius * 0.1);
    ctx.lineTo(x + radius * 0.5, y - radius * 0.86);
    ctx.moveTo(x + radius * 0.58, y + radius * 0.1);
    ctx.lineTo(x - radius * 0.5, y - radius * 0.86);
    ctx.stroke();
  }

  function drawRuinSprite(x, y, radius, time) {
    drawIsoDiamond(x, y + radius * 0.2, radius * 2.2, radius * 0.84, "rgba(68, 62, 49, 0.86)", "rgba(255,255,255,0.14)");
    ctx.fillStyle = "#4f4a3f";
    ctx.fillRect(x - radius * 0.84, y - radius * 0.42, radius * 0.74, radius * 0.48);
    ctx.fillRect(x + radius * 0.08, y - radius * 0.58, radius * 0.78, radius * 0.62);
    ctx.fillStyle = "#2f2d28";
    ctx.fillRect(x - radius * 0.18, y - radius * 1.0, radius * 0.32, radius * 0.96);
    ctx.fillRect(x + radius * 0.42, y - radius * 0.9, radius * 0.24, radius * 0.38);
    drawSmoke(x + radius * 0.08, y - radius * 0.98, time);
  }

  function drawOwnerMarker(city, radius, owner) {
    ctx.save();
    ctx.strokeStyle = owner.city;
    ctx.lineWidth = Math.max(2.5, radius * 0.14);
    ctx.beginPath();
    ctx.ellipse(city.x, city.y + radius * 0.36, radius * 1.28, radius * 0.48, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = owner.city;
    ctx.fillRect(city.x + radius * 0.92, city.y - radius * 1.18, Math.max(2, radius * 0.12), radius * 0.92);
    ctx.beginPath();
    ctx.moveTo(city.x + radius * 1.04, city.y - radius * 1.18);
    ctx.lineTo(city.x + radius * 1.68, city.y - radius * 1.0);
    ctx.lineTo(city.x + radius * 1.04, city.y - radius * 0.78);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawCityCluster(city, radius, owner) {
    const color = owner.city;
    const wall = shade(color, 42);
    const roof = owner.roof;
    const banner = owner.banner;
    drawIsoDiamond(city.x, city.y + radius * 0.34, radius * 2.55, radius * 1.04, "rgba(30, 39, 31, 0.8)", "rgba(255,255,255,0.16)");

    if (city.type === "capital" || city.type === "temple") {
      ctx.strokeStyle = shade(color, -36);
      ctx.lineWidth = Math.max(2, radius * 0.12);
      ctx.strokeRect(city.x - radius * 0.98, city.y - radius * 0.44, radius * 1.96, radius * 0.78);
    }

    if (city.type === "temple") {
      drawTempleSprite(city.x, city.y + radius * 0.1, radius * 0.82, color);
      drawRoofedBuilding(city.x - radius * 0.72, city.y + radius * 0.18, radius * 0.45, radius * 0.5, wall, roof);
      drawRoofedBuilding(city.x + radius * 0.72, city.y + radius * 0.18, radius * 0.45, radius * 0.5, wall, roof);
      return;
    }

    const plans = [
      { x: -0.62, y: 0.2, w: 0.5, h: 0.62 },
      { x: 0.52, y: 0.18, w: 0.52, h: 0.7 },
      { x: -0.12, y: -0.03, w: 0.58, h: 0.9 },
      { x: 0.1, y: 0.34, w: 0.48, h: 0.54 }
    ];
    const count = city.type === "capital" ? plans.length : city.size > 11 ? 3 : 2;
    plans.slice(0, count).forEach((plan) => {
      drawRoofedBuilding(
        city.x + plan.x * radius,
        city.y + plan.y * radius,
        plan.w * radius,
        plan.h * radius,
        wall,
        roof
      );
    });

    if (city.type === "capital") {
      drawTower(city.x, city.y - radius * 0.02, radius * 0.42, radius * 1.28, shade(wall, 10), "#d1aa56", banner);
    }
  }

  function drawCity(city, time) {
    const scale = cityScale(city, currentYear);
    if (!scale) return;

    const base = city.size * scale;
    const owner = cityOwner(city, currentYear);
    const color = owner.city;
    const isSelected = selected && selected.kind === "city" && selected.id === city.id;
    const isFocus = activeEvents().some((event) => event.focus === city.id);
    const pulse = 1 + Math.sin(time / 260) * 0.08;
    const radius = base * (isSelected || isFocus ? pulse : 1);

    if (city.sinkAfter !== undefined && currentYear >= city.sinkAfter) {
      ctx.save();
      ctx.globalAlpha = 0.74;
      ctx.fillStyle = "#1d5865";
      ctx.beginPath();
      ctx.arc(city.x, city.y, radius + 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.42)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(city.x, city.y, radius + 4 + Math.sin(time / 300) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.42)";
      ctx.shadowBlur = 8;
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.beginPath();
      ctx.ellipse(city.x + 3, city.y + radius * 0.48, radius * 1.22, radius * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      if (city.ruinAfter !== undefined && currentYear >= city.ruinAfter) {
        drawRuinSprite(city.x, city.y, radius, time);
      } else if (city.type === "sacred") {
        drawOwnerMarker(city, radius, owner);
        drawSacredSprite(city.x, city.y, radius, color);
      } else if (city.type === "battlefield") {
        drawOwnerMarker(city, radius, owner);
        drawBattlefieldSprite(city.x, city.y, radius);
      } else if (city.type === "settlement" || city.type === "land") {
        drawOwnerMarker(city, radius, owner);
        drawSettlementSprite(city.x, city.y, radius, color);
      } else {
        drawOwnerMarker(city, radius, owner);
        drawCityCluster(city, radius, owner);
      }

      if (isSelected || isFocus) {
        ctx.strokeStyle = isSelected ? "#f6e9a8" : "rgba(246, 233, 168, 0.7)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(city.x, city.y, radius + 9, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (citiesToggle.checked) {
      ctx.save();
      ctx.font = "800 12px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      const metrics = ctx.measureText(city.name);
      const ownerMetrics = ctx.measureText(owner.label);
      const labelWidth = Math.max(metrics.width + 10, ownerMetrics.width + 28);
      ctx.fillRect(city.x - labelWidth / 2, city.y + radius + 8, labelWidth, 32);
      ctx.fillStyle = "#f6f0cf";
      ctx.fillText(city.name, city.x, city.y + radius + 11);
      ctx.fillStyle = owner.city;
      ctx.fillRect(city.x - labelWidth / 2 + 7, city.y + radius + 26, 8, 8);
      ctx.fillStyle = "#d8ded0";
      ctx.font = "700 9px Inter, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(owner.label, city.x - labelWidth / 2 + 19, city.y + radius + 24);
      ctx.restore();
    }

    addHitTarget({ shape: "circle", kind: "city", id: city.id, x: city.x, y: city.y, r: radius + 16 });
  }

  function shade(color, amount) {
    let r;
    let g;
    let b;
    if (color.startsWith("rgb")) {
      const parts = color.match(/\d+/g).map(Number);
      [r, g, b] = parts;
    } else {
      const stripped = color.replace("#", "");
      const num = parseInt(stripped, 16);
      r = num >> 16;
      g = (num >> 8) & 0xff;
      b = num & 0xff;
    }
    r = clamp(r + amount, 0, 255);
    g = clamp(g + amount, 0, 255);
    b = clamp(b + amount, 0, 255);
    return `rgb(${r}, ${g}, ${b})`;
  }

  function drawSmoke(x, y, time) {
    ctx.save();
    for (let i = 0; i < 4; i += 1) {
      const phase = (time / 600 + i * 0.35) % 1;
      ctx.globalAlpha = 0.42 * (1 - phase);
      ctx.fillStyle = "#c1b9a4";
      ctx.beginPath();
      ctx.arc(x + Math.sin(time / 240 + i) * 5, y - phase * 22, 4 + phase * 9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCities(time) {
    if (!citiesToggle.checked) return;
    cities
      .filter((city) => cityVisible(city, currentYear))
      .sort((a, b) => a.y - b.y)
      .forEach((city) => drawCity(city, time));
  }

  function isWarActive(war) {
    return yearDistance(currentYear, war) <= Number(windowSelect.value);
  }

  function drawUnit(x, y, color, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = "rgba(0,0,0,0.32)";
    ctx.beginPath();
    ctx.ellipse(0, 7, 9, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#2a2118";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(1, -2);
    ctx.lineTo(15, -13);
    ctx.moveTo(-3, 4);
    ctx.lineTo(-7, 10);
    ctx.moveTo(3, 4);
    ctx.lineTo(7, 10);
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-6, -2);
    ctx.lineTo(5, -5);
    ctx.lineTo(7, 4);
    ctx.lineTo(-3, 8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = shade(color, 35);
    ctx.beginPath();
    ctx.arc(-1, -10, 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#efe0b0";
    ctx.beginPath();
    ctx.arc(7, -2, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = shade(color, -40);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  function pointOnLine(from, to, t, offset) {
    const x = from[0] + (to[0] - from[0]) * t;
    const y = from[1] + (to[1] - from[1]) * t;
    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const len = Math.max(1, Math.sqrt(dx * dx + dy * dy));
    return {
      x: x + (-dy / len) * offset,
      y: y + (dx / len) * offset,
      angle: Math.atan2(dy, dx)
    };
  }

  function drawWars(time) {
    if (!warsToggle.checked) return;
    warAnimations.filter(isWarActive).forEach((war) => {
      ctx.save();
      ctx.lineCap = "round";
      war.paths.forEach((path) => {
        ctx.setLineDash([9, 9]);
        ctx.strokeStyle = path.color;
        ctx.globalAlpha = 0.34;
        ctx.lineWidth = 4;
        ctx.beginPath();
        const a = pointOnLine(path.from, path.to, 0, path.offset);
        const b = pointOnLine(path.from, path.to, 1, path.offset);
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;

        for (let i = 0; i < 3; i += 1) {
          const t = (time / 1200 + i * 0.27) % 1;
          const p = pointOnLine(path.from, path.to, t, path.offset);
          drawUnit(p.x, p.y, path.color, p.angle);
        }
      });
      ctx.globalAlpha = 0.8 + Math.sin(time / 120) * 0.18;
      ctx.strokeStyle = "#f4d35e";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(war.clash[0] - 10, war.clash[1] - 10);
      ctx.lineTo(war.clash[0] + 10, war.clash[1] + 10);
      ctx.moveTo(war.clash[0] + 10, war.clash[1] - 10);
      ctx.lineTo(war.clash[0] - 10, war.clash[1] + 10);
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawScripturePins(time) {
    if (!refsToggle.checked) return;
    const activeRefs = referencesForCurrentView();
    activeRefs.forEach((refId, index) => {
      const ref = refs[refId];
      const relatedEvent = events.find((event) => (event.refs || []).includes(refId) && focusPoint(event.focus));
      const relatedCity = cities.find((city) => (city.refs || []).includes(refId) && cityVisible(city, currentYear));
      let point = relatedEvent ? focusPoint(relatedEvent.focus) : null;
      if (!point && relatedCity) point = [relatedCity.x, relatedCity.y];
      if (!point) {
        const fallback = regionLabels.find((region) => (region.refs || []).includes(refId));
        if (fallback) point = [fallback.x, fallback.y];
      }
      if (!point) return;
      const orbit = 18 + (index % 3) * 5;
      const angle = time / 900 + index * 1.8;
      const x = point[0] + Math.cos(angle) * orbit;
      const y = point[1] + Math.sin(angle) * orbit;
      ctx.save();
      ctx.fillStyle = "rgba(0,0,0,0.44)";
      ctx.beginPath();
      ctx.arc(x + 2, y + 2, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f6e9a8";
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1b1f1c";
      ctx.font = "900 10px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String((index % 9) + 1), x, y + 0.5);
      ctx.restore();
      addHitTarget({ shape: "circle", kind: "reference", id: refId, x, y, r: 11, label: ref.ref });
    });
  }

  function drawJesusAndDestruction(time) {
    if (currentYear === 1) {
      ctx.save();
      ctx.globalAlpha = 0.18 + Math.sin(time / 360) * 0.06;
      ctx.fillStyle = "#f6e9a8";
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    if (currentYear === 34 || currentYear === 35) {
      const bountiful = cities.find((city) => city.id === "bountiful");
      ctx.save();
      const pulse = 0.5 + Math.sin(time / 420) * 0.15;
      const gradient = ctx.createRadialGradient(bountiful.x, bountiful.y, 20, bountiful.x, bountiful.y, 210);
      gradient.addColorStop(0, `rgba(248, 232, 160, ${pulse})`);
      gradient.addColorStop(0.5, "rgba(248, 232, 160, 0.11)");
      gradient.addColorStop(1, "rgba(248, 232, 160, 0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(bountiful.x, bountiful.y, 210, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(248, 232, 160, 0.86)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(bountiful.x, bountiful.y, 34 + Math.sin(time / 260) * 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (currentYear === 34) {
      ctx.save();
      ctx.strokeStyle = "rgba(35, 24, 20, 0.78)";
      ctx.lineWidth = 4;
      for (let i = 0; i < 9; i += 1) {
        const x = 240 + i * 70 + Math.sin(i) * 18;
        const y = 230 + (i % 3) * 92;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 22, y + 28);
        ctx.lineTo(x + 12, y + 54);
        ctx.lineTo(x + 38, y + 78);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawFocusRing(time) {
    if (!selected || selected.kind === "reference") return;
    const target = lookupTarget(selected);
    if (!target) return;
    const point = target.x !== undefined ? [target.x, target.y] : focusPoint(target.focus);
    if (!point) return;
    ctx.save();
    ctx.strokeStyle = "rgba(246, 233, 168, 0.92)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(point[0], point[1], 24 + Math.sin(time / 260) * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function render(time) {
    pendingHitTargets = [];
    ctx.clearRect(0, 0, W, H);
    drawSea();
    drawLandTiles();
    drawRiversAndBorders();
    drawMapLabels();
    drawJesusAndDestruction(time);
    drawWars(time);
    drawCities(time);
    drawScripturePins(time);
    drawFocusRing(time);
    hitTargets = pendingHitTargets;
  }

  function makeTag(text, extraClass) {
    return `<span class="tag ${extraClass || ""}">${escapeHtml(text)}</span>`;
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function eventMeta(event) {
    const tags = [makeTag(`${yearText(event.start)}${event.end !== event.start ? " to " + yearText(event.end) : ""}`)];
    tags.push(makeTag(event.book));
    if (event.kind === "war" || event.kind === "destruction") tags.push(makeTag(event.kind, "warning"));
    else if (event.kind === "jesus") tags.push(makeTag("Jesus Christ", "jesus"));
    else tags.push(makeTag(event.kind));
    return tags.join("");
  }

  function inlineReferenceLinks(ids) {
    const refIds = uniqueRefs(ids || []);
    if (!refIds.length) return "";
    return `
      <div class="inline-refs">
        <strong>Scriptures</strong>
        ${refIds.map((id) => {
          const ref = refs[id];
          return `<a href="${escapeHtml(ref.url)}" data-source-url="${escapeHtml(ref.url)}">${escapeHtml(ref.ref)} <span>${escapeHtml(ref.topic)}</span></a>`;
        }).join("")}
      </div>
    `;
  }

  function renderEvents() {
    const visibleEvents = activeEvents();
    if (!visibleEvents.length) {
      eventList.innerHTML = `<div class="detail-box"><p>No curated event falls inside this window. Move the timeline or widen the window.</p></div>`;
      return;
    }

    eventList.innerHTML = visibleEvents.map((event) => `
      <article class="event-card">
        <button type="button" data-select-event="${event.id}">
          <h3>${escapeHtml(event.title)}</h3>
          <p>${escapeHtml(event.summary)}</p>
          <div class="meta-row">${eventMeta(event)}</div>
        </button>
      </article>
    `).join("");
  }

  function renderSelection() {
    if (!selected) {
      selectionDetail.innerHTML = `<p>Select something on the map or in the event list.</p>`;
      return;
    }
    const target = lookupTarget(selected);
    if (!target) {
      selectionDetail.innerHTML = `<p>That item is no longer available at this year.</p>`;
      return;
    }

    if (selected.kind === "city") {
      const status = target.ruinAfter !== undefined && currentYear >= target.ruinAfter ? "ruin" : "active";
      const owner = cityOwner(target, currentYear);
      selectionDetail.innerHTML = `
        <div class="detail-box">
          <h3>${escapeHtml(target.name)}</h3>
          <p>${escapeHtml(target.desc)}</p>
          <div class="meta-row">
            ${makeTag(target.type)}
            ${makeTag(owner.label, owner.key)}
            ${makeTag(status)}
            ${makeTag(`appears ${yearText(target.start)}`)}
          </div>
          ${inlineReferenceLinks(target.refs)}
        </div>
      `;
      return;
    }

    if (selected.kind === "region" || selected.kind === "feature") {
      selectionDetail.innerHTML = `
        <div class="detail-box">
          <h3>${escapeHtml(target.name)}</h3>
          <p>${escapeHtml(target.detail)}</p>
          <div class="meta-row">${makeTag(target.type || (selected.kind === "region" ? "land / region" : "map feature"))}</div>
          ${inlineReferenceLinks(target.refs)}
        </div>
      `;
      return;
    }

    if (selected.kind === "event") {
      selectionDetail.innerHTML = `
        <div class="detail-box">
          <h3>${escapeHtml(target.title)}</h3>
          <p>${escapeHtml(target.summary)}</p>
          <div class="meta-row">${eventMeta(target)}</div>
          ${inlineReferenceLinks(target.refs)}
        </div>
      `;
      return;
    }

    if (selected.kind === "reference") {
      selectionDetail.innerHTML = referenceDetailHtml(target);
    }
  }

  function renderMapSelectionCard() {
    if (!selected || selected.kind !== "city") {
      mapSelectionCard.hidden = true;
      mapSelectionCard.innerHTML = "";
      return;
    }
    const city = lookupTarget(selected);
    if (!city || !cityVisible(city, currentYear)) {
      mapSelectionCard.hidden = true;
      mapSelectionCard.innerHTML = "";
      return;
    }

    const owner = cityOwner(city, currentYear);
    const status = city.ruinAfter !== undefined && currentYear >= city.ruinAfter ? "ruin" : "active";
    const refLinks = uniqueRefs(city.refs || []).slice(0, 3).map((id) => {
      const ref = refs[id];
      return `<a href="${escapeHtml(ref.url)}" data-source-url="${escapeHtml(ref.url)}">${escapeHtml(ref.ref)}</a>`;
    }).join("");

    mapSelectionCard.innerHTML = `
      <button type="button" class="callout-close" aria-label="Close selected city detail"></button>
      <span class="callout-kicker">Selected city</span>
      <h3>${escapeHtml(city.name)}</h3>
      <p>${escapeHtml(city.desc)}</p>
      <div class="callout-tags">
        ${makeTag(owner.label, owner.key)}
        ${makeTag(status)}
        ${makeTag(yearText(city.start))}
      </div>
      <div class="callout-refs">${refLinks}</div>
    `;

    const canvasRect = canvas.getBoundingClientRect();
    const panelRect = canvas.closest(".map-panel").getBoundingClientRect();
    const left = canvasRect.left - panelRect.left + (city.x / W) * canvasRect.width;
    const top = canvasRect.top - panelRect.top + (city.y / H) * canvasRect.height;
    mapSelectionCard.style.left = `${clamp(left, 18, panelRect.width - 18)}px`;
    mapSelectionCard.style.top = `${clamp(top, 74, panelRect.height - 90)}px`;
    mapSelectionCard.classList.toggle("anchor-left", city.x > W * 0.62);
    mapSelectionCard.hidden = false;
  }

  function referenceButton(id) {
    const ref = refs[id];
    if (!ref) return "";
    return `
      <button class="reference-button" type="button" data-ref="${id}">
        <strong>${escapeHtml(ref.ref)}</strong>
        <span>${escapeHtml(ref.topic)}</span>
      </button>
    `;
  }

  function renderReferences() {
    referenceList.innerHTML = referencesForCurrentView().map(referenceButton).join("");
  }

  function referenceDetailHtml(ref) {
    return `
      <div class="detail-box">
        <h3>${escapeHtml(ref.ref)}</h3>
        <p><strong>${escapeHtml(ref.topic)}</strong></p>
        <p>${escapeHtml(ref.note)}</p>
        <p class="scripture-location">Text signal: ${escapeHtml(ref.signal)}</p>
        <p><a href="${escapeHtml(ref.url)}" data-source-url="${escapeHtml(ref.url)}">Open scripture/source</a></p>
      </div>
    `;
  }

  function showReference(id) {
    const ref = refs[id];
    if (!ref) return;
    dialogTitle.textContent = `${ref.ref}: ${ref.label}`;
    dialogBody.innerHTML = `
      <p><strong>${escapeHtml(ref.topic)}</strong></p>
      <p>${escapeHtml(ref.note)}</p>
      <p class="scripture-location">Text signal: ${escapeHtml(ref.signal)}</p>
      <p><a href="${escapeHtml(ref.url)}" data-source-url="${escapeHtml(ref.url)}">Open scripture/source</a></p>
    `;
    if (typeof referenceDialog.showModal === "function") referenceDialog.showModal();
  }

  function openSource(url) {
    window.location.assign(url);
  }

  function renderRail() {
    timelineRail.innerHTML = railEvents.map((item) => {
      const active = Math.abs(item.year - currentYear) < 18 ? "active" : "";
      return `
        <button type="button" class="rail-item ${active}" data-rail-year="${item.year}">
          <strong>${escapeHtml(item.label)}</strong>
          <span>${escapeHtml(yearText(item.year))} - ${escapeHtml(item.caption)}</span>
        </button>
      `;
    }).join("");
  }

  function renderBookButtons() {
    document.querySelectorAll(".book-jumps button").forEach((button) => {
      const year = Number(button.dataset.year);
      const active = Math.abs(year - currentYear) < 15;
      button.classList.toggle("active", active);
    });
  }

  function updateUI() {
    const period = currentBook(currentYear);
    yearLabel.textContent = yearText(currentYear);
    bookLabel.textContent = period.name;
    renderEvents();
    renderSelection();
    renderMapSelectionCard();
    renderReferences();
    renderRail();
    renderBookButtons();
  }

  function advanceTimeline(time) {
    if (!isPlaying) return;
    const interval = currentYear < -125 ? 130 : currentYear < 36 ? 210 : 95;
    if (time - lastAdvance < interval) return;
    lastAdvance = time;
    let step = currentYear < -125 ? 5 : currentYear < 36 ? 1 : 3;
    const eventNearby = events.some((event) => yearDistance(currentYear, event) <= 2);
    if (eventNearby) step = 1;
    let next = currentYear + step;
    if (next > 421) next = -600;
    setYear(next);
  }

  function animate(time) {
    advanceTimeline(time);
    render(time);
    requestAnimationFrame(animate);
  }

  yearSlider.addEventListener("input", (evt) => {
    setYear(evt.target.value);
  });

  playButton.addEventListener("click", () => {
    isPlaying = !isPlaying;
    playButton.classList.toggle("icon-play", !isPlaying);
    playButton.classList.toggle("icon-pause", isPlaying);
    playButton.setAttribute("aria-label", isPlaying ? "Pause timeline" : "Play timeline");
    playButton.setAttribute("title", isPlaying ? "Pause timeline" : "Play timeline");
  });

  windowSelect.addEventListener("change", updateUI);
  [citiesToggle, warsToggle, refsToggle].forEach((toggle) => toggle.addEventListener("change", updateUI));

  document.querySelector(".book-jumps").addEventListener("click", (evt) => {
    const button = evt.target.closest("button[data-year]");
    if (!button) return;
    setYear(Number(button.dataset.year));
  });

  timelineRail.addEventListener("click", (evt) => {
    const button = evt.target.closest("button[data-rail-year]");
    if (!button) return;
    setYear(Number(button.dataset.railYear));
  });

  eventList.addEventListener("click", (evt) => {
    const button = evt.target.closest("button[data-select-event]");
    if (!button) return;
    const event = events.find((item) => item.id === button.dataset.selectEvent);
    if (event) {
      setSelected("event", event.id);
      setYear(event.start);
    }
  });

  referenceList.addEventListener("click", (evt) => {
    const button = evt.target.closest("button[data-ref]");
    if (!button) return;
    setSelected("reference", button.dataset.ref);
  });

  document.addEventListener("click", (evt) => {
    const sourceLink = evt.target.closest("a[data-source-url]");
    if (!sourceLink) return;
    evt.preventDefault();
    openSource(sourceLink.href);
  });

  mapSelectionCard.addEventListener("click", (evt) => {
    const closeButton = evt.target.closest(".callout-close");
    if (!closeButton) return;
    selected = null;
    updateUI();
  });

  window.addEventListener("resize", renderMapSelectionCard);

  dialogClose.addEventListener("click", () => referenceDialog.close());
  referenceDialog.addEventListener("click", (evt) => {
    if (evt.target === referenceDialog) referenceDialog.close();
  });

  canvas.addEventListener("click", (evt) => {
    const point = canvasPoint(evt);
    const target = findCityHit(point.x, point.y) || findHit(point.x, point.y);
    if (target) setSelected(target.kind, target.id);
  });

  canvas.addEventListener("mousemove", (evt) => {
    const point = canvasPoint(evt);
    pointer = findCityHit(point.x, point.y) || findHit(point.x, point.y);
    canvas.style.cursor = pointer ? "pointer" : "default";
    if (!pointer) {
      setHoverHint("Click a city, land, river, or reference dot.");
      return;
    }
    if (pointer.kind === "reference") setHoverHint(`Reference: ${pointer.label}`);
    else {
      const target = lookupTarget(pointer);
      setHoverHint(target ? target.name || target.title || target.ref : "Map detail");
    }
  });

  canvas.addEventListener("mouseleave", () => {
    pointer = null;
    canvas.style.cursor = "default";
    setHoverHint("Click a city, land, river, or reference dot.");
  });

  updateUI();
  requestAnimationFrame(animate);
}());
