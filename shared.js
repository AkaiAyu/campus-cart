export const categories = [
  "All items",
  "Books",
  "Cycles",
  "Electronics",
  "Hostel",
  "Sports",
  "Other",
];
export const conditions = ["Like new", "Good", "Fair", "New"];
export function samples(now = Date.now()) {
  return [
    [
      "Mountain bike · 21 speed",
      4500,
      2,
      "North Gate",
      "Serviced last month. Both brakes work well and the seat height is adjustable.",
    ],
    [
      "Engineering textbooks",
      850,
      1,
      "Central Library",
      "Set of three reference books. A few pencil marks, no torn pages.",
    ],
    [
      "Scientific calculator",
      650,
      3,
      "IT Block",
      "All keys working. Comes with a fresh battery, ideal for engineering maths.",
    ],
    [
      "Adjustable study lamp",
      480,
      4,
      "Hostel B",
      "A compact lamp in sage green. Includes a warm LED bulb.",
    ],
    [
      "Everyday laptop backpack",
      750,
      6,
      "Main Canteen",
      "Room for a 15-inch laptop, two notebooks and a water bottle.",
    ],
    [
      "Wireless headphones",
      1450,
      3,
      "Student Centre",
      "Soft cushions, clear sound. Charging cable included.",
    ],
    [
      "Electric kettle · 1.5 L",
      550,
      4,
      "Hostel A",
      "Auto shut-off and a detachable base. Clean and ready to use.",
    ],
    [
      "Badminton racket",
      900,
      5,
      "Sports Ground",
      "Lightweight frame. Includes two shuttles and a new grip.",
    ],
    [
      "Paperback bundle",
      390,
      1,
      "Central Library",
      "Three reads for the weekend. Selling together to clear shelf space.",
    ],
  ].map(([title, price, c, location, description], i) => ({
    _id: "sample" + i,
    title,
    price,
    category: categories[c],
    location,
    description,
    condition: conditions[[1, 1, 0, 0, 1, 2, 0, 1, 2][i]],
    owner: "demo" + (i % 3),
    seller: ["Aarav Shah", "Riya Rao", "Kabir Jain"][i % 3],
    photos: ["./photos/" + i + ".webp"],
    created: now - [8, 28, 62, 150, 230, 410, 580, 1610, 3100][i] * 60000,
    sold: false,
  }));
}
export function check(ok, message = "Invalid request", status = 400) {
  if (!ok) throw Object.assign(new Error(message), { status });
}
export function clean(v, min, max, label) {
  check(
    typeof v === "string" && v.trim().length >= min && v.trim().length <= max,
    label + " must be " + min + "–" + max + " characters.",
  );
  return v.trim();
}
export function listing(b) {
  check(
    categories.slice(1).includes(b.category) &&
      conditions.includes(b.condition),
    "Choose a category and condition.",
  );
  check(
    Number.isInteger(b.price) && b.price > 0 && b.price <= 1000000,
    "Enter a whole price from ₹1 to ₹10,00,000.",
  );
  check(
    Array.isArray(b.photos) && b.photos.length >= 1 && b.photos.length <= 4,
    "Add 1–4 photos.",
  );
  return {
    title: clean(b.title, 3, 80, "Title"),
    description: clean(b.description, 5, 1500, "Description"),
    location: clean(b.location, 2, 60, "Pickup spot"),
    price: b.price,
    category: b.category,
    condition: b.condition,
    photos: b.photos,
  };
}
