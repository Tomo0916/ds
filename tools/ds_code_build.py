"""Build the Python (Jupyter) code collection on code/ from one list of snippets.

    python3 tools/ds_code_build.py

* Runs every snippet in order (like Jupyter cells) on data/kitchencar_past_365days.csv,
  so a snippet that breaks stops the build.
* Saves each chart as code/img/<id>.png and each printed output as text.
* Writes code/snippets.json: the code with "#@key" comment markers (the page puts the
  comment in the reader's language: code/i18n/<lang>.json → "c").

The CSV on the site comes from the game's model (sim/kitchencar/model.js, pastRows()).
"""
import contextlib, io, json, os, re, sys

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "code")
CSV = os.path.join(ROOT, "data", "kitchencar_past_365days.csv")
SAMPLE = os.environ.get("KC_SAMPLE", "/tmp/kitchencar_DS2026_sample.csv")   # a play log, only for building the example output
URL = "https://tomo0916.github.io/ds/data/kitchencar_past_365days.csv"

# (theme, id, code). "#@key" = a comment line in the reader's language. Plot labels stay in English
# so that charts work in any Jupyter without a Japanese font.
SNIPPETS = [
("setup", "s0", '''import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

#@load
URL = "%s"
df = pd.read_csv(URL)

#@profit
df["profit"] = df["revenue"] - df["food_cost"] - df["rent"] / 3

#@days
days = df.groupby("day").agg(
    month=("month", "first"), weekday=("weekday", "first"),
    location=("location", "first"), weather=("weather", "first"),
    temp=("temp", "first"), forecast_weather=("forecast_weather", "first"),
    forecast_temp=("forecast_temp", "first"), forecast_pop=("forecast_pop", "first"),
    event=("event", "first"), revenue=("revenue", "sum"), profit=("profit", "sum"),
).reset_index()
days["weekend"] = days["weekday"].isin(["Sat", "Sun"])
days["event_here"] = days["event"].fillna("").str.split("@").str[-1] == days["location"]

print(df.shape, days.shape)
print(days.head())''' % URL),

("know", "a1", '''#@describe
print(days[["temp", "revenue", "profit"]].describe().round(1))'''),

("know", "a2", '''#@crosstab
table = pd.crosstab(days["location"], days["weather"])
print(table)

table.plot(kind="bar", figsize=(7, 4))
plt.title("Number of days: location x weather")
plt.ylabel("days")
plt.xticks(rotation=0)
plt.show()'''),

("place", "b1", '''#@groupmean
avg = days.groupby("location")["profit"].agg(["mean", "count"])
print(avg.round(0))

plt.figure(figsize=(6, 4))
bars = plt.bar(avg.index, avg["mean"], color=["#3c8cfc", "#e8a317", "#2fae5a"])
#@labels
for b, n in zip(bars, avg["count"]):
    plt.text(b.get_x() + b.get_width() / 2, b.get_height(), f"{n} days", ha="center", va="bottom")
plt.title("Average profit per day by location")
plt.ylabel("yen")
plt.show()'''),

("place", "b2", '''#@pivot
order = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
pv = days.pivot_table(index="location", columns="weekday", values="profit", aggfunc="mean")[order]

plt.figure(figsize=(9, 3.5))
plt.imshow(pv, cmap="RdYlGn", aspect="auto")
plt.colorbar(label="yen")
plt.xticks(range(7), order)
plt.yticks(range(len(pv.index)), pv.index)
#@annot
for i in range(len(pv.index)):
    for j in range(7):
        plt.text(j, i, f"{pv.iloc[i, j]:,.0f}", ha="center", va="center", fontsize=9)
plt.title("Average profit: location x weekday")
plt.show()'''),

("place", "b3", '''pv = days.pivot_table(index="location", columns="weekend", values="profit", aggfunc="mean")
pv.columns = ["weekday", "weekend"]
print(pv.round(0))

pv.plot(kind="bar", figsize=(7, 4), color=["#217346", "#c8691c"])
#@zero
plt.axhline(0, color="black", linewidth=1)
plt.title("Average profit: weekday vs weekend")
plt.ylabel("yen")
plt.xticks(rotation=0)
plt.show()'''),

("weather", "c1", '''#@itemweather
pv = df.pivot_table(index="item", columns="weather", values="sold", aggfunc="mean")[["sun", "cloud", "rain"]]
print(pv.round(1))

pv.plot(kind="bar", figsize=(7, 4), color=["#f2b134", "#9aa5b1", "#3c8cfc"])
plt.title("Average number sold by weather")
plt.ylabel("sold")
plt.xticks(rotation=0)
plt.show()'''),

("weather", "c2", '''items = ["curry", "lemonade", "crepe"]
fig, axes = plt.subplots(1, 3, figsize=(13, 4), sharey=True)
for ax, item in zip(axes, items):
    d = df[df["item"] == item]
    ax.scatter(d["temp"], d["sold"], alpha=0.4)
    #@fit
    a, b = np.polyfit(d["temp"], d["sold"], 1)
    x = np.linspace(d["temp"].min(), d["temp"].max(), 50)
    ax.plot(x, a * x + b, color="red")
    r = d["temp"].corr(d["sold"])
    ax.set_title(f"{item}: r = {r:.2f}, y = {a:.2f}x + {b:.1f}")
    ax.set_xlabel("temp")
axes[0].set_ylabel("sold")
plt.show()'''),

("weather", "c3", '''#@bins
df["temp_band"] = pd.cut(df["temp"], bins=[-5, 5, 10, 15, 20, 25, 35])
pv = df.pivot_table(index="temp_band", columns="item", values="sold", aggfunc="mean", observed=True)
print(pv.round(1))

pv.plot(marker="o", figsize=(8, 4))
plt.title("Average sold by temperature band")
plt.xlabel("temp")
plt.ylabel("sold")
plt.show()'''),

("price", "d1", '''d = df[df["item"] == "lemonade"]
plt.figure(figsize=(7, 4.5))
#@color
for loc, color in [("office", "#3c8cfc"), ("campus", "#e8a317"), ("park", "#2fae5a")]:
    x = d[d["location"] == loc]
    plt.scatter(x["price"] + np.random.uniform(-6, 6, len(x)), x["sold"], alpha=0.5, label=loc, color=color)
plt.legend()
plt.title("Lemonade: price and number sold")
plt.xlabel("price (yen)")
plt.ylabel("sold")
plt.show()'''),

("price", "d2", '''d = df[(df["item"] == "curry") & (df["location"] == "campus")]
g = d.groupby("price")[["sold", "revenue"]].mean()
print(g.round(0))

fig, ax1 = plt.subplots(figsize=(7, 4))
ax1.bar(g.index, g["sold"], width=30, color="#9ad0a8", label="sold")
ax1.set_xlabel("price (yen)")
ax1.set_ylabel("sold")
#@twin
ax2 = ax1.twinx()
ax2.plot(g.index, g["revenue"], color="#c8691c", marker="o", label="revenue")
ax2.set_ylabel("revenue (yen)")
plt.title("Curry at campus: price, sold and revenue")
plt.show()'''),

("time", "e1", '''#@rolling
days["ma7"] = days["profit"].rolling(7).mean()

plt.figure(figsize=(12, 4))
plt.plot(days["day"], days["profit"], color="#bbbbbb", label="profit per day")
plt.plot(days["day"], days["ma7"], color="#217346", linewidth=2, label="7-day average")
plt.axhline(0, color="black", linewidth=1)
plt.legend()
plt.title("Profit over the year")
plt.xlabel("day")
plt.ylabel("yen")
plt.show()'''),

("time", "e2", '''m = days.groupby("month").agg(profit=("profit", "sum"), temp=("temp", "mean"))
print(m.round(1))

fig, ax1 = plt.subplots(figsize=(9, 4))
ax1.bar(m.index, m["profit"], color="#9ad0a8")
ax1.set_xlabel("month")
ax1.set_ylabel("total profit (yen)")
ax2 = ax1.twinx()
ax2.plot(m.index, m["temp"], color="#c8691c", marker="o")
ax2.set_ylabel("average temp")
plt.title("Monthly profit and temperature")
plt.xticks(range(1, 13))
plt.show()'''),

("spread", "f1", '''plt.figure(figsize=(8, 4))
plt.hist(days["profit"], bins=30, color="#9ad0a8", edgecolor="white")
#@meanmedian
plt.axvline(days["profit"].mean(), color="red", label="mean")
plt.axvline(days["profit"].median(), color="blue", linestyle="--", label="median")
plt.legend()
plt.title("Distribution of profit per day")
plt.xlabel("yen")
plt.ylabel("days")
plt.show()'''),

("spread", "f2", '''#@box
groups = [days[days["location"] == loc]["profit"] for loc in ["office", "campus", "park"]]

plt.figure(figsize=(7, 4.5))
plt.boxplot(groups)
plt.xticks([1, 2, 3], ["office", "campus", "park"])
plt.axhline(0, color="gray", linewidth=1)
plt.title("Profit per day: spread by location")
plt.ylabel("yen")
plt.show()'''),

("event", "g1", '''pv = days.pivot_table(index="location", columns="event_here", values="profit", aggfunc=["mean", "count"])
print(pv.round(0))

means = days.pivot_table(index="location", columns="event_here", values="profit", aggfunc="mean")
means.columns = ["no event", "event here"]
means.plot(kind="bar", figsize=(7, 4), color=["#9aa5b1", "#e04a8c"])
plt.title("Average profit: with and without an event")
plt.ylabel("yen")
plt.xticks(rotation=0)
plt.show()'''),

("soldout", "h1", '''#@rate
rate = df.pivot_table(index="location", columns="item", values="sold_out", aggfunc="mean") * 100
print(rate.round(1))

rate.plot(kind="bar", figsize=(7, 4))
plt.title("Sold-out rate (%)")
plt.ylabel("%")
plt.xticks(rotation=0)
plt.show()'''),

("soldout", "h2", '''d = df[df["item"] == "curry"]
plt.figure(figsize=(6, 6))
plt.scatter(d["prepared"], d["sold"], c=d["sold_out"], cmap="coolwarm", alpha=0.6)
#@diag
plt.plot([0, 200], [0, 200], color="gray", linestyle="--")
plt.xlim(0, d["prepared"].max() + 5)
plt.ylim(0, d["prepared"].max() + 5)
plt.title("Curry: prepared vs sold (red = sold out)")
plt.xlabel("prepared")
plt.ylabel("sold")
plt.show()'''),

("forecast", "i1", '''#@calib
cal = days.assign(rain=(days["weather"] == "rain") * 100).groupby("forecast_pop")["rain"].agg(["mean", "count"])
print(cal.round(0))

plt.figure(figsize=(6, 6))
plt.plot([0, 100], [0, 100], color="gray", linestyle="--", label="perfect forecast")
plt.scatter(cal.index, cal["mean"], s=cal["count"] * 3, color="#3c8cfc", label="real share of rainy days")
plt.legend()
plt.title("Chance of rain in the forecast vs real rain")
plt.xlabel("forecast_pop (%)")
plt.ylabel("rainy days (%)")
plt.show()'''),

("forecast", "i2", '''#@confusion
ct = pd.crosstab(days["forecast_weather"], days["weather"])[["sun", "cloud", "rain"]].loc[["sun", "cloud", "rain"]]
print(ct)

plt.figure(figsize=(5, 4.5))
plt.imshow(ct, cmap="Blues")
plt.xticks(range(3), ct.columns)
plt.yticks(range(3), ct.index)
for i in range(3):
    for j in range(3):
        plt.text(j, i, ct.iloc[i, j], ha="center", va="center")
plt.xlabel("real weather")
plt.ylabel("forecast")
plt.title("Forecast vs real weather (days)")
plt.show()'''),

("corr", "j1", '''cols = ["temp", "forecast_temp", "forecast_pop", "weekend", "event_here", "revenue", "profit"]
#@corr
c = days[cols].astype(float).corr()
print(c.round(2))

plt.figure(figsize=(7, 6))
plt.imshow(c, cmap="RdBu_r", vmin=-1, vmax=1)
plt.colorbar()
plt.xticks(range(len(cols)), cols, rotation=45, ha="right")
plt.yticks(range(len(cols)), cols)
for i in range(len(cols)):
    for j in range(len(cols)):
        plt.text(j, i, f"{c.iloc[i, j]:.2f}", ha="center", va="center", fontsize=8)
plt.title("Correlation")
plt.show()'''),

("mine", "k1", '''#@myfile
mine = pd.read_csv("kitchencar_DS2026_yourname.csv")
mine["profit"] = mine["revenue"] - mine["food_cost"] - mine["rent"] / 3
my_days = mine.groupby(["day", "location"])["profit"].sum().reset_index()

#@compare
compare = pd.DataFrame({
    "past data": days.groupby("location")["profit"].mean(),
    "my game": my_days.groupby("location")["profit"].mean(),
})
print(compare.round(0))

compare.plot(kind="bar", figsize=(7, 4), color=["#9aa5b1", "#217346"])
plt.title("Average profit per day: past data vs my game")
plt.ylabel("yen")
plt.xticks(rotation=0)
plt.show()'''),
]

THEMES = ["setup", "know", "place", "weather", "price", "time", "spread", "event", "soldout", "forecast", "corr", "mine"]


def run_all():
    import numpy as np
    import pandas as pd
    os.makedirs(os.path.join(OUT, "img"), exist_ok=True)
    np.random.seed(0)
    g = {}
    out = []
    shot = {"id": None, "n": 0}
    sizes = {}

    def show(*a, **k):
        shot["n"] += 1
        # small, fast-loading WebP (about 20-40 KB each); the page also lazy-loads them
        buf = io.BytesIO()
        plt.savefig(buf, format="png", dpi=90, bbox_inches="tight")
        plt.close("all")
        from PIL import Image
        im = Image.open(buf).convert("RGB")
        if im.width > 1000:
            im = im.resize((1000, round(im.height * 1000 / im.width)), Image.LANCZOS)
        im.save(os.path.join(OUT, "img", f"{shot['id']}.webp"), "WEBP", quality=80, method=6)
        sizes[shot["id"]] = [im.width, im.height]

    plt.show = show
    for theme, sid, code in SNIPPETS:
        src = re.sub(r"^(\s*)#@\w+\n", "", code, flags=re.M)
        src = src.replace(URL, CSV).replace("kitchencar_DS2026_yourname.csv", SAMPLE)
        shot["id"], shot["n"] = sid, 0
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            exec(compile(src, sid, "exec"), g)
        text = buf.getvalue().rstrip()
        if len(text) > 1800:
            text = text[:1800] + "\n…"
        out.append({"theme": theme, "id": sid, "code": code, "out": text, "img": f"img/{sid}.webp" if shot["n"] else None, "size": sizes.get(sid)})
        print("ok", sid, "img" if shot["n"] else "", file=sys.stderr)
    keys = sorted({k for s in out for k in re.findall(r"#@(\w+)", s["code"])})
    json.dump({"url": URL, "themes": THEMES, "snippets": out, "commentKeys": keys}, open(os.path.join(OUT, "snippets.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("comment keys:", keys, file=sys.stderr)


if __name__ == "__main__":
    run_all()
