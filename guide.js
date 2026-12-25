// PC Facile Bisesi Gianluca — logica del portale guide.
// Il catalogo sta in catalogo-guide.js (window.CATALOGO_GUIDE), file dati
// separato e rigenerabile con genera-catalogo.py: qui c'è solo la logica.
(function () {
  "use strict";

  var CATEGORIE = [
    { nome: "Windows e PC", icona: "🖥️" },
    { nome: "Internet e Wi-Fi", icona: "📶" },
    { nome: "Email", icona: "✉️" },
    { nome: "Smartphone", icona: "📱" },
    { nome: "Sicurezza e truffe", icona: "🛡️" },
    { nome: "Social e WhatsApp", icona: "💬" },
    { nome: "Servizi online e documenti", icona: "🌐" },
    { nome: "Altro", icona: "📚" }
  ];

  // Guide fondamentali messe in evidenza in home (slug del sito principale).
  // Se una guida non è (ancora) nel catalogo viene saltata senza errori:
  // il catalogo viene rigenerato ogni giorno e questa lista resta valida.
  var PIU_UTILI = [
    "autenticazione-due-fattori-proteggere-account",
    "password-sicure-senza-post-it",
    "truffe-email-finti-messaggi-facebook",
    "finto-tecnico-chiama-computer-negozio",
    "email-piena-bloccata-liberarla",
    "backup-automatico-telefono-cloud-sicurezza",
    "liberare-spazio-telefono",
    "pc-lento-negozio-pulire-velocizzare"
  ];

  var guide = (window.CATALOGO_GUIDE || []).slice();
  var perCategoria = {};
  CATEGORIE.forEach(function (c) { perCategoria[c.nome] = []; });
  guide.forEach(function (g) {
    if (!perCategoria[g.c]) perCategoria[g.c] = [];
    perCategoria[g.c].push(g);
  });

  function iconaDi(nome) {
    for (var i = 0; i < CATEGORIE.length; i++) {
      if (CATEGORIE[i].nome === nome) return CATEGORIE[i].icona;
    }
    return "📚";
  }

  function slugDaUrl(u) {
    var nome = (u || "").split("/").pop() || "";
    return nome.replace(/\.html$/, "");
  }

  function schedaGuida(g, evidenza) {
    var a = document.createElement("a");
    a.className = "scheda-guida btn-leggi" + (evidenza ? " scheda-evidenza" : "");
    a.href = g.u;
    a.target = "_blank";
    a.rel = "noopener";
    var icona = document.createElement("span");
    icona.className = "scheda-icona";
    icona.textContent = iconaDi(g.c);
    var corpo = document.createElement("span");
    corpo.className = "scheda-corpo";
    var titolo = document.createElement("span");
    titolo.className = "scheda-titolo";
    titolo.textContent = g.t;
    var cat = document.createElement("span");
    cat.className = "scheda-categoria";
    cat.textContent = g.c;
    corpo.appendChild(titolo);
    corpo.appendChild(cat);
    var btn = document.createElement("span");
    btn.className = "pulsante btn-leggi-testo";
    btn.textContent = "Leggi la guida";
    a.appendChild(icona);
    a.appendChild(corpo);
    a.appendChild(btn);
    return a;
  }

  // --- Sezione «Guide più utili» ---
  var boxUtili = document.getElementById("elenco-piu-utili");
  if (boxUtili) {
    var perSlug = {};
    guide.forEach(function (g) { perSlug[slugDaUrl(g.u)] = g; });
    var trovate = 0;
    PIU_UTILI.forEach(function (slug) {
      if (perSlug[slug]) {
        boxUtili.appendChild(schedaGuida(perSlug[slug], true));
        trovate++;
      }
    });
    // Se mancano guide fondamentali, completa con le prime del catalogo.
    for (var i = 0; trovate < 8 && i < guide.length; i++) {
      if (PIU_UTILI.indexOf(slugDaUrl(guide[i].u)) === -1) {
        boxUtili.appendChild(schedaGuida(guide[i], true));
        trovate++;
      }
    }
    var sezUtili = document.getElementById("sezione-piu-utili");
    if (sezUtili && trovate === 0) sezUtili.style.display = "none";
  }

  // --- Riquadri categoria con conteggio ---
  var boxCategorie = document.getElementById("elenco-categorie");
  if (boxCategorie) {
    CATEGORIE.forEach(function (c) {
      var n = (perCategoria[c.nome] || []).length;
      if (!n) return;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "riquadro-categoria";
      b.innerHTML = "";
      var ic = document.createElement("span");
      ic.className = "cat-icona";
      ic.textContent = c.icona;
      var nm = document.createElement("span");
      nm.className = "cat-nome";
      nm.textContent = c.nome;
      var ct = document.createElement("span");
      ct.className = "cat-conteggio";
      ct.textContent = n + (n === 1 ? " guida" : " guide");
      b.appendChild(ic);
      b.appendChild(nm);
      b.appendChild(ct);
      b.addEventListener("click", function () {
        var sez = document.getElementById("cat-" + c.nome.replace(/[^a-z0-9]+/gi, "-").toLowerCase());
        if (sez) sez.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      boxCategorie.appendChild(b);
    });
  }

  // --- Elenco completo per categoria ---
  var boxCatalogo = document.getElementById("catalogo");
  if (boxCatalogo) {
    CATEGORIE.forEach(function (c) {
      var elenco = perCategoria[c.nome] || [];
      if (!elenco.length) return;
      var sez = document.createElement("section");
      sez.className = "sezione-categoria";
      sez.id = "cat-" + c.nome.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
      var h = document.createElement("h2");
      h.textContent = c.icona + " " + c.nome;
      sez.appendChild(h);
      var griglia = document.createElement("div");
      griglia.className = "griglia-guide";
      elenco.forEach(function (g) { griglia.appendChild(schedaGuida(g, false)); });
      sez.appendChild(griglia);
      boxCatalogo.appendChild(sez);
    });
  }

  // --- Ricerca ---
  var input = document.getElementById("cerca-guide");
  var boxRisultati = document.getElementById("risultati-ricerca");
  var elencoRisultati = document.getElementById("elenco-risultati");
  var conteggio = document.getElementById("conteggio-risultati");
  var totaleEl = document.getElementById("totale-guide");
  if (totaleEl) totaleEl.textContent = String(guide.length);

  function normalizza(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  function cerca() {
    if (!input || !boxRisultati) return;
    var q = normalizza(input.value).trim();
    if (!q) {
      boxRisultati.style.display = "none";
      if (boxCatalogo) boxCatalogo.style.display = "block";
      return;
    }
    var parole = q.split(/\s+/);
    var trovate = guide.filter(function (g) {
      var testo = normalizza(g.t + " " + g.c);
      return parole.every(function (p) { return testo.indexOf(p) !== -1; });
    });
    if (elencoRisultati) {
      elencoRisultati.innerHTML = "";
      trovate.forEach(function (g) { elencoRisultati.appendChild(schedaGuida(g, false)); });
    }
    if (conteggio) {
      conteggio.textContent = trovate.length === 0
        ? "Nessuna guida trovata: prova con altre parole, per esempio «email», «password» o «telefono»."
        : "Ho trovato " + trovate.length + (trovate.length === 1 ? " guida" : " guide") + " per te:";
    }
    boxRisultati.style.display = "block";
    if (boxCatalogo) boxCatalogo.style.display = "none";
  }

  if (input) {
    input.addEventListener("input", cerca);
    input.addEventListener("search", cerca);
  }

  // --- Guardia sui pulsanti «Leggi la guida» ---
  // La lettura è attiva solo per registrati con email verificata (gate.js
  // imposta window.PCF_ABILITATO). Qui intercettiamo comunque il clic.
  document.addEventListener("click", function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest(".btn-leggi") : null;
    if (a && !window.PCF_ABILITATO) {
      ev.preventDefault();
      var blocco = document.getElementById("blocco-registrazione");
      if (blocco) blocco.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });
})();
