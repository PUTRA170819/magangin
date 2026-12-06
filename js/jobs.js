/* Daftar Lowongan: pencarian, filter, urutkan, pagination */
(function () {
  var PER_PAGE = 6;
  var ICONS = { "Fleksibel": "clock", "Part Time": "building-2", "Weekend": "calendar-days", "Full Time": "briefcase" };
  var state = { q: "", flex: "", mode: "", sort: "", major: "Teknik Informatika", page: 1 };

  var grid = document.getElementById("jobsGrid");
  var pager = document.getElementById("pager");
  var countEl = document.getElementById("jobsCount");
  var select = document.getElementById("majorSelect");

  select.innerHTML = MI.majors.map(function (m) {
    return '<option value="' + m + '"' + (m === state.major ? " selected" : "") + ">" + m + "</option>";
  }).join("");

  function filtered() {
    var q = state.q.trim().toLowerCase();
    var list = MI.jobs.filter(function (j) {
      if (q && (j.title + " " + j.company).toLowerCase().indexOf(q) < 0) return false;
      if (state.flex && j.flex !== state.flex) return false;
      if (state.mode && j.mode !== state.mode) return false;
      if (state.major && j.majors.indexOf(state.major) < 0) return false;
      return true;
    });
    if (state.sort) {
      list = list.slice().sort(function (a, b) {
        return state.sort === "asc" ? a.deadline.localeCompare(b.deadline) : b.deadline.localeCompare(a.deadline);
      });
    }
    return list;
  }

  function card(j) {
    return '<article class="job"><div class="job__head"><img src="' + MI.util.img(j.avatar) + '" alt="">' +
      "<div><h3>" + MI.util.escape(j.title) + "</h3><small>" + MI.util.escape(j.company) + "</small></div></div>" +
      '<span class="pill pill--' + j.flex.replace(" ", "") + '"><i data-lucide="' + ICONS[j.flex] + '"></i>' + j.flex + "</span>" +
      '<div class="job__row"><i data-lucide="map-pin"></i>' + MI.util.escape(j.location) + "</div>" +
      '<div class="job__row"><i data-lucide="calendar-days"></i>Deadline: ' + MI.util.formatDate(j.deadline) + "</div>" +
      '<a class="mi-btn mi-btn--outline" href="job-detail.html?id=' + j.id + '">Lihat Detail</a></article>';
  }

  function render() {
    var list = filtered();
    var pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    if (state.page > pages) state.page = pages;
    var slice = list.slice((state.page - 1) * PER_PAGE, state.page * PER_PAGE);

    var isFiltered = state.q || state.flex || state.mode;
    countEl.textContent = isFiltered || state.major !== "Teknik Informatika"
      ? "Menampilkan " + list.length + " lowongan"
      : "Menampilakan semua lowongan";

    grid.innerHTML = slice.length ? slice.map(card).join("") : '<p class="jobs-empty">Tidak ada lowongan yang cocok dengan filter.</p>';

    var html = '<button type="button" data-p="prev" aria-label="Sebelumnya"' + (state.page === 1 ? " disabled" : "") + '><i data-lucide="chevron-left"></i></button>';
    for (var i = 1; i <= pages; i++) html += '<button type="button" data-p="' + i + '" class="' + (i === state.page ? "is-active" : "") + '">' + i + "</button>";
    html += '<button type="button" data-p="next" aria-label="Berikutnya"' + (state.page === pages ? " disabled" : "") + '><i data-lucide="chevron-right"></i></button>';
    pager.innerHTML = list.length ? html : "";
    MI.ui.icons();
  }

  pager.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b || b.disabled) return;
    var p = b.dataset.p;
    state.page = p === "prev" ? state.page - 1 : p === "next" ? state.page + 1 : Number(p);
    render();
    window.scrollTo({ top: 300, behavior: "smooth" });
  });

  document.getElementById("searchInput").addEventListener("input", function (e) { state.q = e.target.value; state.page = 1; render(); });
  select.addEventListener("change", function () { state.major = select.value; state.page = 1; render(); });

  /* Radio: klik lagi untuk batal pilih */
  document.querySelectorAll(".filter input[type=radio]").forEach(function (r) {
    r.addEventListener("click", function () {
      var name = r.name;
      if (r.dataset.was === "1") { r.checked = false; r.dataset.was = ""; state[name] = ""; }
      else {
        document.querySelectorAll('.filter input[name="' + name + '"]').forEach(function (o) { o.dataset.was = ""; });
        r.dataset.was = "1"; state[name] = r.value;
      }
      state.page = 1; render();
    });
  });

  MI.ui.init();
  render();
})();
