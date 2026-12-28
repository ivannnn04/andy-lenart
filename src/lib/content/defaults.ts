/**
 * The content the site ships with. The admin panel saves its edits to the
 * store (see store.ts); until something is saved — or when no store is
 * connected — the site shows this.
 */
import { BUILT_IN_TERMS } from "@/lib/moderation/terms";
import { DEFAULT_TEXTS } from "./texts";
import type { SiteContent } from "./types";

export const DEFAULT_CONTENT: SiteContent = {
  "settings": {
    "siteTitle": "Andy Lenárt",
    "siteDescription": "Andy Lenárt is an independent Eastern European artist based in London, creating garments with built-in listening experiences.",
    "contactEmail": "connect@andylenart.com",
    "roomAttempts": 5,
    "roomLockMinutes": 1,
    "roomHourlyTries": 30,
    "markReports": 3,
    "filterWords": BUILT_IN_TERMS,
    "nav": [
      {
        "label": "Manifesto",
        "href": "/#manifesto"
      },
      {
        "label": "Collections",
        "href": "/#collection"
      },
      {
        "label": "Listen",
        "href": "/#listen"
      },
      {
        "label": "Own",
        "href": "/#stay-connected"
      }
    ]
  },
  "home": {
    "heroLines": [
      "I grew up in a post-communist block",
      "with a mother who was a waitress."
    ],
    "heroTagline": "This is how it continues...",
    "preloader": {
      "lines": ["When I see concrete,", "I feel at home."],
      "track": ""
    },
    "manifesto": [
      "One night I dreamed I broke into the flat I grew up in and found strangers asleep in every room. I wasn’t there to take anything;",
      "I just sat on the floor ++in grief.++ That’s where this collection began."
    ],
    "owners": {
      "label": "FOR OWNERS",
      "title": "EVERY GARMENT HOLDS A WORLD OF SOUND",
      "steps": [
        {
          "title": "Tap the garment",
          "body": "Bring your smartphone to the garment logo in order to enter your Listening Room."
        },
        {
          "title": "Enter your word",
          "body": "Inside the garment, you will find a concept text. Enter the requested word to gain access."
        },
        {
          "title": "Listen and leave a mark",
          "body": "Hear the full track, then enter The Staircase: a **collective wall** shared by everyone who **owns a piece** from this collection, wherever they are."
        }
      ],
      "statement": "THE ALBUM LIVES INSIDE THE COLLECTION.",
      "statementBold": "WHEN THE LAST PIECE IS SOLD, IT GOES EVERYWHERE."
    },
    "stayConnected": {
      "title": "Hear when the next piece is out",
      "subtitle": "Follow the collection. Receive an email when the next garment is ready."
    }
  },
  "privacy": {
    "title": "Privacy policy",
    "updated": "9 November 2026",
    "body": "This policy explains what personal information this website collects, why, and what you can do about it. The website is run by **Andy Lenárt** (“we”, “us”), London, United Kingdom. For anything about your information, write to connect@andylenart.com.\n\n## What we collect and why\n\n- **Requests for a piece.** When you use “Request this piece”, we receive your name, city, email address and message. We use them to reply to you and, if you go ahead, to arrange your order. The legal basis is taking steps at your request before entering into a contract.\n- **Stay connected.** When you sign up, we receive your name, email address and any message. We use them to tell you when the next garment is ready. The legal basis is your consent: you can withdraw it at any time by emailing us, and we will remove your details.\n- **The Staircase.** If you own a garment and leave a mark on The Staircase, we keep the text, name and city you enter, the number of your garment and the time. Your mark is public: it is shown to everyone who can enter a Listening Room, so please use a nickname and do not include personal details such as your full name, address or phone number. The legal basis is your consent: email us and we will take your mark down. Anyone who can see the wall can report a mark as spam or abusive; a mark reported by several visitors is taken off the wall until we review it. We may hide or remove marks that are abusive or share someone’s personal details. To count each report once we keep a one-way code made from the reporter’s IP address, never the address itself; it is deleted with the mark or when we restore it.\n- **Spam protection.** To stop the forms from being flooded and Listening Room words from being guessed, we briefly keep a count of submissions and entry attempts for each IP address (for entry attempts, only a one-way code made from it). The count is deleted after one hour. The legal basis is our legitimate interest in keeping the website working.\n\nWe do not sell your information or share it for marketing.\n\n## Cookies\n\nWe only use cookies the website needs to work:\n\n- **Listening Room access.** After you enter the word printed inside your garment, a cookie remembers that you may enter that room, for one year.\n- **Entry attempts.** A cookie counts wrong words for up to one hour, and after several wrong attempts closes the room for a short while.\n\nWe do not use analytics or advertising cookies.\n\n## Where your information is kept\n\nThe website is hosted by Vercel, and its information and uploaded files are stored with Supabase. These providers act on our behalf and may process information outside the United Kingdom, including in the United States, with the safeguards UK data protection law requires.\n\n## How long we keep it\n\n- Requests: 24 months after our last contact, unless an order means we must keep them longer, for example for tax records.\n- Stay connected: until you unsubscribe.\n- Staircase marks: for as long as The Staircase exists, or until you ask us to remove yours.\n\n## Your rights\n\nUnder UK data protection law you can ask us for a copy of your information, ask us to correct or delete it, object to or restrict how we use it, and ask for it in a portable form. Where we rely on your consent, you can withdraw it at any time. Write to connect@andylenart.com and we will reply within one month.\n\nIf you are unhappy with how we handle your information, you can complain to the Information Commissioner’s Office (ico.org.uk).\n\n## Changes to this policy\n\nWe will update this page if the way we handle information changes. The date at the top shows when it last changed."
  },
  "garments": [
    {
      "slug": "born-by-the-pelican-sculpture",
      "previewOnHome": true,
      "no": "01",
      "titleLines": [
        "Born by the",
        "Pelican Sculpture"
      ],
      "status": "Available · 12 left",
      "cardImage": {
        "src": "/images/garment-01.webp",
        "alt": "Garment 01: white coat with hand-drawn black lettering, worn on concrete steps beneath tower blocks"
      },
      "tagline": "One can depart, but the place does not release you.",
      "price": "£1,600",
      "preview": {
        "src": "/audio/garment-01-preview.aac",
        "duration": "0:30",
        "waveform": [
          18,
          20,
          23,
          24,
          23,
          24,
          26,
          26,
          27,
          29,
          28,
          27,
          29,
          32,
          29,
          32,
          28,
          31,
          28,
          26,
          24,
          33,
          30,
          28,
          31,
          26,
          26,
          26,
          29,
          28,
          27,
          30,
          31,
          31,
          29,
          29,
          29,
          28,
          27,
          25,
          21,
          12,
          4,
          4,
          4,
          4,
          4,
          4
        ]
      },
      "page": true,
      "availability": "Limited edition · 12 remaining",
      "remaining": "12 remaining",
      "size": "One size",
      "gallery": [
        {
          "src": "/images/garment-01-main.webp",
          "alt": "White coat with hand-drawn black lettering, worn on concrete steps beneath tower blocks",
          "width": 1446,
          "height": 1760
        },
        {
          "src": "/images/garment-01-2.webp",
          "alt": "Model in the coat with painted beige sleeves, a blue checked bag over her shoulder, in front of a brutalist housing block",
          "width": 1253,
          "height": 1875
        },
        {
          "src": "/images/garment-01-4.webp",
          "alt": "Model in the coat on concrete steps beside a handrail, holding a large blue checked bag",
          "width": 1253,
          "height": 1875
        },
        {
          "src": "/images/garment-01-5.webp",
          "alt": "Model on a concrete ledge swinging a string bag of oranges against a blue sky and tower blocks",
          "width": 1253,
          "height": 1875
        }
      ],
      "requestPhoto": 2,
      "details": [
        {
          "title": "Fabric & Making"
        },
        {
          "title": "Sizing"
        },
        {
          "title": "Shipping"
        },
        {
          "title": "Sound tech & Listening Rooms"
        }
      ],
      "concept": {
        "paragraphs": [
          "To ++return++ is always, in some way, to ++depart++. We carry the concept of home like a subtle, persistent weight. Opening this collection, the first piece explores our pull towards places we can no longer ++reach++, and why certain environments, objects, and felt stillness hold onto us even after we’ve let go.",
          "It is haunting how deeply we are carved out by the everyday world around us."
        ],
        "image": {
          "src": "/images/garment-01-concept.webp",
          "alt": "Black-and-white photo of a hand resting on a tiled wall sprayed with graffiti, tower blocks behind",
          "width": 1836,
          "height": 1056
        },
        "quote": "“Lying in squares made out of concrete.”"
      },
      "credits": [
        {
          "name": "Jasiek Szczepańczyk",
          "role": "Music composer, Producer & Audio Engineer"
        },
        {
          "name": "Andy Lenárt",
          "role": "Lyricist, Spoken Word Artist & Creative Director"
        }
      ],
      "inside": {
        "title": [
          "Listening Room only",
          "its owners can enter"
        ],
        "paragraphs": [
          "Wearing this coat gives you access to a **private listening space.** Tapping the garment and inputting the keyword printed inside unlocks your design’s distinct **ambient track**, part of a 10-piece sound collection.",
          "Each room leads directly into **The Staircase: a communal digital space** where owners of every piece connect to share their thoughts."
        ],
        "image": {
          "src": "/images/room-glimpse-born-by-the-pelican-sculpture.webp",
          "alt": "Blurred glimpse of the Born by the Pelican Sculpture Listening Room",
          "width": 1120,
          "height": 720
        }
      },
      "room": {
        "enabled": true,
        "keyword": "andy",
        "gate": {
          "text": "Enter the **third word** of the concept text, found inside your garment.",
          "note": "(Excludes title & collection name)",
          "error": "Incorrect word. Check the **concept text** printed inside the garment and try again, following the guide above."
        },
        "photo": {
          "src": "/images/garment-01-4.webp",
          "alt": "Model in the coat on concrete steps beside a handrail, holding a large blue checked bag",
          "width": 1253,
          "height": 1875
        },
        "track": "/audio/garment-01-track.m4a",
        "lyrics": [
          {
            "time": 57.33,
            "text": "Vytvořeni z betonu,",
            "end": 58.82
          },
          {
            "time": 60.31,
            "text": "nevinnost uzavřena v blocích.",
            "end": 62.66
          },
          {
            "time": 70.68,
            "text": "The cave that held you at your arrival.",
            "end": 74.63
          },
          {
            "time": 76.18,
            "text": "The one you aimed for when falling endlessly,",
            "end": 79.3
          },
          {
            "time": 82.77,
            "text": "coming back persistently.",
            "end": 84.42
          },
          {
            "time": 87.28,
            "text": "Recognition and the weight of places.",
            "end": 90.08
          },
          {
            "time": 95.03,
            "text": "Život vás všech",
            "end": 96.19
          },
          {
            "time": 97.56,
            "text": "v částech nás samých.",
            "end": 99.11
          },
          {
            "time": 100.72,
            "text": "V kruzích.",
            "end": 101.83
          },
          {
            "time": 108.6,
            "text": "The circles of livelihood",
            "end": 110.63
          },
          {
            "time": 111.38,
            "text": "nad námi proudí.",
            "end": 113.47
          },
          {
            "time": 114.39,
            "text": "S životem v rukou,",
            "end": 116
          },
          {
            "time": 116.88,
            "text": "we are reaching for unity.",
            "end": 119.14
          },
          {
            "time": 120.37,
            "text": "Lying in squares made out of concrete.",
            "end": 123.94
          },
          {
            "time": 127.86,
            "text": "You are feeling the warmth of your own echo.",
            "end": 131.27
          },
          {
            "time": 132.88,
            "text": "Tváře, co tě zformovaly.",
            "end": 134.95
          },
          {
            "time": 136.88,
            "text": "My endless mirrors that could not feel more distant.",
            "end": 140.93
          },
          {
            "time": 141.59,
            "text": "Yet it is me, it is us.",
            "end": 146.02
          },
          {
            "time": 159.4,
            "text": "I am guiding you home",
            "end": 160.55
          },
          {
            "time": 160.6,
            "text": "Já vedu tě domů",
            "end": 162.4
          },
          {
            "time": 165.15,
            "text": "Where the world is open",
            "end": 166.75
          },
          {
            "time": 166.8,
            "text": "Kde svět je otevřen",
            "end": 168.4
          },
          {
            "time": 171.95,
            "text": "There are four walls",
            "end": 173.05
          },
          {
            "time": 173.05,
            "text": "Jsou tam čtyři stěny",
            "end": 174.7
          },
          {
            "time": 177.2,
            "text": "Where you will find",
            "end": 178.75
          },
          {
            "time": 178.75,
            "text": "Kde najdeš",
            "end": 180.2
          },
          {
            "time": 183,
            "text": "Your endless time",
            "end": 184.35
          },
          {
            "time": 184.35,
            "text": "Tvůj nekonečný čas",
            "end": 186.35
          },
          {
            "time": 186.8,
            "text": "In one moment",
            "end": 187.65
          },
          {
            "time": 187.7,
            "text": "V jednom momentu",
            "end": 188.85
          },
          {
            "time": 191.65,
            "text": "The one you never believed was yours",
            "end": 194.75
          },
          {
            "time": 194.75,
            "text": "Ten, co jsi nikdy nevěřil, že ti patřil",
            "end": 196.95
          },
          {
            "time": 198.9,
            "text": "And you might have been right all along",
            "end": 203.55,
            "words": [198.9, 199.18, 199.42, 199.66, 199.92, 200.22, 202.88, 203.15]
          },
          {
            "time": 203.55,
            "text": "A možná jsi měl celou dobu pravdu",
            "end": 204.35
          }
        ],
        "verse": [
          "I look for truth in the early 2000s.",
          "I look for reimagined fragments of us",
          "in the simplicity of early technology.",
          "I pull the white noise closer to me, hoping it will take me along."
        ],
        "collage": "pelican"
      }
    },
    {
      "slug": "paper-walls",
      "previewOnHome": true,
      "no": "02",
      "titleLines": [
        "Paper Walls"
      ],
      "status": "Next release · Notify me",
      "statusHref": "#stay-connected",
      "tagline": "Not yet released",
      "price": "",
      "preview": {
        "src": "/audio/garment-02-preview.aac",
        "duration": "0:30"
      },
      "page": false,
      "availability": "",
      "remaining": "",
      "size": "One size",
      "gallery": [],
      "requestPhoto": 0,
      "details": [
        {
          "title": "Fabric & Making"
        },
        {
          "title": "Sizing"
        },
        {
          "title": "Shipping"
        },
        {
          "title": "Sound tech & Listening Rooms"
        }
      ],
      "concept": {
        "paragraphs": [],
        "image": {
          "alt": "",
          "width": 1836,
          "height": 1056
        },
        "quote": ""
      },
      "credits": [],
      "inside": {
        "title": [],
        "paragraphs": [],
        "image": {
          "src": "/images/room-glimpse-paper-walls.webp",
          "alt": "Blurred glimpse of the Paper Walls Listening Room",
          "width": 1120,
          "height": 720
        }
      },
      "room": {
        "enabled": true,
        "keyword": "andy02",
        "gate": {
          "text": "Enter the **third word** of the concept text, found inside your garment.",
          "note": "(Excludes title & collection name)",
          "error": "Incorrect word. Check the **concept text** printed inside the garment and try again, following the guide above."
        },
        "photo": {
          "src": "/images/room-02-photo-paper-walls.webp",
          "alt": "Black-and-white photo of two men at a table in front of a bookcase",
          "width": 464,
          "height": 298
        },
        "track": "/audio/paper-walls-track.m4a",
        "lyrics": [
          {
            "time": 26.6,
            "text": "Sdíleni se stěnami.",
            "end": 28.45
          },
          {
            "time": 29.45,
            "text": "My life overlapping with yours.",
            "end": 31.7
          },
          {
            "time": 34.9,
            "text": "The beautiful dance of voices.",
            "end": 36.87
          },
          {
            "time": 40.2,
            "text": "Your life travels so far,",
            "end": 42
          },
          {
            "time": 42.45,
            "text": "I can hear its story.",
            "end": 44
          },
          {
            "time": 48.08,
            "text": "Spojeni linkami zvuku,",
            "end": 49.31
          },
          {
            "time": 52.02,
            "text": "zamotáni v pavučině osudů druhých.",
            "end": 55.04
          },
          {
            "time": 58.8,
            "text": "About you, with you whilst apart.",
            "end": 64.2
          },
          {
            "time": 67.6,
            "text": "Whilst apart…",
            "end": 68.6
          },
          {
            "time": 71.95,
            "text": "The sound of your laugh,",
            "end": 73.55
          },
          {
            "time": 75.55,
            "text": "the sound of your crying,",
            "end": 77.05
          },
          {
            "time": 78.85,
            "text": "the sound of your exchange.",
            "end": 82.1
          },
          {
            "time": 84.37,
            "text": "Kde můj život začíná a kde končí tvůj.",
            "end": 86.85
          },
          {
            "time": 88.95,
            "text": "Where my life ends and yours begins.",
            "end": 91.49
          },
          {
            "time": 94,
            "text": "Cizinci vesmíru,",
            "end": 95.27
          },
          {
            "time": 95.8,
            "text": "sousedé lidstva.",
            "end": 96.96
          },
          {
            "time": 99.64,
            "text": "Šum mého života.",
            "end": 101.76
          },
          {
            "time": 104.18,
            "text": "Your eyes reflecting in my window.",
            "end": 106.53
          },
          {
            "time": 110.23,
            "text": "Transparent walls holding your hopes.",
            "end": 113.54
          },
          {
            "time": 116.28,
            "text": "Every layer with every little story",
            "end": 120.55
          },
          {
            "time": 121.78,
            "text": "and you always trusting them…",
            "end": 125.7
          },
          {
            "time": 128.85,
            "text": "…and you always trusting them.",
            "end": 132.6
          },
          {
            "time": 138.55,
            "text": "And when the sun touches the concrete walls,",
            "end": 142.65
          },
          {
            "time": 143.75,
            "text": "you know it’s the morning.",
            "end": 147.9,
            "words": [143.75, 144.05, 144.35, 147.05, 147.3]
          }
        ],
        "verse": [],
        "collage": "paper-walls"
      }
    },
    {
      "slug": "the-blueprint",
      "previewOnHome": false,
      "no": "03",
      "titleLines": [
        "The Blueprint"
      ],
      "status": "Coming soon",
      "tagline": "Not yet released",
      "price": "",
      "preview": {
        "src": "/audio/garment-05-preview.aac",
        "duration": "0:30"
      },
      "page": false,
      "availability": "",
      "remaining": "",
      "size": "One size",
      "gallery": [],
      "requestPhoto": 0,
      "details": [
        {
          "title": "Fabric & Making"
        },
        {
          "title": "Sizing"
        },
        {
          "title": "Shipping"
        },
        {
          "title": "Sound tech & Listening Rooms"
        }
      ],
      "concept": {
        "paragraphs": [],
        "image": {
          "alt": "",
          "width": 1836,
          "height": 1056
        },
        "quote": ""
      },
      "credits": [],
      "inside": {
        "title": [],
        "paragraphs": [],
        "image": {
          "src": "/images/room-glimpse-the-blueprint.webp",
          "alt": "Blurred glimpse of the The Blueprint Listening Room",
          "width": 1120,
          "height": 720
        }
      },
      "room": {
        "enabled": true,
        "keyword": "andy03",
        "gate": {
          "text": "Enter the **third word** of the concept text, found inside your garment.",
          "note": "(Excludes title & collection name)",
          "error": "Incorrect word. Check the **concept text** printed inside the garment and try again, following the guide above."
        },
        "photo": {
          "src": "/images/room-03-photo-family.webp",
          "alt": "Black-and-white photo of a mother with two small children on her lap",
          "width": 201,
          "height": 265
        },
        "track": "/audio/the-blueprint-track.m4a",
        "lyrics": [
          {
            "time": 5.22,
            "text": "On a Sunday afternoon: four walls,",
            "end": 8.32
          },
          {
            "time": 8.32,
            "text": "a warm meal, and a circle of family.",
            "end": 11.6
          },
          {
            "time": 17.93,
            "text": "We are hearing a familiar voice coming from the radio.",
            "end": 23.28
          },
          {
            "time": 24.36,
            "text": "Dívají-li se však nepředpojatýma očima,",
            "end": 26.5
          },
          {
            "time": 27.25,
            "text": "nenaleznou stopy po nezaměstnanosti,",
            "end": 29.54
          },
          {
            "time": 30,
            "text": "podvyživených dětech či beznadějném stáří.",
            "end": 33.08
          },
          {
            "time": 34.25,
            "text": "And suddenly,",
            "end": 35.76
          },
          {
            "time": 38.15,
            "text": "the sun never left the sky.",
            "end": 40.37
          },
          {
            "time": 41.73,
            "text": "We existed in the ultimate palette of neons.",
            "end": 45.33
          },
          {
            "time": 47.01,
            "text": "We were the chosen ones.",
            "end": 49.78
          },
          {
            "time": 51.49,
            "text": "Doves flying above me,",
            "end": 53.78
          },
          {
            "time": 55.69,
            "text": "I am living in a flawless land.",
            "end": 57.94
          },
          {
            "time": 61.45,
            "text": "Slunce zjevilo se před námi, v blahobytu.",
            "end": 66.13
          },
          {
            "time": 67.88,
            "text": "Vždyť víš, že…v jednotě je síla…",
            "end": 73.11
          },
          {
            "time": 74.44,
            "text": "…že v jednotě je síla.",
            "end": 77.88
          },
          {
            "time": 134.2,
            "text": "The music played, the dance began,",
            "end": 140,
            "words": [134.2, 135.16, 136.22, 137.78, 138.32, 139.04]
          },
          {
            "time": 140.68,
            "text": "Community, joyous land,",
            "end": 146.22,
            "words": [140.68, 143.48, 145.56]
          },
          {
            "time": 147.08,
            "text": "The culture rich, the spirit high,",
            "end": 152.74,
            "words": [147.08, 147.4, 148.52, 150.08, 150.7, 151.42]
          },
          {
            "time": 153.04,
            "text": "A chance to forget about asking why.",
            "end": 158.5,
            "words": [153.04, 154.44, 154.6, 154.86, 155.6, 156.58, 157.62]
          },
          {
            "time": 159.34,
            "text": "But deep within, the truth did hide,",
            "end": 164.96,
            "words": [159.34, 159.6, 160.38, 162.44, 163.06, 163.3, 164.16]
          },
          {
            "time": 165.68,
            "text": "The cost of progress, the loss of pride,",
            "end": 171.12,
            "words": [165.68, 166.38, 166.76, 167.44, 169.78, 170, 170.3, 170.62]
          },
          {
            "time": 171.64,
            "text": "The iron grip, the lack of choice,",
            "end": 177.25,
            "words": [171.64, 171.86, 172.72, 174.74, 175.24, 175.84, 176.5]
          },
          {
            "time": 177.4,
            "text": "The hidden voices, the silenced noise.",
            "end": 183.12,
            "words": [177.4, 178.3, 179.32, 180.74, 181.4, 182.18]
          },
          {
            "time": 196.04,
            "text": "With passing nights and passing days,",
            "end": 199.92
          },
          {
            "time": 201.16,
            "text": "we’ve created our tomorrows.",
            "end": 204.5
          },
          {
            "time": 209.22,
            "text": "In forgiveness that we couldn’t see…",
            "end": 213.11
          },
          {
            "time": 213.2,
            "text": "…růžový oblak kouře zrozen z našich hodnot.",
            "end": 218.61
          },
          {
            "time": 221.2,
            "text": "The beauty of life stored in the idea of living.",
            "end": 227
          },
          {
            "time": 233.67,
            "text": "And the laughter of all of us",
            "end": 235.4
          },
          {
            "time": 235.5,
            "text": "with the hope in our hearts carried us through.",
            "end": 243.25
          },
          {
            "time": 246.2,
            "text": "Nekonečná naděje a nekonečná láska.",
            "end": 252.35
          },
          {
            "time": 258.29,
            "text": "Materiál změny.",
            "end": 260.6
          },
          {
            "time": 263.96,
            "text": "Ta látka, co hýbe světem.",
            "end": 269.95,
            "words": [263.96, 264.45, 267.78, 268.82, 269.1]
          },
          {
            "time": 279.49,
            "text": "The substance that moves the world.",
            "end": 281.46
          }
        ],
        "verse": [],
        "collage": "blueprint"
      }
    },
    {
      "slug": "soviet-sunset",
      "previewOnHome": false,
      "no": "04",
      "titleLines": [
        "Soviet Sunset"
      ],
      "status": "Coming soon",
      "tagline": "Not yet released",
      "price": "",
      "preview": {
        "src": "/audio/garment-06-preview.aac",
        "duration": "0:30"
      },
      "page": false,
      "availability": "",
      "remaining": "",
      "size": "One size",
      "gallery": [],
      "requestPhoto": 0,
      "details": [
        {
          "title": "Fabric & Making"
        },
        {
          "title": "Sizing"
        },
        {
          "title": "Shipping"
        },
        {
          "title": "Sound tech & Listening Rooms"
        }
      ],
      "concept": {
        "paragraphs": [],
        "image": {
          "alt": "",
          "width": 1836,
          "height": 1056
        },
        "quote": ""
      },
      "credits": [],
      "inside": {
        "title": [],
        "paragraphs": [],
        "image": {
          "src": "/images/room-glimpse-soviet-sunset.webp",
          "alt": "Blurred glimpse of the Soviet Sunset Listening Room",
          "width": 1120,
          "height": 720
        }
      },
      "room": {
        "enabled": true,
        "keyword": "andy04",
        "gate": {
          "text": "Enter the **third word** of the concept text, found inside your garment.",
          "note": "(Excludes title & collection name)",
          "error": "Incorrect word. Check the **concept text** printed inside the garment and try again, following the guide above."
        },
        "photo": {
          "src": "/images/room-04-photo-protest.webp",
          "alt": "Faded colour photo of a crowd in front of a monument covered in posters and flags",
          "width": 273,
          "height": 166
        },
        "track": "/audio/soviet-sunset-track.m4a",
        "lyrics": [
          {
            "time": 47.54,
            "text": "Architektonická tvorba není nikdy plně svobodná,",
            "end": 51.3
          },
          {
            "time": 54.42,
            "text": "je to tvorba kolektivní.",
            "end": 57.92
          },
          {
            "time": 81.2,
            "text": "Standing",
            "end": 82.79
          },
          {
            "time": 86.85,
            "text": "on the other side,",
            "end": 88.55
          },
          {
            "time": 91.85,
            "text": "We witness…",
            "end": 93.73
          },
          {
            "time": 95.05,
            "text": "…time passing.",
            "end": 96.5
          },
          {
            "time": 103.35,
            "text": "Frozen in moments,",
            "end": 105.12
          },
          {
            "time": 111.67,
            "text": "frozen in patterns.",
            "end": 114.4
          },
          {
            "time": 120.85,
            "text": "Vždy byli jsme spolu,",
            "end": 122.27
          },
          {
            "time": 128.53,
            "text": "v řadách,",
            "end": 129.7
          },
          {
            "time": 134.35,
            "text": "ve slibech a naději.",
            "end": 135.94
          },
          {
            "time": 159.05,
            "text": "Použitím věžových domů",
            "end": 162.5
          },
          {
            "time": 162.6,
            "text": "ztratilo sídliště uniformní vzhled, stalo se vzdušnějším",
            "end": 166.6
          },
          {
            "time": 166.7,
            "text": "a otevřelo pohled do krajiny.",
            "end": 170
          },
          {
            "time": 173.3,
            "text": "Ve slibech a naději.",
            "end": 177.5,
            "words": [173.3, 174.66, 175.98, 176.48]
          },
          {
            "time": 183,
            "text": "Ve slibech a naději.",
            "end": 186.2,
            "words": [183, 183.4, 184.68, 185.18]
          },
          {
            "time": 190.9,
            "text": "Ve slibech a naději.",
            "end": 193.9,
            "words": [190.9, 191.3, 192.42, 192.78]
          },
          {
            "time": 197,
            "text": "...a naděj.",
            "end": 198
          }
        ],
        "verse": [],
        "collage": "soviet-sunset"
      }
    },
    {
      "slug": "stations-of-comfort",
      "previewOnHome": false,
      "no": "05",
      "titleLines": [
        "Stations of Comfort"
      ],
      "status": "Coming soon",
      "dimmed": true,
      "tagline": "Not yet released",
      "price": "",
      "preview": {
        "src": "/audio/garment-07-preview.aac",
        "duration": "0:30"
      },
      "page": false,
      "availability": "",
      "remaining": "",
      "size": "One size",
      "gallery": [],
      "requestPhoto": 0,
      "details": [
        {
          "title": "Fabric & Making"
        },
        {
          "title": "Sizing"
        },
        {
          "title": "Shipping"
        },
        {
          "title": "Sound tech & Listening Rooms"
        }
      ],
      "concept": {
        "paragraphs": [],
        "image": {
          "alt": "",
          "width": 1836,
          "height": 1056
        },
        "quote": ""
      },
      "credits": [],
      "inside": {
        "title": [],
        "paragraphs": [],
        "image": {
          "src": "/images/room-glimpse-stations-of-comfort.webp",
          "alt": "Blurred glimpse of the Stations of Comfort Listening Room",
          "width": 1120,
          "height": 720
        }
      },
      "room": {
        "enabled": true,
        "keyword": "andy05",
        "gate": {
          "text": "Enter the **third word** of the concept text, found inside your garment.",
          "note": "(Excludes title & collection name)",
          "error": "Incorrect word. Check the **concept text** printed inside the garment and try again, following the guide above."
        },
        "photo": {
          "src": "/images/room-05-photo-sculpture.webp",
          "alt": "Black-and-white photo of a concrete sculpture between bushes in front of a housing block",
          "width": 122,
          "height": 165
        },
        "track": "/audio/stations-of-comfort-track.m4a",
        "lyrics": [
          {
            "time": 7.12,
            "text": "Your beloved objects on display.",
            "end": 10.24
          },
          {
            "time": 11.86,
            "text": "Čas a naše léta vystavena ve vitrínách.",
            "end": 16.13
          },
          {
            "time": 18.87,
            "text": "The space of sweetness,",
            "end": 20.32
          },
          {
            "time": 21.33,
            "text": "the streets with stations of comfort.",
            "end": 24.26
          },
          {
            "time": 26.61,
            "text": "Roses with sounds, my faded colours.",
            "end": 30.66
          },
          {
            "time": 32.82,
            "text": "Noc provází ty zvuky zvonku.",
            "end": 35.87
          },
          {
            "time": 37.97,
            "text": "Melodie vstupu a odchodu.",
            "end": 41.1
          },
          {
            "time": 43.38,
            "text": "The melody of entering and leaving.",
            "end": 46.11
          },
          {
            "time": 50.07,
            "text": "Vypili jsme příliš mnoho času",
            "end": 52.13
          },
          {
            "time": 55.67,
            "text": "nad sklenicí života.",
            "end": 57.57
          },
          {
            "time": 60.92,
            "text": "Vůně starých budov,",
            "end": 62.63
          },
          {
            "time": 67.67,
            "text": "otisk nás všech.",
            "end": 68.63
          },
          {
            "time": 72.79,
            "text": "We’ve drunk too much time",
            "end": 74.63
          },
          {
            "time": 79.44,
            "text": "over the glass of life.",
            "end": 81.47
          },
          {
            "time": 85.04,
            "text": "The smell of old buildings,",
            "end": 86.75
          },
          {
            "time": 91.51,
            "text": "the imprint of all of us.",
            "end": 93.6
          },
          {
            "time": 95.44,
            "text": "In the shadows of long night,",
            "end": 99.6
          },
          {
            "time": 100,
            "text": "glass bottles following your path,",
            "end": 104.13
          },
          {
            "time": 104.53,
            "text": "between walls, between us,",
            "end": 108.5
          },
          {
            "time": 108.5,
            "text": "finding symbols of your trust.",
            "end": 112.6
          },
          {
            "time": 114.05,
            "text": "Místo ztvárněno jen pro nás,",
            "end": 118
          },
          {
            "time": 118.45,
            "text": "čas setkání znovu a zas,",
            "end": 122.5
          },
          {
            "time": 123,
            "text": "bound to the rituals,",
            "end": 126.2
          },
          {
            "time": 127.15,
            "text": "we are bound to the rituals.",
            "end": 130.75
          },
          {
            "time": 167.8,
            "text": "Through changing times,",
            "end": 169.8,
            "words": [167.8, 168.42, 168.86]
          },
          {
            "time": 169.88,
            "text": "the years that passed,",
            "end": 172,
            "words": [169.88, 170.5, 170.94, 171.6]
          },
          {
            "time": 172.44,
            "text": "I am the temple with the neon signs.",
            "end": 176.2,
            "words": [172.44, 172.88, 173.22, 173.74, 174.58, 174.7, 175.36, 175.58]
          },
          {
            "time": 176.95,
            "text": "Through changing times,",
            "end": 178.7,
            "words": [176.95, 177.28, 177.78]
          },
          {
            "time": 178.88,
            "text": "the years that passed,",
            "end": 181,
            "words": [178.88, 179.4, 179.78, 180.2]
          },
          {
            "time": 181.44,
            "text": "I am the temple with the neon signs.",
            "end": 185.3,
            "words": [181.44, 181.86, 182.24, 183.14, 183.8, 184.18, 184.6, 184.88]
          },
          {
            "time": 185.95,
            "text": "Through changing times,",
            "end": 187.5,
            "words": [185.95, 186.52, 186.82]
          },
          {
            "time": 188,
            "text": "the years that passed,",
            "end": 189.8,
            "words": [188, 188.66, 188.96, 189.32]
          },
          {
            "time": 190.45,
            "text": "I am the temple with the neon signs.",
            "end": 194,
            "words": [190.45, 190.86, 191.3, 191.8, 192.42, 192.75, 193.05, 193.4]
          },
          {
            "time": 195,
            "text": "Through changing times,",
            "end": 196.6,
            "words": [195, 195.24, 195.78]
          },
          {
            "time": 196.9,
            "text": "the years that passed,",
            "end": 198.6,
            "words": [196.9, 197.4, 197.8, 198.2]
          },
          {
            "time": 199.55,
            "text": "I am the temple with the neon signs.",
            "end": 203.1,
            "words": [199.55, 199.85, 200.2, 200.6, 201.6, 201.85, 202.1, 202.5]
          }
        ],
        "verse": [],
        "collage": "stations-of-comfort"
      }
    },
    {
      "slug": "symmetrica",
      "previewOnHome": false,
      "no": "06",
      "titleLines": [
        "Symmetrica"
      ],
      "status": "Coming soon",
      "tagline": "Not yet released",
      "price": "",
      "preview": {
        "src": "/audio/garment-03-preview.aac",
        "duration": "0:30"
      },
      "page": false,
      "availability": "",
      "remaining": "",
      "size": "One size",
      "gallery": [],
      "requestPhoto": 0,
      "details": [
        {
          "title": "Fabric & Making"
        },
        {
          "title": "Sizing"
        },
        {
          "title": "Shipping"
        },
        {
          "title": "Sound tech & Listening Rooms"
        }
      ],
      "concept": {
        "paragraphs": [],
        "image": {
          "alt": "",
          "width": 1836,
          "height": 1056
        },
        "quote": ""
      },
      "credits": [],
      "inside": {
        "title": [],
        "paragraphs": [],
        "image": {
          "src": "/images/room-glimpse-symmetrica.webp",
          "alt": "Blurred glimpse of the Symmetrica Listening Room",
          "width": 1120,
          "height": 720
        }
      },
      "room": {
        "enabled": true,
        "keyword": "andy06",
        "gate": {
          "text": "Enter the **third word** of the concept text, found inside your garment.",
          "note": "(Excludes title & collection name)",
          "error": "Incorrect word. Check the **concept text** printed inside the garment and try again, following the guide above."
        },
        "photo": {
          "src": "/images/room-06-photo-tower.webp",
          "alt": "Black-and-white photo of a long housing block above trees",
          "width": 275,
          "height": 250
        },
        "track": "/audio/symmetrica-track.m4a",
        "lyrics": [
          {
            "time": 50.71,
            "text": "Moderní proudovou metodou tu budují sídliště",
            "end": 54.3
          },
          {
            "time": 54.3,
            "text": "pro padesát tisíc obyvatel.",
            "end": 57.12
          },
          {
            "time": 70.77,
            "text": "Pro padesát tisíc obyvatel.",
            "end": 73.47
          },
          {
            "time": 87.9,
            "text": "Of the colour that exposed me",
            "end": 91.46
          },
          {
            "time": 94.36,
            "text": "to life itself,",
            "end": 96
          },
          {
            "time": 97.36,
            "text": "where I see the meaning of myself, being one with stone",
            "end": 101.79
          },
          {
            "time": 102.71,
            "text": "that is yourself,",
            "end": 104.19
          },
          {
            "time": 105.81,
            "text": "the recognition of oneself.",
            "end": 109.63
          },
          {
            "time": 111.09,
            "text": "Poutavé vzory,",
            "end": 112.67
          },
          {
            "time": 113.75,
            "text": "součástí sebe.",
            "end": 115.43
          },
          {
            "time": 116.79,
            "text": "Rozeznání mě a tebe.",
            "end": 120.48
          },
          {
            "time": 125.2,
            "text": "Už dnes si našlo prvních deset tisíc obyvatel",
            "end": 128.1
          },
          {
            "time": 128.1,
            "text": "svůj nový domov.",
            "end": 129.92
          },
          {
            "time": 135.22,
            "text": "And as I stood there in the dark,",
            "end": 137.76
          },
          {
            "time": 137.76,
            "text": "I saw that I was standing in a world made out of patterns,",
            "end": 142.1
          },
          {
            "time": 142.1,
            "text": "light, and structure.",
            "end": 143.59
          },
          {
            "time": 143.59,
            "text": "Projected onto the walls, I could no longer see the skies.",
            "end": 147.93
          },
          {
            "time": 149.01,
            "text": "Surrounded by a square",
            "end": 150.21
          },
          {
            "time": 150.21,
            "text": "that is the definition of who I am and will be,",
            "end": 153.19
          },
          {
            "time": 153.65,
            "text": "what I will dream of, where I will go.",
            "end": 156.31
          },
          {
            "time": 156.31,
            "text": "Entertaining ideas, I will go wherever a contrast starts.",
            "end": 160.58
          },
          {
            "time": 161.3,
            "text": "Being called back, standing on the sea,",
            "end": 164.23
          },
          {
            "time": 164.79,
            "text": "further than any place.",
            "end": 166.94
          },
          {
            "time": 166.94,
            "text": "You will never stop shaping me,",
            "end": 169.72
          },
          {
            "time": 169.72,
            "text": "the one form that is me.",
            "end": 171.87
          },
          {
            "time": 173,
            "text": "The neon signs, the neon signs."
          },
          {
            "time": 178.4,
            "text": "The neon signs, the neon signs."
          }
        ],
        "verse": [],
        "collage": "symmetrica"
      },
      "dimmed": true
    },
    {
      "slug": "aliens-and-herons",
      "previewOnHome": false,
      "no": "07",
      "titleLines": [
        "Aliens and Herons"
      ],
      "cardTitle": "Aliens and Herons (Vetřelci a volavky)",
      "titleSize": 20,
      "status": "Coming soon",
      "tagline": "Not yet released",
      "price": "",
      "preview": {
        "src": "/audio/garment-04-preview.aac",
        "duration": "0:30"
      },
      "page": false,
      "availability": "",
      "remaining": "",
      "size": "One size",
      "gallery": [],
      "requestPhoto": 0,
      "details": [
        {
          "title": "Fabric & Making"
        },
        {
          "title": "Sizing"
        },
        {
          "title": "Shipping"
        },
        {
          "title": "Sound tech & Listening Rooms"
        }
      ],
      "concept": {
        "paragraphs": [],
        "image": {
          "alt": "",
          "width": 1836,
          "height": 1056
        },
        "quote": ""
      },
      "credits": [],
      "inside": {
        "title": [],
        "paragraphs": [],
        "image": {
          "src": "/images/room-glimpse-aliens-and-herons.webp",
          "alt": "Blurred glimpse of the Aliens and Herons Listening Room",
          "width": 1120,
          "height": 720
        }
      },
      "room": {
        "enabled": true,
        "keyword": "andy07",
        "gate": {
          "text": "Enter the **third word** of the concept text, found inside your garment.",
          "note": "(Excludes title & collection name)",
          "error": "Incorrect word. Check the **concept text** printed inside the garment and try again, following the guide above."
        },
        "photo": {
          "src": "/images/room-07-photo-hand.webp",
          "alt": "Black-and-white photo of a hand resting on a weathered stone sculpture",
          "width": 306,
          "height": 451
        },
        "track": "/audio/aliens-and-herons-track.m4a",
        "lyrics": [
          {
            "time": 90.45,
            "text": "Creating imagery,",
            "end": 92.67
          },
          {
            "time": 95.4,
            "text": "I am leaving your silhouette.",
            "end": 98.91
          },
          {
            "time": 100.72,
            "text": "In the black and white tone,",
            "end": 102.5
          },
          {
            "time": 105.75,
            "text": "I am exposing all light.",
            "end": 109.03
          },
          {
            "time": 110.61,
            "text": "V náručí včerejších dnů,",
            "end": 112.61
          },
          {
            "time": 113.27,
            "text": "bez pohybu,",
            "end": 114.47
          },
          {
            "time": 115.86,
            "text": "duch doby.",
            "end": 116.99
          },
          {
            "time": 118.2,
            "text": "V sochařské expresi,",
            "end": 120.03
          },
          {
            "time": 120.79,
            "text": "I see my days",
            "end": 123.04
          },
          {
            "time": 123.38,
            "text": "engraved in the familiarity of stone.",
            "end": 129.7
          },
          {
            "time": 133.46,
            "text": "In the crystal form,",
            "end": 135.39
          },
          {
            "time": 136,
            "text": "like the last day I saw you.",
            "end": 140
          },
          {
            "time": 143.44,
            "text": "Zvuk ticha odráží se,",
            "end": 145.57
          },
          {
            "time": 148.6,
            "text": "na zem klesá.",
            "end": 150.11
          },
          {
            "time": 151.06,
            "text": "The sound of silence echoes,",
            "end": 153.6
          },
          {
            "time": 155.99,
            "text": "falling to the ground.",
            "end": 158
          },
          {
            "time": 163.76,
            "text": "Objekty kamene,",
            "end": 165.22
          },
          {
            "time": 166.68,
            "text": "tvar dětství,",
            "end": 168.07
          },
          {
            "time": 168.79,
            "text": "space to hide.",
            "end": 170.27
          },
          {
            "time": 171.38,
            "text": "Němá tvář s anonymní tváří,",
            "end": 175.5
          },
          {
            "time": 176.3,
            "text": "showing a fragile face in solidity.",
            "end": 180
          },
          {
            "time": 181.56,
            "text": "Placed in stillness, surrounding blocks and land,",
            "end": 187.9
          },
          {
            "time": 189.1,
            "text": "our monumental art.",
            "end": 191.1
          },
          {
            "time": 191.65,
            "text": "With roots, facing blocks and your windows…",
            "end": 198.1
          },
          {
            "time": 199.5,
            "text": "…your windows.",
            "end": 200.9
          }
        ],
        "verse": [],
        "collage": "aliens-and-herons"
      },
      "dimmed": true
    },
    {
      "slug": "philosophy-of-form",
      "previewOnHome": false,
      "no": "08",
      "titleLines": [
        "Philosophy of Form"
      ],
      "status": "Coming soon",
      "dimmed": true,
      "tagline": "Not yet released",
      "price": "",
      "preview": {
        "src": "/audio/garment-08-preview.aac",
        "duration": "0:30"
      },
      "page": false,
      "availability": "",
      "remaining": "",
      "size": "One size",
      "gallery": [],
      "requestPhoto": 0,
      "details": [
        {
          "title": "Fabric & Making"
        },
        {
          "title": "Sizing"
        },
        {
          "title": "Shipping"
        },
        {
          "title": "Sound tech & Listening Rooms"
        }
      ],
      "concept": {
        "paragraphs": [],
        "image": {
          "alt": "",
          "width": 1836,
          "height": 1056
        },
        "quote": ""
      },
      "credits": [],
      "inside": {
        "title": [],
        "paragraphs": [],
        "image": {
          "src": "/images/room-glimpse-philosophy-of-form.webp",
          "alt": "Blurred glimpse of the Philosophy of Form Listening Room",
          "width": 1120,
          "height": 720
        }
      },
      "room": {
        "enabled": true,
        "keyword": "andy08",
        "gate": {
          "text": "Enter the **third word** of the concept text, found inside your garment.",
          "note": "(Excludes title & collection name)",
          "error": "Incorrect word. Check the **concept text** printed inside the garment and try again, following the guide above."
        },
        "photo": {
          "src": "/images/room-08-photo-shadows.webp",
          "alt": "Black-and-white photo of a tower block with leaf shadows across it",
          "width": 350,
          "height": 446
        },
        "track": "/audio/philosophy-of-form-track.m4a",
        "lyrics": [
          {
            "time": 8.6,
            "text": "Walking between ideas,",
            "end": 10.4
          },
          {
            "time": 13.36,
            "text": "unraveling the narratives of urban life.",
            "end": 16.96
          },
          {
            "time": 22.55,
            "text": "The formation and transformation of communities.",
            "end": 26.59
          },
          {
            "time": 39.54,
            "text": "The multifaceted tapestry of urban existence.",
            "end": 43.94
          },
          {
            "time": 47.96,
            "text": "Roste mu pod rukama veliká stavebnice,",
            "end": 50.9
          },
          {
            "time": 51.45,
            "text": "město z panelu.",
            "end": 52.8
          },
          {
            "time": 53.27,
            "text": "Aby si tu děti mohly hrát na trávníku",
            "end": 56.58
          },
          {
            "time": 57.4,
            "text": "a aby se sem vešlo slunce.",
            "end": 60.1
          },
          {
            "time": 73.04,
            "text": "I am making space for the sun to fit into my concrete jungle.",
            "end": 77.58
          },
          {
            "time": 77.58,
            "text": "For the kids to play on the green grass,",
            "end": 80.61
          },
          {
            "time": 81.84,
            "text": "for me to build a city of panels.",
            "end": 85.31
          },
          {
            "time": 98.29,
            "text": "Symmetric fate with lively structure,",
            "end": 102.24
          },
          {
            "time": 104.6,
            "text": "with voices in the mirror line.",
            "end": 108
          },
          {
            "time": 110.32,
            "text": "With connection,",
            "end": 113.15
          },
          {
            "time": 116.88,
            "text": "linear perfection.",
            "end": 119.6
          },
          {
            "time": 119.65,
            "text": "In the space of design",
            "end": 121.6
          },
          {
            "time": 122.61,
            "text": "where principles take shape,",
            "end": 125
          },
          {
            "time": 125.3,
            "text": "lies a system where visions escape.",
            "end": 131.1
          },
          {
            "time": 131.5,
            "text": "Curves and angles, harmonious in sight,",
            "end": 136.9
          },
          {
            "time": 137.4,
            "text": "creating symphony of form and light.",
            "end": 143.1
          },
          {
            "time": 158.07,
            "text": "Unraveling the narratives of urban life.",
            "end": 162.02
          },
          {
            "time": 167.8,
            "text": "The formation and transformation of communities.",
            "end": 171.81
          },
          {
            "time": 181.35,
            "text": "The multifaceted tapestry of urban existence.",
            "end": 185.86
          },
          {
            "time": 196.5,
            "text": "Since two shapes cannot be the same, nor two objects equal,",
            "end": 201.2,
            "words": [196.5, 197.08, 197.38, 197.86, 198.56, 198.94, 199.1, 199.82, 200.02, 200.16, 200.58]
          },
          {
            "time": 201.78,
            "text": "concepts such as shape and number have to belong to a realm",
            "end": 206,
            "words": [201.78, 202.26, 203, 203.18, 203.48, 203.68, 203.96, 204.5, 204.68, 205.06, 205.44, 205.64]
          },
          {
            "time": 206.3,
            "text": "beyond sense and experience.",
            "end": 208.3,
            "words": [206.3, 206.64, 207.04, 207.58]
          },
          {
            "time": 208.8,
            "text": "The realm of forms and ideas.",
            "end": 212.8,
            "words": [208.8, 209.24, 209.46, 210.58, 211.02, 212.06]
          }
        ],
        "verse": [],
        "collage": "philosophy-of-form"
      }
    },
    {
      "slug": "the-signatures",
      "previewOnHome": false,
      "no": "09",
      "titleLines": [
        "The Signatures"
      ],
      "status": "Coming soon",
      "dimmed": true,
      "tagline": "Not yet released",
      "price": "",
      "preview": {
        "src": "/audio/garment-09-preview.aac",
        "duration": "0:30"
      },
      "page": false,
      "availability": "",
      "remaining": "",
      "size": "One size",
      "gallery": [],
      "requestPhoto": 0,
      "details": [
        {
          "title": "Fabric & Making"
        },
        {
          "title": "Sizing"
        },
        {
          "title": "Shipping"
        },
        {
          "title": "Sound tech & Listening Rooms"
        }
      ],
      "concept": {
        "paragraphs": [],
        "image": {
          "alt": "",
          "width": 1836,
          "height": 1056
        },
        "quote": ""
      },
      "credits": [],
      "inside": {
        "title": [],
        "paragraphs": [],
        "image": {
          "src": "/images/room-glimpse-the-signatures.webp",
          "alt": "Blurred glimpse of the The Signatures Listening Room",
          "width": 1120,
          "height": 720
        }
      },
      "room": {
        "enabled": true,
        "keyword": "andy09",
        "gate": {
          "text": "Enter the **third word** of the concept text, found inside your garment.",
          "note": "(Excludes title & collection name)",
          "error": "Incorrect word. Check the **concept text** printed inside the garment and try again, following the guide above."
        },
        "photo": {
          "src": "/images/room-09-graffiti.webp",
          "alt": "Black-and-white photos of graffiti tags layered over each other",
          "width": 421,
          "height": 553
        },
        "track": "/audio/the-signatures-track.m4a",
        "lyrics": [
          {
            "time": 9.65,
            "text": "Samostatný život svůj.",
            "end": 11.3
          },
          {
            "time": 11.8,
            "text": "Vznikám tam, kde prázdnota se jeví.",
            "end": 14.34
          },
          {
            "time": 16.79,
            "text": "I am my own system breaking yours.",
            "end": 19.65
          },
          {
            "time": 21.59,
            "text": "Given clues, I divide streets from greyness.",
            "end": 24.8
          },
          {
            "time": 26.52,
            "text": "Tvé město, má mapa.",
            "end": 28.48
          },
          {
            "time": 28.92,
            "text": "Lyricky v konfliktu,",
            "end": 30.79
          },
          {
            "time": 31.28,
            "text": "jazykem nepoznaným.",
            "end": 34
          },
          {
            "time": 34,
            "text": "I arise where the void appears.",
            "end": 38.11
          },
          {
            "time": 41.17,
            "text": "I paint the world the way I see it,",
            "end": 43.5
          },
          {
            "time": 43.5,
            "text": "my art is in my voice, can you hear it?",
            "end": 47.3
          },
          {
            "time": 48.52,
            "text": "The nights are witnessing the imprint of my mind,",
            "end": 51.65
          },
          {
            "time": 53.36,
            "text": "onto the messages that I will always write for you to find.",
            "end": 58.7
          },
          {
            "time": 58.75,
            "text": "After all, this is the land of my people.",
            "end": 62.95
          },
          {
            "time": 63.01,
            "text": "Já stojím v čase, který stéká jako chvíle."
          },
          {
            "time": 68.24,
            "text": "With endless canvas, my being seems so real.",
            "end": 73.38
          },
          {
            "time": 75.57,
            "text": "I am the voice of the city, can you feel?",
            "end": 78.13
          },
          {
            "time": 97.62,
            "text": "Já stojím v čase, který stéká jako chvíle.",
            "end": 102.5
          },
          {
            "time": 102.7,
            "text": "Stopy slova v mlze, ty zrcadlí mé cíle.",
            "end": 107.1
          },
          {
            "time": 107.19,
            "text": "Ve stěnách ticha zachytíš odstín noci,",
            "end": 111.35
          },
          {
            "time": 111.35,
            "text": "srdce mi bije s nocí,",
            "end": 114.21
          },
          {
            "time": 114.64,
            "text": "stavíš svět na půdorysu moci.",
            "end": 117.6
          },
          {
            "time": 119.54,
            "text": "I paint the world the way I see it,",
            "end": 121.9
          },
          {
            "time": 121.9,
            "text": "my art is in my voice, can you hear it?",
            "end": 125.7
          },
          {
            "time": 127.02,
            "text": "The nights are witnessing the imprint of my mind,",
            "end": 129.89
          },
          {
            "time": 131.64,
            "text": "onto the messages that I will always write for you to find.",
            "end": 136.95
          },
          {
            "time": 137,
            "text": "After all, this is the land of my people.",
            "end": 141.76
          },
          {
            "time": 141.81,
            "text": "Já stojím v čase, který stéká jako chvíle.",
            "end": 146.17
          },
          {
            "time": 146.39,
            "text": "With endless canvas, my being seems so real.",
            "end": 151.68
          },
          {
            "time": 153.94,
            "text": "I am the voice of the city, can you feel?",
            "end": 157.25
          }
        ],
        "verse": [],
        "collage": "the-signatures"
      }
    },
    {
      "slug": "funkce",
      "previewOnHome": false,
      "no": "10",
      "titleLines": [
        "Funkce"
      ],
      "status": "Coming soon",
      "dimmed": true,
      "tagline": "Not yet released",
      "price": "",
      "preview": {
        "src": "/audio/garment-10-preview.aac",
        "duration": "0:30"
      },
      "page": false,
      "availability": "",
      "remaining": "",
      "size": "One size",
      "gallery": [],
      "requestPhoto": 0,
      "details": [
        {
          "title": "Fabric & Making"
        },
        {
          "title": "Sizing"
        },
        {
          "title": "Shipping"
        },
        {
          "title": "Sound tech & Listening Rooms"
        }
      ],
      "concept": {
        "paragraphs": [],
        "image": {
          "alt": "",
          "width": 1836,
          "height": 1056
        },
        "quote": ""
      },
      "credits": [],
      "inside": {
        "title": [],
        "paragraphs": [],
        "image": {
          "src": "/images/room-glimpse-funkce.webp",
          "alt": "Blurred glimpse of the Funkce Listening Room",
          "width": 1120,
          "height": 720
        }
      },
      "room": {
        "enabled": true,
        "keyword": "andy10",
        "gate": {
          "text": "Enter the **third word** of the concept text, found inside your garment.",
          "note": "(Excludes title & collection name)",
          "error": "Incorrect word. Check the **concept text** printed inside the garment and try again, following the guide above."
        },
        "photo": {
          "src": "/images/room-10-photo-family-d.webp",
          "alt": "Faded colour photo of a family around a coffee table with bottles and fruit, white lines drawn over their faces",
          "width": 394,
          "height": 270
        },
        "track": "/audio/funkce-track.m4a",
        "lyrics": [
          {
            "time": 8.02,
            "text": "In the utilitarian landscape,",
            "end": 10.63
          },
          {
            "time": 12.5,
            "text": "we quietly observe our purpose.",
            "end": 15.87
          },
          {
            "time": 16.85,
            "text": "The purpose of material,",
            "end": 18.69
          },
          {
            "time": 21.36,
            "text": "rytmus proměněn ve funkci.",
            "end": 25.09
          },
          {
            "time": 25.68,
            "text": "Beauty, an old principle of naivety.",
            "end": 31.46
          },
          {
            "time": 33.78,
            "text": "Offering simplicity,",
            "end": 37.15
          },
          {
            "time": 38.07,
            "text": "we have built a modern universe.",
            "end": 44.8
          },
          {
            "time": 46.74,
            "text": "A modern universe.",
            "end": 49.99
          },
          {
            "time": 50.75,
            "text": "Šedá plocha, popsaná slovy.",
            "end": 54.2
          },
          {
            "time": 55.25,
            "text": "A different angle,",
            "end": 56.9
          },
          {
            "time": 57.65,
            "text": "inner knowing.",
            "end": 59.4
          },
          {
            "time": 59.6,
            "text": "I am walking through the hall of new visions, one wall.",
            "end": 67.4
          },
          {
            "time": 67.8,
            "text": "Study of language and its principle,",
            "end": 71.9
          },
          {
            "time": 72.5,
            "text": "it’s a novelty, visual miracle.",
            "end": 75.87
          },
          {
            "time": 76.79,
            "text": "It’s a way to behave in a space,",
            "end": 82.2
          },
          {
            "time": 82.4,
            "text": "your functional grace.",
            "end": 85.2,
            "words": [82.4, 83.4, 84]
          },
          {
            "time": 87,
            "text": "your functional grace.",
            "end": 89.3,
            "words": [87, 87.68, 88.3]
          },
          {
            "time": 93.9,
            "text": "Never needs questions,",
            "end": 95.5,
            "words": [93.9, 94.5, 94.8]
          },
          {
            "time": 96.3,
            "text": "what works",
            "end": 97.1,
            "words": [96.3, 96.6]
          },
          {
            "time": 98.1,
            "text": "never needs questions.",
            "end": 99.6,
            "words": [98.1, 98.75, 99]
          },
          {
            "time": 100.2,
            "text": "Never needs questions.",
            "end": 101.8,
            "words": [100.2, 100.85, 101.1]
          },
          {
            "time": 120.45,
            "text": "Funkcionalisté ve svém úsilí přivést na svět",
            "end": 123.3
          },
          {
            "time": 123.4,
            "text": "moderní výtvarnou řeč odpovídající nové době",
            "end": 126.5
          },
          {
            "time": 127.03,
            "text": "vycházeli z teze své doktríny.",
            "end": 128.93
          },
          {
            "time": 129.56,
            "text": "Totiž že ony nové formy se skrývají ve funkčních úkolech.",
            "end": 133.76
          },
          {
            "time": 134.1,
            "text": "Tak je také třeba rozumět termínu funkcionalismus.",
            "end": 137.79
          },
          {
            "time": 138.35,
            "text": "Bylo to jméno pro metodu, která měla přivést designéra",
            "end": 141.4
          },
          {
            "time": 141.4,
            "text": "k oněm skrytým inherentním formám.",
            "end": 143.6
          },
          {
            "time": 143.67,
            "text": "Jinými slovy, funkcionalisté neplédovali pro funkční metodu",
            "end": 148.2
          },
          {
            "time": 148.35,
            "text": "kvůli tomu, že měli na mysli lepší fungování budov",
            "end": 151.6
          },
          {
            "time": 151.7,
            "text": "a tím dobro uživatelů,",
            "end": 153
          },
          {
            "time": 153.4,
            "text": "nýbrž kvůli tomu, že měli na mysli novou výtvarnou řeč,",
            "end": 157
          },
          {
            "time": 157.55,
            "text": "která měla touto metodou vzniknout.",
            "end": 160.35
          }
        ],
        "verse": [],
        "collage": "funkce"
      }
    }
  ],
  "texts": DEFAULT_TEXTS
};
