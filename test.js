import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
const base = "http://127.0.0.1:" + (process.env.PORT || 3000);
function account() {
  let cookie = "";
  const details = {
    name: "Test student",
    email: randomUUID() + "@example.edu",
    password: randomUUID(),
  };
  async function call(action = "state", body, expected = 200) {
    const res = await fetch(base + "/api/" + action, {
      method: body ? "POST" : "GET",
      headers: { cookie, "content-type": "application/json", "X-Campus": "1" },
      body: JSON.stringify(body),
    });
    if (res.headers.has("set-cookie"))
      cookie = res.headers.get("set-cookie").split(";")[0];
    const data = await res.json();
    assert.equal(res.status, expected, action + " " + (data.error || ""));
    return data;
  }
  return {
    details,
    call,
    photo: (url) => fetch(base + url, { headers: { cookie } }),
  };
}
test("Two students trade an item and a third account has no access to their chat", async () => {
  const a = account(),
    b = account(),
    c = account();
  await a.call("create", {}, 401);
  for (const u of [a, b, c]) await u.call("register", u.details);
  await c.call("register", c.details, 409);
  await a.call("logout", {});
  assert.equal((await a.call()).me, null);
  await a.call("login", { ...a.details, password: "wrong-password" }, 401);
  await a.call("login", a.details);
  const seller = (await a.call()).me;
  assert.equal(seller.password, undefined);
  const fields = {
    title: "Test calculator",
    price: 300,
    category: "Electronics",
    condition: "Good",
    location: "Gate 1",
    description: "Fully working",
    photos: [0, 1].map(
      (n) =>
        "data:image/webp;base64," +
        readFileSync("public/photos/" + n + ".webp").toString("base64"),
    ),
  };
  await a.call(
    "create",
    { ...fields, photos: ["data:image/png;base64,junk"] },
    400,
  );
  await a.call("create", fields);
  const state = await b.call();
  const listing = state.items.find((i) => i.owner === seller._id);
  const id = listing._id;
  assert.equal(listing.photos.length, 2);
  const photo = await b.photo(listing.photos[0]);
  assert.equal(photo.headers.get("content-type"), "image/webp");
  assert.ok((await photo.arrayBuffer()).byteLength > 1000);
  for (const op of ["edit", "sold", "delete"]) await b.call(op, { id }, 403);
  await a.call("edit", {
    ...fields,
    id,
    price: 250,
    photos: listing.photos.slice(0, 1),
  });
  await b.call("save", { id, value: true });
  assert.ok((await b.call()).me.saved.includes(id));
  assert.equal((await b.call()).items.find((i) => i._id === id).price, 250);
  await b.call("message", { id, text: "Available?" });
  const msg = (await a.call()).messages[0];
  assert.equal(msg.text, "Available?");
  await a.call("message", { id, buyer: msg.from, text: "Yes!" });
  assert.equal((await b.call()).messages.at(-1).text, "Yes!");
  assert.equal((await c.call()).messages.length, 0);
  await a.call("sold", { id, value: true });
  assert.ok((await b.call()).items.find((i) => i._id === id).sold);
  await c.call("message", { id, text: "Still available?" }, 400);
  await a.call("sold", { id, value: false });
  await a.call("delete", { id });
  const final = await b.call();
  assert.ok(
    !final.me.saved.includes(id) &&
      !final.messages.length &&
      !final.items.some((i) => i._id === id),
  );
});
