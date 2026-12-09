/**
 * Kamus bahasa Indonesia, sekaligus SUMBER TIPE untuk seluruh kamus lain.
 *
 * Sengaja tanpa `as const`, supaya string melebar jadi `string` dan kamus
 * Inggris bisa memakai tipe yang sama. Konsekuensi yang diinginkan: kamus lain
 * yang kekurangan satu kunci pun akan MENGGAGALKAN `npm run typecheck`, jadi
 * terjemahan tidak bisa diam-diam tertinggal.
 *
 * Yang TIDAK ada di sini: nama produk, harga, SKU, alamat, dan nama kategori
 * menu. Semuanya nama diri atau data, hidup di modules/home/constants/menu-data.ts,
 * dan menerjemahkannya justru salah.
 */
const id = {
  nav: {
    // Header arah A (F-01).
    products: "Produk",
    menu: "Menu",
    about: "Tentang",
    open: "Navigasi",
    close: "Tutup",
    home: "Jangkar Coffee Industry, ke beranda",
    aria: "Navigasi utama",
    items: {
      industri: "Industri",
      menu: "Menu",
      roastery: "Roastery",
      outlet: "Outlet",
      keliling: "Keliling",
    },
    contact: "Kontak",
    // Nama pendek beranda: remah roti data terstruktur dan halaman tidak ditemukan (F-07, F-08).
    homeLabel: "Beranda",
    openMenu: "Buka menu",
    closeMenu: "Tutup menu",
    language: "Pilih bahasa",
  },
  hero: {
    eyebrow: "Jangkar Coffee Industry",
    headline: { before: "Kopi yang ", accent: "bergerak", after: " dari kebun ke gelas." },
    lede: "Satu rantai yang kami pegang dari ujung ke ujung: kebun Semendo, roastery Sako, gerai kota, dan armada keliling.",
    cta: "Telusuri rantai",
    stats: {
      price: "Mulai per gelas",
      items: "Item menu",
      stages: "Tahap rantai",
      origin: "Robusta Sumatera",
    },
  },
  chain: {
    eyebrow: "Rantai produksi",
    heading: { line1: "Empat tahap,", line2: "satu tangan" },
    cards: {
      kebun: { title: "Kebun Semendo", body: "Robusta dataran tinggi, dibeli langsung dari petani." },
      roastery: { title: "Roastery Sako", body: "Sangrai batch kecil. Profil dikendalikan sendiri." },
      outlet: { title: "Outlet", body: "Gerai tetap dengan menu penuh setiap hari." },
      keliling: { title: "Keliling", body: "Armada bergerak menjangkau titik-titik kota." },
    },
  },
  about: {
    eyebrow: "Tentang kami",
    heading: { line1: "Kopi dipegang", line2: "dari hulu ke hilir" },
    body: [
      "Jangkar Coffee Industry berdiri di Palembang sebagai industri kopi, bukan kedai yang kebetulan menjual kopi. Yang dikerjakan bukan sekadar menyeduh: biji dibeli dari kebun di Semendo, disangrai di roastery Sako, lalu berpindah ke gerai, ke armada keliling, dan ke kemasan yang bisa dibawa pulang.",
      "Memegang seluruh rantai itu keputusan, bukan kebetulan. Setiap tahap yang diserahkan ke pihak lain adalah satu tahap yang rasanya tidak lagi bisa kami jawab. Selama rantainya ada di tangan sendiri, pertanyaan tentang asal biji, tanggal sangrai, dan cara seduhnya selalu punya jawaban.",
    ],
    present: "kini",
    timelineHeading: "Bagaimana ia terangkai",
    timelineAria: "Garis waktu Jangkar Coffee Industry",
    timeline: {
      sangrai: {
        title: "Sangrai pertama di Sako",
        subtitle: "Roastery Sako",
        body: "Satu mesin kecil, satu profil, dan pesanan yang datang dari mulut ke mulut.",
      },
      gerai: {
        title: "Gerai pertama buka",
        subtitle: "Jln Siaran, Sako",
        body: "Menu penuh setiap hari, dan tempat orang mulai mengenali rasanya.",
      },
      keliling: {
        title: "Armada keliling jalan",
        subtitle: "Jangkar Keliling",
        body: "Kopi yang mendatangi titik kumpul kota, bukan menunggu didatangi.",
      },
      kemasan: {
        title: "Kopi masuk kemasan",
        subtitle: "Shopee dan Tokopedia",
        body: "Biji dan bubuk yang bisa dibawa pulang, lalu menyusul ke marketplace.",
      },
      kebun: {
        title: "Sampai ke kebun Semendo",
        subtitle: "Semendo, Muara Enim",
        body: "Pembelian langsung ke petani, dan rantainya akhirnya tertutup penuh.",
      },
    },
  },
  menu: {
    eyebrow: "Menu outlet",
    heading: { line1: "Seluruhnya,", line2: "apa adanya" },
    lede: "Daftar lengkap yang tergantung di HQ Sako. Harga yang sama berlaku di armada keliling untuk item yang tersedia di sana.",
    soldOut: "Habis",
    notes: ["Upgrade ke Oatside +4k", "Gratis extra shot"],
  },
  roastery: {
    eyebrow: "Roastery",
    heading: { line1: "Kopi yang", line2: "dibawa pulang" },
    marketplace: "Ketiganya dijual di Shopee dan Tokopedia.",
    buy: {
      /* Dipakai sebagai aria-label tombol, digabung nama marketplace dan nama
         produk, jadi pembaca layar mendengar tujuan yang lengkap dan bukan tiga
         tautan yang bunyinya sama persis. */
      at: "Beli di",
      /* Muncul saat tautan tokonya belum diisi dari panel admin. Keadaan itu
         TIDAK boleh dibawa warna saja, dan tombol yang diredupkan hanya membawa
         warna, jadi keterangan ini yang membawa maknanya. */
      unavailable: "Tautan toko belum tersedia.",
    },
    heritage: {
      title: "Kopi Bubuk Semendo, Cap Jangkar 999",
      body: "Lambang lama yang tetap kami bawa di kemasan bubuk. Ia hidup di produk, bukan di seluruh halaman.",
    },
  },
  outlet: {
    eyebrow: "Outlet",
    heading: "Titik tetap",
    chip: "Headquarters",
    directions: "Buka di Google Maps",
    mapLabel: "Peta lokasi HQ Sako",
    mapPending: "Titik pada peta masih perkiraan. Tombol arah memakai alamat lengkap.",
  },
  keliling: {
    eyebrow: "Jangkar Keliling",
    heading: { line1: "Ngopi nikmat,", line2: "kembalikan semangat" },
    lede: "Armada bergerak membawa menu inti ke titik-titik kota. Harga sama dengan outlet.",
    menuHeading: "Menu armada",
    favourite: "Favorit",
    today: { label: "Di mana hari ini", value: "Jadwal titik henti menyusul" },
    /* Cadangan, ditimpa medan gambar di /content. */
    logo: "/brand/keliling-logo.webp",
    logoAlt: "Logo Jangkar Keliling",
  },
  origin: {
    eyebrow: "Asal biji",
    heading: "Semendo, Sumatera Selatan",
    body: "Robusta dataran tinggi dari kebun di Kabupaten Muara Enim. Dibeli langsung dari petani, disangrai di Sako, Palembang.",
    /* Jalur statis ini adalah CADANGAN. Nilai sungguhannya datang dari medan
       gambar di /content pada panel, lihat i18n/site-dictionary.ts. */
    image: "/rantai/kebun-semendo.webp",
    imageAlt: "Kebun kopi berteras di lereng Semendo, kabut pagi menggantung di lembah, seorang petani berjalan di antara barisan tanaman.",
  },
  contact: {
    eyebrow: "Kontak",
    heading: "Mari bicara kopi",
    lede: "Pesanan, grosir, reseller, dan kolaborasi acara, langsung ke tim Sako.",
    cta: "Chat WhatsApp",
  },
  footer: {
    // Footer arah A (F-01).
    tagline: "Roastery kopi di Sako, Palembang.",
    pages: "Halaman",
    visit: "Kunjungi",
    follow: "Ikuti",
    rights: "© {year} Jangkar Coffee Industry",
    explore: "Jelajahi",
    places: "Tempat",
    contact: "Kontak",
    hq: "Roastery dan HQ",
    farm: "Kebun",
    farmValue: "Semendo, Muara Enim, Sumatera Selatan",
    shop: "Kopi kemasan Jangkar dijual di Shopee dan Tokopedia.",
    shopNote: "Tautan tokonya menyusul.",
  },
  marquee: ["Semendo", "Roastery", "Outlet", "Keliling", "Halal Indonesia", "Small batch"],
  /**
   * Beranda arah A (F-01). CADANGAN untuk seksi isi `home` di basis data
   * (migrasi 20261201_0100_home_content.sql); nilai basis data menimpanya lewat
   * jalur `home.<kunci>`. Sumbernya docs/design/copy.md. Teks dalam kurung
   * kurawal (`{count}`, `{hours}`) diisi kode dari data.
   */
  home: {
    hero: {
      place: "Roastery Jangkar · Sako, Palembang",
      strong: "Jangkar\nCoffee Industry",
      light: "dari Gayo sampai Wamena.",
      lede: "Kami menyangrai sepuluh kopi robusta dan arabika dari sembilan daerah di mesin kami sendiri, lalu mengemasnya untuk diseduh di rumah.",
      primary: "Lihat produk",
      secondary: "Lihat menu outlet",
      facts: {
        origins: {
          value: "6 robusta, 4 arabika",
          label: "dari sembilan daerah",
        },
        batch: {
          value: "Batch kecil",
          label: "profil sangrai kami atur sendiri",
        },
        served: {
          value: "Outlet dan Keliling",
          label: "diseduh di Sako dan di jalan",
        },
      },
      machineAlt: "Mesin sangrai Jangkar dilihat dari bawah sisi kanan: badan hitam, corong kerucut di atas, emblem jangkar emas di pelat depan, bak pendingin stainless di depannya",
    },
    products: {
      place: "Untuk dibawa pulang",
      strong: "Kopi sangrai kami,",
      light: "dalam kemasan.",
      originsTitle: "Sepuluh kopi, sembilan daerah",
      robustaLabel: "Robusta",
      robusta: [
        "Pagar Alam",
        "Kerinci",
        "Gayo",
        "Temanggung",
        "Sidikalang",
        "Bengkulu",
      ],
      arabikaLabel: "Arabika",
      arabika: [
        "Gayo",
        "Wamena",
        "Toraja Sapan",
        "Semendo",
      ],
      cta: "Lihat semua produk",
    },
    origins: {
      place: "Asal biji hijau",
      strong: "Biji hijau kami",
      light: "datang dari sini.",
      lede: "Enam robusta dan empat arabika, dari kebun di sembilan daerah. Semuanya kami sangrai sendiri di Sako.",
    },
    menu: {
      place: "Menu outlet",
      strong: "Digiling sesaat",
      light: "sebelum diseduh.",
      lede: "Biji yang sama dari roastery kami, digiling di bar outlet HQ Sako. {count} item di menu outlet.",
      soldOut: "Habis",
      grinderAlt: "Grinder di bar outlet Jangkar: badan hitam doff, corong kaca gelap, lencana segitiga MANGKOCAK di rumah motor, dan emblem jangkar krom bertali di kolomnya",
      cta: "Lihat menu outlet",
    },
    industry: {
      place: "Jangkar Coffee Industry",
      strong: "Dari satu roastery,",
      light: "empat jalan ke cangkir.",
      hubTitle: "Roastery Sako",
      hubBody: "Tempat semua kopi kami disangrai.",
      outlet: {
        title: "Outlet HQ Sako",
        body: "Menu lengkap diseduh setiap hari. Buka {hours}.",
      },
      keliling: {
        title: "Jangkar Keliling",
        body: "Menu inti kami dibawa armada ke titik-titik kota. Jadwal titik henti menyusul.",
        cta: "Lihat menu keliling",
      },
      wholesale: {
        title: "Grosir dan reseller",
        body: "Biji dan bubuk dalam jumlah besar. Tanya harga dan jumlahnya lewat WhatsApp.",
        cta: "Tanya lewat WhatsApp",
        message: "Halo Jangkar, saya ingin bertanya soal pembelian grosir atau reseller.",
      },
      marketplace: {
        title: "Shopee dan Tokopedia",
        body: "Kopi kemasan kami juga dijual di toko daring.",
        cta: "Lihat cara membeli",
      },
    },
    about: {
      place: "Tentang Jangkar",
      strong: "Roastery dulu,",
      light: "lalu sampai ke gelas.",
      chain: {
        kebun: { title: "Kebun", body: "Biji hijau dari sembilan daerah, robusta dan arabika." },
        roastery: { title: "Roastery Sako", body: "Disangrai batch kecil di mesin kami sendiri." },
        outlet: { title: "Outlet HQ", body: "Diseduh setiap hari di Jln Siaran, Sako." },
        keliling: { title: "Jangkar Keliling", body: "Menu inti dibawa armada ke titik kota." },
      },
      cta: "Kenali Jangkar",
    },
    contact: {
      strong: "Mampir ke roastery",
      light: "dan outlet kami.",
      address: "Alamat",
      hours: "Buka",
      phone: "Telepon dan WhatsApp",
      social: "Instagram",
      cta: "Hubungi kami",
    },
  },
  /** Halaman Produk (F-02). Cadangan seksi isi `products`; sumber copy: docs/design/copy.md. */
  products: {
    meta: {
      title: "Produk",
      description:
        "Biji per asal dan kopi kemasan yang disangrai di roastery Jangkar di Sako, Palembang. Beli di Shopee, Tokopedia, Roastery Corner outlet Sako, atau grosir lewat WhatsApp.",
    },
    head: {
      place: "Roastery Sako",
      /** Nama navigasi tautan lompat untuk pembaca layar; hanya di kamus. */
      jumpsLabel: "Isi halaman",
      strong: "Kopi untuk dibawa pulang,",
      light: "dari mesin sangrai kami.",
      lede: "Kopi kemasan dan biji per asal yang kami sangrai sendiri di Sako. Beli di toko daring, di Roastery Corner outlet Sako, atau dalam jumlah besar lewat WhatsApp.",
    },
    packs: {
      title: "Kopi kemasan",
      lede: "Bubuk dan biji sangrai dalam kemasan berkatup satu arah.",
      buyAt: "Beli di {store}",
      unavailable: "Belum ada di {store}",
      outlet: "Juga ada di Roastery Corner outlet Sako.",
      noPrice: "Harga tertera di toko daring.",
    },
    beans: {
      title: "Biji per asal",
      lede: "Dijual per 100 gram di Roastery Corner outlet Sako.",
      robustaLabel: "Robusta",
      arabikaLabel: "Arabika",
      otherLabel: "Biji lain",
      soldOut: "Habis",
    },
    buy: {
      title: "Cara membeli",
      online: {
        title: "Toko daring",
        body: "Kopi kemasan kami ada di Shopee dan Tokopedia. Tombolnya ada di setiap produk di atas.",
        cta: "Ke kopi kemasan",
        store: "Kunjungi toko {store}",
      },
      outlet: {
        title: "Roastery Corner, outlet Sako",
        body: "Biji per asal dan kopi kemasan dijual langsung di outlet, {address}. Buka {hours}.",
        cta: "Lihat lokasi dan kontak",
      },
      wholesale: {
        title: "Grosir dan reseller",
        body: "Biji dan bubuk dalam jumlah besar. Tanya harga dan jumlahnya lewat WhatsApp.",
        cta: "Tanya lewat WhatsApp",
        message: "Halo Jangkar, saya ingin bertanya soal pembelian grosir atau reseller.",
      },
    },
  },
  menus: {
    meta: {
      title: "Menu",
      description:
        "Menu outlet HQ Sako dan menu armada Jangkar Keliling di Palembang, lengkap dengan harganya. Diseduh dari kopi yang kami sangrai sendiri.",
    },
    kelilingMeta: {
      title: "Menu Jangkar Keliling",
      description:
        "Menu armada Jangkar Keliling di Palembang: kopi dan non-kopi dengan harga yang sama dengan outlet.",
    },
    tabs: { label: "Pilih menu", outlet: "Outlet HQ Sako", keliling: "Jangkar Keliling" },
    soldOut: "Habis",
    favourite: "Favorit",
    outlet: {
      place: "Outlet HQ Sako",
      strong: "Dipesan di bar,",
      light: "diseduh dari biji kami.",
      lede: "Menu lengkap outlet HQ Sako, {count} item. Kopinya dari biji yang kami sangrai di Sako, digiling di bar sesaat sebelum diseduh.",
      grinderAlt:
        "Grinder di bar outlet Jangkar: badan hitam doff, corong kaca gelap, lencana segitiga MANGKOCAK di rumah motor, dan emblem jangkar krom bertali di kolomnya",
      notesTitle: "Tambahan",
      /* Medan `list` di basis data: satu string dipisah baris baru, dipecah saat ditimpa. */
      notes: ["Gratis extra shot"],
      roastery: {
        title: "Biji dan kopi kemasan",
        body: "Roastery Corner di outlet ini juga menjual biji per asal dan kopi kemasan untuk dibawa pulang. Daftar dan harganya ada di halaman Produk.",
        cta: "Lihat biji dan harganya",
      },
      visit: {
        title: "Datang ke outlet",
        body: "{address}. Buka {hours}.",
        cta: "Lihat lokasi dan kontak",
      },
    },
    keliling: {
      place: "Jangkar Keliling",
      strong: "Menu inti kami,",
      light: "dibawa armada ke kota.",
      lede: "{count} minuman dari menu outlet dibawa armada Jangkar Keliling ke titik-titik di Palembang, dengan harga yang sama.",
      /* Cadangan, ditimpa medan gambar di /content. */
      logo: "/brand/keliling-logo.webp",
      logoAlt: "Logo Jangkar Keliling",
      coffeeLabel: "Coffee",
      nonCoffeeLabel: "Non-Coffee",
      schedule: { title: "Di mana armada hari ini?", body: "Jadwal titik henti menyusul." },
    },
    /** Panggung best seller (revisi F-03 dan F-04, 2026-12-04); klaim dari Ferdi (R-085). */
    best: {
      place: "Best seller",
      strong: "Tiga yang paling",
      light: "sering dipesan.",
      available: "Ada di outlet dan Jangkar Keliling",
      pick: "Pilih minuman",
      prev: "Sebelumnya",
      next: "Berikutnya",
      pause: "Jeda gerak",
      play: "Putar gerak",
      lede: "Kopi susu, latte keemasan, dan matcha. Paling banyak dipesan di outlet HQ Sako dan armada Jangkar Keliling.",
      alt: {
        kopiSusu: "Kopi Susu Jangkar dalam gelas plastik bening berlogo jangkar hitam, susu dengan guratan kopi dan es",
        goldLatte: "Jangkar Gold Latte dalam gelas plastik bening berlogo jangkar emas, karamel keemasan dengan serpih emas dan es",
        matcha: "Matcha Latte dalam gelas plastik bening berlogo jangkar hitam, matcha hijau pucat dengan es",
      },
    },
  },
  /**
   * Halaman Tentang (F-05). Ditimpa seksi isi `company` dengan jalur
   * `company.<kunci>`; `process` dipindah dari `home` (migrasi 20261203_0400).
   * `craft.*` adalah teks owner yang disalin dari seksi lama `about`.
   */
  company: {
    meta: {
      title: "Tentang",
      description:
        "Jangkar Coffee Industry di Palembang: roastery di Sako, proses sangrai dari corong sampai siklon, perjalanan kami, dan rantai dari kebun sampai armada keliling.",
    },
    head: {
      place: "Tentang Jangkar",
      strong: "Industri kopi,",
      light: "dari kebun sampai gelas.",
      lede: "Kami menyangrai sendiri di Roastery Sako, Palembang, lalu menyeduhnya di outlet dan armada keliling, dan mengemasnya untuk dibawa pulang.",
    },
    craft: {
      strong: "Keindahan tidak lahir dari penyeragaman,",
      light: "melainkan dari keberanian memahami dan mengelola karakter yang berbeda-beda.",
      /* Medan `longtext`: paragraf dipisah baris kosong, dipecah komponen. */
      body: "Jangkar Coffee Industry tumbuh dari keberanian untuk mengontrol proses. Jika dahulu kami berakar kuat di satu titik, kini kami memperluas jangkauan untuk menghadirkan kekayaan biji kopi dari berbagai origin terbaik Indonesia.\n\nMemanggang biji kopi dari banyak origin bukanlah soal memasukkan biji ke mesin sangrai dan menunggu matang. Setiap origin punya ketebalan biji (density), kadar air, dan metode pascapanen (seperti Natural, Wash, atau Honey) yang berbeda.\n\nMenyamakan profil sangrai (roast profile) untuk semua biji hanya akan merusak keunikan rasanya. Oleh karena itu, di Roastery Sako, kami memperlakukan setiap varietas secara personal: menyesuaikan aliran udara (airflow), laju kenaikan suhu (Rate of Rise/RoR), dan waktu pengembangan (development time) agar rasa asam buah yang segar (acidity), keharuman (aroma), maupun ketegasan (body) asli biji tersebut keluar secara optimal tanpa cela underdeveloped atau hangus (scorching).",
      crestAlt: "Lambang Cap Jangkar 999: perisai bertulisan Kopi Bubuk Semendo dan Cap Jangkar, jangkar emas berantai, dan pita bertulisan 999",
    },
    process: {
      // Label menempel di mesin, hanya hiasan (aria-hidden); tidak ada di basis data.
      panelLabel: "Panel kendali",
      strong: "Satu batch,",
      light: "dari corong sampai siklon.",
      intro: "Mesin sangrai kami di roastery Sako, kami telusuri per bagian mengikuti jalan biji.",
      steps: {
        corong: {
          label: "Corong biji",
          title: "Biji hijau masuk lewat corong",
          body: "Biji hijau robusta dan arabika dari sembilan daerah dituang ke corong, lalu turun ke drum lewat gerbang biji.",
        },
        drum: {
          label: "Drum dan kaca intip",
          title: "Drum berputar di atas api",
          body: "Biji diaduk terus di dalam drum panas. Lewat kaca intip dan sonde suhu, kami menentukan kapan sangrai selesai.",
        },
        bak: {
          label: "Bak pendingin",
          title: "Turun ke bak pendingin",
          body: "Pintu drum dibuka, biji jatuh ke bak dan diaduk lengan berputar supaya cepat dingin dan matangnya berhenti.",
        },
        siklon: {
          label: "Siklon dan kipas",
          title: "Siklon menarik sekam dan asap",
          body: "Kipas bermotor biru di puncak siklon menarik asap dan kulit ari yang lepas saat sangrai. Sekamnya jatuh ke wadah di bawah siklon, jadi yang masuk kemasan hanya bijinya.",
        },
      },
      end: {
        label: "Sesudah sangrai",
        title: "Lalu dikemas untuk dibawa pulang",
        body: "Biji yang sudah dingin dan bersih dari sekam kami kemas utuh atau giling bubuk, untuk dibeli di outlet dan toko daring kami.",
      },
      machineAlt:
        "Mesin sangrai Jangkar di Roastery Sako: badan hitam, corong kerucut di atas, emblem jangkar emas di pelat depan, bak pendingin stainless di depannya",
      skip: "Lewati proses sangrai",
    },
    journey: {
      place: "Perjalanan",
      strong: "Dari satu mesin kecil,",
      light: "sampai ke jalan kota.",
      aria: "Perjalanan Jangkar Coffee Industry",
      // Kode, bukan basis data: penghubung rentang tahun ("2023 sampai 2025").
      rangeWord: "sampai",
    },
    chain: {
      place: "Rantai industri",
      strong: "Satu rantai,",
      light: "dipegang sendiri.",
      kebun: { title: "Kebun", body: "Biji hijau robusta dan arabika dari sembilan daerah.", cta: "Lihat asal biji" },
      roastery: { title: "Roastery Sako", body: "Disangrai batch kecil di mesin kami sendiri.", cta: "Lihat prosesnya" },
      kemasan: { title: "Kopi kemasan", body: "Bubuk dan biji sangrai dalam kemasan berkatup satu arah.", cta: "Lihat produk" },
      outlet: { title: "Outlet HQ Sako", body: "Diseduh setiap hari di Jln Siaran, Sako.", cta: "Lihat menu outlet" },
      keliling: { title: "Jangkar Keliling", body: "Menu inti dibawa armada ke titik-titik kota.", cta: "Lihat menu keliling" },
      grosir: { title: "Grosir dan reseller", body: "Biji dan bubuk dalam jumlah besar, dipesan lewat WhatsApp.", cta: "Tanya lewat WhatsApp" },
    },
    close: {
      strong: "Mampir ke outlet kami,",
      light: "di Sako, Palembang.",
      body: "Alamat, jam buka, dan WhatsApp ada di halaman Kontak.",
      cta: "Hubungi kami",
    },
  },
  /** Halaman Kontak dan tanya jawab (F-06, F-09). Cadangan seksi isi `contacts`; sumber copy: docs/design/copy.md. */
  contacts: {
    meta: {
      title: "Kontak",
      description:
        "Hubungi Jangkar Coffee Industry di Palembang: WhatsApp, telepon, form pesan, alamat dan jam buka HQ Sako, dan tanya jawab singkat.",
    },
    head: {
      place: "Kontak",
      strong: "Tanya langsung,",
      light: "kami di Sako.",
      lede: "Pesanan biji, grosir, reseller, atau sekadar menanyakan menu: tulis ke tim Sako lewat WhatsApp.",
      whatsapp: "Chat WhatsApp",
      whatsappMessage: "Halo Jangkar Coffee Industry, saya ingin bertanya.",
      call: "Telepon",
    },
    visit: {
      place: "Kunjungi kami",
      strong: "Mampir ke HQ Sako,",
      light: "roastery dan outlet kami.",
      address: "Alamat",
      hours: "Jam buka",
      directions: "Buka di Google Maps",
      mapLabel: "Peta lokasi HQ Sako",
      mapPending: "Titik pada peta masih perkiraan. Tombol arah memakai alamat lengkap.",
    },
      form: {
        heading: "Kirim pesan",
        lede: "Untuk pesanan besar, grosir, atau kolaborasi yang butuh penjelasan panjang.",
        name: "Nama",
        namePlaceholder: "Nama Anda",
        email: "Email",
        emailPlaceholder: "nama@email.com",
        message: "Pesan",
        messagePlaceholder: "Ceritakan yang Anda butuhkan",
        submit: "Kirim pesan",
        sending: "Mengirim",
        errors: {
          nameRequired: "Nama wajib diisi.",
          nameTooLong: "Nama maksimal 80 karakter.",
          emailRequired: "Email wajib diisi.",
          emailInvalid: "Format email belum benar.",
          messageRequired: "Pesan wajib diisi.",
          messageTooShort: "Pesan minimal 10 karakter.",
          messageTooLong: "Pesan maksimal 2000 karakter.",
        },
        success: "Pesan terkirim. Tim Sako akan membalas lewat email.",
        failure: "Pesan gagal terkirim. Coba lagi, atau hubungi kami lewat WhatsApp.",
        rateLimited: "Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.",
        invalidNotice: "Ada yang perlu diperbaiki:",
      privacy: "Nama, email, dan pesan Anda hanya dipakai untuk membalas pesan ini.",
      /** Medan honeypot antispam (T11); hanya label untuk bot, tidak terlihat manusia. */
      website: "Website",
      },
    faq: {
      place: "Tanya jawab",
      strong: "Sebelum bertanya,",
      light: "mungkin jawabannya sudah di sini.",
      address: { q: "Di mana alamat Jangkar Coffee Industry?" },
      hours: { q: "Jam berapa outlet HQ Sako buka?" },
      beans: {
        q: "Di mana saya bisa membeli kopi Jangkar untuk dibawa pulang?",
        a: "Kopi kemasan dijual di Shopee dan Tokopedia. Biji sangrai per asal dijual di Roastery Corner outlet HQ Sako. Untuk jumlah besar, lihat pertanyaan grosir.",
      },
      wholesale: {
        q: "Apakah Jangkar melayani grosir dan reseller?",
        a: "Ya. Biji dan bubuk untuk grosir dan reseller dipesan lewat WhatsApp; jumlah dan harganya dibahas langsung dengan tim Sako.",
      },
      delivery: {
        q: "Bisakah menu outlet dipesan antar?",
        a: "Bisa, lewat GrabFood, GoFood, dan ShopeeFood.",
      },
    },
    channels: {
      place: "Kanal lain",
      strong: "Temukan kami",
      light: "di tempat lain.",
      social: "Sosial media",
      stores: "Toko daring",
      storeVisit: "Kunjungi toko {toko}",
    },
  },
  /** Halaman tidak ditemukan (F-07 K16). Kamus statis, tanpa seksi isi: sejajar dengan label navigasi. */
  notFound: {
    code: "404",
    title: "Halaman ini tidak ada",
    body: "Alamatnya mungkin salah ketik, atau halamannya sudah pindah. Lanjutkan dari salah satu halaman ini.",
    linksLabel: "Halaman situs",
  },
  meta: {
    title: "Jangkar Coffee Industry, Kopi Robusta Semendo, Palembang",
    description:
      "Industri kopi Palembang. Robusta dari kebun Semendo, disangrai sendiri di roastery Sako, disajikan di outlet dan armada keliling.",
  },
};

export default id;
export type Dictionary = typeof id;
