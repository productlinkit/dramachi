// Mock catalogue. Titles come from the AI-generated covers; every name here is fictional.
const GENRES = [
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
const DRAMAS = [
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

const FEATURED = ["nine-heavens", "queen-vows", "forbidden-love", "phoenix-court"];
const RANKED = ["queen-vows", "cold-ceo", "phoenix-court", "nine-heavens", "substitute-bride", "hidden-truth", "forbidden-love", "contract-ceo", "above-clouds", "once-hangzhou"];
// Watch position per drama: episode, second inside it, and when it was last watched.
const DAY = 864e5;
const CONTINUE = (read("dramachi:continue", null) || [
  { id: "cold-ceo", ep: 31, t: 754, at: Date.now() - 3 * DAY },
  { id: "red-lantern", ep: 9, t: 1312, at: Date.now() - 9 * DAY },
  { id: "roommate", ep: 4, t: 0, at: Date.now() - 20 * DAY },
]).filter((c) => byId(c.id));

const state = {
  hero: 0,
  genre: "all",
  trope: "all",
  status: "all",
  query: "",
  saved: new Set(read("dramachi:saved", ["heartbeat", "starlight"]).filter((id) => byId(id))),
  user: read("dramachi:user", null),
  settings: { autoplay: true, notify: true, quality: "Otomatis", lang: "id", danmaku: true, hideSpoilers: true, ...read("dramachi:settings", {}) },
  vip: read("dramachi:vip", false), // false, or the time VIP ends
  owned: new Set(read("dramachi:owned", ["cold-ceo"])),
  unlocked: new Set(read("dramachi:unlocked", [])),
  playlists: read("dramachi:playlists", [
    { id: "pl-begadang", name: "Teman begadang", items: ["cold-ceo", "married-deadline", "queen-vows", "contract-ceo"] },
    { id: "pl-istana", name: "Intrik istana terbaik", items: ["phoenix-court", "jade-palace", "beloved-consort"] },
  ]),
  taste: read("dramachi:taste", {}),
  endings: new Set(read("dramachi:endings", [])),
};
if (state.vip && state.vip < Date.now()) state.vip = false;
const QUALITIES = ["Otomatis", "480p", "720p", "1080p", "4K"];
const VIP_QUALITIES = ["1080p", "4K"];

// Animate DOM swaps with the View Transitions API where supported; motion.js styles the result.
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
function transition(update) {
  if (!document.startViewTransition || reduceMotion.matches) { update(); return null; }
  return document.startViewTransition(update);
}

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function persist() {
  try {
    localStorage.setItem("dramachi:saved", JSON.stringify([...state.saved]));
    localStorage.setItem("dramachi:settings", JSON.stringify(state.settings));
    localStorage.setItem("dramachi:continue", JSON.stringify(CONTINUE));
    localStorage.setItem("dramachi:vip", JSON.stringify(state.vip));
    localStorage.setItem("dramachi:owned", JSON.stringify([...state.owned]));
    localStorage.setItem("dramachi:unlocked", JSON.stringify([...state.unlocked]));
    localStorage.setItem("dramachi:playlists", JSON.stringify(state.playlists));
    localStorage.setItem("dramachi:taste", JSON.stringify(state.taste));
    localStorage.setItem("dramachi:endings", JSON.stringify([...state.endings]));
    if (state.user) localStorage.setItem("dramachi:user", JSON.stringify(state.user));
    else localStorage.removeItem("dramachi:user");
  } catch {}
}

function byId(id) { return DRAMAS.find((d) => d.id === id); }
const genreLabel = (id) => t(GENRES.find((g) => g.id === id).label);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// The gradient stays visible while the cover loads or if it is missing.
function art(d) {
  return `background-image:url(img/poster-${d.img}.jpg),linear-gradient(160deg,${d.hue[0]},${d.hue[1]})`;
}

// Zoom the cover so one face sits in the centre of a round avatar.
function faceArt(d, i) {
  const [x, y] = d.faces[i];
  const [w, h] = d.size || [1024, 1536];
  const zoom = w < 600 ? 2.4 : 3.2; // small covers get a looser crop
  const ratio = (zoom * h) / w; // image height measured in avatar heights
  const px = ((zoom * x) / w - 0.5) / (zoom - 1);
  const py = ((ratio * y) / h - 0.5) / (ratio - 1);
  return `${art(d)};background-size:${zoom * 100}% auto;background-position:${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%`;
}

const icon = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>',
  save: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v16l-5-3.5L7 20z"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
};

function saveButton(d) {
  const on = state.saved.has(d.id);
  return `<button class="btn btn-glass glass" type="button" data-save="${d.id}" aria-pressed="${on}"
    aria-label="${on ? t("Hapus dari Daftarku") : t("Simpan ke Daftarku")}">${icon.save}</button>`;
}

function tags(d, extra = []) {
  return `<ul class="tags">
    ${d.isNew ? `<li class="seal">${t("Baru")}</li>` : ""}
    <li>${genreLabel(d.genre)}</li>${d.short ? `<li>${t("Drama pendek")}</li>` : ""}<li>${t("{n} episode", { n: d.eps })}</li><li>${d.year}</li>${extra.map((x) => `<li>${x}</li>`).join("")}
  </ul>`;
}

function posterCard(d, opts = {}) {
  const sub = opts.sub ?? `${genreLabel(d.genre)} · ${isOngoing(d) ? t("Berjalan") : t("Tamat")}`;
  return `<a class="${opts.rank ? "rank-card" : "poster-card"}" href="#/d/${d.id}">
    <div class="poster-wrap">
      ${opts.rank ? `<span class="rank-num" aria-hidden="true">${opts.rank}</span>` : ""}
      <div class="poster art" style="${art(d)}">
        ${d.isNew ? `<span class="badge">${t("Baru")}</span>` : ""}
        ${statusBadge(d)}
      </div>
    </div>
    <p class="card-title">${opts.rank ? `<span class="visually-hidden">${t("Peringkat {n}", { n: opts.rank })}: </span>` : ""}${esc(d.title)}${opts.move !== undefined ? moveChip(opts.move) : ""}</p>
    <p class="card-sub">${sub}</p>
  </a>`;
}

function chips() {
  return `<div class="chips" role="group" aria-label="${t("Filter genre")}">
    ${GENRES.map((g) => `<button class="chip" type="button" data-genre="${g.id}" aria-pressed="${state.genre === g.id}">
      ${g.cn ? `<span aria-hidden="true">${g.cn}</span>` : ""}${t(g.label)}</button>`).join("")}
  </div>`;
}

function tropeChips() {
  return `<div class="chips trope-chips" role="group" aria-label="${t("Filter trope")}">
    <button class="chip" type="button" data-act="trope" data-value="all" aria-pressed="${state.trope === "all"}">${t("Semua trope")}</button>
    ${TROPES.map((x) => `<button class="chip" type="button" data-act="trope" data-value="${x.id}" aria-pressed="${state.trope === x.id}">${t(x.label)}</button>`).join("")}
  </div>`;
}

function statusChips() {
  const opts = [["all", "Semua status"], ["done", "Sudah tamat"], ["live", "Masih berjalan"]];
  return `<div class="chips status-chips" role="group" aria-label="${t("Filter status tayang")}">
    ${opts.map(([v, label]) => `<button class="chip" type="button" data-act="status" data-value="${v}" aria-pressed="${state.status === v}">${t(label)}</button>`).join("")}
  </div>`;
}

function filtered({ byGenre = true } = {}) {
  const q = state.query.trim().toLowerCase();
  return DRAMAS.filter((d) =>
    (!byGenre || state.genre === "all" || d.genre === state.genre) &&
    (!byGenre || state.trope === "all" || d.tropes.includes(state.trope)) &&
    (!byGenre || state.status === "all" || (state.status === "live") === isOngoing(d)) &&
    (!q || d.title.toLowerCase().includes(q) || d.cn.includes(q) || d.cast.some((c) => c[1].toLowerCase().includes(q))
      || d.tropes.some((x) => tropeLabel(x).toLowerCase().includes(q)))
  );
}

function grid(list, emptyText) {
  if (!list.length) return `<p class="empty">${emptyText}</p>`;
  return `<div class="grid">${list.map((d) => posterCard(d)).join("")}</div>`;
}

/* ---------- Views ---------- */

function heroView() {
  const d = byId(FEATURED[state.hero]);
  return `<section class="hero" aria-label="${t("Drama pilihan")}">
    <div class="hero-art art" style="${art(d)}"></div>
    <div class="hero-cover art" style="${art(d)}" aria-hidden="true"></div>
    <div class="hero-stage" aria-hidden="true">
      <p class="hero-cn" lang="zh" style="--n:${[...d.cn].length}">${d.cn}</p>
    </div>
    <div class="hero-panel glass">
      ${tags(d, [isOngoing(d) ? t("Berjalan") : t("Tamat")])}
      <h1>${esc(d.title)}</h1>
      <p>${esc(d.blurb)}</p>
      <div class="actions">
        <a class="btn btn-gold" href="#/d/${d.id}">${icon.play}${t("Tonton episode 1")}</a>
        ${saveButton(d)}
      </div>
    </div>
    <div class="hero-dots" role="group" aria-label="${t("Pilih drama pilihan")}">
      ${FEATURED.map((id, i) => `<button type="button" data-hero="${i}" aria-current="${i === state.hero}" aria-label="${esc(byId(id).title)}"></button>`).join("")}
    </div>
    <div class="hero-thumbs" role="group" aria-label="${t("Pilih drama pilihan")}">
      ${FEATURED.map((id, i) => `<button class="art" type="button" data-hero="${i}" aria-current="${i === state.hero}" aria-label="${esc(byId(id).title)}" style="${art(byId(id))}"></button>`).join("")}
    </div>
  </section>`;
}

function continueRail() {
  const list = [...CONTINUE].sort((a, b) => b.at - a.at);
  return `<div class="rail rail-continue">${list.map(({ id, ep, t: sec }) => {
    const d = byId(id);
    const dur = episodeMinutes(d, ep) * 60;
    return `<a class="continue-card" href="#/d/${d.id}">
      <div class="art" style="${episodeArt(d, ep)}">
        <span class="play glass" aria-hidden="true">${icon.play}</span>
        <span class="progress"><i style="width:${Math.round((sec / dur) * 100)}%"></i></span>
      </div>
      <h4>${esc(d.title)}</h4>
      <p>${t("Ep {n} dari {total}", { n: ep, total: d.eps })}${sec ? ` · ${t("berhenti di {time}", { time: fmtTime(sec) })}` : ""}</p>
    </a>`;
  }).join("")}</div>`;
}

function homeView() {
  const newest = DRAMAS.filter((d) => d.isNew);
  const shorts = DRAMAS.filter((d) => d.short);
  const forYou = picks(10);

  return `${resumePill()}${heroView()}
    <section class="section">
      <div class="section-head"><h3>${t("Lanjut nonton")}</h3><span class="section-note">${syncText()}</span></div>
      ${continueRail()}
    </section>
    <section class="section">
      <div class="section-head"><h3>${ICON2.spark}${t("Untukmu")}</h3><span class="section-note">${t("Belajar dari yang kamu tonton dan simpan")}</span></div>
      <div class="rail rail-poster">${forYou.map((p, i) => posterCard(p.d, { sub: `<span class="why">${whyText(p, i)}</span>` })).join("")}</div>
    </section>
    <section class="section">
      <div class="section-head"><h3>${ICON2.fire}${t("Trending minggu ini")}</h3><a href="#/explore">${t("Lihat semua")}</a></div>
      <div class="rail rail-rank">${TRENDING.map(([id, move], i) => posterCard(byId(id), { rank: i + 1, move, sub: fmtViews(views(byId(id))) })).join("")}</div>
    </section>
    ${interactiveBanner()}
    <section class="section">
      <div class="section-head"><h3>${t("Cari per trope")}</h3><span class="section-note">${t("Pilih cerita yang kamu suka, bukan cuma genre")}</span></div>
      ${tropeChips()}
      <div class="rail rail-poster" data-slot="trope-rail">${tropeRail()}</div>
    </section>
    <section class="section">
      <div class="section-head"><h3>${ICON2.gem}${t("Hidden gem")}</h3><span class="section-note">${t("Rating tinggi, belum banyak yang tahu")}</span></div>
      <div class="rail rail-poster">${gemList().map((d) => posterCard(d, { sub: `★ ${dec(rating(d))} · ${fmtViews(views(d))}` })).join("")}</div>
    </section>
    <section class="section">
      <div class="section-head"><h3>${t("Drama pendek")}</h3><span class="section-note">${t("Sekitar 2 menit per episode")}</span></div>
      <div class="rail rail-poster">${shorts.map((d) => posterCard(d)).join("")}</div>
    </section>
    <section class="section">
      <div class="section-head"><h3>${t("Rilis 2026")}</h3></div>
      <div class="rail rail-poster">${newest.map((d) => posterCard(d)).join("")}</div>
    </section>
    ${state.vip ? "" : `<section class="section"><a class="vip-banner" href="#/vip">
      <span class="vip-crown">${ICON2.crown}</span>
      <span><b>${t("Nonton tanpa iklan dengan VIP")}</b><small>${t("1080p/4K, episode baru lebih dulu, semua episode terbuka.")}</small></span>
      <span class="btn btn-gold">${t("Lihat VIP")}</span>
    </a></section>`}`;
}

function genreRail() {
  const list = filtered();
  return list.length ? list.map((d) => posterCard(d)).join("") : `<p class="empty">${t("Belum ada drama yang cocok dengan filter ini.")}</p>`;
}

function exploreView() {
  return `<div class="page">
    <h1 class="page-title">${t("Jelajah")}</h1>
    <p class="filter-label">${t("Trope")}</p>
    ${tropeChips()}
    <p class="filter-label">${t("Genre")}</p>
    ${chips()}
    <p class="filter-label">${t("Status tayang")}</p>
    ${statusChips()}
    <p class="result-count" data-count>${t("{n} drama", { n: filtered().length })}</p>
    <div data-slot="grid">${grid(filtered(), t("Belum ada drama yang cocok dengan filter ini."))}</div>
  </div>`;
}

function searchView() {
  return `<div class="page">
    <h1 class="page-title">${t("Cari")}</h1>
    <label class="search glass">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>
      <span class="visually-hidden">${t("Judul, nama pemain, trope, atau huruf Mandarin")}</span>
      <input type="search" data-search value="${esc(state.query)}" placeholder="${t("Judul, pemain, trope, atau 北京")}" autocomplete="off">
    </label>
    <div data-slot="grid">${grid(filtered({ byGenre: false }), t("Tidak ada drama yang cocok. Coba judul lain atau nama pemain."))}</div>
  </div>`;
}

function listView() {
  const list = DRAMAS.filter((d) => state.saved.has(d.id));
  return `<div class="page">
    <h1 class="page-title">${t("Daftarku")}</h1>
    ${playlistsBlock()}
    <section class="section">
      <div class="section-head"><h3>${t("Disimpan")}</h3><span class="section-note">${t("{n} drama", { n: list.length })}</span></div>
      ${list.length ? grid(list) : `<div class="empty-state">
        <p>${t("Daftarmu masih kosong. Tekan ikon simpan di halaman drama untuk menaruhnya di sini.")}</p>
        <a class="btn btn-gold" href="#/explore">${t("Jelajah drama")}</a>
      </div>`}
    </section>
  </div>`;
}

function detailView(d) {
  const resume = CONTINUE.find((c) => c.id === d.id);
  const current = resume ? resume.ep : 1;
  const more = picks(36).map((p) => p.d).filter((x) => x.id !== d.id && (x.genre === d.genre || x.tropes.some((k) => d.tropes.includes(k)))).slice(0, 10);

  // Covers cut from the contact sheet are ~300px wide; show them as a card instead of stretching them.
  const lowres = d.size && d.size[0] < 600 ? " lowres" : "";
  const label = resume ? (resume.t ? t("Lanjut Ep {n} dari {time}", { n: current, time: fmtTime(resume.t) }) : t("Lanjut episode {n}", { n: current })) : t("Tonton episode 1");

  return `<a class="back glass" href="#/" aria-label="${t("Kembali ke beranda")}">${icon.back}</a>
    <section class="detail-hero${lowres}">
      <div class="hero-art art" style="${art(d)}"></div>
    </section>
    <div class="detail-wrap${lowres}">
      <div class="detail-poster art" style="${art(d)}" aria-hidden="true"></div>
      <div class="detail-body">
        ${tags(d, [t("Sub Indonesia")])}
        <h1>${esc(d.title)}</h1>
        <p class="detail-cn" lang="zh">${d.cn}</p>
        <p class="status-line ${isOngoing(d) ? "live" : "done"}"><i aria-hidden="true"></i>${statusText(d)}${isOngoing(d) ? ` · ${scheduleText(d)}` : ` · ${t("Bisa ditonton sampai habis tanpa menunggu")}`}</p>
        <div class="trope-tags">${d.tropes.map((x) => `<button type="button" class="trope-tag" data-act="trope-link" data-value="${x}">#${tropeLabel(x)}</button>`).join("")}</div>
        <p class="synopsis">${esc(d.synopsis)}</p>
        <p class="rating-line">★ ${dec(rating(d))} · ${fmtViews(views(d))}</p>
        <div class="sticky-cta glass">
          <a class="btn btn-gold" href="#/d/${d.id}">${icon.play}${label}</a>
          ${saveButton(d)}
          <button class="btn btn-glass glass" type="button" data-act="playlist" data-id="${d.id}" aria-label="${t("Simpan ke playlist")}">${ICON2.addList}</button>
        </div>
        ${resume && current > 1 ? `<button class="recap-btn" type="button" data-act="recap" data-id="${d.id}">${ICON2.recap}<span><b>${t("Ringkasan 30 detik")}</b><small>${t("Ingat lagi cerita sampai Ep {n}, tanpa spoiler", { n: current - 1 })}</small></span></button>` : ""}
        <div data-slot="price">${priceCard(d)}</div>
        <section class="section flush">
          <div class="section-head flush"><h3>${t("Pemain")}</h3></div>
          <div class="cast">
            ${d.cast.map(([f, name, role]) => `<figure>
              <div class="art" style="${faceArt(d, f)}"></div>
              <figcaption>${name}<span>${role}</span></figcaption>
            </figure>`).join("")}
          </div>
        </section>
        ${commentPreview(d)}
      </div>
      <aside class="detail-side section">
        <div class="ep-head"><h3>${t("Episode")}</h3><span>${resume ? t("{a} dari {n} sudah ditonton", { a: current - 1, n: d.eps }) : t("{n} episode", { n: d.eps })}</span></div>
        ${isOngoing(d) ? `<p class="ep-note">${scheduleText(d)}. ${state.vip ? t("Sebagai VIP kamu bisa menonton Ep {n} lebih dulu.", { n: aired(d) + 1 }) : t("VIP bisa menonton Ep {n} lebih dulu.", { n: aired(d) + 1 })}</p>` : ""}
        ${episodeRanges(d, current)}
        <ol class="ep-list" data-slot="eps" data-drama="${d.id}">${episodeRows(d, current)}</ol>
      </aside>
    </div>
    <section class="section">
      <div class="section-head"><h3>${t("Mungkin kamu suka")}</h3></div>
      <div class="rail rail-poster">${more.map((x) => posterCard(x)).join("")}</div>
    </section>`;
}

/* ---------- Episodes ---------- */

const PAGE = 12; // 4 rows of 3 tiles
const rangeStart = (ep) => Math.floor((ep - 1) / PAGE) * PAGE + 1;

// Deterministic crop per episode so each row looks like a different scene from the same drama.
function episodeArt(d, n) {
  const h = (Math.imul(n, 2654435761) ^ Math.imul(d.img, 40503)) >>> 0;
  const zoom = 140 + (h % 70);
  const x = 15 + ((h >>> 8) % 70);
  const y = 10 + ((h >>> 16) % 28); // upper part of the cover, away from the printed title
  return `${art(d)};background-size:${zoom}% auto;background-position:${x}% ${y}%`;
}
// Short dramas run about two minutes an episode; series run about 45.
const episodeMinutes = (d, n) => (d.short ? 2 + (n % 2) : 40 + ((Math.imul(n, 7) + d.img * 3) % 9));

function episodeRanges(d, current) {
  if (d.eps <= PAGE) return "";
  const active = rangeStart(current);
  const starts = Array.from({ length: Math.ceil(d.eps / PAGE) }, (_, i) => i * PAGE + 1);
  return `<div class="ep-ranges" role="group" aria-label="${t("Rentang episode")}">
    ${starts.map((s) => `<button type="button" data-range="${s}" aria-pressed="${s === active}">${s}–${Math.min(s + PAGE - 1, d.eps)}</button>`).join("")}
  </div>`;
}

function episodeRows(d, current, start = rangeStart(current)) {
  const end = Math.min(start + PAGE - 1, d.eps);
  const resume = CONTINUE.find((c) => c.id === d.id);
  let tiles = "";
  for (let n = start; n <= end; n++) {
    const gate = access(d, n);
    const status = gate === "open" ? (n < current ? "watched" : n === current ? "current" : "") : gate;
    const label = status === "watched" ? t("sudah ditonton")
      : status === "current" ? t("lanjutkan")
      : status === "locked" ? t("terkunci, {p}", { p: rp(epPrice(d)) })
      : status === "early" ? t("khusus VIP lebih dulu")
      : status === "soon" ? t("belum tayang")
      : t("{m} menit", { m: episodeMinutes(d, n) });
    const pct = status === "current" && resume ? Math.max(4, Math.round((resume.t / (episodeMinutes(d, n) * 60)) * 100)) : 0;
    tiles += `<li><button class="ep-tile art ${status}" type="button" style="${episodeArt(d, n)}" aria-label="${t("Episode {n}", { n })}, ${label}" ${status === "soon" ? "aria-disabled=\"true\"" : ""}>
      <span class="ep-num" aria-hidden="true">${n}</span>
      ${status === "current" ? `<span class="play glass" aria-hidden="true">${icon.play}</span>` : ""}
      ${status === "locked" ? `<span class="ep-lock" aria-hidden="true">${ICON2.lock}</span>` : ""}
      ${status === "early" ? `<span class="ep-flag vip" aria-hidden="true">VIP</span>` : ""}
      ${status === "soon" ? `<span class="ep-flag" aria-hidden="true">${t("Segera")}</span>` : ""}
      ${n <= FREE_EPS && !state.vip && !state.owned.has(d.id) && status !== "watched" && status !== "current" ? `<span class="ep-free" aria-hidden="true">${t("Gratis")}</span>` : ""}
      ${status === "watched" ? '<span class="progress"><i style="width:100%"></i></span>' : ""}
      ${pct ? `<span class="progress"><i style="width:${pct}%"></i></span>` : ""}
    </button></li>`;
  }
  return tiles;
}

/* ---------- Account ---------- */

const initial = (name) => (name || "?").trim().charAt(0).toUpperCase();

function loginView() {
  const wall = DRAMAS.filter((d) => !d.size || d.size[0] > 600).slice(0, 24);
  return `<div class="auth">
    <div class="auth-wall" aria-hidden="true">${wall.map((d) => `<span class="art" style="${art(d)}"></span>`).join("")}</div>
    <form class="auth-card liquid" data-login novalidate>
      <div class="auth-top">
        <img class="auth-logo" src="img/dramachi-logo.png?v=2" alt="DramaChi" width="640" height="640">
        <button class="lang-pill glass" type="button" data-act="lang" aria-label="${t("Bahasa aplikasi")}">${ICON2.globe}<span>${LANGS.find((l) => l.id === state.settings.lang).short}</span></button>
      </div>
      <h1>${t("Masuk ke DramaChi")}</h1>
      <p class="auth-lead">${t("Simpan riwayat tontonan dan Daftarku di semua perangkatmu.")}</p>
      <label class="field"><span>${t("Email")}</span>
        <input type="email" name="email" autocomplete="email" inputmode="email" placeholder="${t("nama@email.com")}" required>
      </label>
      <label class="field"><span>${t("Kata sandi")}</span>
        <input type="password" name="password" autocomplete="current-password" placeholder="${t("Minimal 6 karakter")}" required>
      </label>
      <p class="form-error" role="alert" hidden></p>
      <button class="btn btn-gold" type="submit">${t("Masuk")}</button>
      <button class="btn btn-line" type="button" data-guest>${t("Lanjut tanpa akun")}</button>
    </form>
  </div>`;
}

function toggleRow(key, label, hint) {
  const on = state.settings[key];
  return `<li class="set-row">
    <span><b>${t(label)}</b><small>${t(hint)}</small></span>
    <button class="switch" type="button" role="switch" aria-checked="${on}" data-setting="${key}" aria-label="${t(label)}"><i></i></button>
  </li>`;
}

function profileView() {
  const u = state.user;
  const done = CONTINUE.reduce((n, c) => n + c.ep - 1, 0);
  const lang = LANGS.find((l) => l.id === state.settings.lang);
  const until = state.vip ? new Date(state.vip).toLocaleDateString(LOCALE[state.settings.lang], { day: "numeric", month: "long", year: "numeric" }) : "";
  return `<div class="page profile">
    <div class="profile-head">
      <span class="monogram" aria-hidden="true">${esc(initial(u.name))}</span>
      <div>
        <h1>${esc(u.name)}${state.vip ? ` <span class="vip-tag">${ICON2.crown}VIP</span>` : ""}</h1>
        <p>${u.guest ? t("Riwayatmu hanya tersimpan di perangkat ini.") : esc(u.email)}</p>
      </div>
      ${u.guest ? `<a class="btn btn-gold" href="#/login">${t("Masuk atau daftar")}</a>` : ""}
    </div>
    <a class="vip-banner compact" href="#/vip">
      <span class="vip-crown">${ICON2.crown}</span>
      <span><b>${state.vip ? t("VIP aktif sampai {date}", { date: until }) : t("Coba DramaChi VIP")}</b><small>${state.vip ? t("Tanpa iklan, 1080p/4K, episode baru lebih dulu.") : t("Tanpa iklan, 1080p/4K, semua episode terbuka.")}</small></span>
      <span class="set-value">${state.vip ? t("Kelola") : t("Lihat")}</span>
    </a>
    <ul class="stats">
      <li><b>${CONTINUE.length}</b><span>${t("Sedang ditonton")}</span></li>
      <li><b>${state.saved.size}</b><span>${t("Di Daftarku")}</span></li>
      <li><b>${done}</b><span>${t("Episode selesai")}</span></li>
    </ul>
    <section class="section">
      <div class="section-head"><h3>${t("Riwayat tontonan")}</h3><span class="section-note">${syncText()}</span></div>
      ${continueRail()}
    </section>
    <section class="section settings">
      <div class="section-head"><h3>${t("Pengaturan")}</h3></div>
      <ul class="set-group">
        <li class="set-row">
          <span><b>${t("Bahasa aplikasi")}</b><small>${t("Menu, tombol, dan label")}</small></span>
          <button class="set-value" type="button" data-act="lang">${lang.label}</button>
        </li>
        <li class="set-row"><span><b>${t("Bahasa subtitle")}</b><small>${t("Berlaku untuk semua drama")}</small></span><em>Indonesia</em></li>
        <li class="set-row">
          <span><b>${t("Kualitas video")}</b><small>${state.vip ? t("Ketuk untuk mengganti") : t("1080p dan 4K khusus VIP")}</small></span>
          <button class="set-value" type="button" data-quality>${t(state.settings.quality)}</button>
        </li>
        ${toggleRow("autoplay", "Putar episode berikutnya", "Langsung lanjut saat episode selesai")}
        ${toggleRow("danmaku", "Komentar per adegan", "Tampilkan reaksi penonton di layar saat menonton")}
        ${toggleRow("hideSpoilers", "Sembunyikan spoiler", "Komentar bertanda spoiler diburamkan")}
        ${toggleRow("notify", "Kabari episode baru", "Untuk drama di Daftarku")}
      </ul>
      ${u.guest ? "" : `<button class="logout" type="button" data-logout>${t("Keluar")}</button>`}
    </section>
  </div>`;
}

/* ---------- Router ---------- */

const main = document.getElementById("main");
const topbar = document.querySelector(".topbar");

function route() {
  const hash = location.hash.replace(/^#\/?/, "");
  const [view, id] = hash.split("/");
  if (!state.user && view !== "login") { location.replace("#/login"); return; }
  const detail = view === "d" && byId(id);
  const playlist = view === "playlist" && state.playlists.find((p) => p.id === id);
  const nav = detail ? null : playlist ? "list" : ["explore", "search", "list", "profile", "login", "vip", "interaktif"].includes(view) ? view : "home";

  document.body.classList.toggle("is-auth", nav === "login");
  document.body.classList.toggle("is-detail", !!detail);
  document.body.classList.toggle("is-page", nav && nav !== "home");
  document.body.classList.toggle("is-sub", !!playlist || nav === "interaktif");
  document.querySelectorAll("[data-nav]").forEach((a) => {
    a.setAttribute("href", a.dataset.nav === "home" ? "#/" : `#/${a.dataset.nav}`);
    if (a.dataset.nav === nav) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });

  main.innerHTML = detail ? detailView(detail)
    : playlist ? playlistView(playlist)
    : nav === "explore" ? exploreView()
    : nav === "search" ? searchView()
    : nav === "list" ? listView()
    : nav === "profile" ? profileView()
    : nav === "login" ? loginView()
    : nav === "vip" ? vipView()
    : nav === "interaktif" ? interactiveView()
    : homeView();

  const avatar = document.querySelector("[data-avatar]");
  avatar.textContent = initial(state.user?.name);
  const avatarLink = document.querySelector("[data-avatar-link]");
  if (nav === "profile") avatarLink.setAttribute("aria-current", "page"); else avatarLink.removeAttribute("aria-current");
  document.body.classList.toggle("is-vip", !!state.vip);

  document.title = detail ? `${detail.title} | DramaChi` : playlist ? `${playlist.name} | DramaChi` : "DramaChi";
  window.scrollTo(0, 0);
  topbar.classList.toggle("scrolled", nav !== "home" && !detail);
  lenses.forEach((l) => l.update());
  if (nav === "search") main.querySelector("[data-search]").focus();
}

main.addEventListener("click", (e) => {
  const hero = e.target.closest("[data-hero]");
  if (hero) {
    state.hero = Number(hero.dataset.hero);
    transition(() => { main.querySelector(".hero").outerHTML = heroView(); });
    window.Motion?.heroChanged();
    return;
  }
  const chip = e.target.closest("[data-genre]");
  if (chip) {
    state.genre = chip.dataset.genre;
    main.querySelectorAll("[data-genre]").forEach((c) => c.setAttribute("aria-pressed", c === chip));
    refreshLists();
    return;
  }
  const range = e.target.closest("[data-range]");
  if (range) {
    const list = main.querySelector('[data-slot="eps"]');
    const d = byId(list.dataset.drama);
    const resume = CONTINUE.find((c) => c.id === d.id);
    main.querySelectorAll("[data-range]").forEach((b) => b.setAttribute("aria-pressed", b === range));
    list.innerHTML = episodeRows(d, resume ? resume.ep : 1, Number(range.dataset.range));
    return;
  }
  const toggle = e.target.closest("[data-setting]");
  if (toggle) {
    const key = toggle.dataset.setting;
    state.settings[key] = !state.settings[key];
    toggle.setAttribute("aria-checked", state.settings[key]);
    persist();
    return;
  }
  if (e.target.closest("[data-quality]")) {
    // Free accounts cycle through the qualities they can use; 1080p and 4K are VIP only.
    const allowed = state.vip ? QUALITIES : QUALITIES.filter((q) => !VIP_QUALITIES.includes(q));
    const q = state.settings.quality;
    state.settings.quality = allowed[(allowed.indexOf(q) + 1) % allowed.length];
    e.target.closest("[data-quality]").textContent = t(state.settings.quality);
    persist();
    if (!state.vip && state.settings.quality === "720p") window.Motion?.toast(`<span>${t("1080p dan 4K khusus VIP")}</span><a href="#/vip">${t("Lihat VIP")}</a>`);
    return;
  }
  if (e.target.closest("[data-logout]")) {
    state.user = null;
    persist();
    location.hash = "#/login";
    return;
  }
  if (e.target.closest("[data-guest]")) {
    state.user = { name: "Tamu", guest: true };
    persist();
    location.hash = "#/";
    return;
  }
  const save = e.target.closest("[data-save]");
  if (save) {
    const id = save.dataset.save;
    state.saved.has(id) ? state.saved.delete(id) : state.saved.add(id);
    persist();
    const on = state.saved.has(id);
    main.querySelectorAll(`[data-save="${id}"]`).forEach((b) => {
      b.setAttribute("aria-pressed", on);
      b.setAttribute("aria-label", on ? t("Hapus dari Daftarku") : t("Simpan ke Daftarku"));
    });
    if (on) learn(byId(id), 2);
  }
});

main.addEventListener("submit", (e) => {
  const form = e.target.closest("[data-login]");
  if (!form) return;
  e.preventDefault();
  const email = form.email.value.trim();
  const error = form.querySelector(".form-error");
  const problem = !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? t("Masukkan email yang valid, misalnya nama@email.com.")
    : form.password.value.length < 6 ? t("Kata sandi minimal 6 karakter.")
    : "";
  error.hidden = !problem;
  error.textContent = problem;
  if (problem) return;
  const local = email.split("@")[0].replace(/[._-]+/g, " ");
  state.user = { name: local.replace(/\b\w/g, (c) => c.toUpperCase()), email };
  persist();
  location.hash = "#/";
});

main.addEventListener("input", (e) => {
  if (!e.target.matches("[data-search]")) return;
  state.query = e.target.value;
  main.querySelector('[data-slot="grid"]').innerHTML = grid(filtered({ byGenre: false }), t("Tidak ada drama yang cocok. Coba judul lain atau nama pemain."));
});

document.querySelector("[data-search-btn]").addEventListener("click", () => { location.hash = "#/search"; });

addEventListener("scroll", () => topbar.classList.toggle("scrolled", scrollY > 40 || document.body.classList.contains("is-page")), { passive: true });

/* ---------- Liquid glass lens ---------- */

// The lens sits on the active tab. Press to lift it, drag to slide it, release to snap and navigate.
function makeLens(bar) {
  const lens = document.createElement("span");
  lens.className = "lens instant";
  lens.setAttribute("aria-hidden", "true");
  bar.prepend(lens);
  const items = [...bar.querySelectorAll("[data-nav]")];
  let drag = null;
  let suppressClick = false;

  const current = () => items.find((a) => a.getAttribute("aria-current") === "page");
  const centre = (a) => a.offsetLeft + a.offsetWidth / 2;
  const nearest = (x) => items.reduce((best, a) => (Math.abs(centre(a) - x) < Math.abs(centre(best) - x) ? a : best));
  const markUnder = (el) => items.forEach((a) => a.classList.toggle("under-lens", a === el));

  function moveTo(el) {
    if (!el) { lens.style.opacity = 0; return; }
    lens.style.opacity = 1;
    lens.style.width = `${el.offsetWidth}px`;
    lens.style.transform = `translateX(${el.offsetLeft}px)`;
  }

  // Links are natively draggable; that would cancel the pointer and drop the lens.
  bar.addEventListener("dragstart", (e) => e.preventDefault());
  items.forEach((a) => a.setAttribute("draggable", "false"));

  bar.addEventListener("pointerdown", (e) => {
    const pressed = e.target.closest("[data-nav]");
    if (!pressed || e.button !== 0) return;
    bar.setPointerCapture(e.pointerId);
    drag = { startX: e.clientX, moved: false, pressed };
    moveTo(pressed);
    markUnder(pressed);
    lens.classList.add("lifted");
  });

  bar.addEventListener("pointermove", (e) => {
    if (!drag) return;
    if (!drag.moved && Math.abs(e.clientX - drag.startX) < 4) return;
    drag.moved = true;
    lens.classList.add("dragging");
    const w = lens.offsetWidth;
    const min = items[0].offsetLeft;
    const max = items[items.length - 1].offsetLeft + items[items.length - 1].offsetWidth - w;
    const x = Math.min(max, Math.max(min, e.clientX - bar.getBoundingClientRect().left - w / 2));
    lens.style.transform = `translateX(${x}px)`;
    markUnder(nearest(x + w / 2));
  });

  function release(e, cancelled) {
    if (!drag) return;
    const target = cancelled ? current() : drag.moved ? items.find((a) => a.classList.contains("under-lens")) : drag.pressed;
    drag = null;
    lens.classList.remove("lifted", "dragging");
    markUnder(null);
    if (cancelled || !target) { moveTo(current()); return; }
    suppressClick = true;
    setTimeout(() => { suppressClick = false; }, 60);
    const href = target.getAttribute("href");
    if (location.hash === href || (href === "#/" && !location.hash.replace(/^#\/?/, ""))) moveTo(current());
    else location.hash = href;
  }
  bar.addEventListener("pointerup", (e) => release(e, false));
  bar.addEventListener("pointercancel", (e) => release(e, true));

  // Pointer navigation is handled above; keyboard Enter still goes through the plain link.
  bar.addEventListener("click", (e) => {
    if (suppressClick) { e.preventDefault(); suppressClick = false; }
  });

  return {
    update(instant) {
      if (instant) lens.classList.add("instant");
      moveTo(current());
      if (lens.classList.contains("instant")) requestAnimationFrame(() => requestAnimationFrame(() => lens.classList.remove("instant")));
    },
  };
}

const lenses = [...document.querySelectorAll("[data-lens]")].map(makeLens);
addEventListener("resize", () => lenses.forEach((l) => l.update(true)));
document.fonts?.ready.then(() => lenses.forEach((l) => l.update(true)));

// Splash shows once per browser session.
const splash = document.querySelector(".splash");
let splashSeen = false;
try { splashSeen = sessionStorage.getItem("dramachi:splash") === "1"; sessionStorage.setItem("dramachi:splash", "1"); } catch {}
if (splashSeen) splash.remove();
else setTimeout(() => { splash.classList.add("done"); setTimeout(() => splash.remove(), 600); }, 1600);

addEventListener("hashchange", () => transition(() => { route(); window.Motion?.afterRoute(); }));
// features.js boots the first route once every view it adds is defined.
