import type { Dictionary } from "./id";

/**
 * Kamus bahasa Inggris.
 *
 * Bertipe `Dictionary` yang diturunkan dari kamus Indonesia, jadi satu kunci
 * yang hilang atau salah nama akan menggagalkan `npm run typecheck`. Itu pagar
 * yang mencegah terjemahan tertinggal tanpa ada yang sadar.
 *
 * Nama produk, kategori menu, dan harga TIDAK ada di sini. Semuanya nama diri
 * atau data, dan sudah berbahasa Inggris di menu cetaknya.
 */
const en: Dictionary = {
  nav: {
    // Header arah A (F-01).
    products: "Products",
    menu: "Menu",
    about: "About",
    open: "Navigation",
    close: "Close",
    home: "Jangkar Coffee Industry, go to home",
    aria: "Main navigation",
    items: {
      industri: "Industry",
      menu: "Menu",
      roastery: "Roastery",
      outlet: "Outlets",
      keliling: "Mobile",
    },
    contact: "Contact",
    // Nama pendek beranda: remah roti data terstruktur dan halaman tidak ditemukan (F-07, F-08).
    homeLabel: "Home",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    language: "Choose language",
  },
  hero: {
    eyebrow: "Jangkar Coffee Industry",
    headline: { before: "Coffee that ", accent: "travels", after: " from farm to glass." },
    lede: "One chain we hold end to end: the Semendo farm, the Sako roastery, the city outlet, and the mobile fleet.",
    cta: "Follow the chain",
    stats: {
      price: "From, per glass",
      items: "Menu items",
      stages: "Chain stages",
      origin: "Sumatran robusta",
    },
  },
  chain: {
    eyebrow: "Production chain",
    heading: { line1: "Four stages,", line2: "one pair of hands" },
    cards: {
      kebun: { title: "Semendo farm", body: "Highland robusta, bought straight from the growers." },
      roastery: { title: "Sako roastery", body: "Small batch roasting. The profile stays ours." },
      outlet: { title: "Outlet", body: "A fixed shop with the full menu, every day." },
      keliling: { title: "Mobile fleet", body: "Carts that reach the city one stop at a time." },
    },
  },
  about: {
    eyebrow: "About us",
    heading: { line1: "Coffee held", line2: "end to end" },
    body: [
      "Jangkar Coffee Industry works out of Palembang as a coffee industry, not a shop that happens to sell coffee. Brewing is only the last part of it: beans are bought from farms in Semendo, roasted at the Sako roastery, then move on to the outlet, to the mobile fleet, and into packaging you can carry home.",
      "Holding the whole chain is a decision, not an accident. Every stage handed to someone else is a stage whose taste we can no longer answer for. As long as the chain stays in our own hands, questions about where a bean came from, when it was roasted, and how it should be brewed always have an answer.",
    ],
    present: "now",
    timelineHeading: "How it came together",
    timelineAria: "Jangkar Coffee Industry timeline",
    timeline: {
      sangrai: {
        title: "First roast in Sako",
        subtitle: "Sako roastery",
        body: "One small machine, one profile, and orders that travelled by word of mouth.",
      },
      gerai: {
        title: "The first outlet opens",
        subtitle: "Jln Siaran, Sako",
        body: "A full menu every day, and the place where people began to recognise the taste.",
      },
      keliling: {
        title: "The mobile fleet rolls out",
        subtitle: "Jangkar Keliling",
        body: "Coffee that goes to the gathering points of the city instead of waiting to be found.",
      },
      kemasan: {
        title: "Coffee goes into packaging",
        subtitle: "Shopee and Tokopedia",
        body: "Beans and ground coffee to carry home, and later onto the marketplaces.",
      },
      kebun: {
        title: "All the way to Semendo",
        subtitle: "Semendo, Muara Enim",
        body: "Buying straight from the farmers, and the chain finally closes.",
      },
    },
  },
  menu: {
    eyebrow: "Outlet menu",
    heading: { line1: "All of it,", line2: "exactly as it is" },
    lede: "The full board as it hangs at HQ Sako. The same prices apply on the mobile fleet for anything it carries.",
    soldOut: "Sold out",
    notes: ["Upgrade to Oatside +4k", "Free extra shot"],
  },
  roastery: {
    eyebrow: "Roastery",
    heading: { line1: "Coffee you", line2: "take home" },
    marketplace: "All three are sold on Shopee and Tokopedia.",
    buy: {
      at: "Buy on",
      unavailable: "Shop link not set yet.",
    },
    heritage: {
      title: "Kopi Bubuk Semendo, Cap Jangkar 999",
      body: "The old mark still rides on the ground coffee packs. It lives on the product, not across the whole page.",
    },
  },
  outlet: {
    eyebrow: "Outlets",
    heading: "Fixed points",
    chip: "Headquarters",
    directions: "Open in Google Maps",
    mapLabel: "Map of HQ Sako",
    mapPending: "The pin is still approximate. The directions button uses the full address.",
  },
  keliling: {
    eyebrow: "Jangkar Keliling",
    heading: { line1: "Good coffee,", line2: "spirit restored" },
    lede: "Carts carry the core menu out to the city. Prices match the outlet.",
    menuHeading: "Cart menu",
    favourite: "Favourite",
    today: { label: "Where today", value: "Stop schedule coming soon" },
    logo: "/brand/keliling-logo.webp",
    logoAlt: "Jangkar Keliling logo",
  },
  origin: {
    eyebrow: "Where the beans start",
    heading: "Semendo, South Sumatra",
    body: "Highland robusta from gardens in Muara Enim. Bought straight from the growers, roasted in Sako, Palembang.",
    image: "/rantai/kebun-semendo.webp",
    imageAlt: "Terraced coffee gardens on a Semendo hillside, morning mist sitting in the valley, a farmer walking between the rows.",
  },
  contact: {
    eyebrow: "Contact",
    heading: "Let us talk coffee",
    lede: "Orders, wholesale, resellers, and event work go straight to the Sako team.",
    cta: "Chat on WhatsApp",
  },
  footer: {
    // Footer arah A (F-01).
    tagline: "A coffee roastery in Sako, Palembang.",
    pages: "Pages",
    visit: "Visit",
    follow: "Follow",
    rights: "© {year} Jangkar Coffee Industry",
    explore: "Explore",
    places: "Places",
    contact: "Contact",
    hq: "Roastery and HQ",
    farm: "Farm",
    farmValue: "Semendo, Muara Enim, South Sumatra",
    shop: "Jangkar packaged coffee is sold on Shopee and Tokopedia.",
    shopNote: "Store links coming soon.",
  },
  marquee: ["Semendo", "Roastery", "Outlet", "Mobile", "Halal Indonesia", "Small batch"],
  /**
   * Beranda arah A (F-01). CADANGAN untuk seksi isi `home` di basis data
   * (migrasi 20261201_0100_home_content.sql); nilai basis data menimpanya lewat
   * jalur `home.<kunci>`. Sumbernya docs/design/copy.md. Teks dalam kurung
   * kurawal (`{count}`, `{hours}`) diisi kode dari data.
   */
  home: {
    hero: {
      place: "Jangkar roastery · Sako, Palembang",
      strong: "Jangkar\nCoffee Industry",
      light: "from Gayo to Wamena.",
      lede: "We roast ten robusta and arabica coffees from nine regions on our own machine, then pack them for brewing at home.",
      primary: "See products",
      secondary: "See the outlet menu",
      facts: {
        origins: {
          value: "6 robusta, 4 arabica",
          label: "from nine regions",
        },
        batch: {
          value: "Small batches",
          label: "roast profiles we set ourselves",
        },
        served: {
          value: "Outlet and Keliling",
          label: "brewed in Sako and on the street",
        },
      },
      machineAlt: "The Jangkar roasting machine seen from low on its right side: black body, cone hopper on top, gold anchor emblem on the front plate, stainless cooling tray in front",
    },
    products: {
      place: "To take home",
      strong: "Our roasted coffee,",
      light: "in a pack.",
      originsTitle: "Ten coffees, nine regions",
      robustaLabel: "Robusta",
      robusta: [
        "Pagar Alam",
        "Kerinci",
        "Gayo",
        "Temanggung",
        "Sidikalang",
        "Bengkulu",
      ],
      arabikaLabel: "Arabica",
      arabika: [
        "Gayo",
        "Wamena",
        "Toraja Sapan",
        "Semendo",
      ],
      cta: "See all products",
    },
    origins: {
      place: "Where the green beans grow",
      strong: "Our green beans",
      light: "come from here.",
      lede: "Six robusta and four arabica, from farms in nine regions. We roast every one of them ourselves in Sako.",
    },
    menu: {
      place: "Outlet menu",
      strong: "Ground moments",
      light: "before brewing.",
      lede: "The same beans from our roastery, ground at the bar of our HQ Sako outlet. {count} items on the outlet menu.",
      soldOut: "Sold out",
      grinderAlt: "The grinder at the Jangkar outlet bar: matte black body, dark glass hopper, a triangular MANGKOCAK badge on the motor housing, and a corded chrome anchor emblem on its column",
      cta: "See the outlet menu",
    },
    industry: {
      place: "Jangkar Coffee Industry",
      strong: "From one roastery,",
      light: "four ways to the cup.",
      hubTitle: "The Sako roastery",
      hubBody: "Where all our coffee is roasted.",
      outlet: {
        title: "HQ outlet, Sako",
        body: "The full menu, brewed every day. Open {hours}.",
      },
      keliling: {
        title: "Jangkar Keliling",
        body: "Our core menu travels the city by fleet. Stop schedules are coming.",
        cta: "See the Keliling menu",
      },
      wholesale: {
        title: "Wholesale and resellers",
        body: "Beans and ground coffee in bulk. Ask about prices and quantities on WhatsApp.",
        cta: "Ask on WhatsApp",
        message: "Hello Jangkar, I would like to ask about wholesale or reseller orders.",
      },
      marketplace: {
        title: "Shopee and Tokopedia",
        body: "Our packaged coffee is also sold online.",
        cta: "See how to buy",
      },
    },
    about: {
      place: "About Jangkar",
      strong: "Roastery first,",
      light: "then on to the glass.",
      chain: {
        kebun: { title: "Farms", body: "Green beans from nine regions, robusta and arabica." },
        roastery: { title: "Sako roastery", body: "Roasted in small batches on our own machine." },
        outlet: { title: "HQ outlet", body: "Brewed every day on Jln Siaran, Sako." },
        keliling: { title: "Jangkar Keliling", body: "Our fleet takes the core menu around the city." },
      },
      cta: "Get to know Jangkar",
    },
    contact: {
      strong: "Visit our roastery",
      light: "and outlet.",
      address: "Address",
      hours: "Open",
      phone: "Phone and WhatsApp",
      social: "Instagram",
      cta: "Contact us",
    },
  },
  /** Products page (F-02). Fallback for content section `products`. */
  products: {
    meta: {
      title: "Products",
      description:
        "Beans by origin and packaged coffee roasted at the Jangkar roastery in Sako, Palembang. Buy on Shopee, Tokopedia, at the Roastery Corner in our Sako outlet, or wholesale via WhatsApp.",
    },
    head: {
      place: "Sako roastery",
      /** Nama navigasi tautan lompat untuk pembaca layar; hanya di kamus. */
      jumpsLabel: "On this page",
      strong: "Coffee to take home,",
      light: "from our own roaster.",
      lede: "Packaged coffee and beans by origin, roasted by us in Sako. Buy online, at the Roastery Corner in our Sako outlet, or in bulk via WhatsApp.",
    },
    packs: {
      title: "Packaged coffee",
      lede: "Ground and whole roasted coffee in one-way valve packs.",
      buyAt: "Buy on {store}",
      unavailable: "Not on {store} yet",
      outlet: "Also at the Roastery Corner, Sako outlet.",
      noPrice: "Price shown in the online store.",
    },
    beans: {
      title: "Beans by origin",
      lede: "Sold per 100 grams at the Roastery Corner, Sako outlet.",
      robustaLabel: "Robusta",
      arabikaLabel: "Arabica",
      otherLabel: "Other beans",
      soldOut: "Sold out",
    },
    buy: {
      title: "How to buy",
      online: {
        title: "Online stores",
        body: "Our packaged coffee is on Shopee and Tokopedia. Each product above has its own buttons.",
        cta: "Go to packaged coffee",
        store: "Visit our {store} store",
      },
      outlet: {
        title: "Roastery Corner, Sako outlet",
        body: "Beans by origin and packaged coffee are sold at the outlet, {address}. Open {hours}.",
        cta: "See location and contact",
      },
      wholesale: {
        title: "Wholesale and resellers",
        body: "Beans and ground coffee in bulk. Ask about prices and quantities on WhatsApp.",
        cta: "Ask on WhatsApp",
        message: "Hello Jangkar, I would like to ask about wholesale or reseller purchases.",
      },
    },
  },
  menus: {
    meta: {
      title: "Menu",
      description:
        "The menu of our HQ Sako outlet and the Jangkar Keliling fleet in Palembang, with prices. Brewed from coffee we roast ourselves.",
    },
    kelilingMeta: {
      title: "Jangkar Keliling menu",
      description:
        "The Jangkar Keliling fleet menu in Palembang: coffee and non-coffee at the same prices as the outlet.",
    },
    tabs: { label: "Choose a menu", outlet: "HQ Sako outlet", keliling: "Jangkar Keliling" },
    soldOut: "Sold out",
    favourite: "Favourite",
    outlet: {
      place: "HQ Sako outlet",
      strong: "Ordered at the bar,",
      light: "brewed from our beans.",
      lede: "The full menu of our HQ Sako outlet, {count} items. The coffee comes from beans we roast in Sako, ground at the bar just before brewing.",
      grinderAlt:
        "The grinder at the Jangkar outlet bar: matte black body, dark glass hopper, a triangular MANGKOCAK badge on the motor housing, and a corded chrome anchor emblem on its column",
      notesTitle: "Extras",
      notes: ["Free extra shot"],
      roastery: {
        title: "Beans and packaged coffee",
        body: "The Roastery Corner at this outlet also sells beans by origin and packaged coffee to take home. The list and prices are on the Products page.",
        cta: "See beans and prices",
      },
      visit: {
        title: "Visit the outlet",
        body: "{address}. Open {hours}.",
        cta: "See location and contact",
      },
    },
    keliling: {
      place: "Jangkar Keliling",
      strong: "Our core menu,",
      light: "carried across the city.",
      lede: "{count} drinks from the outlet menu, taken across Palembang by the Jangkar Keliling fleet, at the same prices.",
      logo: "/brand/keliling-logo.webp",
      logoAlt: "Jangkar Keliling logo",
      coffeeLabel: "Coffee",
      nonCoffeeLabel: "Non-Coffee",
      schedule: { title: "Where is the fleet today?", body: "Stop schedules are coming." },
    },
    best: {
      place: "Best sellers",
      strong: "The three",
      light: "most ordered.",
      available: "At the outlet and Jangkar Keliling",
      pick: "Choose a drink",
      prev: "Previous",
      next: "Next",
      pause: "Pause motion",
      play: "Play motion",
      lede: "Iced milk coffee, a golden latte, and matcha. The most ordered at the HQ Sako outlet and on the Jangkar Keliling fleet.",
      alt: {
        kopiSusu: "Kopi Susu Jangkar in a clear plastic cup with a black anchor logo, milk streaked with coffee and ice",
        goldLatte: "Jangkar Gold Latte in a clear plastic cup with a gold anchor logo, golden caramel with gold flakes and ice",
        matcha: "Matcha Latte in a clear plastic cup with a black anchor logo, pale green matcha with ice",
      },
    },
  },
  company: {
    meta: {
      title: "About",
      description:
        "Jangkar Coffee Industry in Palembang: our roastery in Sako, the roast from hopper to cyclone, our journey, and the chain from farm to the Keliling fleet.",
    },
    head: {
      place: "About Jangkar",
      strong: "A coffee industry,",
      light: "from farm to cup.",
      lede: "We roast our own coffee at Roastery Sako in Palembang, brew it at our outlet and on the Keliling fleet, and pack it for you to take home.",
    },
    craft: {
      strong: "True beauty isn't born from uniformity,",
      light: "but from the courage to understand and honor distinct individual traits.",
      body: "Jangkar Coffee Industry was built on the commitment to control our craft. While our roots run deep in one place, we have expanded our horizon to bring you the rich diversity of Indonesia's finest coffee origins.\n\nRoasting beans from multiple origins is never a matter of standardizing the heat and waiting. Each origin possesses different bean density, moisture levels, and post-harvest processing methods (such as Natural, Wash, or Honey).\n\nApplying a single roast profile to every origin only dulls their unique potential. At our Sako Roastery, we treat each variety individually—fine-tuning airflow, Rate of Rise (RoR), and development time. This ensures that natural fruit acidity, delicate aromatics, or deep chocolaty bodies are fully unlocked without defects like underdevelopment or scorching.",
      crestAlt: "The Cap Jangkar 999 crest: a shield reading Kopi Bubuk Semendo and Cap Jangkar, a chained gold anchor, and a ribbon reading 999",
    },
    process: {
      // Label menempel di mesin, hanya hiasan (aria-hidden); tidak ada di basis data.
      panelLabel: "Control panel",
      strong: "One batch,",
      light: "from hopper to cyclone.",
      intro: "Our roasting machine at the Sako roastery, part by part, along the path of the beans.",
      steps: {
        corong: {
          label: "Bean hopper",
          title: "Green beans go in through the hopper",
          body: "Green robusta and arabica beans from nine regions are poured into the hopper, then drop into the drum through the bean gate.",
        },
        drum: {
          label: "Drum and sight glass",
          title: "The drum turns over the flame",
          body: "The beans keep tumbling inside the hot drum. Through the sight glass and the temperature probe, we decide when the roast is done.",
        },
        bak: {
          label: "Cooling tray",
          title: "Down to the cooling tray",
          body: "The drum door opens, the beans fall into the tray, and a turning arm stirs them so they cool fast and stop roasting.",
        },
        siklon: {
          label: "Cyclone and fan",
          title: "The cyclone draws off chaff and smoke",
          body: "A fan with a blue motor on top of the cyclone draws off the smoke and the chaff that comes loose while roasting. The chaff falls into a bin under the cyclone, so only the beans go into the pack.",
        },
      },
      end: {
        label: "After roasting",
        title: "Then packed to take home",
        body: "Once cool and free of chaff, the beans are packed whole or ground, for sale at our outlet and in our online stores.",
      },
      machineAlt:
        "The Jangkar roaster at Roastery Sako: black body, conical hopper on top, gold anchor emblem on the front plate, stainless cooling tray in front",
      skip: "Skip the roasting process",
    },
    journey: {
      place: "Our journey",
      strong: "From one small roaster,",
      light: "out onto the city streets.",
      aria: "The Jangkar Coffee Industry journey",
      rangeWord: "to",
    },
    chain: {
      place: "The chain",
      strong: "One chain,",
      light: "held in our own hands.",
      kebun: { title: "Farms", body: "Green robusta and arabica beans from nine regions.", cta: "See the origins" },
      roastery: { title: "Roastery Sako", body: "Roasted in small batches on our own machine.", cta: "See the process" },
      kemasan: { title: "Packaged coffee", body: "Ground and whole roasted coffee in one-way valve bags.", cta: "See the products" },
      outlet: { title: "HQ Sako outlet", body: "Brewed every day on Jln Siaran, Sako.", cta: "See the outlet menu" },
      keliling: { title: "Jangkar Keliling", body: "Our core menu, taken by the fleet to spots around the city.", cta: "See the Keliling menu" },
      grosir: { title: "Wholesale and resellers", body: "Beans and ground coffee in bulk, ordered on WhatsApp.", cta: "Ask on WhatsApp" },
    },
    close: {
      strong: "Visit our outlet,",
      light: "in Sako, Palembang.",
      body: "Address, opening hours, and WhatsApp are on the Contact page.",
      cta: "Contact us",
    },
  },
  /** Halaman Kontak dan tanya jawab (F-06, F-09). Cadangan seksi isi `contacts`; sumber copy: docs/design/copy.md. */
  contacts: {
    meta: {
      title: "Contact",
      description:
        "Contact Jangkar Coffee Industry in Palembang: WhatsApp, phone, message form, the address and opening hours of HQ Sako, and short answers.",
    },
    head: {
      place: "Contact",
      strong: "Ask us directly,",
      light: "we are in Sako.",
      lede: "Bean orders, wholesale, resellers, or a question about the menu: write to the Sako team on WhatsApp.",
      whatsapp: "Chat on WhatsApp",
      whatsappMessage: "Hello Jangkar Coffee Industry, I have a question.",
      call: "Call",
    },
    visit: {
      place: "Visit us",
      strong: "Drop by HQ Sako,",
      light: "our roastery and outlet.",
      address: "Address",
      hours: "Opening hours",
      directions: "Open in Google Maps",
      mapLabel: "Map of HQ Sako",
      mapPending: "The pin is still approximate. The directions button uses the full address.",
    },
      form: {
        heading: "Send a message",
        lede: "For bulk orders, wholesale, or collaborations that need a longer explanation.",
        name: "Name",
        namePlaceholder: "Your name",
        email: "Email",
        emailPlaceholder: "name@email.com",
        message: "Message",
        messagePlaceholder: "Tell us what you need",
        submit: "Send message",
        sending: "Sending",
        errors: {
          nameRequired: "Name is required.",
          nameTooLong: "Name can be at most 80 characters.",
          emailRequired: "Email is required.",
          emailInvalid: "That email does not look right.",
          messageRequired: "Message is required.",
          messageTooShort: "Message must be at least 10 characters.",
          messageTooLong: "Message can be at most 2000 characters.",
        },
        success: "Message sent. The Sako team will reply by email.",
        failure: "The message could not be sent. Try again, or reach us on WhatsApp.",
        rateLimited: "Too many attempts. Wait a few minutes and try again.",
        invalidNotice: "Something needs fixing:",
      privacy: "Your name, email, and message are used only to reply to this message.",
      /** Medan honeypot antispam (T11); hanya label untuk bot, tidak terlihat manusia. */
      website: "Website",
      },
    faq: {
      place: "Questions",
      strong: "Before you ask,",
      light: "the answer may already be here.",
      address: { q: "Where is Jangkar Coffee Industry?" },
      hours: { q: "When is the HQ Sako outlet open?" },
      beans: {
        q: "Where can I buy Jangkar coffee to take home?",
        a: "Packaged coffee is sold on Shopee and Tokopedia. Roasted beans by origin are sold at the Roastery Corner of the HQ Sako outlet. For larger amounts, see the wholesale question.",
      },
      wholesale: {
        q: "Do you sell wholesale and to resellers?",
        a: "Yes. Wholesale and reseller orders of beans and ground coffee go through WhatsApp; quantity and price are agreed directly with the Sako team.",
      },
      delivery: {
        q: "Can I order the outlet menu for delivery?",
        a: "Yes, through GrabFood, GoFood, and ShopeeFood.",
      },
    },
    channels: {
      place: "Elsewhere",
      strong: "Find us",
      light: "elsewhere too.",
      social: "Social media",
      stores: "Online stores",
      storeVisit: "Visit our {toko} store",
    },
  },
  notFound: {
    code: "404",
    title: "This page does not exist",
    body: "The address may have a typo, or the page has moved. Carry on from one of these pages.",
    linksLabel: "Site pages",
  },
  meta: {
    title: "Jangkar Coffee Industry, Semendo Robusta Coffee, Palembang",
    description:
      "A Palembang coffee industry. Robusta from the Semendo highlands, roasted in house at Sako, served at the outlet and by the mobile fleet.",
  },
};

export default en;
