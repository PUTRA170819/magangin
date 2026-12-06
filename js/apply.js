/* Formulir Lamaran: upload, jadwal, rekomendasi, konfirmasi */
(function () {
  if (!MI.auth.require()) return;
  MI.ui.init();

  var job = MI.util.findJob(MI.util.param("id"));
  if (!job) { window.location.replace("jobs.html"); return; }
  document.getElementById("backLink").href = "job-detail.html?id=" + job.id;
  document.getElementById("chipAvatar").src = MI.util.img(job.avatar);
  document.getElementById("chipText").textContent = job.title + " — " + job.company;

  var $ = function (id) { return document.getElementById(id); };
  var user = MI.auth.current();
  $("aName").value = user.name || "";
  $("aEmail").value = user.email || "";
  $("aPhone").value = user.phone || "";
  $("aSem").value = user.semester || "";

  var files = { cv: null, pf: null, sched: null };
  var MAX = 5 * 1024 * 1024;

  /* ---------- Upload dokumen (klik + drag & drop) ---------- */
  function bindDrop(boxId, inputId, key, errId) {
    var box = $(boxId), input = $(inputId);
    function accept(file) {
      if (!file) return;
      var ok = /\.(pdf|docx)$/i.test(file.name);
      if (!ok) { MI.ui.toast("Format file harus PDF atau DOCX", "error"); return; }
      if (file.size > MAX) { MI.ui.toast("Ukuran file maksimal 5MB", "error"); return; }
      files[key] = file.name;
      box.classList.add("has-file");
      box.querySelector(".drop__t").textContent = file.name;
      box.querySelector(".drop__s").textContent = "Klik untuk mengganti file";
      if (errId) $(errId).textContent = "";
    }
    box.addEventListener("click", function () { input.click(); });
    box.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.click(); } });
    input.addEventListener("click", function (e) { e.stopPropagation(); });
    input.addEventListener("change", function () { accept(input.files[0]); });
    ["dragenter", "dragover"].forEach(function (ev) { box.addEventListener(ev, function (e) { e.preventDefault(); box.classList.add("is-over"); }); });
    ["dragleave", "drop"].forEach(function (ev) { box.addEventListener(ev, function (e) { e.preventDefault(); box.classList.remove("is-over"); }); });
    box.addEventListener("drop", function (e) { accept(e.dataTransfer.files[0]); });
  }
  bindDrop("dropCv", "fileCv", "cv", "eCv");
  bindDrop("dropPf", "filePf", "pf");

  /* ---------- Jadwal kuliah ---------- */
  var schedType = "", rows = 0;
  var DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
  var TIMES = ["08:00-10:00", "10:00-12:00", "13:00-15:00", "15:00-17:00", "17:00-19:00"];

  function addRow() {
    rows++;
    var div = document.createElement("div");
    div.className = "manual__row";
    div.innerHTML = '<select class="manual__day" aria-label="Hari">' + DAYS.map(function (d) { return "<option>" + d + "</option>"; }).join("") + "</select>" +
      '<select class="manual__time" aria-label="Jam">' + TIMES.map(function (t) { return "<option>" + t + "</option>"; }).join("") + "</select>" +
      '<input class="manual__name" type="text" placeholder="Nama mata kuliah" aria-label="Nama mata kuliah">' +
      (rows > 1 ? '<button type="button" class="manual__del" aria-label="Hapus baris"><i data-lucide="x"></i></button>' : "");
    $("manualRows").appendChild(div);
    var del = div.querySelector(".manual__del");
    if (del) del.addEventListener("click", function () { div.remove(); });
    MI.ui.icons(div);
  }

  document.querySelectorAll("input[name=sched]").forEach(function (r) {
    r.addEventListener("change", function () {
      schedType = r.value;
      $("gcOk").classList.toggle("d-none", schedType !== "google");
      $("manualBox").classList.toggle("d-none", schedType !== "manual");
      if (schedType === "manual" && !rows) addRow();
      if (schedType === "upload" && !files.sched) $("fileSched").click();
      if (schedType === "google") MI.ui.toast("Google Calendar terhubung (simulasi).", "success");
      $("eSched").textContent = "";
    });
  });
  $("btnAddRow").addEventListener("click", addRow);
  $("btnSchedUpload").addEventListener("click", function () { $("fileSched").click(); });
  $("fileSched").addEventListener("change", function () {
    var f = this.files[0];
    if (!f) return;
    if (!/\.(jpe?g|png)$/i.test(f.name)) { MI.ui.toast("Format harus JPG atau PNG", "error"); this.value = ""; return; }
    if (f.size > MAX) { MI.ui.toast("Ukuran file maksimal 5MB", "error"); this.value = ""; return; }
    files.sched = f.name;
    var opt = document.querySelector('[data-opt="upload"]');
    opt.classList.add("is-file");
    opt.querySelector("small").textContent = f.name;
    document.querySelector("input[name=sched][value=upload]").checked = true;
    schedType = "upload";
    $("manualBox").classList.add("d-none"); $("gcOk").classList.add("d-none");
    $("eSched").textContent = "";
  });

  /* ---------- Rekomendasi dosen ---------- */
  var recChoice = MI.recs.has(job.id) ? "Ya" : "";
  if (recChoice) document.querySelector("input[name=rec][value=Ya]").checked = true;
  document.querySelectorAll("input[name=rec]").forEach(function (r) {
    r.addEventListener("change", function () {
      recChoice = r.value; $("eRec").textContent = "";
      if (r.value === "Ya" && !MI.recs.has(job.id)) {
        MI.rec.open(job, null, function () {
          if (!MI.recs.has(job.id)) { r.checked = false; recChoice = ""; }
        });
      }
    });
  });

  /* ---------- Submit -> konfirmasi ---------- */
  function scheduleLabel() {
    if (schedType === "manual") {
      var filled = Array.prototype.filter.call($("manualRows").querySelectorAll(".manual__name"), function (i) { return i.value.trim(); });
      return filled.length ? "Input manual (" + filled.length + " mata kuliah)" : "";
    }
    return schedType ? "Sudah disinkronkan" : "";
  }

  $("applyForm").addEventListener("submit", function (e) {
    e.preventDefault();
    ["eData", "eCv", "eSched", "eRec"].forEach(function (id) { $(id).textContent = ""; });
    var ok = true;
    if (!$("aName").value.trim() || !MI.util.isEmail($("aEmail").value.trim()) || !$("aPhone").value.trim() || !$("aSem").value) {
      $("eData").textContent = "Lengkapi nama, email yang valid, nomor telepon, dan semester."; ok = false;
    }
    if (!files.cv) { $("eCv").textContent = "CV wajib diunggah."; ok = false; }
    if (!schedType) { $("eSched").textContent = "Pilih salah satu cara sinkronisasi jadwal."; ok = false; }
    else if (schedType === "manual" && !scheduleLabel()) { $("eSched").textContent = "Isi minimal satu nama mata kuliah."; ok = false; }
    if (!recChoice) { $("eRec").textContent = "Pilih salah satu opsi surat rekomendasi."; ok = false; }
    if (!ok) { MI.ui.toast("Mohon lengkapi formulir terlebih dahulu.", "error"); return; }

    $("confText").innerHTML = "Apakah kamu yakin ingin mengirimkan lamaran untuk posisi <br><b>" + MI.util.escape(job.title).replace("Designer", "Desaigner") + "</b> di <b>" + MI.util.escape(job.company) + "</b>";
    var recLabel = recChoice === "Ya" ? "Ya" : "Tidak";
    var rowsData = [["CV", files.cv], ["Portofolio", files.pf || "-"], ["Jadwal", scheduleLabel()], ["Surat Rekomendasi", recLabel]];
    $("confRows").innerHTML = rowsData.map(function (r) {
      return '<div class="mi-summary__row"><span>' + r[0] + "</span><span>" + MI.util.escape(r[1]) + "</span></div>";
    }).join("");
    MI.ui.modal("confirmModal").show();
  });

  $("btnConfirm").addEventListener("click", function () {
    MI.auth.update({ name: $("aName").value.trim(), phone: $("aPhone").value.trim(), semester: $("aSem").value });
    MI.apps.add({
      id: "a" + Date.now(), userId: user.id, jobId: job.id, status: "Diproses", createdAt: Date.now(),
      recommendation: recChoice, cv: files.cv, portfolio: files.pf || "-", schedule: scheduleLabel()
    });
    MI.ui.modal("confirmModal").hide();
    $("st2").classList.remove("is-active"); $("st2").classList.add("is-done"); $("st2").innerHTML = '<i data-lucide="circle-check-big"></i>';
    $("line2").classList.add("is-done"); $("st3").classList.add("is-active");
    MI.ui.icons();
    MI.ui.toast("Lamaran berhasil dikirim!", "success");
    setTimeout(function () { window.location.href = "status.html"; }, 1100);
  });
})();
