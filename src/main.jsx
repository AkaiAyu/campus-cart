import React, { useEffect, useRef, useState as state } from "react";
import { createRoot } from "react-dom/client";
import {
  Store,
  Heart,
  MessagesSquare,
  LayoutDashboard,
  Plus,
  UserRound,
  Search,
  MapPin,
  SlidersHorizontal,
  X,
  ArrowUpDown,
  Send,
  BookOpen,
  Bike,
  Calculator,
  LampDesk,
  Volleyball,
  Boxes,
  LayoutGrid,
  LogOut,
  Pencil,
  Trash2,
  Camera,
  Check,
  ArrowLeft,
  GraduationCap,
  ShoppingBag,
  ArrowRight,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "./style.css";
import Art from "./Art";
import { categories, conditions } from "../shared";
const icons = [
  LayoutGrid,
  BookOpen,
  Bike,
  Calculator,
  LampDesk,
  Volleyball,
  Boxes,
];
const money = (n) => "₹" + n.toLocaleString("en-IN");
function age(t) {
  const min = Math.max(0, Math.floor((Date.now() - t) / 60000));
  return min < 1
    ? "Just now"
    : min < 60
      ? min + "m ago"
      : min < 1440
        ? Math.floor(min / 60) + "h ago"
        : Math.floor(min / 1440) + "d ago";
}
async function request(action, body) {
  const response = await fetch(
    "/api/" + action,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-Campus": "1" },
          body: JSON.stringify(body),
        }
      : {},
  );
  if (response.status === 413)
    throw Error("Upload too large. Try smaller images.");
  if (response.status === 429)
    throw Error("Too many requests. Please try again later.");
  const result = await response.json().catch(() => {
    throw Error("Server unavailable. Try again shortly.");
  });
  if (!response.ok) throw Error(result.error || "Please retry.");
  return result;
}
function Modal({ title, children, close, large }) {
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      className={large ? "large" : ""}
    >
      <div className="inside">
        <div className="row spread">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close} className="icon">
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
const initial = { min: "", max: "", condition: "" };
function App() {
  const [data, set] = state(),
    [page, go] = state("Explore"),
    [popup, open] = state(""),
    [error, warn] = state(""),
    [busy, wait] = state(false),
    [notice, tell] = state(""),
    [query, search] = state(""),
    [cat, choose] = state("All items"),
    [sort, order] = state("Newest first"),
    [filter, apply] = state(initial),
    [selected, pick] = state(""),
    [photo, show] = state(0),
    [chat, talk] = state(null);
  const after = useRef(),
    timer = useRef(),
    sequence = useRef(0);
  function toast(s) {
    clearTimeout(timer.current);
    tell(s);
    timer.current = setTimeout(() => tell(""), 3000);
  }
  async function refresh() {
    const n = ++sequence.current;
    const d = await request("state");
    if (n === sequence.current) {
      set(d);
      if (!d.me) {
        go("Explore");
        talk(null);
      }
    }
  }
  useEffect(() => {
    refresh().catch(() =>
      warn("Cannot reach Campus Cart. Check the server and reload."),
    );
    const t = setInterval(
      () => {
        if (!document.hidden)
          refresh().catch(() => toast("Connection lost. Retrying…"));
      },
      page === "Messages" ? 4500 : 30000,
    );
    return () => clearInterval(t);
  }, [page]);
  const modal = (s) => {
    if (!s) after.current = null;
    warn("");
    open(s);
  };
  function navigate(s) {
    go(s);
    modal("");
    talk(null);
    window.scrollTo(0, 0);
  }
  function guard(fn) {
    if (data.me) return fn();
    after.current = fn;
    modal("Sign in");
  }
  async function perform(action, body = {}, done) {
    if (busy) return;
    wait(true);
    warn("");
    try {
      await request(action, body);
      await refresh();
      done?.();
    } catch (e) {
      warn(e.message);
    } finally {
      wait(false);
    }
  }
  if (!data)
    return (
      <main className="empty" aria-live="polite">
        <ShoppingBag />
        <h2>Campus Cart</h2>
        <p>{error || "Loading listings…"}</p>
        {error && (
          <button className="primary" onClick={() => window.location.reload()}>
            Retry
          </button>
        )}
      </main>
    );
  const { me, items, messages, campus, evaluation } = data,
    uid = me?._id,
    own = (i) => i.owner === uid,
    saved = (i) => me?.saved.includes(i._id),
    current = items.find((i) => i._id === selected);
  function reset() {
    choose(categories[0]);
    search("");
    apply(initial);
    order("Newest first");
  }
  function detail(i) {
    pick(i._id);
    show(0);
    modal("Listing details");
  }
  function sell() {
    pick("");
    modal("Sell an item");
  }
  function contact(i) {
    navigate("Messages");
    talk({ id: i._id, buyer: null });
  }
  const explore = page === "Explore",
    mine = page === "My listings",
    inbox = page === "Messages";
  const filtering = Object.values(filter).some(Boolean);
  const visible = items.filter((i) =>
    mine
      ? own(i)
      : !explore
        ? saved(i)
        : !i.sold &&
          (cat === categories[0] || cat === i.category) &&
          (!filter.condition || i.condition === filter.condition) &&
          i.price >= Number(filter.min) &&
          (!filter.max || i.price <= Number(filter.max)) &&
          [i.title, i.description, i.category, i.location]
            .join(" ")
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
  );
  visible.sort((a, b) =>
    sort === "Price: low to high"
      ? a.price - b.price
      : sort === "Price: high to low"
        ? b.price - a.price
        : b.created - a.created,
  );
  const nav = [
    ["Explore", Store],
    ["Saved", Heart],
    ["Messages", MessagesSquare],
    ["My listings", LayoutDashboard],
  ];
  function manage(i) {
    return (
      <div className="row actions">
        <button
          onClick={() => {
            pick(i._id);
            modal("Edit listing");
          }}
        >
          <Pencil /> Edit
        </button>
        <button
          onClick={() =>
            perform("sold", { id: i._id, value: !i.sold }, () => {
              modal("");
              toast(i.sold ? "Back on sale" : "Marked as sold");
            })
          }
        >
          {i.sold ? "Relist" : "Mark sold"}
        </button>
        <button
          className="danger"
          aria-label="Delete listing"
          onClick={() => {
            pick(i._id);
            modal("Delete listing?");
          }}
        >
          <Trash2 />
        </button>
      </div>
    );
  }
  function heart(i) {
    return (
      <button
        className={"heart " + (saved(i) ? "liked" : "")}
        aria-label={saved(i) ? "Remove from saved" : "Save item"}
        aria-pressed={!!saved(i)}
        onClick={() =>
          guard(() =>
            perform("save", { id: i._id, value: !saved(i) }, () =>
              toast(saved(i) ? "Removed from saved" : "Saved to wishlist"),
            ),
          )
        }
      >
        <Heart fill={saved(i) ? "currentColor" : "none"} />
      </button>
    );
  }
  return (
    <>
      <header>
        <div className="wrap row">
          <button
            className="brand"
            onClick={() => {
              reset();
              navigate("Explore");
            }}
          >
            <span className="logo">
              <ShoppingBag />
              <GraduationCap />
            </span>
            Campus<span>Cart</span>
          </button>
          <nav>
            {nav.map(([name, Icon]) => (
              <button
                className={page === name ? "active" : ""}
                key={name}
                onClick={() =>
                  name === "Explore"
                    ? (reset(), navigate(name))
                    : guard(() => navigate(name))
                }
              >
                <Icon />
                {name}
              </button>
            ))}
          </nav>
          <div className="row account">
            <button className="primary" onClick={() => guard(sell)}>
              <Plus /> Sell<span> item</span>
            </button>
            <button
              className={me ? "avatar" : "login"}
              aria-label={me ? "Account" : "Sign in"}
              onClick={() => {
                after.current = null;
                modal(me ? "Account" : "Sign in");
              }}
            >
              {me ? (
                me.name[0].toUpperCase()
              ) : (
                <>
                  <UserRound />
                  <span>Sign in</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {evaluation && (
          <div className="review">
            <b>Evaluation mode</b> Use test details only.{" "}
            {me
              ? "Create a listing to try messaging with a second account."
              : "Sign up with any email to post an item or try the wishlist."}
          </div>
        )}
        {explore && (
          <>
            <section className="hero">
              <div className="copy">
                <small>
                  <MapPin />
                  {campus}
                </small>
                <h1>
                  Buy & sell <em>on campus.</em>
                </h1>
                <p>Pre-loved essentials from students at your college.</p>
                {data.locked ? (
                  <button className="primary" onClick={() => modal("Sign in")}>
                    Sign in to browse <ArrowRight />
                  </button>
                ) : (
                  <form
                    className="search"
                    onSubmit={(e) => {
                      e.preventDefault();
                      document
                        .querySelector("#results")
                        .scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    <Search />
                    <input
                      type="search"
                      aria-label="Search items"
                      placeholder="Search books, cycles, calculators…"
                      value={query}
                      onChange={(e) => search(e.target.value)}
                    />
                    <button className="primary" aria-label="Search">
                      <ArrowRight />
                    </button>
                  </form>
                )}
              </div>
              <Art />
            </section>
            {!data.locked && (
              <div className="cats">
                {categories.map((c, j) => {
                  const Icon = icons[j];
                  return (
                    <button
                      key={c}
                      aria-pressed={cat === c}
                      onClick={() => choose(c)}
                    >
                      <Icon />
                      {c}
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}
        {!popup && error && <p role="alert">{error}</p>}
        {inbox ? (
          <Messages
            {...{ items, messages, uid, chat, talk, perform, busy, detail }}
          />
        ) : data.locked ? (
          <section className="empty">
            <GraduationCap />
            <h2>For {campus} students</h2>
            <p>Join with your college email and campus invite code.</p>
            <button className="primary" onClick={() => modal("Create account")}>
              Create account
            </button>
          </section>
        ) : (
          <>
            <div id="results" className="spread row">
              <h2>
                {explore
                  ? query || filtering
                    ? "Search results"
                    : cat === "All items"
                      ? "Fresh listings"
                      : cat
                  : mine
                    ? page
                    : "Saved items"}{" "}
                <span className="count">{visible.length}</span>
              </h2>
              <div className="row tools">
                {explore && (
                  <button
                    className={filtering ? "active" : ""}
                    onClick={() => modal("Filters")}
                  >
                    <SlidersHorizontal />
                    Filters{filtering ? " •" : ""}
                  </button>
                )}
                <label className="sort">
                  <ArrowUpDown />
                  <select
                    aria-label="Sort"
                    value={sort}
                    onChange={(e) => order(e.target.value)}
                  >
                    {[
                      "Newest first",
                      "Price: low to high",
                      "Price: high to low",
                    ].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
            {explore && (filtering || query || cat !== categories[0]) && (
              <div className="applied">
                <span>
                  {[
                    cat,
                    query.trim() && "“" + query.trim() + "”",
                    filter.condition,
                    filter.min && "From " + money(+filter.min),
                    filter.max && "Up to " + money(+filter.max),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
                <button onClick={reset}>
                  <X />
                  Clear all
                </button>
              </div>
            )}
            {mine && (
              <p>
                {visible.filter((i) => !i.sold).length} active ·{" "}
                {visible.filter((i) => i.sold).length} sold
              </p>
            )}
            {!visible.length && (
              <section className="empty">
                <ShoppingBag />
                <h2>
                  {mine
                    ? "Start selling"
                    : explore
                      ? "No matching items"
                      : "Your wishlist is empty"}
                </h2>
                <p>
                  {mine
                    ? "Give your unused things a second life."
                    : explore
                      ? "Try a different search or category."
                      : "Tap the heart on any listing to keep it here."}
                </p>
                <button
                  className="primary"
                  onClick={() =>
                    mine ? sell() : (reset(), navigate("Explore"))
                  }
                >
                  {mine
                    ? "Sell an item"
                    : explore
                      ? "Clear filters"
                      : "Explore listings"}
                </button>
              </section>
            )}
            <div className="grid">
              {visible.map((i) => (
                <article key={i._id}>
                  <button className="card" onClick={() => detail(i)}>
                    <div
                      className={
                        i._id.startsWith("sample")
                          ? "picture"
                          : "picture student"
                      }
                    >
                      <img src={i.photos[0]} alt={i.title} loading="lazy" />
                      <span className="badge">
                        {i.sold
                          ? "Sold"
                          : (i._id.startsWith("sample") ? "Sample · " : "") +
                            i.condition}
                      </span>
                    </div>
                    <div className="caption">
                      <strong>{money(i.price)}</strong>
                      <h3>{i.title}</h3>
                      <div className="row spread meta">
                        <span>
                          <MapPin />
                          {i.location}
                        </span>
                        <span>{age(i.created)}</span>
                      </div>
                    </div>
                  </button>
                  {!own(i) && heart(i)}
                  {mine && manage(i)}
                </article>
              ))}
            </div>
          </>
        )}
        <footer>Campus Cart · {campus}</footer>
      </main>
      {popup && (
        <Modal
          key={popup}
          title={popup}
          close={() => modal("")}
          large={popup === "Listing details"}
        >
          {["Sign in", "Create account"].includes(popup) && (
            <Auth
              {...{ data, modal, popup, busy }}
              submit={(b) =>
                perform(popup === "Sign in" ? "login" : "register", b, () => {
                  const fn = after.current;
                  modal("");
                  fn?.();
                })
              }
            />
          )}
          {popup === "Account" && me && (
            <div className="stack">
              <h3>{me.name}</h3>
              <p>{me.email}</p>
              <button
                onClick={() => perform("logout", {}, () => navigate("Explore"))}
              >
                <LogOut /> Sign out
              </button>
            </div>
          )}
          {popup === "Filters" && (
            <form
              className="stack"
              onSubmit={(e) => {
                e.preventDefault();
                const f = Object.fromEntries(new FormData(e.target));
                if (f.max && +f.max < +f.min)
                  return warn("Maximum must be at least the minimum.");
                apply(f);
                modal("");
              }}
            >
              <div className="row">
                {["min", "max"].map((k) => (
                  <label key={k}>
                    {k === "min" ? "Minimum" : "Maximum"} (₹)
                    <input
                      type="number"
                      min="0"
                      name={k}
                      defaultValue={filter[k]}
                    />
                  </label>
                ))}
              </div>
              <label>
                Condition
                <select name="condition" defaultValue={filter.condition}>
                  <option value="">Any condition</option>
                  {conditions.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <button className="primary">Apply filters</button>
              <button
                type="button"
                onClick={() => {
                  apply(initial);
                  modal("");
                }}
              >
                Reset filters
              </button>
            </form>
          )}
          {popup === "Listing details" && current && (
            <div className="detail">
              <div>
                <img
                  className="cover"
                  src={current.photos[photo] || current.photos[0]}
                  alt={current.title}
                />
                {current.photos.length > 1 && (
                  <div className="row thumbs">
                    {current.photos.map((url, n) => (
                      <button
                        key={n}
                        aria-label={"Photo " + (n + 1)}
                        aria-pressed={n === photo}
                        onClick={() => show(n)}
                      >
                        <img src={url} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="stack">
                <small>
                  {current.category} ·{" "}
                  {current.sold ? "Sold" : current.condition}
                </small>
                <h2>{current.title}</h2>
                <strong>{money(current.price)}</strong>
                <p className="description">{current.description}</p>
                <span className="row">
                  <MapPin />
                  {current.location}
                </span>
                <span className="row">
                  <UserRound />
                  {current.seller} · {age(current.created)}
                </span>
                {own(current) ? (
                  manage(current)
                ) : (
                  <div className="row">
                    <button
                      disabled={
                        current.sold || current._id.startsWith("sample")
                      }
                      className="primary"
                      onClick={() => guard(() => contact(current))}
                    >
                      <MessagesSquare />
                      Message seller
                    </button>
                    {heart(current)}
                  </div>
                )}
                {current._id.startsWith("sample") && (
                  <small>
                    Sample listing. Choose a student post to message its seller.
                  </small>
                )}
                <small>
                  Meet in a public place. Inspect the item before paying.
                </small>
              </div>
            </div>
          )}
          {["Sell an item", "Edit listing"].includes(popup) && (
            <Editor
              item={current}
              {...{ busy, warn }}
              submit={(b) =>
                perform(current ? "edit" : "create", b, () => {
                  navigate("My listings");
                  toast(current ? "Changes saved" : "Listing published");
                })
              }
            />
          )}
          {popup === "Delete listing?" && current && (
            <div className="stack">
              <p>
                This permanently deletes “{current.title}” and its
                conversations.
              </p>
              <button
                className="danger"
                onClick={() =>
                  perform("delete", { id: selected }, () => modal(""))
                }
              >
                Delete permanently
              </button>
            </div>
          )}
          {!current &&
            ["Listing details", "Delete listing?"].includes(popup) && (
              <p>Listing no longer available.</p>
            )}
          {error && <p role="alert">{error}</p>}
        </Modal>
      )}
      {notice && <div role="status">{notice}</div>}
    </>
  );
}
function Auth({ popup, data, busy, submit, modal }) {
  const signup = popup === "Create account",
    next = signup ? "Sign in" : "Create account";
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        submit(Object.fromEntries(new FormData(e.target)));
      }}
    >
      <p>
        {data.evaluation
          ? "Evaluation access • Use test details and a unique password. Test listings are shared with other reviewers."
          : data.campus}
      </p>
      {signup && (
        <label>
          Full name
          <input
            name="name"
            autoComplete="name"
            minLength={2}
            maxLength={48}
            required
          />
        </label>
      )}
      <label>
        {data.domain ? "College email" : "Email"}
        <input
          name="email"
          type="email"
          placeholder={"you@" + (data.domain || "college.edu")}
          autoComplete="email"
          required
        />
      </label>
      <label>
        Password
        <input
          type="password"
          name="password"
          placeholder="At least 8 characters"
          minLength={8}
          maxLength={128}
          autoComplete={signup ? "new-password" : "current-password"}
          required
        />
      </label>
      {signup && data.invite && (
        <label>
          Campus invite code
          <input name="code" required />
        </label>
      )}
      <button className="primary" disabled={busy}>
        {popup}
      </button>
      <button type="button" onClick={() => modal(next)}>
        {signup ? "Have an account?" : "New here?"} {next}
      </button>
    </form>
  );
}
async function compress(file) {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 12000000
  )
    throw Error("Choose JPEG, PNG or WebP files under 12 MB.");
  const img = await createImageBitmap(file),
    canvas = document.createElement("canvas");
  const ratio = Math.min(1, 1280 / Math.max(img.width, img.height));
  canvas.width = Math.max(1, Math.round(img.width * ratio));
  canvas.height = Math.max(1, Math.round(img.height * ratio));
  // Bound all four encoded photos together below the function request limit.
  try {
    for (const quality of [0.86, 0.76, 0.64, 0.52, 0.4]) {
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const url = canvas.toDataURL("image/jpeg", quality);
      if (url.startsWith("data:image/jpeg;") && url.length <= 980000)
        return url;
      canvas.width = Math.max(1, Math.floor(canvas.width * 0.88));
      canvas.height = Math.max(1, Math.floor(canvas.height * 0.88));
    }
    throw Error("Image is too large. Please choose a smaller photo.");
  } finally {
    img.close();
  }
}
function Editor({ item, submit, warn, busy }) {
  const [photos, change] = state(item?.photos || []),
    [loading, load] = state(false);
  async function upload(e) {
    const files = Array.from(e.target.files);
    e.target.value = "";
    if (files.length + photos.length > 4)
      return warn("Choose up to four photos.");
    load(true);
    warn("");
    try {
      const out = [];
      for (const f of files) out.push(await compress(f));
      change([...photos, ...out]);
    } catch (e) {
      warn(e.message);
    } finally {
      load(false);
    }
  }
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        if (!photos.length) return warn("Add a photo first.");
        const b = Object.fromEntries(new FormData(e.target));
        submit({ ...b, id: item?._id, price: Number(b.price), photos });
      }}
    >
      <div>
        Photos · {photos.length}/4{" "}
        <small>
          First photo is the cover. JPEG, PNG or WebP up to 12 MB each.
        </small>
      </div>
      <div className="row thumbs">
        {photos.map((src, n) => (
          <button
            type="button"
            key={n}
            disabled={loading}
            aria-label={"Remove photo " + (n + 1)}
            onClick={() => change(photos.filter((_, j) => j !== n))}
          >
            <img src={src} />
            <X />
          </button>
        ))}
        {photos.length < 4 && (
          <label className="upload">
            <Camera />
            {loading ? "Reading…" : "Add"}
            <input
              type="file"
              disabled={loading}
              accept="image/png,image/jpeg,image/webp"
              multiple
              onChange={upload}
            />
          </label>
        )}
      </div>
      <label>
        Title
        <input
          defaultValue={item?.title}
          name="title"
          required
          minLength={3}
          maxLength={80}
          placeholder="e.g. Scientific calculator"
        />
      </label>
      <div className="row">
        <label>
          Category
          <select name="category" defaultValue={item?.category}>
            {categories.slice(1).map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Condition
          <select name="condition" defaultValue={item?.condition}>
            {conditions.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="row">
        <label>
          Price (₹)
          <input
            type="number"
            name="price"
            min={1}
            max={1000000}
            defaultValue={item?.price}
            required
          />
        </label>
        <label>
          Pickup spot
          <input
            name="location"
            minLength={2}
            maxLength={60}
            defaultValue={item?.location}
            required
            placeholder="Main gate"
          />
        </label>
      </div>
      <label>
        Description
        <textarea
          name="description"
          rows={3}
          defaultValue={item?.description}
          minLength={5}
          maxLength={1500}
          required
          placeholder="Include any wear, accessories or missing parts."
        />
      </label>
      <button disabled={busy || loading} className="primary">
        <Check />
        {item ? "Save changes" : "Publish listing"}
      </button>
    </form>
  );
}
function Messages({ items, messages, uid, chat, talk, perform, busy, detail }) {
  const threads = new Map();
  for (const m of messages) {
    const i = items.find((i) => i._id === m.item);
    if (!i) continue;
    const buyer = m.members[0],
      key = m.item + buyer;
    threads.set(key, {
      key,
      id: m.item,
      buyer,
      title: i.title,
      photo: i.photos[0],
      last: m.text,
      name:
        i.owner === uid
          ? m.from === uid
            ? threads.get(key)?.name
            : m.name
          : i.seller,
      created: m.created,
    });
  }
  const i = items.find((i) => i._id === chat?.id),
    buyer = chat?.buyer || uid;
  const rows = messages.filter(
      (m) => m.item === i?._id && m.members[0] === buyer,
    ),
    end = useRef();
  useEffect(() => {
    if (end.current) end.current.scrollTop = end.current.scrollHeight;
  }, [rows.length, chat]);
  return (
    <>
      <h2>Messages</h2>
      <div className={"inbox " + (i ? "show" : "")}>
        <aside>
          {!threads.size && (
            <p>
              Open a listing and select “Message seller” to start a
              conversation.
            </p>
          )}
          {[...threads.values()]
            .sort((a, b) => b.created - a.created)
            .map((t) => (
              <button
                key={t.key}
                className={i?._id === t.id && buyer === t.buyer ? "active" : ""}
                onClick={() => talk(t)}
              >
                <img src={t.photo} />
                <div>
                  {t.name} · {t.title}
                  <small>{t.last}</small>
                </div>
              </button>
            ))}
        </aside>
        {i ? (
          <section key={i._id + buyer} className="thread">
            <div className="row">
              <button aria-label="Back" onClick={() => talk(null)}>
                <ArrowLeft />
              </button>
              <button onClick={() => detail(i)}>
                {chat.name || i.seller} · {i.title} · {money(i.price)}
              </button>
            </div>
            <div className="history" ref={end}>
              <small>
                {i._id.startsWith("sample")
                  ? "This sample conversation is read-only."
                  : "Arrange pickup in a public spot on campus."}
              </small>
              {rows.map((m) => (
                <p className={m.from === uid ? "sent" : ""} key={m._id}>
                  {m.text}
                  <small>{new Date(m.created).toLocaleString()}</small>
                </p>
              ))}
            </div>
            {!i._id.startsWith("sample") && (
              <form
                className="row"
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = e.target;
                  perform(
                    "message",
                    {
                      id: i._id,
                      buyer,
                      text: f.elements.namedItem("text").value,
                    },
                    () => f.reset(),
                  );
                }}
              >
                <input
                  name="text"
                  aria-label="Message"
                  placeholder="Write a message…"
                  required
                  maxLength={1000}
                />
                <button
                  className="primary"
                  aria-label="Send message"
                  disabled={busy}
                >
                  <Send />
                </button>
              </form>
            )}
          </section>
        ) : (
          <div className="empty">
            <MessagesSquare />
            <p>Select a conversation</p>
          </div>
        )}
      </div>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
