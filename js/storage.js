/* =========================================================
   MagangIn — storage.js
   Simulasi backend: localStorage (user, sesi, lamaran, rekomendasi)
   ========================================================= */
window.MI = window.MI || {};

(function () {
  var PREFIX = "magangin:";

  MI.store = {
    get: function (key, fallback) {
      try {
        var raw = localStorage.getItem(PREFIX + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; }
      catch (e) { return false; }
    },
    remove: function (key) {
      try { localStorage.removeItem(PREFIX + key); } catch (e) { /* abaikan */ }
    }
  };

  /* ---------- Utilitas ---------- */
  MI.util = {
    maskEmail: function (email) {
      if (!email || email.indexOf("@") < 0) return email || "";
      var parts = email.split("@");
      return parts[0].slice(0, 5) + "*****@" + parts[1];
    },
    isEmail: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v || ""); },
    formatDate: function (iso) {
      var p = (iso || "").split("-");
      return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : iso;
    },
    param: function (name) { return new URLSearchParams(window.location.search).get(name); },
    findJob: function (id) {
      id = Number(id);
      return MI.jobs.filter(function (j) { return j.id === id; })[0] || null;
    },
    img: function (name) { return "../assets/img/" + name; },
    timeAgo: function (ts) {
      var diff = Math.max(0, Date.now() - ts);
      var day = 86400000;
      if (diff < 3600000) return "Dikirim baru saja";
      if (diff < day) return "Dikirim " + Math.floor(diff / 3600000) + " jam lalu";
      if (diff < 7 * day) return "Dikirim " + Math.floor(diff / day) + " hari lalu";
      return "Dikirim " + Math.floor(diff / (7 * day)) + " minggu lalu";
    },
    escape: function (s) {
      return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    }
  };

  /* ---------- Seed data demo ---------- */
  function seed() {
    if (MI.store.get("seeded_v1", false)) return;
    var day = 86400000;
    MI.store.set("users", [{
      id: "u1", name: "Ahmad Nasrul Jamil", email: "ahmad@gmail.com", password: "12345678",
      phone: "+6281234567890", semester: "4", university: "Universitas Pamulang",
      major: "Teknik Informatika", twofa: false
    }]);
    MI.store.set("applications", [
      { id: "a1", userId: "u1", jobId: 3, status: "Diproses", createdAt: Date.now() - 7 * day, recommendation: "Tidak", cv: "CV Ahmad Nasrul Jamil.pdf", portfolio: "Portofolio Ahmad Nasrul Jamil.pdf", schedule: "Sudah disinkronkan" },
      { id: "a2", userId: "u1", jobId: 2, status: "Diterima", createdAt: Date.now() - 5 * day, recommendation: "Tidak", cv: "CV Ahmad Nasrul Jamil.pdf", portfolio: "Portofolio Ahmad Nasrul Jamil.pdf", schedule: "Sudah disinkronkan" },
      { id: "a3", userId: "u1", jobId: 1, status: "Ditolak", createdAt: Date.now() - 2 * day, recommendation: "Tidak", cv: "CV Ahmad Nasrul Jamil.pdf", portfolio: "Portofolio Ahmad Nasrul Jamil.pdf", schedule: "Sudah disinkronkan" }
    ]);
    MI.store.set("recommendations", []);
    MI.store.set("seeded_v1", true);
  }
  seed();

  /* ---------- Auth ---------- */
  MI.auth = {
    users: function () { return MI.store.get("users", []); },
    current: function () {
      var id = MI.store.get("session", null);
      if (!id) return null;
      return this.users().filter(function (u) { return u.id === id; })[0] || null;
    },
    isLoggedIn: function () { return !!this.current(); },
    login: function (email, password) {
      email = (email || "").trim().toLowerCase();
      var user = this.users().filter(function (u) {
        return u.email.toLowerCase() === email && u.password === password;
      })[0];
      if (!user) return null;
      MI.store.set("session", user.id);
      return user;
    },
    register: function (name, email, password) {
      var users = this.users();
      email = email.trim().toLowerCase();
      if (users.some(function (u) { return u.email.toLowerCase() === email; })) {
        return { error: "Email sudah terdaftar" };
      }
      var user = {
        id: "u" + Date.now(), name: name.trim(), email: email, password: password,
        phone: "", semester: "", university: "", major: "", twofa: false
      };
      users.push(user);
      MI.store.set("users", users);
      MI.store.set("session", user.id);
      return { user: user };
    },
    loginWithAccount: function (account) {
      var users = this.users();
      var user = users.filter(function (u) { return u.email.toLowerCase() === account.email.toLowerCase(); })[0];
      if (!user) {
        user = {
          id: "u" + Date.now(), name: account.name, email: account.email, password: "",
          phone: "", semester: "", university: "", major: "", twofa: false
        };
        users.push(user);
        MI.store.set("users", users);
      }
      MI.store.set("session", user.id);
      return user;
    },
    update: function (patch) {
      var cur = this.current();
      if (!cur) return null;
      var users = this.users().map(function (u) { return u.id === cur.id ? Object.assign({}, u, patch) : u; });
      MI.store.set("users", users);
      return this.current();
    },
    logout: function () { MI.store.remove("session"); },
    /* Halaman yang butuh login: arahkan ke login bila belum */
    require: function () {
      if (!this.isLoggedIn()) {
        var next = window.location.pathname.split("/").pop() + window.location.search;
        window.location.replace("login.html?next=" + encodeURIComponent(next));
        return false;
      }
      return true;
    }
  };

  /* ---------- Lamaran & rekomendasi ---------- */
  MI.apps = {
    mine: function () {
      var u = MI.auth.current();
      if (!u) return [];
      return MI.store.get("applications", []).filter(function (a) { return a.userId === u.id; })
        .sort(function (a, b) { return a.createdAt - b.createdAt; });
    },
    add: function (app) {
      var all = MI.store.get("applications", []);
      all.push(app);
      MI.store.set("applications", all);
    },
    hasApplied: function (jobId) {
      return this.mine().some(function (a) { return a.jobId === Number(jobId) && a.status === "Diproses"; });
    }
  };

  MI.recs = {
    add: function (req) {
      var all = MI.store.get("recommendations", []);
      all.push(req);
      MI.store.set("recommendations", all);
    },
    has: function (jobId) {
      var u = MI.auth.current();
      if (!u) return false;
      return MI.store.get("recommendations", []).some(function (r) { return r.userId === u.id && r.jobId === Number(jobId); });
    }
  };
})();
