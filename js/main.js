/* =========================================================
   GT Racing Manager – Startbildschirm
   ========================================================= */
(function () {
  "use strict";

  const SAVE_KEY = "gtrm.save";

  const buttons = Array.from(document.querySelectorAll(".menu__btn"));
  const continueBtn = document.getElementById("btn-continue");
  const continueSub = document.getElementById("continue-sub");
  const toast = document.getElementById("toast");

  /* ---------- Spielstand prüfen ---------- */
  function readSave() {
    try {
      return JSON.parse(localStorage.getItem(SAVE_KEY));
    } catch (e) {
      return null;
    }
  }

  const save = readSave();
  if (save && save.teamName) {
    continueSub.textContent = `${save.teamName} · Saison ${save.season || 1}`;
  } else {
    continueBtn.disabled = true;
  }

  /* ---------- Menüaktionen ---------- */
  let toastTimer;
  function showToast(text) {
    toast.textContent = text;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2400);
  }

  // Die eigentlichen Spielseiten (Garage, Rennen, …) kommen als eigene Seiten dazu.
  const ACTIONS = {
    new: () => showToast("Neues Spiel – kommt bald."),
    continue: () => showToast("Spielstand laden – kommt bald."),
    settings: () => showToast("Einstellungen – kommen bald."),
  };

  buttons.forEach((btn) =>
    btn.addEventListener("click", () => {
      const action = ACTIONS[btn.dataset.action];
      if (action) action();
    })
  );

  /* ---------- Tastatursteuerung ---------- */
  const enabled = () => buttons.filter((b) => !b.disabled);

  document.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const list = enabled();
    const i = list.indexOf(document.activeElement);
    const step = e.key === "ArrowDown" ? 1 : -1;
    const next = i === -1 ? 0 : (i + step + list.length) % list.length;
    list[next].focus();
  });

  // Erster Menüpunkt vorausgewählt, damit Enter sofort funktioniert.
  window.addEventListener("load", () => enabled()[0].focus({ preventScroll: true }));
})();
