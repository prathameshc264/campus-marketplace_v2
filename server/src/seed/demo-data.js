export const demoUsers = [
  {
    id: "640000000000000000000001",
    name: "Maya Shah",
    email: "maya.shah@example.edu",
    password: "BooksDemo123!",
  },
  {
    id: "640000000000000000000002",
    name: "Arjun Patel",
    email: "arjun.patel@example.edu",
    password: "CycleDemo123!",
  },
  {
    id: "640000000000000000000003",
    name: "Nina Rao",
    email: "nina.rao@example.edu",
    password: "LaptopDemo123!",
  },
  {
    id: "640000000000000000000004",
    name: "Dev Mehta",
    email: "dev.mehta@example.edu",
    password: "GadgetDemo123!",
  },
  {
    id: "640000000000000000000005",
    name: "Sara Khan",
    email: "sara.khan@example.edu",
    password: "CalcDemo123!",
  },
];

const listingGroups = [
  {
    category: "books",
    items: [
      ["Calculus: Early Transcendentals, 8th Ed.", "Hardcover with light highlighting in the first few chapters; no missing pages.", 38, "good"],
      ["Introduction to Algorithms, 4th Ed.", "Clean copy with a small name label inside the front cover.", 52, "like-new"],
      ["Organic Chemistry Study Guide", "Includes chapter summaries and practice problems; pencil notes only.", 18, "fair"],
      ["Engineering Mechanics: Statics", "Used for one semester and kept in a protective cover.", 31, "good"],
      ["The Great Gatsby - Penguin Classics", "Paperback in excellent shape, ideal for the literature course.", 6, "like-new"],
      ["Campus Biology Lab Manual", "Current edition with unused lab pages and intact binding.", 14, "new"],
      ["Discrete Mathematics and Its Applications", "Some underlining, but the problem sets are untouched.", 28, "good"],
      ["Physics for Scientists and Engineers, Vol. 1", "Older edition that matches the course topics; sturdy binding.", 22, "fair"],
    ],
  },
  {
    category: "cycles",
    items: [
      ["Hero Sprint Campus Bicycle", "Single-speed commuter bike with a working bell and recently replaced brake pads.", 95, "good"],
      ["Decathlon Riverside 120 Hybrid", "Comfortable hybrid bike; gears and lights work well.", 165, "like-new"],
      ["Firefox Rapide 27.5 Mountain Bike", "Reliable trail bike with a few cosmetic scratches on the frame.", 210, "good"],
      ["Btwin My Bike City Cycle", "Lightweight city cycle with a rear carrier and kickstand.", 78, "fair"],
      ["Montra Trance 21-Speed Cycle", "Recently serviced, smooth shifting, includes a basic bottle cage.", 245, "good"],
      ["Kids' 24-Inch Gear Bicycle", "Great for a younger sibling; tires hold air and brakes are solid.", 55, "good"],
      ["Giant Escape 3 Hybrid Bike", "Well-maintained commuter with a comfortable saddle.", 320, "like-new"],
      ["Campus Fixie Single-Speed", "Simple matte-black bike with new tires and a front reflector.", 110, "good"],
    ],
  },
  {
    category: "laptops",
    items: [
      ["Dell Inspiron 14, Core i5", "8 GB RAM and 512 GB SSD; charger included, battery lasts about four hours.", 390, "good"],
      ["Apple MacBook Air M1, 8 GB", "Lightweight laptop in very good condition; includes original charger.", 650, "like-new"],
      ["Lenovo ThinkPad T480", "Business-class laptop with 16 GB RAM and a fresh SSD.", 280, "good"],
      ["HP Pavilion 15, Ryzen 5", "Good for classes and everyday work; includes charger and sleeve.", 430, "good"],
      ["ASUS VivoBook 14", "Compact student laptop with 8 GB RAM and minor lid scuffs.", 310, "fair"],
      ["Acer Aspire 5, Core i5", "Fast SSD, bright display, and charger included.", 360, "good"],
      ["Microsoft Surface Laptop Go", "Portable touchscreen laptop, clean keyboard, charger included.", 340, "like-new"],
      ["Lenovo IdeaPad Slim 3", "Recent model with a responsive keyboard and original packaging.", 475, "like-new"],
    ],
  },
  {
    category: "electronics",
    items: [
      ["Anker USB-C 65W Laptop Charger", "Compact fast charger with a one-metre cable; tested and working.", 24, "good"],
      ["JBL Tune 510BT Wireless Headphones", "Bluetooth headphones with clear sound and a clean headband.", 28, "like-new"],
      ["Logitech M720 Triathlon Mouse", "Multi-device wireless mouse with USB receiver and fresh batteries.", 22, "good"],
      ["Samsung 24-Inch LED Monitor", "Full HD monitor with HDMI cable and adjustable stand.", 95, "good"],
      ["Portronics 4-Port USB Hub", "Useful for a laptop desk setup; all ports tested.", 9, "like-new"],
      ["Sony SRS-XB13 Bluetooth Speaker", "Small portable speaker with strong battery and charging cable.", 32, "good"],
      ["TP-Link Archer C6 Wi-Fi Router", "Dual-band router, factory reset and ready for a hostel room.", 26, "good"],
      ["Amazon Basics Laptop Stand", "Aluminium stand with adjustable height and rubber grips.", 15, "like-new"],
    ],
  },
  {
    category: "calculators",
    items: [
      ["Casio fx-991EX ClassWiz", "Scientific calculator with protective case; all buttons work.", 18, "good"],
      ["Texas Instruments TI-84 Plus CE", "Graphing calculator with charging cable and a clean screen.", 85, "like-new"],
      ["Casio fx-991CW ClassWiz", "Current scientific model, lightly used for engineering classes.", 24, "like-new"],
      ["Casio fx-82MS Scientific Calculator", "Reliable basic scientific calculator with slide-on cover.", 8, "good"],
      ["HP 10bII+ Financial Calculator", "Great for business coursework; screen and keys are clear.", 19, "good"],
      ["Sharp EL-W535T Scientific Calculator", "Two-line display and protective cover, lightly used.", 13, "like-new"],
      ["Texas Instruments TI-30XS MultiView", "Four-line scientific calculator with intact case.", 16, "good"],
      ["Casio fx-300ES Plus", "Affordable scientific calculator, tested and ready for class.", 10, "fair"],
    ],
  },
];

const sellerIds = demoUsers.map((user) => user.id);
let listingNumber = 1;

export const demoListings = listingGroups.flatMap(({ category, items }) =>
  items.map(([title, description, price, condition], itemIndex) => {
    const id = `65000000000000000000${listingNumber.toString().padStart(4, "0")}`;
    listingNumber += 1;

    return {
      id,
      title,
      description,
      price,
      category,
      condition,
      images: [],
      sellerId: sellerIds[(listingNumber + itemIndex) % sellerIds.length],
      status: "active",
    };
  }),
);
