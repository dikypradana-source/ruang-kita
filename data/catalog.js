// Lapar menunjukkan seberapa kenyang pasangan. Makanan favorit menambah 35 poin.
export const FOODS = [
  { id: "coffee", name: "Es Kopi ala Kopken", favorite: false, stat: "lapar", amount: 18 },
  { id: "chicken", name: "Ayam Krispi ala Dikichi", favorite: true, stat: "lapar", amount: 35 },
  { id: "boba", name: "Boba", favorite: false, stat: "lapar", amount: 20 },
  { id: "cake", name: "Kue Stroberi", favorite: false, stat: "lapar", amount: 25 },
];

export const COUPONS = [
  { id: "hug", name: "Peluk Sepuasnya", cost: 2 },
  { id: "meal", name: "Bebas Pilih Makan", cost: 3 },
  { id: "walk", name: "Request Jalan Sore", cost: 4 },
  { id: "yes", name: "Diky Nurut 1x", cost: 5 },
];

export const MOODS = [
  { id: "happy", name: "Senang" },
  { id: "love", name: "Kangen" },
  { id: "calm", name: "Tenang" },
  { id: "tired", name: "Capek" },
  { id: "sad", name: "Sedih" },
  { id: "angry", name: "Kesal" },
];

export const HATS = [
  { id: "hat", name: "Topi rajut" },
  { id: "bow", name: "Pita" },
  { id: "glasses", name: "Kacamata bulat" },
];

export const WALLS = [
  { id: "linen", name: "Linen", color: "#F7EFE2" },
  { id: "sage", name: "Sage", color: "#D4E1CD" },
  { id: "rose", name: "Mawar", color: "#F2D5CA" },
];

// Tab Google Sheets "Catalog", satu barang per baris. Nama kolom persis:
// id | kategori | nama | harga | mata_uang | svg_key | efek (JSON)
// Kosongkan kolom yang tidak dipakai. ID menghubungkan simpanan, gambar, dan efek.
// Pertahankan ID walaupun nama/harga berubah. Nominal berupa bilangan bulat positif.
export const CATALOG = [
  { id: "onigiri", name: "Onigiri Tuna", category: "food", currency: "coins", price: 8, description: "Nasi hangat isi tuna.", stat: "lapar", amount: 40 },
  { id: "pudding", name: "Puding Karamel", category: "food", currency: "coins", price: 10, description: "Puding lembut dengan ceri.", stat: "mood", amount: 30 },
  { id: "melon", name: "Soda Melon", category: "food", currency: "coins", price: 12, description: "Soda dingin dan es krim.", stat: "energi", amount: 35 },
  { id: "matcha", name: "Matcha Latte", category: "food", currency: "coins", price: 15, description: "Susu hangat rasa teh hijau.", stat: "energi", amount: 48 },
  { id: "toast", name: "Roti Madu", category: "food", currency: "coins", price: 18, description: "Roti panggang dengan madu.", stat: "lapar", amount: 70 },
  { id: "parfait", name: "Parfait Berdua", category: "food", currency: "stars", price: 1, description: "Stroberi dan krim untuk dibagi.", stat: "sayang", amount: 55 },

  { id: "corner-lamp", name: "Lampu Jamur", category: "furniture", currency: "coins", price: 55, description: "Menerangi sudut kamar saat malam." },
  { id: "cactus", name: "Kaktus Mini", category: "furniture", currency: "coins", price: 20, description: "Teman mungil di meja jajan." },
  { id: "pillow", name: "Bantal Hati", category: "furniture", currency: "coins", price: 25, description: "Bantal tambahan di sofa." },
  { id: "rug", name: "Karpet Tenun", category: "furniture", currency: "stars", price: 3, description: "Karpet merah bata bermotif wajik." },
  { id: "stickers", name: "Stiker Langit", category: "furniture", currency: "coins", price: 18, description: "Bulan dan bintang di dinding." },
  { id: "guitar", name: "Gitar Mini", category: "furniture", currency: "stars", price: 4, description: "Gitar akustik di dekat radio." },

  { id: "beret", name: "Baret Stroberi", category: "accessory", currency: "coins", price: 32, description: "Baret merah miring di kepala.", slot: "head" },
  { id: "frog", name: "Topi Katak", category: "accessory", currency: "stars", price: 3, description: "Topi hijau dengan dua mata bulat.", slot: "head" },
  { id: "daisy", name: "Jepit Aster", category: "accessory", currency: "coins", price: 15, description: "Bunga putih di dekat telinga.", slot: "ear" },
  { id: "cherries", name: "Jepit Ceri", category: "accessory", currency: "coins", price: 22, description: "Sepasang ceri di dekat telinga.", slot: "ear" },
  { id: "hearts", name: "Kacamata Hati", category: "accessory", currency: "stars", price: 2, description: "Bingkai hati merah muda.", slot: "eyes" },
  { id: "shades", name: "Kacamata Pantai", category: "accessory", currency: "coins", price: 38, description: "Lensa hijau dengan bingkai madu.", slot: "eyes" },

  { id: "mint", name: "Kebun Mint", category: "theme", currency: "coins", price: 45, description: "Dinding mint dan kayu pucat.", color: "#BCE2D0", floor: "#E9CFA0" },
  { id: "honey", name: "Pagi Madu", category: "theme", currency: "coins", price: 42, description: "Dinding kuning dan oak keemasan.", color: "#FFE6A2", floor: "#DA9045" },
  { id: "dusk", name: "Senja Aprikot", category: "theme", currency: "coins", price: 50, description: "Dinding aprikot dan kayu hangat.", color: "#F6B993", floor: "#AE6046" },
  { id: "sakura", name: "Bunga Sakura", category: "theme", currency: "stars", price: 4, description: "Dinding merah muda dan kayu ceri.", color: "#F8CBD2", floor: "#D49C89" },
  { id: "coast", name: "Tepi Laut", category: "theme", currency: "coins", price: 55, description: "Dinding biru laut dan kayu apung.", color: "#B8DBE0", floor: "#B4A789" },
  { id: "forest", name: "Pondok Pinus", category: "theme", currency: "stars", price: 5, description: "Dinding hijau dan walnut gelap.", color: "#A7BB85", floor: "#875437" },
];

export function slotFor(id) {
  const free = { hat: "head", bow: "ear", glasses: "eyes" };
  return Object.hasOwn(free, id) ? free[id] : CATALOG.find(item => item.id === id)?.slot;
}

// Terima getValues() beserta kepala kolom, atau array objek dari doGet.
// Validasi sebelum memadukan hasil dengan katalog lokal berdasarkan id.
// Jangan terapkan baris asing yang belum memiliki gambar atau posisi di kamar.
export function normalizeCatalog(rows) {
  if (!Array.isArray(rows)) throw new TypeError("Format tab Catalog tidak valid.");
  if (Array.isArray(rows[0])) {
    const headers = rows[0].map(value => String(value).trim());
    rows = rows.slice(1).map(row => Object.fromEntries(headers.map((key, i) => [key, row[i]])));
  }
  const items = [];
  for (let row of rows) {
    if(row?.kategori){
      const base=CATALOG.find(item=>item.id===row.id);
      if(!base || row.svg_key!==base.id) throw Error("Periksa svg_key");
      row={...base,...JSON.parse(row.efek||"{}"),id:base.id,name:row.nama,category:row.kategori,
        currency:row.mata_uang,price:row.harga};
    }
    if (!row || typeof row !== "object") throw new TypeError("Baris Catalog tidak valid.");
    const read = key => String(row[key] ?? "").trim();
    if (Object.keys(row).every(key => !read(key))) continue;
    const id = read("id");
    const base = CATALOG.find(item => item.id === id);
    const check = valid => {
      if (!valid) throw new TypeError("Periksa data Catalog untuk ID " + (id || "kosong") + ".");
    };
    check(base && base.category === read("category") && !items.some(item => item.id === id));
    const price = Number(read("price"));
    const currency = read("currency");
    check(read("name") && ["coins", "stars"].includes(currency) && Number.isSafeInteger(price) && price > 0);
    const item = { ...base, name: read("name"), description: read("description"), currency, price };
    if (base.category === "food") {
      item.stat = read("stat");
      item.amount = Number(read("amount"));
      check(["lapar", "energi", "mood", "sayang"].includes(item.stat));
      check(Number.isInteger(item.amount) && item.amount > 0 && item.amount <= 100);
    }
    if (base.category === "accessory") check(read("slot") === base.slot);
    if (base.category === "theme") {
      for (const key of ["color", "floor"]) {
        check(/^#[0-9a-f]{6}$/i.test(read(key)));
        item[key] = read(key);
      }
    }
    items.push(item);
  }
  return items;
}
