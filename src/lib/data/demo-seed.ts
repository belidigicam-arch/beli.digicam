import type { Brand, CameraModel, GalleryItem } from "@/types/catalog";

export interface DemoCatalogStore {
  brands: Brand[];
  models: CameraModel[];
  gallery: GalleryItem[];
  uploads: Record<string, { url: string; filename: string; mime_type: string; size: number }>;
}

declare global {
  var __beliDigicamStore: DemoCatalogStore | undefined;
}

function createInitialStore(): DemoCatalogStore {
  const brands: Brand[] = [
    {
      id: "11111111-1111-4111-8111-000000000001",
      slug: "canon",
      name: "Canon",
      description:
        "Seri IXUS metalik ultra-kompak dan PowerShot G-series dengan karakter warna hangat khas DIGIC.",
      created_at: "2026-01-01T08:00:00Z",
    },
    {
      id: "11111111-1111-4111-8111-000000000002",
      slug: "sony",
      name: "Sony",
      description:
        "Lini Cyber-shot ikonik dengan optik Carl Zeiss Vario-Tessar dan desain bodi geser ultra-tipis.",
      created_at: "2026-01-01T08:01:00Z",
    },
    {
      id: "11111111-1111-4111-8111-000000000003",
      slug: "fujifilm",
      name: "Fujifilm",
      description:
        "Kamera saku legendaris dengan sensor Super CCD dan X-Trans untuk reproduksi kulit dan low-light analog.",
      created_at: "2026-01-01T08:02:00Z",
    },
    {
      id: "11111111-1111-4111-8111-000000000004",
      slug: "nikon",
      name: "Nikon",
      description:
        "Seri Coolpix ringkas dengan lensa NIKKOR tajam dan profil warna natural yang konsisten.",
      created_at: "2026-01-01T08:03:00Z",
    },
    {
      id: "11111111-1111-4111-8111-000000000005",
      slug: "olympus",
      name: "Olympus",
      description:
        "Kamera kompak tangguh seri µ (Stylus) dengan bodi logam tahan benturan dan warna kontras khas.",
      created_at: "2026-01-01T08:04:00Z",
    },
    {
      id: "11111111-1111-4111-8111-000000000006",
      slug: "ricoh",
      name: "Ricoh",
      description:
        "Kamera street photography beresolusi presisi dengan lensa prime 28mm yang cepat dan ergonomis.",
      created_at: "2026-01-01T08:05:00Z",
    },
  ];

  const models: CameraModel[] = [
    {
      id: "22222222-2222-4222-8222-000000000001",
      brand_id: "11111111-1111-4111-8111-000000000001",
      slug: "ixus-70",
      name: "IXUS 70",
      summary:
        "Kamera saku ikonik bodi stainless steel brushed dengan jendela bidik optik dan tone warna CCD DIGIC III yang hangat.",
      specs: {
        sensor: '7.1 MP 1/2.5" CCD',
        processor: "DIGIC III",
        lens: "35–105mm (eq.) f/2.8–4.9",
        iso: "ISO 80–1600",
        screen_storage: '2.5" LCD · SD / SDHC',
        year: "2007",
        megapixels: "7.1 MP",
        highlight_spec: "7.1 MP CCD · 3x Optical Zoom",
      },
      included_items: [
        "Unit Kamera Canon IXUS 70 (Silver)",
        "Baterai Original NB-4L",
        "Charger Dinding CB-2LV",
        "Wrist Strap Original",
        "Kartu Memori SD 2 GB",
      ],
      is_new: false,
      is_featured: true,
      price: 1850000,
      instagram_url: "https://www.instagram.com/p/belidigicam-ixus70/",
      defect_notes: [
        {
          id: "def-ixus70-1",
          image_url: "/api/demo-image/02",
          description:
            "Goresan halus pemakaian normal di sudut bawah bodi stainless steel, tidak memengaruhi fungsi maupun kerapatan bodi.",
        },
        {
          id: "def-ixus70-2",
          image_url: "/api/demo-image/03",
          description:
            "Sedikit tanda gesekan ringan pada cincin bezel luar lensa; elemen optik bersih tanpa jamur atau baret.",
        },
      ],
      is_sold_out: false,
      product_images: { front: "/images/retro-silver-slim-3d-nobg.png" },
      hero_label: "Classic Pocket CCD",
      created_at: "2026-01-02T08:00:00Z",
    },
    {
      id: "22222222-2222-4222-8222-000000000002",
      brand_id: "11111111-1111-4111-8111-000000000001",
      slug: "powershot-g7",
      name: "PowerShot G7",
      summary:
        "Kamera rangefinder-style berbalut bodi magnesium hitam dengan dial ISO fisik dan optik 6x berstabilizer.",
      specs: {
        sensor: '10.0 MP 1/1.8" CCD',
        processor: "DIGIC III",
        lens: "35–210mm (eq.) f/2.8–4.8 IS",
        iso: "ISO 80–1600",
        screen_storage: '2.5" LCD · SD / SDHC',
        year: "2006",
        megapixels: "10.0 MP",
        highlight_spec: '10 MP 1/1.8" CCD · Hot Shoe',
      },
      included_items: [
        "Unit Kamera Canon PowerShot G7",
        "Baterai Original NB-2LH",
        "Charger Canon CB-2LW",
        "Neck Strap Kulit",
        "Kartu Memori SD 4 GB",
      ],
      is_new: true,
      is_featured: false,
      price: 3250000,
      instagram_url: "https://www.instagram.com/p/belidigicam-powershot-g7/",
      defect_notes: [],
      is_sold_out: false,
      hero_label: "Prosumer Rangefinder",
      created_at: "2026-01-03T08:00:00Z",
    },
    {
      id: "22222222-2222-4222-8222-000000000003",
      brand_id: "11111111-1111-4111-8111-000000000002",
      slug: "cyber-shot-dsc-w830",
      name: "Cyber-shot DSC-W830",
      summary:
        "Digicam ultra-ringkas dengan lensa Carl Zeiss 8x zoom dan karakter flash Y2K yang sangat digemari.",
      specs: {
        sensor: '20.1 MP 1/2.3" Super HAD CCD',
        processor: "BIONZ",
        lens: "25–200mm (eq.) f/3.3–6.3 Zeiss",
        iso: "ISO 80–3200",
        screen_storage: '2.7" LCD · SD / Memory Stick',
        year: "2014",
        megapixels: "20.1 MP",
        highlight_spec: "20.1 MP CCD · Zeiss 8x Zoom",
      },
      included_items: [
        "Unit Kamera Sony Cyber-shot DSC-W830",
        "Baterai NP-BN",
        "Kabel Charger USB Multi",
        "Wrist Strap Sony",
        "SDHC Card 8 GB",
      ],
      is_new: false,
      is_featured: false,
      price: 1450000,
      instagram_url: "https://www.instagram.com/p/belidigicam-dsc-w830/",
      defect_notes: [],
      is_sold_out: false,
      hero_label: "Modern Classic CCD",
      created_at: "2026-01-04T08:00:00Z",
    },
    {
      id: "22222222-2222-4222-8222-000000000004",
      brand_id: "11111111-1111-4111-8111-000000000002",
      slug: "cyber-shot-t70",
      name: "Cyber-shot T70",
      summary:
        "Desain lens cover geser vertikal ikonik dengan layar sentuh lebar 3 inci dan optik periskop Carl Zeiss.",
      specs: {
        sensor: '8.1 MP 1/2.5" Super HAD CCD',
        processor: "BIONZ",
        lens: "38–114mm (eq.) f/3.5–4.3 Zeiss",
        iso: "ISO 80–3200",
        screen_storage: '3.0" Touch LCD · Memory Stick Duo',
        year: "2007",
        megapixels: "8.1 MP",
        highlight_spec: "8.1 MP CCD · Sliding Body",
      },
      included_items: [
        "Unit Kamera Sony Cyber-shot T70",
        "Baterai NP-BD1",
        "Charger BC-CSD",
        "Stylus & Wrist Strap",
        "Memory Stick Pro Duo 2 GB",
      ],
      is_new: true,
      is_featured: false,
      price: 1950000,
      instagram_url: "https://www.instagram.com/p/belidigicam-cybershot-t70/",
      defect_notes: [
        {
          id: "def-t70-1",
          image_url: "/api/demo-image/09",
          description:
            "Sedikit aging kekuningan tipis di sudut kiri layar LCD saat menampilkan latar putih; hasil jepretan dan touchscreen 100% normal.",
        },
      ],
      is_sold_out: false,
      hero_label: "Ultra-Slim Slider",
      created_at: "2026-01-05T08:00:00Z",
    },
    {
      id: "22222222-2222-4222-8222-000000000005",
      brand_id: "11111111-1111-4111-8111-000000000003",
      slug: "finepix-f31fd",
      name: "FinePix F31fd",
      summary:
        "Kolektor favorit dengan sensor Super CCD HR VI generasi emas yang terkenal bersih pada ISO tinggi dan tone organik.",
      specs: {
        sensor: '6.3 MP 1/1.7" Super CCD HR VI',
        processor: "RP Processor II",
        lens: "36–108mm (eq.) f/2.8–5.0",
        iso: "ISO 100–3200",
        screen_storage: '2.5" LCD · xD-Picture Card',
        year: "2006",
        megapixels: "6.3 MP",
        highlight_spec: "Super CCD HR · ISO 3200 Clean",
      },
      included_items: [
        "Unit Kamera Fujifilm FinePix F31fd",
        "Baterai NP-95",
        "Adapter Charger AC-5VX",
        "Wrist Strap Fujifilm",
        "xD-Picture Card 1 GB",
      ],
      is_new: false,
      is_featured: false,
      price: 2650000,
      instagram_url: "https://www.instagram.com/p/belidigicam-finepix-f31fd/",
      defect_notes: [
        {
          id: "def-f31fd-1",
          image_url: "/api/demo-image/11",
          description:
            "Tutup karet port USB sedikit mengeras karena faktor usia dan terdapat baret mikro di pelat bawah dekat lubang tripod.",
        },
      ],
      is_sold_out: false,
      hero_label: "Super CCD Legend",
      created_at: "2026-01-06T08:00:00Z",
    },
    {
      id: "22222222-2222-4222-8222-000000000006",
      brand_id: "11111111-1111-4111-8111-000000000003",
      slug: "xq1",
      name: "XQ1",
      summary:
        "Kamera saku premium berbalut aluminium matte dengan sensor X-Trans CMOS II 2/3 inci dan cincin kontrol lensa f/1.8.",
      specs: {
        sensor: '12.0 MP 2/3" X-Trans CMOS II',
        processor: "EXR Processor II",
        lens: "25–100mm (eq.) f/1.8–4.9",
        iso: "ISO 100–12800",
        screen_storage: '3.0" LCD · SD / SDXC',
        year: "2013",
        megapixels: "12.0 MP",
        highlight_spec: "X-Trans II · Lens f/1.8 Bright",
      },
      included_items: [
        "Unit Kamera Fujifilm XQ1 (Silver)",
        "Baterai NP-48",
        "Adapter & Kabel USB",
        "Hand Strap Original",
        "SDHC Card 16 GB",
      ],
      is_new: true,
      is_featured: false,
      price: 3950000,
      instagram_url: "https://www.instagram.com/p/belidigicam-fujifilm-xq1/",
      defect_notes: [],
      is_sold_out: false,
      hero_label: "X-Trans Pocket",
      created_at: "2026-01-07T08:00:00Z",
    },
    {
      id: "22222222-2222-4222-8222-000000000007",
      brand_id: "11111111-1111-4111-8111-000000000004",
      slug: "coolpix-s3700",
      name: "Coolpix S3700",
      summary:
        "Kamera saku ramping dengan balutan aluminium elegan, lensa NIKKOR 8x zoom, dan hasil flash malam yang jernih.",
      specs: {
        sensor: '20.1 MP 1/2.3" CCD',
        processor: "EXPEED C2",
        lens: "25–200mm (eq.) f/3.7–6.6 NIKKOR",
        iso: "ISO 80–3200",
        screen_storage: '2.7" LCD · SD / SDHC',
        year: "2015",
        megapixels: "20.1 MP",
        highlight_spec: "20.1 MP CCD · NIKKOR 8x",
      },
      included_items: [
        "Unit Kamera Nikon Coolpix S3700",
        "Baterai EN-EL19",
        "Adapter Charging EH-70P",
        "Wrist Strap Nikon",
        "SDHC Card 8 GB",
      ],
      is_new: false,
      is_featured: false,
      price: 1150000,
      instagram_url: "https://www.instagram.com/p/belidigicam-coolpix-s3700/",
      defect_notes: [],
      is_sold_out: true,
      hero_label: "Slim Aluminium CCD",
      created_at: "2026-01-08T08:00:00Z",
    },
    {
      id: "22222222-2222-4222-8222-000000000008",
      brand_id: "11111111-1111-4111-8111-000000000005",
      slug: "mu-1030-sw",
      name: "µ 1030 SW",
      summary:
        "Kamera tahan air, tahan beku, dan tahan jatuh berbalut baja tahan karat dengan karakter warna khas Olympus.",
      specs: {
        sensor: '10.1 MP 1/2.33" CCD',
        processor: "TruePic III",
        lens: "28–102mm (eq.) f/3.5–5.1",
        iso: "ISO 80–1600",
        screen_storage: '2.7" HyperCrystal II · xD / microSD',
        year: "2008",
        megapixels: "10.1 MP",
        highlight_spec: "10.1 MP CCD · Shock/Waterproof",
      },
      included_items: [
        "Unit Kamera Olympus µ 1030 SW",
        "Baterai LI-50B",
        "Charger LI-50C",
        "Adapter microSD MASD-1",
        "xD-Picture Card 2 GB",
      ],
      is_new: true,
      is_featured: false,
      price: 1650000,
      instagram_url: "https://www.instagram.com/p/belidigicam-olympus-1030sw/",
      defect_notes: [],
      is_sold_out: false,
      hero_label: "All-Weather Steel",
      created_at: "2026-01-09T08:00:00Z",
    },
    {
      id: "22222222-2222-4222-8222-000000000009",
      brand_id: "11111111-1111-4111-8111-000000000006",
      slug: "gr-digital-ii",
      name: "GR Digital II",
      summary:
        "Ikon fotografi jalanan dengan bodi magnesium kompak, lensa fix 28mm f/2.4 yang sangat tajam, dan monokrom berkarakter.",
      specs: {
        sensor: '10.0 MP 1/1.75" CCD',
        processor: "GR Engine II",
        lens: "28mm (eq.) f/2.4 Prime GR Lens",
        iso: "ISO 80–1600",
        screen_storage: '2.7" LCD · SD / SDHC (RAW DNG)',
        year: "2007",
        megapixels: "10.0 MP",
        highlight_spec: "28mm f/2.4 Prime · RAW DNG",
      },
      included_items: [
        "Unit Kamera Ricoh GR Digital II",
        "Baterai DB-60",
        "Charger BJ-6",
        "Wrist Strap Ricoh",
        "SDHC Card 4 GB",
      ],
      is_new: false,
      is_featured: false,
      price: 4850000,
      instagram_url: "https://www.instagram.com/p/belidigicam-ricoh-grd2/",
      defect_notes: [],
      is_sold_out: false,
      hero_label: "Street Monochrome",
      created_at: "2026-01-10T08:00:00Z",
    },
  ];

  const gallery: GalleryItem[] = [
    {
      id: "33333333-3333-4333-8333-000000000001",
      model_id: "22222222-2222-4222-8222-000000000001",
      image_url: "/api/demo-image/01",
      title: "Sore di Kawasan Kota Tua",
      description:
        "Cahaya keemasan sore hari menangkap tekstur fasad kolonial dengan kontras lembut khas sensor CCD 7.1 MP.",
      exif: { focal: "35mm", aperture: "f/2.8", shutter: "1/320s", iso: "ISO 80" },
      category_tag: "Street",
      created_at: "2026-01-11T09:00:00Z",
    },
    {
      id: "33333333-3333-4333-8333-000000000002",
      model_id: "22222222-2222-4222-8222-000000000001",
      image_url: "/api/demo-image/02",
      title: "Kafe Sudut Jalan Pagi",
      description:
        "Warna hangat dan highlight lembut pada pantulan kaca jendela kedai kopi dengan profil warna bawaan DIGIC III.",
      exif: { focal: "42mm", aperture: "f/3.5", shutter: "1/160s", iso: "ISO 100" },
      category_tag: "Arsitektur",
      created_at: "2026-01-11T09:05:00Z",
    },
    {
      id: "33333333-3333-4333-8333-000000000003",
      model_id: "22222222-2222-4222-8222-000000000001",
      image_url: "/api/demo-image/03",
      title: "Beranda Taman Menteng",
      description:
        "Gradasi langit cerah dan dedaunan teduh dengan akurasi putih natural di ruang terbuka.",
      exif: { focal: "58mm", aperture: "f/4.0", shutter: "1/400s", iso: "ISO 80" },
      category_tag: "Alam",
      created_at: "2026-01-11T09:07:00Z",
    },
    {
      id: "33333333-3333-4333-8333-000000000004",
      model_id: "22222222-2222-4222-8222-000000000001",
      image_url: "/api/demo-image/04",
      title: "Dermaga Senja Ancol",
      description:
        "Transisi warna jingga dan biru senja yang padat tanpa pemrosesan tambahan langsung dari kamera.",
      exif: { focal: "35mm", aperture: "f/2.8", shutter: "1/125s", iso: "ISO 200" },
      category_tag: "Alam",
      created_at: "2026-01-11T09:09:00Z",
    },
    {
      id: "33333333-3333-4333-8333-000000000005",
      model_id: "22222222-2222-4222-8222-000000000002",
      image_url: "/api/demo-image/05",
      title: "Stasiun Senja",
      description:
        "Detail tajam pada garis arsitektur stasiun kereta dengan reproduksi warna merah dan biru yang matang.",
      exif: { focal: "50mm", aperture: "f/3.2", shutter: "1/250s", iso: "ISO 80" },
      category_tag: "Arsitektur",
      created_at: "2026-01-11T09:10:00Z",
    },
    {
      id: "33333333-3333-4333-8333-000000000006",
      model_id: "22222222-2222-4222-8222-000000000002",
      image_url: "/api/demo-image/06",
      title: "Potret Studio Klasik",
      description:
        "Tone kulit seimbang dengan pencahayaan samping dari jendela utara menggunakan lensa 70mm eq.",
      exif: { focal: "70mm", aperture: "f/3.5", shutter: "1/200s", iso: "ISO 100" },
      category_tag: "Potret",
      created_at: "2026-01-11T09:12:00Z",
    },
    {
      id: "33333333-3333-4333-8333-000000000007",
      model_id: "22222222-2222-4222-8222-000000000003",
      image_url: "/api/demo-image/07",
      title: "Flash Malam di Jalan Braga",
      description:
        "Karakter flash langsung Y2K yang memisahkan subjek dari latar malam kota.",
      exif: { focal: "28mm", aperture: "f/3.3", shutter: "1/60s", iso: "ISO 400" },
      category_tag: "Malam",
      created_at: "2026-01-11T09:15:00Z",
    },
    {
      id: "33333333-3333-4333-8333-000000000008",
      model_id: "22222222-2222-4222-8222-000000000003",
      image_url: "/api/demo-image/08",
      title: "Persimpangan Pagi Sudirman",
      description:
        "Lensa lebar 25mm menangkap perspektif gedung perkantoran dengan kejernihan sudut ke sudut.",
      exif: { focal: "25mm", aperture: "f/4.5", shutter: "1/500s", iso: "ISO 80" },
      category_tag: "Street",
      created_at: "2026-01-11T09:18:00Z",
    },
    {
      id: "33333333-3333-4333-8333-000000000009",
      model_id: "22222222-2222-4222-8222-000000000004",
      image_url: "/api/demo-image/09",
      title: "Pantulan Neon Hujan",
      description:
        "Warna dingin khas optik Carl Zeiss saat memotret aspal basah selepas hujan.",
      exif: { focal: "38mm", aperture: "f/3.5", shutter: "1/80s", iso: "ISO 200" },
      category_tag: "Malam",
      created_at: "2026-01-11T09:20:00Z",
    },
    {
      id: "33333333-3333-4333-8333-000000000010",
      model_id: "22222222-2222-4222-8222-000000000004",
      image_url: "/api/demo-image/10",
      title: "Galeri Beton Minimalis",
      description:
        "Ketajaman lensa periskop Carl Zeiss pada permukaan beton dan kaca di bawah cahaya mendung.",
      exif: { focal: "46mm", aperture: "f/4.0", shutter: "1/200s", iso: "ISO 100" },
      category_tag: "Arsitektur",
      created_at: "2026-01-11T09:22:00Z",
    },
    {
      id: "33333333-3333-4333-8333-000000000011",
      model_id: "22222222-2222-4222-8222-000000000005",
      image_url: "/api/demo-image/11",
      title: "Lampu Pasar Malam",
      description:
        "Performa low-light bersih di ISO 800 dengan grain organik khas Super CCD Fujifilm.",
      exif: { focal: "36mm", aperture: "f/2.8", shutter: "1/100s", iso: "ISO 800" },
      category_tag: "Malam",
      created_at: "2026-01-11T09:25:00Z",
    },
    {
      id: "33333333-3333-4333-8333-000000000012",
      model_id: "22222222-2222-4222-8222-000000000005",
      image_url: "/api/demo-image/12",
      title: "Sudut Pelabuhan Lama",
      description:
        "Dinamika warna filmik khas F31fd pada kondisi kontras tinggi di siang hari.",
      exif: { focal: "48mm", aperture: "f/4.0", shutter: "1/500s", iso: "ISO 100" },
      category_tag: "Street",
      created_at: "2026-01-11T09:27:00Z",
    },
    {
      id: "33333333-3333-4333-8333-000000000013",
      model_id: "22222222-2222-4222-8222-000000000006",
      image_url: "/api/demo-image/13",
      title: "Potret Jendela Studio",
      description:
        "Bukaan lebar f/1.8 memberikan pemisahan latar yang halus dengan simulasi warna Provia.",
      exif: { focal: "25mm", aperture: "f/1.8", shutter: "1/500s", iso: "ISO 100" },
      category_tag: "Potret",
      created_at: "2026-01-11T09:30:00Z",
    },
    {
      id: "33333333-3333-4333-8333-000000000014",
      model_id: "22222222-2222-4222-8222-000000000006",
      image_url: "/api/demo-image/14",
      title: "Kebun Raya Pagi Berkabut",
      description:
        "Simulasi warna Astia menghasilkan hijau lembut dan bayangan terbuka pada sensor X-Trans II.",
      exif: { focal: "35mm", aperture: "f/2.8", shutter: "1/320s", iso: "ISO 200" },
      category_tag: "Alam",
      created_at: "2026-01-11T09:32:00Z",
    },
    {
      id: "33333333-3333-4333-8333-000000000015",
      model_id: "22222222-2222-4222-8222-000000000007",
      image_url: "/api/demo-image/15",
      title: "Taman Kota Siang Hari",
      description:
        "Warna hijau dedaunan yang natural dan bersih dengan lensa NIKKOR.",
      exif: { focal: "25mm", aperture: "f/3.7", shutter: "1/400s", iso: "ISO 80" },
      category_tag: "Alam",
      created_at: "2026-01-11T09:35:00Z",
    },
    {
      id: "33333333-3333-4333-8333-000000000016",
      model_id: "22222222-2222-4222-8222-000000000007",
      image_url: "/api/demo-image/16",
      title: "Fasad Kaca Perkantoran",
      description:
        "Ketajaman optik 20.1 MP CCD pada garis geometris bangunan modern.",
      exif: { focal: "50mm", aperture: "f/4.5", shutter: "1/320s", iso: "ISO 100" },
      category_tag: "Arsitektur",
      created_at: "2026-01-11T09:37:00Z",
    },
    {
      id: "33333333-3333-4333-8333-000000000017",
      model_id: "22222222-2222-4222-8222-000000000008",
      image_url: "/api/demo-image/17",
      title: "Pesisir Karang Pagi",
      description:
        "Gradasi biru laut yang pekat dan kontras khas Olympus meski di bawah terik matahari.",
      exif: { focal: "28mm", aperture: "f/3.5", shutter: "1/640s", iso: "ISO 80" },
      category_tag: "Alam",
      created_at: "2026-01-11T09:40:00Z",
    },
    {
      id: "33333333-3333-4333-8333-000000000018",
      model_id: "22222222-2222-4222-8222-000000000008",
      image_url: "/api/demo-image/18",
      title: "Jalur Sepeda Pesisir",
      description:
        "Kamera tangguh yang siap dipakai dalam kondisi lembab dengan warna kontras tinggi.",
      exif: { focal: "35mm", aperture: "f/4.0", shutter: "1/500s", iso: "ISO 80" },
      category_tag: "Street",
      created_at: "2026-01-11T09:42:00Z",
    },
    {
      id: "33333333-3333-4333-8333-000000000019",
      model_id: "22222222-2222-4222-8222-000000000009",
      image_url: "/api/demo-image/19",
      title: "Bayangan Trotoar Monokrom",
      description:
        "Mode hitam putih high-contrast langsung dari kamera dengan ketajaman penuh lensa 28mm f/2.4.",
      exif: { focal: "28mm", aperture: "f/4.0", shutter: "1/500s", iso: "ISO 100" },
      category_tag: "Monokrom",
      created_at: "2026-01-11T09:45:00Z",
    },
    {
      id: "33333333-3333-4333-8333-000000000020",
      model_id: "22222222-2222-4222-8222-000000000009",
      image_url: "/api/demo-image/20",
      title: "Jembatan Penyeberangan",
      description:
        "Komposisi snap focus 2.5 meter menangkap momen pejalan kaki dengan micro-contrast tajam.",
      exif: { focal: "28mm", aperture: "f/5.6", shutter: "1/640s", iso: "ISO 200" },
      category_tag: "Monokrom",
      created_at: "2026-01-11T09:48:00Z",
    },
  ];

  return {
    brands,
    models,
    gallery,
    uploads: {},
  };
}

export function getDemoStore(): DemoCatalogStore {
  if (!globalThis.__beliDigicamStore) {
    globalThis.__beliDigicamStore = createInitialStore();
  }
  return globalThis.__beliDigicamStore;
}
