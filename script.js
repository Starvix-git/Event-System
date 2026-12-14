(function () {
  var ROUTES = ["home", "events", "about", "partners", "contact"];
  var filter = "all";

  function formatEventDate(value) {
    if (!value) return "";
    var date = new Date(value + "T00:00:00");
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function createEventCard(show, isHome) {
    var card = document.createElement("article");
    card.className = "event";
    card.setAttribute("data-type", show.eventType);

    var photos = Array.isArray(show.photoPaths) && show.photoPaths.length
      ? show.photoPaths
      : show.photoPath ? [show.photoPath] : [];
    var validPhotos = photos.filter(function (path) { return path.indexOf("/uploads/") === 0; });
    if (validPhotos.length) {
      var photoFrame = document.createElement("div");
      photoFrame.className = "ph event-photo";
      if (isHome || validPhotos.length === 1) {
        var photo = document.createElement("img");
        photo.className = "event-image";
        photo.src = validPhotos[0];
        photo.alt = show.title;
        photoFrame.appendChild(photo);
      } else {
        photoFrame.classList.add("event-gallery");
        validPhotos.forEach(function (path, index) {
          var photo = document.createElement("img");
          photo.className = "event-image";
          photo.src = path;
          photo.alt = show.title + " photo " + (index + 1);
          photo.loading = "lazy";
          photoFrame.appendChild(photo);
        });
      }
      card.appendChild(photoFrame);
    }

    var tag = document.createElement("span");
    tag.className = "eyebrow tag";
    tag.textContent = show.eventType;

    var title = document.createElement("h3");
    title.textContent = show.title;

    var meta = document.createElement("div");
    meta.className = "meta";
    var date = document.createElement("span");
    var startDate = formatEventDate(show.eventDate);
    var endDate = formatEventDate(show.endDate);
    date.textContent = endDate && endDate !== startDate ? startDate + " - " + endDate : startDate;
    var city = document.createElement("span");
    city.textContent = show.city;
    if (show.venue) {
      var venue = document.createElement("span");
      venue.textContent = show.venue;
      meta.append(date, venue, city);
    } else {
      meta.append(date, city);
    }

    var foot = document.createElement("div");
    foot.className = "foot";
    var link = document.createElement("a");
    link.href = isHome ? "#events" : "#contact";
    link.textContent = isHome ? "See the show" : "Get tickets";

    if (isHome) {
      foot.appendChild(link);
    } else {
      var price = document.createElement("span");
      price.className = "price";
      price.textContent = "UGX " + Number(show.priceUGX).toLocaleString("en-US");
      foot.appendChild(price);
      var flyers = Array.isArray(show.flyerPaths) && show.flyerPaths.length
        ? show.flyerPaths
        : show.flyerPath ? [show.flyerPath] : [];
      flyers.filter(function (path) { return path.indexOf("/uploads/") === 0; })
        .forEach(function (path, index) {
        var flyer = document.createElement("a");
        flyer.href = path;
        flyer.target = "_blank";
        flyer.rel = "noopener";
        flyer.textContent = flyers.length === 1 ? "View flyer" : "Flyer " + (index + 1);
        foot.appendChild(flyer);
      });
      foot.appendChild(link);
    }

    card.append(tag, title, meta, foot);
    return card;
  }

  function setGridMessage(grid, message) {
    grid.replaceChildren();
    var note = document.createElement("p");
    note.className = "small";
    note.setAttribute("role", "status");
    note.textContent = message;
    grid.appendChild(note);
  }

  function renderEvents() {
    var cards = document.querySelectorAll("#all-events .event");
    var visible = 0;
    cards.forEach(function (card) {
      var match = filter === "all" || card.getAttribute("data-type") === filter;
      card.hidden = !match;
      if (match) visible += 1;
    });
    var count = document.getElementById("events-count");
    if (count) {
      count.textContent = visible + (visible === 1 ? " show" : " shows") + " to look forward to";
    }
  }

  function loadEvents() {
    var homeGrid = document.getElementById("home-events");
    var allGrid = document.getElementById("all-events");
    fetch("/api/events")
      .then(function (response) {
        if (!response.ok) throw new Error("The event service returned " + response.status + ".");
        return response.json();
      })
      .then(function (events) {
        homeGrid.replaceChildren();
        allGrid.replaceChildren();
        if (!events.length) {
          setGridMessage(homeGrid, "No shows have been added yet.");
          setGridMessage(allGrid, "No shows have been added yet.");
        } else {
          events.slice(0, 3).forEach(function (show) {
            homeGrid.appendChild(createEventCard(show, true));
          });
          events.forEach(function (show) {
            allGrid.appendChild(createEventCard(show, false));
          });
        }
        renderEvents();
      })
      .catch(function (error) {
        console.error("Could not load shows from the database.", error);
        setGridMessage(homeGrid, "Could not load shows. Check that the local event service is running.");
        setGridMessage(allGrid, "Could not load shows. Check that the local event service is running.");
        var count = document.getElementById("events-count");
        if (count) count.textContent = "Shows are unavailable.";
      });
  }

  var chips = document.querySelectorAll(".chip");
  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      filter = c.getAttribute("data-filter");
      chips.forEach(function (x) { x.setAttribute("aria-pressed", x === c ? "true" : "false"); });
      renderEvents();
    });
  });
  loadEvents();

  // Navigation scrolls between sections rather than replacing page content.
  var smooth = !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function setCurrent(name) {
    document.querySelectorAll("[data-route]").forEach(function (a) {
      if (a.getAttribute("data-route") === name) {
        a.setAttribute("aria-current", "page");
      } else {
        a.removeAttribute("aria-current");
      }
    });
  }

  function closeMenu() {
    var nav = document.getElementById("nav");
    var button = document.getElementById("menu-btn");
    if (!nav || !button) return;
    nav.classList.remove("open");
    button.setAttribute("aria-expanded", "false");
  }

  function goTo(name) {
    var el = document.getElementById(name);
    if (!el || ROUTES.indexOf(name) === -1) return;
    closeMenu();
    if (name === "home") {
      window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
    } else {
      el.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
    }
    setCurrent(name);
  }

  function onScroll() {
    var current = "home";
    ROUTES.forEach(function (n) {
      var el = document.getElementById(n);
      if (el && el.getBoundingClientRect().top <= 120) current = n;
    });
    setCurrent(current);
  }

  function route() {
    var name = (location.hash || "").replace("#", "");
    if (ROUTES.indexOf(name) !== -1 && name !== "home") goTo(name); else onScroll();
    startStory();
  }
  window.addEventListener("hashchange", route);
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented) return;
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var name = a.getAttribute("href").slice(1);
    if (ROUTES.indexOf(name) === -1) return;
    e.preventDefault();
    goTo(name);
    try { history.replaceState(null, "", "#" + name); } catch (err) {}
  });

  // Keep the mobile menu's expanded state in sync with its visibility.
  var menuBtn = document.getElementById("menu-btn");
  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      var nav = document.getElementById("nav");
      if (!nav) return;
      var open = nav.classList.toggle("open");
      this.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // Pause the rotating story when requested or when reduced motion is enabled.
  var slides = document.querySelectorAll("#story .slide");
  var barsContainer = document.getElementById("story-bars");
  if (barsContainer) {
    slides.forEach(function (slide, n) {
      var bar = document.createElement("span");
      if (n === 0) bar.classList.add("on");
      barsContainer.appendChild(bar);
    });
  }
  var bars = document.querySelectorAll("#story-bars span");
  var idx = 0, timer = null, paused = false;

  function show(i) {
    if (!slides.length) return;
    idx = (i + slides.length) % slides.length;
    slides.forEach(function (s, n) { s.classList.toggle("on", n === idx); });
    if (bars.length) {
      bars.forEach(function (b, n) { b.classList.toggle("on", n === idx); });
    }
    var storyCount = document.getElementById("story-count");
    if (storyCount) {
      var current = idx + 1;
      var total = slides.length;
      storyCount.textContent = (current < 10 ? "0" : "") + current + " / " +
        (total < 10 ? "0" : "") + total;
    }
  }
  function stopStory() { if (timer) { clearInterval(timer); timer = null; } }
  function startStory() {
    if (!slides.length) return;
    stopStory();
    if (paused || !smooth) return;
    timer = setInterval(function () { show(idx + 1); }, 5000);
  }

  var storyNext = document.getElementById("story-next");
  var storyPrev = document.getElementById("story-prev");
  if (storyNext) {
    storyNext.addEventListener("click", function () { show(idx + 1); startStory(); });
  }
  if (storyPrev) {
    storyPrev.addEventListener("click", function () { show(idx - 1); startStory(); });
  }
  var pauseBtn = document.getElementById("story-pause");
  if (pauseBtn) {
    pauseBtn.addEventListener("click", function () {
      paused = !paused;
      pauseBtn.textContent = paused ? "Play" : "Pause";
      pauseBtn.setAttribute("aria-pressed", paused ? "true" : "false");
      if (paused) stopStory(); else startStory();
    });
  }

  // Forms validate locally and show preview messages; they do not send data.
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

  var signupForm = document.getElementById("signup-form");
  if (signupForm) {
    signupForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = document.getElementById("signup-email").value.trim();
      var note = document.getElementById("signup-note");
      if (!validEmail(v)) {
        note.textContent = "Enter a valid email address, like you@example.com.";
        return;
      }
      note.textContent = "You're on the list. This is a preview, so nothing was sent.";
      this.reset();
    });
  }

  var contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var n = document.getElementById("c-name").value.trim();
      var m = document.getElementById("c-email").value.trim();
      var t = document.getElementById("c-msg").value.trim();
      var out = document.getElementById("contact-msg");
      if (!n || !t) {
        out.textContent = "Add your name and a message so we know who to reply to.";
        return;
      }
      if (!validEmail(m)) {
        out.textContent = "Enter a valid email address, like you@example.com.";
        return;
      }
      out.textContent = "Thanks, " + n + ". This is a preview, so the message was not sent.";
      this.reset();
    });
  }

  document.querySelectorAll(".copy").forEach(function (b) {
    b.addEventListener("click", function () {
      var txt = b.getAttribute("data-copy") || "";
      var done = function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1500); };
      try {
        if (!navigator.clipboard || !navigator.clipboard.writeText) {
          throw new Error("Clipboard unavailable");
        }
        navigator.clipboard.writeText(txt).then(done, function () { b.textContent = "Select text"; });
      } catch (err) {
        b.textContent = "Select text";
      }
    });
  });

  route();
})();
