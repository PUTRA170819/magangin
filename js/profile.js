/* Profil */
(function () {
  if (!MI.auth.require()) return;
  MI.ui.init();
  var $ = function (id) { return document.getElementById(id); };
  var user = MI.auth.current();

  function fill() {
    user = MI.auth.current();
    $("pName").textContent = user.name;
    $("pEmail").textContent = MI.util.maskEmail(user.email);
    $("fName").value = user.name; $("fEmail").value = user.email; $("fPhone").value = user.phone || "";
    $("fSem").value = user.semester || ""; $("fUni").value = user.university || ""; $("fMajor").value = user.major || "";
    setTwofa(!!user.twofa);
  }

  function setTwofa(on) {
    $("twofa").setAttribute("aria-checked", on ? "true" : "false");
    $("twofaState").textContent = on ? "Aktif — akun kamu lebih aman" : "Nonaktif";
  }

  /* Tab */
  var tabs = { data: "tab-data", security: "tab-security", history: "tab-history" };
  function show(name) {
    Object.keys(tabs).forEach(function (k) { $(tabs[k]).classList.toggle("d-none", k !== name); });
    document.querySelectorAll("#pMenu button[data-tab]").forEach(function (b) { b.classList.toggle("is-active", b.dataset.tab === name); });
  }
  $("pMenu").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.tab === "logout") {
      MI.auth.logout(); MI.ui.toast("Kamu telah keluar.", "info");
      setTimeout(function () { window.location.href = "login.html"; }, 500);
      return;
    }
    show(b.dataset.tab); history.replaceState(null, "", "#" + b.dataset.tab);
  });
  var hash = location.hash.replace("#", "");
  if (tabs[hash]) show(hash);

  /* Simpan data diri */
  $("tab-data").addEventListener("submit", function (e) {
    e.preventDefault();
    $("eProf").textContent = "";
    if ($("fName").value.trim().length < 3 || !MI.util.isEmail($("fEmail").value.trim())) {
      $("eProf").textContent = "Isi nama (min. 3 karakter) dan email yang valid."; return;
    }
    var email = $("fEmail").value.trim().toLowerCase();
    var dup = MI.auth.users().some(function (u) { return u.id !== user.id && u.email.toLowerCase() === email; });
    if (dup) { $("eProf").textContent = "Email sudah dipakai akun lain."; return; }
    MI.auth.update({ name: $("fName").value.trim(), email: email, phone: $("fPhone").value.trim(), semester: $("fSem").value, university: $("fUni").value.trim(), major: $("fMajor").value.trim() });
    fill(); MI.ui.toast("Perubahan berhasil disimpan.", "success");
  });

  /* Ganti password */
  $("passForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var err = $("ePass"); err.textContent = "";
    var oldP = $("oldPass").value, n1 = $("newPass").value, n2 = $("newPass2").value;
    if (user.password && oldP !== user.password) { err.textContent = "Password lama salah."; return; }
    if (n1.length < 8) { err.textContent = "Password baru minimal 8 karakter."; return; }
    if (n1 !== n2) { err.textContent = "Konfirmasi password tidak sama."; return; }
    MI.auth.update({ password: n1 });
    $("passForm").reset(); MI.ui.toast("Password berhasil diperbarui.", "success");
  });

  /* 2FA */
  $("twofa").addEventListener("click", function () {
    var on = $("twofa").getAttribute("aria-checked") !== "true";
    MI.auth.update({ twofa: on }); setTwofa(on);
    MI.ui.toast(on ? "Verifikasi 2 langkah diaktifkan." : "Verifikasi 2 langkah dinonaktifkan.", "success");
  });

  fill();
})();
