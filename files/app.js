(() => {
  const confettiScript = document.createElement('script');
  confettiScript.src = new URL('./confetti.js', document.currentScript.src).href;
  document.head.append(confettiScript);
  const D = document,
    R = D.documentElement;
  try {
    R.dataset.theme = localStorage.deckTheme || "light";
  } catch (e) {
    R.dataset.theme = "light";
  }

  window.typeText = (el, str, sp = 10) => {
    if (!el) return;
    const t = (el._t = Symbol());
    let i = 0;
    el.textContent = "";
    el.classList.add("typing");
    (function f() {
      if (el._t !== t) return;
      el.textContent = str.slice(0, ++i);
      if (i < str.length) setTimeout(f, sp);
      else el.classList.remove("typing");
    })();
  };

  const deck = D.querySelector(".deck");
  const isHome = D.body.classList.contains("home");
  const prefix = isHome ? "./files/" : "./";
  const homeHref = isHome ? "./index.html" : "../index.html";
  const pathName = location.pathname.split("/").pop() || "index.html";

  if (deck && !isHome) {
    const bar = D.createElement("header");
    bar.className = "topbar";
    const links = [
      ["index.html", "Cover", homeHref],
      ["part1.html", "01 Encoding", prefix + "part1.html"],
      ["part2.html", "02 Fetch & ALU", prefix + "part2.html"],
      ["part3.html", "03 Call Stack", prefix + "part3.html"],
      ["part4.html", "04 Y86 Trace", prefix + "part4.html"],
    ];
    bar.innerHTML =
      '<a class="brand" href="' +
      homeHref +
      '"><span class="brand-mark">Y86</span><span>CPU Execution <small>· GDC Bahawalnagar</small></span></a>' +
      '<nav class="part-tabs">' +
      links
        .map(
          ([file, label, href]) =>
            '<a href="' +
            href +
            '"' +
            (pathName === file ? ' class="cur"' : "") +
            ">" +
            label +
            "</a>",
        )
        .join("") +
      "</nav>" +
      '<div class="top-right"><span class="slide-count" id="scount">Cover</span><button class="btn sm" id="theme"></button></div>';
    deck.prepend(bar);
  }

  const tb = D.getElementById("theme");
  const lab = () => {
    if (tb)
      tb.textContent = R.dataset.theme === "dark" ? "Light mode" : "Dark mode";
  };
  lab();
  if (tb) {
    tb.onclick = () => {
      R.dataset.theme = R.dataset.theme === "dark" ? "light" : "dark";
      try {
        localStorage.deckTheme = R.dataset.theme;
      } catch (e) {}
      lab();
    };
  }

  const delays = (el, base) =>
    el
      .querySelectorAll(".fx")
      .forEach((n, i) => n.style.setProperty("--d", base + i * 0.03 + "s"));

  const pgs = [...D.querySelectorAll(".pg")];

  /* self-check: shows a diagnostic bar if style.css or parts.js is missing */
  addEventListener("load", () => {
    const miss = [];
    if (!getComputedStyle(R).getPropertyValue("--accent").trim())
      miss.push("style.css");
    if (pgs.length > 1 && !window.__parts) miss.push("parts.js");
    if (miss.length) {
      const b = D.createElement("div");
      b.style.cssText =
        "position:fixed;top:0;left:0;right:0;z-index:99;background:#b00020;color:#fff;padding:10px;font:600 14px sans-serif;text-align:center";
      b.textContent =
        "Missing or wrong file: " +
        miss.join(", ") +
        ". Keep every file in one folder, then refresh.";
      D.body.append(b);
    }
  });

  /* Cover interactive inline toggle */
  const heroToggle = D.getElementById("hero-toggle");
  if (heroToggle) {
    const pill = D.getElementById("hero-pill");
    heroToggle.onclick = () => {
      const on = heroToggle.classList.toggle("on");
      if (pill) {
        pill.innerHTML = on
          ? "<i></i>PC: 0x00c · RUNNING"
          : "<i></i>PC: 0x000 · READY";
      }
    };
  }

  if (pgs.length <= 1) {
    const p = pgs[0] || D.body;
    p.classList.add("act");
    delays(p, 0.06);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => p.classList.add("in")),
    );
    return;
  }

  const B = D.body.dataset,
    n = pgs.length;
  let i = 0,
    busy = 0;
  const nav = D.createElement("div");
  nav.className = "nav";
  nav.innerHTML =
    '<button class="btn sm" id="bk"></button><div class="dots">' +
    pgs.map((_, j) => '<i data-s="' + j + '"></i>').join("") +
    '</div><button class="btn sm pri" id="nx"></button>';
  (deck || D.body).append(nav);

  const bk = D.getElementById("bk"),
    nx = D.getElementById("nx"),
    sc = D.getElementById("scount");

  const upd = () => {
    nav
      .querySelectorAll(".dots i")
      .forEach((d, j) => d.classList.toggle("on", j === i));
    nx.textContent = i === n - 1 ? "Next: " + B.name + " →" : "Next →";
    bk.textContent = i === 0 ? "← Cover" : "← Back";
    if (sc)
      sc.textContent =
        String(i + 1).padStart(2, "0") + " / " + String(n).padStart(2, "0");
  };

  const show = (p) => {
    p.classList.add("act");
    delays(p, 0.04);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => p.classList.add("in")),
    );
  };

  const go = (k) => {
    if (k < 0) {
      location.href = homeHref;
      return;
    }
    if (k >= n) {
      location.href = B.next;
      return;
    }
    if (busy || k === i) return;
    busy = 1;
    const o = pgs[i];
    o.classList.remove("in");
    setTimeout(() => {
      o.classList.remove("act");
      i = k;
      show(pgs[i]);
      upd();
      busy = 0;
    }, 220);
  };

  bk.onclick = () => go(i - 1);
  nx.onclick = () => go(i + 1);
  nav.querySelectorAll(".dots i").forEach((d) => {
    d.onclick = () => go(+d.dataset.s);
  });

  addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT") return;
    if (e.key === "ArrowRight") go(i + 1);
    if (e.key === "ArrowLeft") go(i - 1);
  });

  show(pgs[0]);
  upd();
})();
