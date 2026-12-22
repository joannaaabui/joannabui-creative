/* Joanna Bui — Creative. Shared data for every view.
   Edit this file to change rolls, places, dates, captions, links.
   Photos live in /photos/<folder>/<n>.jpg (o: 1 = landscape, 0 = portrait). */
window.SITE = {
  name: "Joanna Bui",
  tagline: "Creative direction · Photography",
  city: "San Francisco",
  timeZone: "America/Los_Angeles",
  year: 2026,
  email: "joannaaabui@gmail.com",
  links: [
    { label: "Instagram", href: "https://www.instagram.com/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/joannabuii/" },
    { label: "X", href: "https://x.com/jiju_bui" },
    { label: "joannabui.com", href: "https://joannabui.com/" }
  ],
  about: {
    title: ["Off the", "clock"],
    issue: "Issue ©2026",
    rows: [
      ["Agent", "Joanna. Designer by day, photographer on weekends."],
      ["Method", "One camera. Only those who feel like it pose."],
      ["Visibility", "Low. It's their moment."],
      ["Contact", "mailto"],
      ["Bookings", "Let's grab a coffee. Or a banana latte."],
      ["Elsewhere", "links"]
    ],
    heroPhoto: ["snooty-fox-motel", 2],
    portrait: ["fraternal-friday", 1],
    portraitCaption: "©2024—2026",
    rec: "Rec · portrait coming"
  },
  intro: {
    archive: "Five series, one roll each, shot from the edge of the frame.",
    archive2: "Everything else is in the miscellany."
  }
};

/* The five rolls, in the order they appear on joannabui.com/creative.
   place / coords / date / camera are shown in the Archive table and roll opener — fill them in. */
window.ROLLS = [
  { id: "01", folder: "courtship", title: "Courtship", place: "San Francisco", coords: "37°47'N 122°24'W", date: "", camera: "",
    note: ["A pickup game, and ", "someone", " to show off for."],
    o: [0,0,0,0,0,0,0,0,0,0] },
  { id: "02", folder: "sol-del-tianguis", title: "Sol del Tianguis", place: "", coords: "", date: "", camera: "",
    note: ["Market light, ", "bought", " by the kilo."],
    o: [1,0,0,0,1,0,0,0,0,1,0,0,0] },
  { id: "03", folder: "fraternal-friday", title: "Fraternal Friday", place: "", coords: "", date: "", camera: "",
    note: ["Brothers, ", "by choice", "."],
    o: [1,0,1,1] },
  { id: "04", folder: "snooty-fox-motel", title: "Snooty Fox Motel", place: "", coords: "", date: "", camera: "",
    note: ["Check-in is ", "whenever", " you get there."],
    o: [0,0,0,0] },
  { id: "05", folder: "daydreamer", title: "Daydreamer", place: "", coords: "", date: "", camera: "",
    note: ["Eyes open, ", "somewhere", " else."],
    o: [0,0,0,0,0,0,0,0] }
];

/* Flat list of every photo (the wall uses all of them). */
window.PHOTOS = [];
window.ROLLS.forEach((r, ri) => {
  r.photos = r.o.map((o, i) => {
    const p = { id: window.PHOTOS.length, roll: ri, n: i + 1, src: `photos/${r.folder}/${i + 1}.jpg`, o };
    window.PHOTOS.push(p);
    return p;
  });
});
window.ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
