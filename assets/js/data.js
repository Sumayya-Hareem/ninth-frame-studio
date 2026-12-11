/* Content for the studio: packages, backdrops, time slots, portfolio and journal. */
(function () {
  "use strict";
  var NF = (window.NF = window.NF || {});

  NF.PK = [
    { id: "head", name: "Headshot", mins: 30, looks: 1, bds: 1, imgs: 5, people: "1 person", days: 5, price: 9000, best: "Profiles, CVs and team pages", blurb: "A clean, current photograph of you. Half an hour, one outfit, one backdrop, and a quiet room to settle into it." },
    { id: "port", name: "Portrait session", mins: 60, looks: 2, bds: 2, imgs: 12, people: "1 or 2 people", days: 7, price: 18000, best: "Personal portraits, creatives, couples", blurb: "Room to relax, change your look and try different expressions. This is where the best frames tend to turn up." },
    { id: "fam", name: "Family session", mins: 90, looks: 3, bds: 3, imgs: 20, people: "Up to 6 people", days: 10, price: 30000, best: "Families, groups, milestones", blurb: "Time for the whole group, then pairs, then each person alone. Children are welcome and breaks are built in." }
  ];
  NF.BD = [
    { id: "arctic", name: "Arctic", c: "#eef0f1" }, { id: "fog", name: "Fog", c: "#b7bdc3" }, { id: "slate", name: "Slate", c: "#5a646e" }, { id: "bone", name: "Bone", c: "#e3d9c9" },
    { id: "clay", name: "Clay", c: "#b5634a" }, { id: "sage", name: "Sage", c: "#9cad97" }, { id: "midnight", name: "Midnight", c: "#212c46" }, { id: "mustard", name: "Mustard", c: "#d3a22e" }
  ];
  NF.SLOTS = ["10:00", "11:30", "13:00", "14:30", "16:00", "17:30"];
  NF.pk = function (id) { return NF.PK.filter(function (p) { return p.id === id; })[0]; };
  NF.bd = function (id) { return NF.BD.filter(function (b) { return b.id === id; })[0]; };

  /* Portfolio: the file, the category and the shape of its frame. */
  var W = [
    ["p01", "portrait", "Portrait session", "2/3"], ["p02", "portrait", "Long exposure portrait", "4/5"], ["p03", "portrait", "Portrait session", "2/3"],
    ["p04", "portrait", "Long exposure portrait", "2/3"], ["p05", "portrait", "Portrait session", "3/4"], ["p06", "portrait", "Portrait session", "3/2"],
    ["p07", "portrait", "Portrait session", "2/3"], ["p08", "portrait", "Portrait session", "4/5"], ["p09", "portrait", "Portrait session", "2/3"],
    ["p11", "portrait", "Portrait session", "3/2"], ["p12", "portrait", "Portrait session", "2/3"], ["p14", "portrait", "On location", "4/5"],
    ["p17", "portrait", "Editorial", "3/4"],
    ["p13", "headshot", "Headshot", "2/3"], ["p15", "headshot", "Headshot", "2/3"], ["p16", "headshot", "Headshot", "3/4"],
    ["p18", "headshot", "Headshot", "1/1"], ["p19", "headshot", "Headshot", "2/3"], ["p20", "headshot", "Headshot", "3/4"],
    ["s1", "studio", "In the studio", "2/3"], ["s2", "studio", "In the studio", "3/2"], ["s3", "studio", "In the studio", "3/2"],
    ["s4", "studio", "In the studio", "3/2"], ["s5", "studio", "In the studio", "2/3"], ["s6", "studio", "In the studio", "3/2"]
  ];
  NF.WORK = W.map(function (w) { return { id: w[0], photo: w[0], cat: w[1], cap: w[2], r: w[3] }; });
  NF.CATS = [["all", "All"], ["portrait", "Portraits"], ["headshot", "Headshots"], ["studio", "In the studio"]];

  NF.POSTS = [
    { id: "what-to-wear", title: "What to wear to a portrait session", cat: "Preparing", date: "2026-12-04", photo: "p03", mins: 3,
      intro: "Clothes decide how a portrait feels before anyone looks at the face. A few simple choices make the difference.",
      body: ["Choose what you already feel good in. If you spend the first ten minutes tugging at a collar, it will show in every frame, so wear something you would be comfortable in all day.",
        "Keep the pattern quiet. Fine stripes and small checks can shimmer on camera, and large logos pull the eye away from you. Plain fabrics with some texture, such as knit, linen or cotton, photograph beautifully.",
        "Bring two or three options, not ten. For a Portrait session we plan two looks, so one darker and one lighter piece gives you a real change without a long wait between them.",
        "Think about the backdrop. Dark clothes on dark paper will merge, and pale clothes on pale paper can wash out. We will talk it through at the start, and you can always change your mind on the day.",
        "Finally, press everything the night before and wear comfortable underlayers. Collars, hems and sleeves show more in a close frame than you would expect."] },
    { id: "plain-backdrop", title: "Why we shoot headshots on a plain backdrop", cat: "Headshots", date: "2026-11-27", photo: "p20", mins: 3,
      intro: "A plain backdrop is not a lack of ideas. For a headshot it is the idea.",
      body: ["A headshot has one job: to show a person clearly and honestly. A plain backdrop keeps everything in the frame about you, with nothing behind to compete for attention.",
        "It also ages well. Busy locations tie a photograph to a moment, a trend or a place, while a calm grey or off-white background stays current for years and works on any platform, from a profile photo to a printed brochure.",
        "A simple background is flexible too. Teams can shoot in different weeks and still look like one group, and a designer can crop, resize or place the photo on any colour without fighting the picture.",
        "That does not mean every headshot looks the same. Light direction, distance, a slight turn of the shoulders and the moment we choose all change the result. We spend our time on those things instead."] },
    { id: "black-and-white", title: "Black and white or colour?", cat: "Craft", date: "2026-11-19", photo: "p07", mins: 4,
      intro: "Every session is delivered in both. Here is how we decide which one to lead with.",
      body: ["Colour tells you what a moment looked like. Black and white tells you what it felt like. Without colour, the eye goes to shape, expression and light.",
        "Black and white works best when the face is the subject: strong window-style light, a close crop, or an expression that is quiet and direct. It is also forgiving of mixed clothing colours and uneven skin tones.",
        "Colour is better when the colour is part of the story, such as a favourite scarf, a bright backdrop, or a family group where different outfits help you tell people apart.",
        "We shoot with both in mind and give you every selected photograph in each version. Most people end up choosing one or two favourites in black and white, even when they came expecting colour."] },
    { id: "children", title: "Preparing children for a family session", cat: "Families", date: "2026-11-11", photo: "s1", mins: 4,
      intro: "Children are not difficult to photograph. They just need a plan that suits them.",
      body: ["Book around their day. Mid-morning and early afternoon are usually best, after a meal and before the tired part of the day. A hungry or sleepy child makes everyone's session harder.",
        "Tell them what will happen, in plain words. A photographer will take your picture, you will stand on some paper, and then you can go home. Younger children like to know the camera will not hurt, and older ones like to be asked their opinion.",
        "Bring a drink and a quiet snack, and let us know if a child needs a break. The Family session is 90 minutes for a reason: there is time to stop, play and come back.",
        "Do not ask for a smile on command. We would rather catch a real laugh, which usually arrives when the grown-ups stop performing and start enjoying themselves."] },
    { id: "one-softbox", title: "How we light a face with one softbox", cat: "Craft", date: "2026-10-30", photo: "s4", mins: 4,
      intro: "Most of our portraits start from a single large light and a simple idea about where to put it.",
      body: ["One large, soft light placed to the side and slightly above the face creates gentle shadows that show the shape of the cheek, the nose and the brow. The bigger the light is, the softer those shadows become.",
        "A white card or sheet on the opposite side bounces a little light back into the shadows. Moving it closer fills them in, and moving it away lets them deepen. The same face can look calm, serious or dramatic from that one change.",
        "We keep the light close to the subject. Distance makes light harder, so a softbox that is near to you will look softer than the same softbox across the room.",
        "None of this needs expensive equipment. A window, a sheet and a patient eye will teach you most of it, and the rest is practice."] },
    { id: "retouching", title: "What retouching means here", cat: "Process", date: "2026-10-18", photo: "p19", mins: 3,
      intro: "We retouch every photograph we deliver. This is what we change and what we leave alone.",
      body: ["We remove what is temporary: a blemish that appeared this morning, a stray hair, a crease in the backdrop, dust on a lens. We balance the tones, clean up the colour and make sure the skin looks like skin.",
        "We leave what is permanent. Freckles, lines, scars and the shape of your face are part of how people recognise you, and a portrait that removes them is not a portrait of you.",
        "If something bothers you, say so. Tell us when you choose your photographs and we will adjust it, within reason, as part of the session.",
        "Every Portrait and Family session includes retouching of all chosen photographs, and the Headshot includes five. Extra photographs can be added later."] }
  ];
  NF.postById = function (id) { return NF.POSTS.filter(function (p) { return p.id === id; })[0]; };
})();
