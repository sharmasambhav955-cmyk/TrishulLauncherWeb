(function () {
  var C = window.TRISHUL_CONFIG;
  var API = "https://api.counterapi.dev/v1/" + C.counterNamespace + "/";

  function fmt(n) { return Number(n).toLocaleString("en-IN"); }

  function getCount(key) {
    return fetch(API + key + "/", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : { count: 0 }; })
      .then(function (d) { return d.count || 0; })
      .catch(function () { return null; });
  }

  function hit(key) {
    return fetch(API + key + "/up", { cache: "no-store", keepalive: true })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { return d ? d.count : null; })
      .catch(function () { return null; });
  }

  function show(attr, value) {
    document.querySelectorAll("[" + attr + "]").forEach(function (el) {
      el.textContent = value === null ? "Unavailable" : fmt(value);
    });
  }

  // Website views: counted once per browser session
  var viewsPromise;
  if (!sessionStorage.getItem("trishul_viewed")) {
    viewsPromise = hit(C.viewsKey).then(function (c) {
      if (c !== null) sessionStorage.setItem("trishul_viewed", "1");
      return c;
    });
  } else {
    viewsPromise = getCount(C.viewsKey);
  }

  if (document.querySelector("[data-views]")) {
    viewsPromise.then(function (c) { show("data-views", c); });
  }

  if (document.querySelector("[data-downloads]")) {
    getCount(C.downloadsKey).then(function (c) { show("data-downloads", c); });
  }

  // Windows download buttons: count the click, then the browser follows the link
  document.querySelectorAll("[data-download-windows]").forEach(function (btn) {
    btn.setAttribute("href", C.windowsDownloadUrl);
    btn.addEventListener("click", function () {
      hit(C.downloadsKey).then(function (c) {
        if (c !== null) show("data-downloads", c);
      });
    });
  });

  document.querySelectorAll("[data-version]").forEach(function (el) {
    el.textContent = C.version;
  });

  // Mobile menu
  var t = document.querySelector(".nav-toggle");
  var n = document.querySelector(".nav");
  if (t && n) {
    t.addEventListener("click", function () {
      var open = n.classList.toggle("open");
      t.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
})();
