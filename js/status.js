/* Status Lamaran */
(function () {
  if (!MI.auth.require()) return;
  MI.ui.init();

  var all = MI.apps.mine();
  var filter = "Semua";
  var STATUSES = ["Semua", "Diproses", "Diterima", "Ditolak"];
  var COLORS = { Semua: "var(--navy)", Diproses: "var(--yellow)", Diterima: "var(--green)", Ditolak: "var(--red)" };
  var tabs = document.getElementById("tabs"), list = document.getElementById("sList");

  function count(s) { return s === "Semua" ? all.length : all.filter(function (a) { return a.status === s; }).length; }

  function render() {
    tabs.innerHTML = STATUSES.map(function (s) {
      return '<button type="button" role="tab" class="tab' + (s === filter ? " is-active" : "") + '" data-s="' + s + '">' + s + "<span>" + count(s) + "</span></button>";
    }).join("");

    var items = all.filter(function (a) { return filter === "Semua" || a.status === filter; });
    list.innerHTML = items.length ? items.map(function (a) {
      var j = MI.util.findJob(a.jobId) || { title: "Lowongan", company: "-" };
      return '<article class="s-card s-card--' + a.status + '"><img src="' + MI.util.img("avatar-uiux.png") + '" alt="">' +
        '<div class="s-card__info"><h3>' + MI.util.escape(j.title) + "</h3><p>" + MI.util.escape(j.company) + '</p><small><i data-lucide="calendar-days"></i>' + MI.util.timeAgo(a.createdAt) + "</small></div>" +
        '<div class="s-card__side"><span class="chip chip--' + a.status + '">' + a.status + '</span><button type="button" class="btn-detail" data-id="' + a.id + '">Lihat detail status</button></div></article>';
    }).join("") : '<p class="s-empty">Belum ada lamaran pada kategori ini.</p>';

    document.getElementById("sSum").innerHTML = STATUSES.map(function (s) {
      return '<div><strong style="color:' + COLORS[s] + '">' + count(s) + "</strong><span>" + s + "</span></div>";
    }).join("");
    MI.ui.icons();
  }

  tabs.addEventListener("click", function (e) {
    var b = e.target.closest(".tab");
    if (b) { filter = b.dataset.s; render(); }
  });

  list.addEventListener("click", function (e) {
    var b = e.target.closest(".btn-detail");
    if (!b) return;
    var a = all.filter(function (x) { return x.id === b.dataset.id; })[0];
    var j = MI.util.findJob(a.jobId);
    var msg = { Diproses: "Lamaranmu sedang ditinjau oleh perusahaan.", Diterima: "Selamat! Lamaranmu diterima. Perusahaan akan menghubungimu.", Ditolak: "Mohon maaf, lamaranmu belum dapat dilanjutkan." }[a.status];
    document.getElementById("dText").innerHTML = "<b>" + MI.util.escape(j.title) + "</b> di <b>" + MI.util.escape(j.company) + "</b><br>" + msg;
    var rows = [["Status", a.status], ["Dikirim", new Date(a.createdAt).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })], ["CV", a.cv], ["Portofolio", a.portfolio], ["Jadwal", a.schedule], ["Surat Rekomendasi", a.recommendation]];
    document.getElementById("dRows").innerHTML = rows.map(function (r) {
      return '<div class="mi-summary__row"><span>' + r[0] + "</span><span>" + MI.util.escape(r[1]) + "</span></div>";
    }).join("");
    MI.ui.modal("detailModal").show();
  });

  render();
})();
