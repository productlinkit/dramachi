// Catalogue, tropes, schedules, rankings and the interactive story. Pure data; no UI.

// Mock catalogue. Titles come from the AI-generated covers; every name here is fictional.
export const GENRES = [
  { id: "all", label: "Semua" },
  { id: "ceo", label: "CEO", cn: "裁" },
  { id: "kota", label: "Kota", cn: "城" },
  { id: "istana", label: "Istana", cn: "宫" },
  { id: "xianxia", label: "Xianxia", cn: "仙" },
  { id: "wuxia", label: "Wuxia", cn: "武" },
  { id: "misteri", label: "Misteri", cn: "谜" },
  { id: "kampus", label: "Kampus", cn: "校" },
  { id: "desa", label: "Desa", cn: "乡" },
];

// faces: pixel centres on the 1024x1536 cover, used to crop cast avatars
export const DRAMAS = [
  {
    id: "forbidden-love", img: 1, cn: "上海禁忌之恋", title: "Forbidden Love in Shanghai", genre: "kota", year: 2025, eps: 36, isNew: true,
    hue: ["#2A1E2E", "#8A2F35"],
    blurb: "Dua anak dari keluarga yang saling bermusuhan bertemu lagi di tepi Bund saat hujan.",
    synopsis: "Shen Mo pulang ke Shanghai untuk mengambil alih perusahaan ayahnya, dan rapat pertamanya adalah dengan keluarga Lin, saingan lama mereka. Lin Wanqing duduk di seberang meja. Sepuluh tahun lalu mereka berjanji kabur bersama, dan hanya satu dari mereka yang datang.",
    faces: [[470, 390], [590, 450]],
    cast: [[0, "Shen Mo", "pewaris keluarga Shen"], [1, "Lin Wanqing", "direktur keluarga Lin"]],
  },
  {
    id: "starlight", img: 2, cn: "星光与秘密", title: "Starlight and Secrets", genre: "kota", year: 2025, eps: 30, isNew: true,
    hue: ["#1E1C2E", "#6B5A7A"],
    blurb: "Pasangan layar paling laku di China ternyata tidak saling bicara di luar kamera.",
    synopsis: "Gu Xinyi dan Jiang Chen sudah tiga kali main sebagai kekasih, dan penonton yakin mereka pacaran sungguhan. Saat foto lama Jiang bocor di malam penghargaan, agensi menyuruh mereka pura-pura berkencan selama satu musim promosi.",
    faces: [[440, 330], [590, 250]],
    cast: [[0, "Gu Xinyi", "aktris"], [1, "Jiang Chen", "aktor"]],
  },
  {
    id: "red-lantern", img: 3, cn: "红灯之下", title: "Beneath the Red Lantern", genre: "misteri", year: 2024, eps: 24,
    hue: ["#2A1412", "#9A2A22"],
    blurb: "Menantu baru keluarga He menemukan satu lentera yang tidak boleh dinyalakan.",
    synopsis: "Su Lan menikah masuk ke rumah besar keluarga He dan diberi satu aturan: lentera di loteng barat tidak boleh menyala. Malam ketujuh, lentera itu menyala sendiri, dan pelayan yang melihatnya hilang esok paginya.",
    faces: [[390, 500], [760, 420]],
    cast: [[0, "Su Lan", "menantu baru"], [1, "He Ji", "putra sulung keluarga He"]],
  },
  {
    id: "nine-heavens", img: 4, cn: "九重天外之恋", title: "Love Beyond the Nine Heavens", genre: "xianxia", year: 2025, eps: 48, isNew: true,
    hue: ["#2E2A4F", "#C9A9D9"],
    blurb: "Jenderal langit dan peri bunga persik dihukum saling lupa selama tiga kehidupan.",
    synopsis: "Yun Xiao, jenderal penjaga gerbang langit kesembilan, melanggar titah untuk menyelamatkan peri bunga persik Tao Yao. Hukumannya: tiga kali lahir sebagai manusia tanpa ingatan. Tao Yao turun ke bumi untuk menemukannya sebelum kehidupan ketiga berakhir.",
    faces: [[440, 280], [650, 420]],
    cast: [[0, "Yun Xiao", "jenderal langit"], [1, "Tao Yao", "peri bunga persik"]],
  },
  {
    id: "heartbeat", img: 5, cn: "北京心动", title: "Heartbeat in Beijing", genre: "kota", year: 2024, eps: 32,
    hue: ["#1E2A3E", "#8A4A5A"],
    blurb: "Dokter bedah paling dingin di UGD mendapat residen yang selalu membantah.",
    synopsis: "Dr. Lu Ting tidak pernah salah diagnosis, dan semua orang di UGD tahu itu. Residen baru Xia Nuo membantah keputusannya di hari pertama, dan ternyata ia benar. Sejak itu mereka berbagi shift malam dan pasien yang paling sulit.",
    faces: [[330, 230], [730, 420]],
    cast: [[0, "Lu Ting", "dokter bedah"], [1, "Xia Nuo", "residen UGD"]],
  },
  {
    id: "roommate", img: 6, cn: "我的室友，心动了", title: "Falling for My Roommate", genre: "kampus", year: 2024, eps: 24,
    hue: ["#4A5A3E", "#E0B4B8"],
    blurb: "Salah input data asrama membuat mahasiswi baru sekamar dengan kapten tim basket.",
    synopsis: "Kantor asrama butuh dua minggu untuk membetulkan kesalahan data, jadi Tang Tang dan Zhou Ye harus berbagi kamar. Mereka bikin aturan di kertas tempel. Aturan nomor satu dilanggar di hari ketiga.",
    faces: [[290, 300], [640, 520]],
    cast: [[1, "Tang Tang", "mahasiswi baru"], [0, "Zhou Ye", "kapten tim basket"]],
  },
  {
    id: "jade-palace", img: 7, cn: "玉宫望月", title: "Moon Over Jade Palace", genre: "istana", year: 2025, eps: 40,
    hue: ["#2A1E3A", "#B03A3A"],
    blurb: "Selir yang tidak pernah dipanggil kaisar menyimpan rencana untuk menurunkannya.",
    synopsis: "Tiga tahun di Istana Giok, Selir Wen belum sekalipun dipanggil kaisar, dan ia lebih suka begitu. Ia datang untuk membalas kematian ayahnya. Lalu kaisar mulai datang ke paviliunnya setiap bulan purnama, dan rencananya harus berubah.",
    faces: [[420, 380], [690, 260]],
    cast: [[0, "Wen Yue", "selir"], [1, "Xiao Heng", "kaisar"]],
  },
  {
    id: "lost-heiress", img: 8, cn: "失落千金归来", title: "Return of the Lost Heiress", genre: "kota", year: 2023, eps: 60,
    hue: ["#2A1A1E", "#A02A2E"],
    blurb: "Putri yang tertukar saat lahir kembali ke keluarga kaya untuk menagih haknya.",
    synopsis: "Dua puluh lima tahun Qiao Ning hidup di kampung tanpa tahu siapa orang tuanya. Hasil tes DNA membawanya ke rumah keluarga Qiao di Shanghai, tempat anak yang tertukar dengannya sudah menguasai semua yang seharusnya milik Ning.",
    faces: [[350, 420], [760, 330]],
    cast: [[0, "Qiao Ning", "pewaris yang hilang"], [1, "Fu Shen", "pengacara keluarga"]],
  },
  {
    id: "married-deadline", img: 9, cn: "限时婚约", title: "Married by Deadline", genre: "ceo", year: 2024, eps: 28,
    hue: ["#3A2A22", "#D9A87A"],
    blurb: "Nikah kontrak satu tahun demi warisan. Pasal ketujuh melarang jatuh cinta.",
    synopsis: "Wasiat kakeknya jelas: Mo Yan harus menikah sebelum ulang tahun ke-30 atau kehilangan hotel keluarga. Ia menyodorkan kontrak satu tahun ke perencana pernikahannya sendiri, Ruan Xi, yang butuh uang untuk operasi ibunya.",
    faces: [[310, 310], [740, 320]],
    cast: [[0, "Mo Yan", "pemilik hotel"], [1, "Ruan Xi", "perencana pernikahan"]],
  },
  {
    id: "cold-ceo", img: 10, cn: "冰冷总裁的契约恋人", title: "My Cold-Hearted CEO", genre: "ceo", year: 2023, eps: 50,
    hue: ["#1A1A24", "#7A2A30"],
    blurb: "Sekretaris baru menandatangani kontrak jadi pacar pura-pura bosnya selama tiga bulan.",
    synopsis: "Huo Tingshen butuh pacar untuk meyakinkan dewan direksi bahwa ia stabil. Sekretaris barunya, An Xia, butuh gaji tiga kali lipat. Kontraknya berlaku tiga bulan, dan keduanya yakin itu cukup waktu untuk tidak saling suka.",
    faces: [[400, 280], [590, 400]],
    cast: [[0, "Huo Tingshen", "CEO"], [1, "An Xia", "sekretaris"]],
  },
  {
    id: "queen-vows", img: 11, cn: "破誓之后，我为女王", title: "Queen of Broken Vows", genre: "kota", year: 2026, eps: 40,
    hue: ["#1A1A22", "#6A2A2E"],
    blurb: "Ditinggal di hari pernikahan, ia kembali lima tahun kemudian sebagai pemilik perusahaan tunangannya.",
    synopsis: "Malam itu Xu Ruoxi menunggu di tepi Bund dalam gaun hitam, dan Ji Han tidak pernah datang. Lima tahun kemudian, perusahaan yang ia beli diam-diam adalah perusahaan keluarga Ji.",
    faces: [[300, 240], [790, 240]],
    cast: [[0, "Xu Ruoxi", "pemilik baru"], [1, "Ji Han", "mantan tunangan"]],
  },
  {
    id: "immortal-destiny", img: 12, cn: "仙缘劫", title: "The Immortal Destiny", genre: "xianxia", year: 2026, eps: 52,
    hue: ["#3A3A5A", "#C9B9D9"],
    blurb: "Satu pikiran menjadikannya dewa, satu pikiran menjadikannya iblis.",
    synopsis: "Murid sekte bernama Mo Chen menyimpan segel iblis di dalam tubuhnya sejak kecil. Peri dari Istana Bulan diutus untuk menjaganya, atau membunuhnya kalau segel itu pecah.",
    faces: [[300, 280], [700, 440]],
    cast: [[0, "Mo Chen", "murid bersegel iblis"], [1, "Bai Lian", "peri Istana Bulan"]],
  },
  {
    id: "campus-days", img: 13, cn: "我们的校园时光", title: "Our Campus Days", genre: "kampus", year: 2025, eps: 24, size: [1086, 1448],
    hue: ["#5A6A3E", "#E0D0A8"],
    blurb: "Lima sahabat, empat tahun kuliah, dan satu pengakuan yang tertunda sampai wisuda.",
    synopsis: "Gu Yan dan Ye Chuqing sudah bersahabat sejak orientasi, dan semua teman mereka tahu perasaan masing-masing kecuali mereka sendiri. Tahun terakhir kuliah, Gu Yan dapat beasiswa ke luar negeri.",
    faces: [[470, 640], [650, 760]],
    cast: [[0, "Gu Yan", "mahasiswa teknik"], [1, "Ye Chuqing", "mahasiswi sastra"]],
  },
  {
    id: "hidden-truth", img: 14, cn: "藏匿的真相", title: "The Hidden Truth", genre: "misteri", year: 2026, eps: 32,
    hue: ["#141C2A", "#3A4A6A"],
    blurb: "Kasus lama yang sudah ditutup ternyata menyambung ke pembunuhan minggu ini.",
    synopsis: "Detektif Gu Chengyuan menemukan sidik jari yang sama di dua TKP berjarak dua belas tahun. Jaksa muda Lin Wan diminta menutup kasus itu, dan ia memilih membantu Gu diam-diam.",
    faces: [[300, 310], [790, 300]],
    cast: [[0, "Gu Chengyuan", "detektif"], [1, "Lin Wan", "jaksa"]],
  },
  {
    id: "ceo-lost-family", img: 15, cn: "总裁的失散家人", title: "The CEO's Lost Family", genre: "ceo", year: 2025, eps: 36, size: [1086, 1448],
    hue: ["#2A2220", "#7A5A4A"],
    blurb: "Enam tahun setelah diusir dari keluarga kaya, ia kembali membawa anak yang mirip suaminya.",
    synopsis: "Keluarga Shen percaya Tang Yu mencuri perhiasan keluarga, dan Shen Yichen tidak membelanya. Enam tahun kemudian seorang anak lelaki muncul di kantor Shen dengan wajah yang tidak bisa disangkal.",
    faces: [[430, 480], [800, 330]],
    cast: [[0, "Tang Yu", "ibu tunggal"], [1, "Shen Yichen", "CEO grup Shen"]],
  },
  {
    id: "beloved-consort", img: 16, cn: "皇上的掌心宠", title: "The Emperor's Beloved Consort", genre: "istana", year: 2025, eps: 40, size: [1086, 1448],
    hue: ["#3A1A1A", "#C04A3A"],
    blurb: "Selir yang dibuang ke istana dingin pelan-pelan merebut kembali hati kaisar.",
    synopsis: "Gu Wanrou dikirim ke istana dingin setelah difitnah meracuni putra mahkota. Dari sana ia mulai mengirim surat kepada kaisar, satu tiap malam, tanpa nama.",
    faces: [[300, 380], [840, 260]],
    cast: [[0, "Gu Wanrou", "selir"], [1, "Xiao Jingyan", "kaisar"]],
  },
  {
    id: "substitute-bride", img: 17, cn: "错嫁豪门：总裁的替身新娘", title: "The Substitute Bride of the CEO", genre: "ceo", year: 2026, eps: 80, short: true, size: [305, 509],
    hue: ["#2A2A3A", "#9A8AAA"],
    blurb: "Menggantikan kakaknya di pelaminan, ia menikahi CEO yang belum pernah ia temui.",
    synopsis: "Kakak Lin Xi kabur sehari sebelum pernikahan, dan keluarga memaksa Lin Xi memakai gaunnya. Suaminya tahu sejak malam pertama bahwa ia bukan pengantin yang dijanjikan.",
    faces: [[161, 84], [226, 168]],
    cast: [[1, "Lin Xi", "pengantin pengganti"], [0, "Gu Mo", "CEO"]],
  },
  {
    id: "reborn-palace", img: 18, cn: "重生后我在宫中复仇", title: "Reborn for Revenge in the Palace", genre: "istana", year: 2026, eps: 90, short: true, size: [305, 509],
    hue: ["#4A1A14", "#B03A2A"],
    blurb: "Dibunuh oleh selir kesayangan kaisar, ia terbangun lagi di hari pertamanya masuk istana.",
    synopsis: "Shen Ruyi mati di malam musim dingin dan membuka mata di kereta yang membawanya ke istana, sepuluh tahun lebih awal. Kali ini ia tahu siapa yang akan mengkhianatinya.",
    faces: [[163, 160]],
    cast: [[0, "Shen Ruyi", "selir"]],
  },
  {
    id: "genius-baby", img: 19, cn: "天才萌宝：妈咪，请签收", title: "Genius Baby: Mommy, Please Sign", genre: "kota", year: 2025, eps: 70, short: true, size: [305, 509],
    hue: ["#5A6A4A", "#E0D0B0"],
    blurb: "Bocah lima tahun meretas kantor CEO untuk mencarikan ayah bagi ibunya.",
    synopsis: "Xiao Bao bisa memprogram sejak umur tiga tahun. Ia mengirim surat lamaran atas nama ibunya ke CEO yang ternyata ayah kandungnya sendiri.",
    faces: [[66, 215], [216, 160]],
    cast: [[0, "Su Qing", "ibu Xiao Bao"], [1, "Lu Chen", "CEO"]],
  },
  {
    id: "immortal-contract", img: 20, cn: "仙君的契约新娘", title: "The Immortal's Contract Bride", genre: "xianxia", year: 2026, eps: 80, short: true, size: [305, 509],
    hue: ["#5A6A8A", "#D0D8E8"],
    blurb: "Satu kontrak pernikahan dengan dewa, tiga kehidupan untuk melunasinya.",
    synopsis: "Gadis desa Qing Ning menandatangani kontrak dengan seorang dewa demi menyelamatkan adiknya. Harganya: menjadi pengantinnya di tiga kehidupan berikutnya.",
    faces: [[114, 95], [219, 200]],
    cast: [[0, "Jun Lan", "dewa"], [1, "Qing Ning", "gadis desa"]],
  },
  {
    id: "back-to-past", img: 21, cn: "回到过去拯救你", title: "Back to the Past to Save You", genre: "misteri", year: 2026, eps: 60, short: true, size: [305, 509],
    hue: ["#2A3A5A", "#8A9AB8"],
    blurb: "Jam tua milik ayahnya membawanya kembali ke seminggu sebelum kekasihnya meninggal.",
    synopsis: "Xia Mian menemukan bahwa setiap kali jam itu diputar, ia mundur tujuh hari. Ia sudah mencoba sembilan kali, dan kecelakaan itu selalu terjadi dengan cara berbeda.",
    faces: [[117, 210], [232, 110]],
    cast: [[0, "Xia Mian", "fotografer"], [1, "Jiang Yu", "kekasih Xia"]],
  },
  {
    id: "swordsman-heart", img: 22, cn: "剑心问情", title: "The Swordsman's Heart", genre: "wuxia", year: 2025, eps: 72, short: true, size: [305, 509],
    hue: ["#2A2E3A", "#7A8494"],
    blurb: "Pendekar bayaran dan putri ketua sekte yang ia diperintah untuk culik.",
    synopsis: "Ye Qingfeng menerima bayaran untuk menculik putri Sekte Pedang Salju. Di jalan, ia tahu siapa yang membayarnya, dan memilih membawa sang putri kabur.",
    faces: [[130, 178], [265, 108]],
    cast: [[0, "Ye Qingfeng", "pendekar bayaran"], [1, "Xue Yao", "putri sekte"]],
  },
  {
    id: "fake-love-real", img: 23, cn: "契约婚姻：假爱成真", title: "Contract Marriage: Fake Love Turns Real", genre: "ceo", year: 2025, eps: 80, short: true, size: [305, 509],
    hue: ["#2A2A2A", "#A08A7A"],
    blurb: "Pernikahan kontrak enam bulan, dengan satu pasal: tidak boleh jatuh cinta.",
    synopsis: "Wen Jing butuh suami untuk menenangkan neneknya yang sakit, dan CEO Fu Yan butuh istri untuk menghindari perjodohan. Kontraknya rapi. Perasaan mereka tidak.",
    faces: [[133, 118], [223, 178]],
    cast: [[0, "Fu Yan", "CEO"], [1, "Wen Jing", "desainer"]],
  },
  {
    id: "reborn-1990", img: 24, cn: "重生1990：逆袭人生", title: "Reborn in 1990: A New Life", genre: "kota", year: 2026, eps: 80, short: true, size: [305, 509],
    hue: ["#2A2A30", "#6A6A7A"],
    blurb: "Terbangun di tahun 1990, ia memulai ulang hidup yang dulu dihancurkan keluarganya sendiri.",
    synopsis: "Di kehidupan pertama, Zhao Lan bekerja untuk keluarga yang mengambil semua miliknya. Kali ini ia bangun di umur 20, dengan ingatan tentang tiga puluh tahun ke depan.",
    faces: [[121, 148]],
    cast: [[0, "Zhao Lan", "pengusaha muda"]],
  },
  {
    id: "countryside-wife", img: 25, cn: "山村小甜妻", title: "The Sweet Wife from the Countryside", genre: "desa", year: 2025, eps: 60, short: true, size: [305, 509],
    hue: ["#5A6A2A", "#E0D08A"],
    blurb: "Insinyur kota ditugaskan ke desa dan menyewa kamar di rumah gadis petani teh.",
    synopsis: "Chen Mo datang untuk membangun jalan dan berencana pulang dalam tiga bulan. Liu Yaya, pemilik rumah sewanya, tidak berniat membuat tiga bulan itu mudah.",
    faces: [[122, 80], [219, 188]],
    cast: [[0, "Chen Mo", "insinyur"], [1, "Liu Yaya", "petani teh"]],
  },
  {
    id: "beneath-mist", img: 26, cn: "迷雾之下", title: "Beneath the Mist", genre: "misteri", year: 2026, eps: 70, short: true, size: [305, 509],
    hue: ["#2A1414", "#8A2A2A"],
    blurb: "Jurnalis muda menyelidiki hilangnya kakaknya di kota berkabut.",
    synopsis: "Kakak He Xin menghilang setelah mengirim satu foto kabur dari pelabuhan. Polisi yang membantu He Xin ternyata ada di foto itu.",
    faces: [[102, 178], [202, 68]],
    cast: [[0, "He Xin", "jurnalis"], [1, "Qin Shuo", "polisi"]],
  },
  {
    id: "contract-ceo", img: 27, cn: "与总裁的契约婚姻", title: "The Contract Marriage with My CEO", genre: "ceo", year: 2026, eps: 36,
    hue: ["#3A2A30", "#C0A0A8"],
    blurb: "Kontrak pernikahan sebagai transaksi, jatuh cinta sebagai kecelakaan.",
    synopsis: "Lin Shuyu menikahi Gu Chengyuan demi melunasi utang ayahnya, dan Gu menikahinya demi saham kakeknya. Di depan kamera mereka pasangan sempurna; di rumah mereka tidur di lantai berbeda.",
    faces: [[420, 320], [690, 360]],
    cast: [[0, "Gu Chengyuan", "CEO"], [1, "Lin Shuyu", "penerjemah"]],
  },
  {
    id: "once-hangzhou", img: 28, cn: "再遇杭州", title: "Once More in Hangzhou", genre: "kota", year: 2025, eps: 30,
    hue: ["#1A2A40", "#C09A5A"],
    blurb: "Mereka salah waktu, bukan salah orang.",
    synopsis: "Delapan tahun lalu Song Qing ketinggalan kereta yang membawa Jiang Lin ke Beijing. Malam ini, di stasiun yang sama dan hujan yang sama, Jiang turun dari kereta.",
    faces: [[300, 830], [740, 690]],
    cast: [[0, "Song Qing", "pemilik toko buku"], [1, "Jiang Lin", "arsitek"]],
  },
  {
    id: "winter-stars", img: 29, cn: "逐冬星辰", title: "Chasing Winter Stars", genre: "kota", year: 2026, eps: 32,
    hue: ["#2A3A6A", "#C0C8E8"],
    blurb: "Atlet seluncur indah yang cedera dan pelatih yang dulu ia kalahkan.",
    synopsis: "Setelah cedera lutut, Xu Xing harus berlatih ulang di bawah Lu Yan, mantan juara yang pensiun karena kalah darinya. Tiap jatuh di es membuat mereka sedikit lebih dekat.",
    faces: [[330, 330], [780, 170]],
    cast: [[0, "Xu Xing", "atlet seluncur"], [1, "Lu Yan", "pelatih"]],
  },
  {
    id: "billionaire-bride", img: 30, cn: "亿万总裁的契约新娘", title: "The Billionaire's Temporary Bride", genre: "ceo", year: 2025, eps: 40,
    hue: ["#1A1A2A", "#C09A4A"],
    blurb: "Pernikahan kontrak yang nyata, patah hati yang juga nyata.",
    synopsis: "Pengacara muda Ye Wan menyusun kontrak pernikahan untuk kliennya, lalu diminta menandatanganinya sendiri. Masa berlakunya satu tahun, dan klausul pembatalannya ia tulis sendiri.",
    faces: [[220, 560], [740, 580]],
    cast: [[0, "Huo Ting", "miliarder"], [1, "Ye Wan", "pengacara"]],
  },
  {
    id: "flashlights", img: 31, cn: "聚光灯下的爱情", title: "Love Under Flashlights", genre: "kota", year: 2026, eps: 30,
    hue: ["#1E1C2E", "#8A7A6A"],
    blurb: "Ketenaran membuat mereka terlihat. Cinta membuat mereka rapuh.",
    synopsis: "Su Qingyi dan Lu Mingze dipasangkan agensi untuk satu film, lalu tertangkap kamera berpegangan tangan di belakang panggung. Sekarang mereka harus memutuskan: membantah, atau mengaku.",
    faces: [[430, 370], [640, 250]],
    cast: [[0, "Su Qingyi", "aktris"], [1, "Lu Mingze", "aktor"]],
  },
  {
    id: "her-door", img: 32, cn: "她的门后之谜", title: "The Secret Behind Her Door", genre: "misteri", year: 2025, eps: 24,
    hue: ["#1A2422", "#6A2A2A"],
    blurb: "Rumah tua yang ia warisi punya satu pintu yang kuncinya selalu kembali ke tangannya.",
    synopsis: "Shen Yan mewarisi rumah bibinya di Suzhou bersama satu kunci tua. Setiap malam kunci itu kembali ke meja samping tempat tidurnya, meski sudah ia buang ke sungai.",
    faces: [[340, 630], [840, 290]],
    cast: [[0, "Shen Yan", "pewaris rumah"], [1, "Gu Zheng", "pengacara warisan"]],
  },
  {
    id: "above-clouds", img: 33, cn: "云上定情", title: "Destiny Above the Clouds", genre: "xianxia", year: 2026, eps: 48,
    hue: ["#4A5A8A", "#E8C0D0"],
    blurb: "Cinta mereka menentang langit itu sendiri.",
    synopsis: "Jenderal awan Lan Que diperintahkan memisahkan peri bunga dari dunia manusia. Ia malah menyembunyikannya di balik awan, dan langit mulai mencarinya.",
    faces: [[420, 270], [700, 330]],
    cast: [[0, "Lan Que", "jenderal awan"], [1, "Hua Yin", "peri bunga"]],
  },
  {
    id: "lucky-seatmate", img: 34, cn: "我的幸运同桌", title: "My Lucky Seatmate", genre: "kampus", year: 2026, eps: 24,
    hue: ["#6A8AB0", "#F0C8D0"],
    blurb: "Ia duduk di sebelahnya dan semuanya berubah.",
    synopsis: "Tang Xiaoxiao selalu ranking dua, di bawah teman sebangkunya, Lin Zhou. Ia bertekad mengalahkannya di ujian akhir, dan Lin Zhou diam-diam membantunya belajar.",
    faces: [[390, 820], [680, 820]],
    cast: [[0, "Lin Zhou", "juara kelas"], [1, "Tang Xiaoxiao", "teman sebangku"]],
  },
  {
    id: "phoenix-court", img: 35, cn: "鳳闕幽語", title: "Whispers of the Phoenix Court", genre: "istana", year: 2026, eps: 44,
    hue: ["#3A0E0E", "#C83A2A"],
    blurb: "Di istana, cinta adalah rahasia paling berbahaya.",
    synopsis: "Permaisuri Feng Yu tahu kaisar menikahinya untuk mengawasi ayahnya, sang jenderal. Ia memutuskan mengawasi balik, dan menemukan kaisar menyimpan rahasia yang lebih besar.",
    faces: [[430, 520], [650, 330]],
    cast: [[0, "Feng Yu", "permaisuri"], [1, "Li Xuan", "kaisar"]],
  },
  {
    id: "code-blue", img: 36, cn: "急诊·心动", title: "Code Blue Hearts", genre: "kota", year: 2025, eps: 30,
    hue: ["#1A2A3E", "#7A9AB8"],
    blurb: "Setiap detik di UGD menyelamatkan mereka dari kehilangan satu sama lain.",
    synopsis: "Dokter bedah jantung Gu Yi dan dokter UGD Shen Xia bertengkar di setiap kasus yang mereka tangani bersama. Lalu Gu Yi sendiri masuk UGD sebagai pasien.",
    faces: [[340, 280], [700, 450]],
    cast: [[0, "Gu Yi", "dokter bedah jantung"], [1, "Shen Xia", "dokter UGD"]],
  },
];

// Only 2026 releases carry the "Baru" seal.
DRAMAS.forEach((d) => { d.isNew = d.year === 2026; });

export const FEATURED = ["nine-heavens", "queen-vows", "forbidden-love", "phoenix-court"];
export const RANKED = ["queen-vows", "cold-ceo", "phoenix-court", "nine-heavens", "substitute-bride", "hidden-truth", "forbidden-love", "contract-ceo", "above-clouds", "once-hangzhou"];

export const TROPES = [
  { id: "ceo-dingin", label: "CEO dingin" },
  { id: "nikah-kontrak", label: "Nikah kontrak" },
  { id: "balas-dendam", label: "Balas dendam" },
  { id: "time-travel", label: "Time travel & reinkarnasi" },
  { id: "identitas", label: "Identitas tersembunyi" },
  { id: "cinta-lama", label: "Cinta lama" },
  { id: "musuh-jadi-cinta", label: "Musuh jadi cinta" },
  { id: "pura-pacaran", label: "Pacaran pura-pura" },
  { id: "intrik-istana", label: "Intrik istana" },
  { id: "rahasia-keluarga", label: "Rahasia keluarga" },
];
export const TROPE_OF = {
  "forbidden-love": ["cinta-lama", "musuh-jadi-cinta"],
  starlight: ["pura-pacaran"],
  "red-lantern": ["rahasia-keluarga"],
  "nine-heavens": ["time-travel", "cinta-lama"],
  heartbeat: ["musuh-jadi-cinta"],
  roommate: ["musuh-jadi-cinta"],
  "jade-palace": ["balas-dendam", "intrik-istana"],
  "lost-heiress": ["identitas", "balas-dendam"],
  "married-deadline": ["nikah-kontrak", "ceo-dingin"],
  "cold-ceo": ["ceo-dingin", "pura-pacaran"],
  "queen-vows": ["balas-dendam", "cinta-lama"],
  "immortal-destiny": ["identitas"],
  "campus-days": ["cinta-lama"],
  "hidden-truth": ["rahasia-keluarga"],
  "ceo-lost-family": ["ceo-dingin", "cinta-lama", "identitas"],
  "beloved-consort": ["intrik-istana", "balas-dendam"],
  "substitute-bride": ["ceo-dingin", "nikah-kontrak", "identitas"],
  "reborn-palace": ["time-travel", "balas-dendam", "intrik-istana"],
  "genius-baby": ["ceo-dingin", "identitas"],
  "immortal-contract": ["nikah-kontrak", "time-travel"],
  "back-to-past": ["time-travel"],
  "swordsman-heart": ["musuh-jadi-cinta"],
  "fake-love-real": ["nikah-kontrak", "ceo-dingin"],
  "reborn-1990": ["time-travel", "balas-dendam"],
  "countryside-wife": ["musuh-jadi-cinta"],
  "beneath-mist": ["rahasia-keluarga"],
  "contract-ceo": ["nikah-kontrak", "ceo-dingin"],
  "once-hangzhou": ["cinta-lama"],
  "winter-stars": ["musuh-jadi-cinta"],
  "billionaire-bride": ["nikah-kontrak", "ceo-dingin"],
  flashlights: ["pura-pacaran"],
  "her-door": ["rahasia-keluarga"],
  "above-clouds": ["musuh-jadi-cinta"],
  "lucky-seatmate": ["musuh-jadi-cinta"],
  "phoenix-court": ["intrik-istana", "rahasia-keluarga"],
  "code-blue": ["musuh-jadi-cinta"],
};
DRAMAS.forEach((d) => { d.tropes = TROPE_OF[d.id] || []; });

// Dramas still airing. day: 0 = Minggu ... 6 = Sabtu, or "daily".
export const ONGOING = {
  "queen-vows": { aired: 28, day: 5 },
  "immortal-destiny": { aired: 34, day: 3 },
  "hidden-truth": { aired: 20, day: 1 },
  "substitute-bride": { aired: 64, day: "daily" },
  "reborn-palace": { aired: 72, day: "daily" },
  "above-clouds": { aired: 30, day: 4 },
  "winter-stars": { aired: 18, day: 6 },
  flashlights: { aired: 22, day: 2 },
};
export const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

// Weekly trending order; move = places gained since last week, "new" = entered this week.
export const TRENDING = [
  ["queen-vows", 0], ["reborn-palace", 4], ["cold-ceo", -1], ["phoenix-court", 2], ["substitute-bride", "new"],
  ["hidden-truth", 1], ["nine-heavens", -3], ["contract-ceo", 3], ["immortal-destiny", "new"], ["above-clouds", -2],
];
// Well rated, rarely watched.
export const GEMS = ["her-door", "lucky-seatmate", "countryside-wife", "once-hangzhou", "swordsman-heart", "winter-stars", "beneath-mist", "code-blue"];

export const FREE_EPS = 10;
export const VIP_MONTH = 49000;
export const VIP_YEAR = 399000;
export const epPrice = (d) => (d.short ? 1500 : 3000);
export const rp = (n) => `Rp ${n.toLocaleString("id-ID")}`;
// Coins unlock single episodes. 1 coin = Rp 100, so a Rp 3.000 episode costs 30 coins.
export const COIN_RP = 100;
export const epCoins = (d) => epPrice(d) / COIN_RP;
export const COIN_PACKS = [
  { id: "c100", coins: 100, bonus: 0, price: 10000 },
  { id: "c300", coins: 300, bonus: 30, price: 29000 },
  { id: "c600", coins: 600, bonus: 90, price: 55000, best: true },
  { id: "c1500", coins: 1500, bonus: 300, price: 129000 },
];
export const packById = (id) => COIN_PACKS.find((p) => p.id === id);
export const VIP_QUALITIES = ["1080p", "4K"];
export const QUALITIES = ["Otomatis", "480p", "720p", "1080p", "4K"];

export const REACTIONS = ["😂", "😭", "😍", "😱", "🔥"];
export const CPOOL = [
  "Adegan ini bikin merinding", "AKHIRNYA ketemu juga!", "Tatapannya itu lho", "Aku teriak jam segini",
  "Siapa yang nangis juga?", "Musiknya pas banget", "Pasti dia yang jebak", "Jangan percaya dia!!",
  "Gemas banget berdua", "Replay lima kali", "Plot twist lagi", "Sabar, sabar...", "Ini kode keras",
  "Kostumnya cantik banget", "Ngakak di bagian ini", "Kok baru sadar sekarang", "{a} jangan pergi dulu",
  "{b} kenapa diam aja", "Chemistry-nya kuat", "Dialog ini nyelekit",
];
export const SPOOL = [
  "Nanti di Ep {k} {a} tahu semuanya", "{b} itu sebenarnya keluarga {a}", "Tunggu sampai {a} buka surat itu",
  "Yang nolong {a} di akhir ternyata {b}", "Ep {k} ada yang meninggal, siapkan tisu",
];

export const RECAP = [
  "{a} menemukan sesuatu yang selama ini disembunyikan {b}.",
  "{b} hampir mengatakan yang sebenarnya, tapi seseorang menyela.",
  "Rahasia kecil dari episode sebelumnya mulai terbongkar.",
  "{a} memilih diam, dan pilihan itu ada harganya.",
  "Pertemuan yang tidak direncanakan mengubah rencana {b}.",
  "Seseorang dari masa lalu {a} muncul lagi.",
  "{a} dan {b} terpaksa bekerja sama untuk pertama kalinya.",
  "Episode ditutup dengan satu pesan yang belum sempat dibaca.",
];

// The last beat of an episode, shown on the card that leads into the next one. {a}, {b} = the two leads.
export const CLIFF = [
  "{b} baru saja mendengar semuanya dari balik pintu.",
  "Satu nama di surat itu membuat {a} pucat.",
  "{a} sudah membuka mulut untuk menjawab, lalu lampu padam.",
  "Seseorang mengirim foto {a} dan {b} ke orang yang paling tidak boleh melihatnya.",
  "{b} memanggil {a} dengan nama yang hanya diketahui keluarganya.",
  "Pintu terbuka, dan yang berdiri di sana bukan {b}.",
  "{a} menemukan cincin itu di tempat yang tidak masuk akal.",
  "Hasil tesnya keluar. {b} meremas kertas itu sebelum ada yang sempat membaca.",
  "{a} bilang iya. Wajah {b} bilang sebaliknya.",
  "Telepon berdering. Di layar tertulis nama yang seharusnya sudah tiada.",
];

export const STORY = {
  title: "Satu Malam di Bund",
  cn: "外滩一夜",
  start: "s1",
  scenes: {
    s1: { still: ["forbidden-love", 3], text: "Pukul 23.40. Hujan turun di Bund. Ponselmu bergetar: nomor yang lima tahun tidak pernah muncul. Lu Feng.",
      choices: [["Angkat teleponnya", "s2a"], ["Biarkan berdering", "s2b"]] },
    s2a: { still: ["queen-vows", 6], text: "\"Aku di seberang jalan,\" katanya. \"Lima menit saja.\" Dari balik payung kamu melihat mobil hitam dengan lampu menyala.",
      choices: [["Seberangi jalan", "s3a"], ["Minta dia yang datang", "s3b"]] },
    s2b: { still: ["hidden-truth", 4], text: "Telepon berhenti. Satu pesan masuk: \"Ada yang mengikutimu. Jangan pulang lewat jalan biasa.\" Di kaca etalase, pria berjas abu-abu ikut berhenti saat kamu berhenti.",
      choices: [["Masuk ke kafe yang masih buka", "s3c"], ["Telepon balik Lu Feng", "s3b"]] },
    s3a: { still: ["cold-ceo", 12], text: "Di dalam mobil, Lu Feng menyerahkan map berisi kontrak dengan tanda tanganmu, yang tidak pernah kamu tulis. \"Perusahaan keluargaku memakai namamu. Besok pagi ini jadi berita.\"",
      choices: [["Bawa map itu ke polisi", "eA"], ["Percaya dan bantu dia", "eB"]] },
    s3b: { still: ["once-hangzhou", 8], text: "Lu Feng datang tanpa payung, basah kuyup. Sebelum ia sempat bicara, pria berjas abu-abu itu mendekat dan menyebut nama aslimu, nama yang kamu tinggalkan lima tahun lalu.",
      choices: [["Lari bersama Lu Feng", "eB"], ["Hadapi pria itu", "eC"]] },
    s3c: { still: ["her-door", 5], text: "Kafe itu kosong kecuali satu meja. Pemiliknya menyodorkan teh dan berbisik, \"Dia menunggumu sejak jam sepuluh.\" Di pojok duduk Lu Feng, memegang cincin yang dulu kamu kembalikan.",
      choices: [["Duduk di depannya", "eD"], ["Pergi lewat pintu belakang", "eC"]] },
  },
  endings: {
    eA: { still: ["hidden-truth", 18], title: "Saksi", text: "Kamu memilih kebenaran lebih dulu. Bukti di map itu ternyata menjerat ayah Lu Feng sendiri. Sebulan kemudian ia mengirim satu pesan: \"Terima kasih tidak langsung percaya padaku.\"" },
    eB: { still: ["nine-heavens", 20], title: "Pelarian", text: "Kalian menyetir sampai matahari terbit di Hangzhou. Tanpa rencana, hanya dua orang yang akhirnya memilih hal yang sama di waktu yang sama." },
    eC: { still: ["red-lantern", 14], title: "Nama Lama", text: "Pria itu ternyata pengacara warisan ibumu. Kamu pulang sendirian malam itu, membawa kunci rumah di Suzhou dan pertanyaan tentang Lu Feng yang belum terjawab." },
    eD: { still: ["married-deadline", 9], title: "Janji Kedua", text: "Ia tidak menjelaskan lima tahun itu, dan kamu tidak bertanya. Ia menaruh cincin di meja, dan kali ini kamu yang memutuskan kapan memakainya." },
  },
};
export const CHOICE_SECONDS = 12;
export const byId = (id) => DRAMAS.find((d) => d.id === id);
