/* Detail Lowongan */
(function () {
  MI.ui.init();
  var job = MI.util.findJob(MI.util.param("id"));
  var root = document.getElementById("jobRoot");
  var ICONS = { "Fleksibel": "clock", "Part Time": "building-2", "Weekend": "calendar-days", "Full Time": "briefcase" };

  if (!job) {
    root.innerHTML = '<div class="container-mi" style="padding:80px 0;text-align:center"><h2>Lowongan tidak ditemukan</h2><a class="mi-btn" style="margin-top:20px" href="jobs.html">Kembali ke Daftar Lowongan</a></div>';
    return;
  }
  document.title = "MagangIn — " + job.title;
  var li = function (arr) { return arr.map(function (t) { return "<li>" + MI.util.escape(t) + "</li>"; }).join(""); };

  root.innerHTML =
    '<section class="d-hero"><div class="container-mi">' +
    '<a class="back-link" href="jobs.html"><i data-lucide="arrow-left"></i>Kembali</a>' +
    '<div class="d-hero__row"><img src="' + MI.util.img(job.avatar) + '" alt=""><div><h1>' + MI.util.escape(job.title) + "</h1><p>" + MI.util.escape(job.company) + "</p></div></div></div></section>" +
    '<div class="d-info"><div><small>Fleksibilitas</small><span class="pill pill--' + job.flex.replace(" ", "") + '"><i data-lucide="' + ICONS[job.flex] + '"></i>' + job.flex + "</span></div>" +
    '<div><small>Lokasi</small><div class="d-info__v"><i data-lucide="map-pin"></i>' + MI.util.escape(job.location.split(" – ")[0]) + "</div></div>" +
    '<div><small>Deadline</small><div class="d-info__v"><i data-lucide="calendar-days"></i>Deadline: ' + MI.util.formatDate(job.deadline) + "</div></div></div>" +
    '<div class="d-body"><div class="d-main"><h2>Tentang Posisi Ini</h2><p class="lead">' + MI.util.escape(job.about) + "</p>" +
    '<div class="d-sec d-sec--res"><h3><i data-lucide="check-check"></i>Tanggung Jawab</h3><ul>' + li(job.responsibilities) + "</ul></div>" +
    '<div class="d-sec d-sec--req"><h3><i data-lucide="users"></i>Persyaratan</h3><ul>' + li(job.requirements) + "</ul></div>" +
    '<div class="d-sec d-sec--ben"><h3><i data-lucide="gift"></i>Keuntungan</h3><ul>' + li(job.benefits) + "</ul></div></div>" +
    '<aside class="d-side"><h3>Tertarik dengan posisi ini ?</h3>' +
    '<button type="button" class="mi-btn" id="btnApply">Lamar Sekarang</button>' +
    '<button type="button" class="mi-btn mi-btn--rec" id="btnRec">Kirim ke Dosen untuk Rekomendasi</button>' +
    "<p>Tips: Dapatkan rekomendasi dari dosen pembimbing untuk meningkatkan peluang kamu diterima.</p></aside></div>";
  MI.ui.icons();

  function needLogin() {
    MI.ui.toast("Silakan masuk terlebih dahulu.", "info");
    setTimeout(function () { window.location.href = "login.html?next=" + encodeURIComponent("job-detail.html?id=" + job.id); }, 700);
  }
  document.getElementById("btnApply").addEventListener("click", function () {
    if (!MI.auth.isLoggedIn()) return needLogin();
    window.location.href = "apply.html?id=" + job.id;
  });
  document.getElementById("btnRec").addEventListener("click", function () {
    if (!MI.auth.isLoggedIn()) return needLogin();
    MI.rec.open(job);
  });
})();
