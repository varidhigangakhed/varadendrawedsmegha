/**
 * Wedding Invitation Configuration
 * --------------------------------
 * Edit ONLY this file to change names, parents, dates, venue, events ("flow"),
 * countdown target, verse/blessing, music, photos, or RSVP endpoint.
 */
window.KM_INVITE = {
  lang: "en",

  // Couple & Hero details
  groom: {
    name: "Varadendra",
    relationLabel: "Son of",
    parents: "Sri Venkobarao Gangakhed & Smt Chandrakala Gangakhed",
    photo: "photos/groom.jpg", // Replace with your photo path anytime
  },
  bride: {
    name: "Megha",
    relationLabel: "Daughter of",
    parents: "Sri Ravi Joshi & Smt Vijaya Lakshmi Joshi",
    photo: "photos/bride.jpg", // Replace with your photo path anytime
  },

  invocation: "|| Om Shree Ganeshaya Namah ||",
  dateRangeShort: "22 February 2027",
  dateRangeHero: "Monday, 22 February 2027",
  venue: "Sri Sujayeendra Teertha Kalyana Mantapa, Raichur",
  mapUrl: "https://maps.app.goo.gl/pA5JyBLjwPiPWBXH8",
  hashtag: "", // Optional: e.g. "#VaradendraWedsMegha"

  // Optional media (leave empty "" to use built-in illustrated/SVG visuals)
  media: {
    heroVideoHevc: "", // Optional portrait video for mobile e.g. "assets/hero-hevc.mp4"
    heroVideoMp4: "",  // Optional portrait MP4 fallback e.g. "assets/hero.mp4"
    music: "svsc moviemeghallo song lyrics.mp3",
  },

  // Countdown target (ISO 8601 with timezone offset)
  countdown: {
    target: "2027-02-22T07:45:00+05:30",
    ariaLabel: "Time remaining until the muhurtham",
    arrivedText: "The sacred hour has arrived",
  },

  // Wedding Journey ("flow") — add, remove, or reorder items freely!
  // The S-curve path, walking footprints, .ics calendar, and RSVP event pills adapt automatically.
  // Built-in icon choices: "haldi", "nadaswaram", "rings", "diya", "feast"
  events: [
    {
      name: "Muhurtham",
      dateLabel: "Monday, 22nd February 2027",
      time: "7:45 AM",
      venue: "Sri Sujayeendra Teertha Kalyana Mantapa, Raichur",
      mapUrl: "https://maps.app.goo.gl/pA5JyBLjwPiPWBXH8",
      icon: "nadaswaram",
      // Fields below are used for Add-to-Calendar (.ics)
      date: "2027-02-22",
      start: "07:45",
      durationMin: 90,
      note: "Muhurtham",
    },
    {
      name: "Reception",
      dateLabel: "Monday, 22nd February 2027",
      time: "12:00 PM",
      venue: "Sri Sujayeendra Teertha Kalyana Mantapa, Raichur",
      mapUrl: "https://maps.app.goo.gl/pA5JyBLjwPiPWBXH8",
      icon: "haldi",
      date: "2027-02-22",
      start: "12:00",
      durationMin: 120,
      note: "",
    },
  ],

  // Optional Verse / Story section (set enabled: false to hide this section)
  verse: {
    enabled: true,
    heading: "The Bond of Marriage",
    sub: "A Kannada verse on the sacred union",
    lang: "kn",
    showToggle: true,
    toggleToEn: "Read in English",
    toggleToNative: "Back to Kannada",
    lines: [
      { highlight: "ಹತ್ತು", text: " ಹೊಂದಾಣಿಕೆಗಳ ತಾಳೆ ನೋಡಿ", en: "<b class='kmx-poem__n'>Ten</b> matches weighed and found in harmony," },
      { highlight: "ಒಂಬತ್ತು", text: " ಗ್ರಹಗಳ ಶುಭಫಲ ಅರಿತು", en: "<b class='kmx-poem__n'>Nine</b> planets read and found in blessing," },
      { highlight: "ಎಂಟು", text: " ದಿಕ್ಕುಗಳಿಂದ ಬಂಧುಗಳ ಆಹ್ವಾನಿಸಿ", en: "<b class='kmx-poem__n'>Eight</b> directions calling their kin to gather," },
      { highlight: "ಏಳು", text: " ಹೆಜ್ಜೆಗಳ ಜೊತೆಯಾಗಿ ಇಟ್ಟು", en: "<b class='kmx-poem__n'>Seven</b> steps taken side by side," },
      { highlight: "ಆರು", text: " ರಸದೌತಣದ ಭೋಜನ ಬಡಿಸಿ", en: "<b class='kmx-poem__n'>Six</b> flavors served at the wedding feast," },
      { highlight: "ಪಂಚ", text: " ಭೂತಗಳೇ ಸಾಕ್ಷಿಯಾಗಿ", en: "<b class='kmx-poem__n'>Five</b> elements standing as witness," },
      { highlight: "ನಾಲ್ಕು", text: " ವೇದಗಳ ಮಂತ್ರ ಮೊಳಗಲು", en: "<b class='kmx-poem__n'>Four</b> Vedas echoing in prayer," },
      { highlight: "ಮೂರು", text: " ಗಂಟುಗಳ ಪ್ರೀತಿಯಿಂದ ಬೆಸೆದು", en: "<b class='kmx-poem__n'>Three</b> knots tied with love," },
      { highlight: "ಎರಡು", text: " ಮನಸ್ಸುಗಳು ಒಂದಾಗಿ ಸೇರುವ", en: "<b class='kmx-poem__n'>Two</b> hearts becoming one," },
      { highlight: "ಒಂದು", text: " ಅಪೂರ್ವ ಬಂಧದ ಅನುಬಂಧವೇ...", en: "<b class='kmx-poem__n'>A</b> wondrous bond is born..." },
    ],
    closing: "... ವಿವಾಹ ಬಂಧನ ...",
    closingEn: "...the bond of marriage.",
  },

  // Footer blessing & families
  footer: {
    greetLead: "We await your gracious presence",
    greetMain: "and your blessings",
    blessing: {
      enabled: true,
      lang: "kn",
      text: "ಪ್ರೀತಿ ಮತ್ತು ಧರ್ಮ ನೆಲೆಸಿರುವ ಮನೆಯೇ<br>ಬಾಳಿನ ಸೊಬಗು, ಅದುವೇ ನಿಜವಾದ ಫಲ.",
      en: "Where a home holds love and virtue,<br>that is its beauty and its reward.",
      toggleToEn: "Read in English",
      toggleToNative: "Back to Kannada",
    },
    familiesLead: "With love, from the families of",
    familyOne: "Sri Venkobarao Gangakhed & Smt Chandrakala Gangakhed",
    familyAnd: "and",
    familyTwo: "Sri Ravi Joshi & Smt Vijaya Lakshmi Joshi",
  },

  // Calendar & WhatsApp Share settings
  icsName: "Varadendra-Megha-wedding.ics",
  shareUrl: "https://varidhigangakhed.github.io/varadendrawedsmegha/",

  // UI Strings
  ui: {
    titleSuffix: "Wedding Invitation",
    entryLabel: "The Wedding Of",
    cta: "Open Invitation",
    at: "at",
    scroll: "Scroll",
    scrollAria: "Scroll down to the invitation details",
    coupleHeading: "The Couple",
    coupleSub: "Two families, many blessings, one timeless celebration.",
    eventsHeading: "The Wedding Journey",
    eventsSub: "Walk with us, function to function, to the sacred hour.",
    viewMap: "View Map",
    addCal: "Add to Calendar",
    share: "Share",
    bellPlay: "Play background music",
    bellPause: "Pause background music",
    musicMissing: "No music file configured in invite.config.js",
    toastCal: "Calendar file downloaded",
    toastCopied: "Invitation text copied",
    toastNoShare: "Sharing is not available here",
    shareGreeting: "Hi,",
    shareNews: "Big news: we're getting married! 🎉",
    shareBody: "Two families, a lot of love, and one celebration we'd truly love for you to be part of. A wedding feels complete only when the people we care about are there, and we're eagerly waiting to welcome you and celebrate together. ❤️",
    shareLinkLead: "The full schedule and directions are here:",
    shareBring: "Please bring your family along—we'll be counting down the days until we see you there and make some wonderful memories together! 😊",
    shareSignoff: "With love,",
    shareTitle: "{groom} & {bride} - Wedding Invitation",
    icsDirections: "Directions",
  },
};
