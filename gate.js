// Blocco dei pulsanti «Leggi la guida» per chi non è registrato con email verificata.
// Regola ferrea di Gianluca: PC Facile è GRATUITO, ma le guide si leggono solo
// dopo la registrazione gratuita con email verificata (link di Firebase
// oppure codice OTP via email: il segno OTP sta su Firestore «utenti»/<uid>).
// Indice, ricerca e categorie restano visibili a tutti: è bloccato solo
// l'apertura delle guide.
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const blocco = document.getElementById("blocco-registrazione");
const bloccoExtra = document.getElementById("blocco-extra");

window.PCF_ABILITATO = false;

// La lettura è abilitata SOLO se: utente loggato E email verificata
// (verifica via link Firebase oppure verifica OTP registrata dal server).
async function utenteAbilitato(user, db) {
  if (!user) return false;
  if (user.emailVerified) return true;
  if (db) {
    try {
      const snap = await getDoc(doc(db, "utenti", user.uid));
      if (snap.exists() && snap.data().otpVerificato === true) return true;
    } catch (e) { /* Firestore non raggiungibile: resta solo la verifica via link */ }
  }
  return false;
}

function mostraBlocco(extra) {
  window.PCF_ABILITATO = false;
  if (blocco) blocco.style.display = "block";
  if (bloccoExtra) {
    bloccoExtra.textContent = extra || "";
    bloccoExtra.style.display = extra ? "block" : "none";
  }
}

function abilitaLettura() {
  window.PCF_ABILITATO = true;
  if (blocco) blocco.style.display = "none";
}

// Difesa in profondità: anche se guide.js non intercettasse il clic,
// qui blocchiamo comunque l'apertura delle guide ai non abilitati.
document.addEventListener("click", (ev) => {
  const a = ev.target && ev.target.closest ? ev.target.closest(".btn-leggi") : null;
  if (a && !window.PCF_ABILITATO) {
    ev.preventDefault();
    if (blocco) blocco.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}, true);

const cfg = window.FIREBASE_CONFIG || {};
if (!cfg.apiKey || cfg.apiKey === "DA_INSERIRE") {
  mostraBlocco("La registrazione è in fase di attivazione: riprova più tardi, oppure contattaci via email.");
} else {
  const app = getApps().length ? getApp() : initializeApp(cfg);
  const auth = getAuth(app);
  const db = getFirestore(app);
  // Finché Firebase non risponde, la lettura resta bloccata.
  mostraBlocco("");
  onAuthStateChanged(auth, async (user) => {
    if (await utenteAbilitato(user, db)) {
      abilitaLettura();
    } else if (user) {
      mostraBlocco("Hai già un account, ma la tua email non è ancora verificata: apri «Il mio account» e completa la verifica (link via email o codice OTP) per leggere le guide.");
    } else {
      mostraBlocco("");
    }
  });
}
