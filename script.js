const menuToggle = document.querySelector(".menu-toggle");
const chapterMenu = document.querySelector("#chapter-menu");
const closeMenuButton = document.querySelector(".full-nav-close");
const lightsButton = document.querySelector(".sound-toggle");
const heroVideo = document.querySelector(".hero-video");
const videoStatus = document.querySelector(".video-status");
const ticketForm = document.querySelector("#ticket-form");
const checkoutConfirmation = document.querySelector("#checkout-confirmation");
const confirmationSummary = document.querySelector(".confirmation-summary");
const confirmationReset = document.querySelector(".confirmation-reset");

menuToggle.addEventListener("click", () => {
  chapterMenu.showModal();
  menuToggle.setAttribute("aria-expanded", "true");
  menuToggle.querySelector(".menu-toggle-label").textContent = "FECHAR CAPÍTULOS";
});

closeMenuButton.addEventListener("click", () => chapterMenu.close());

chapterMenu.addEventListener("close", () => {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.querySelector(".menu-toggle-label").textContent = "ABRIR CAPÍTULOS";
});

chapterMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => chapterMenu.close());
});

lightsButton.addEventListener("click", () => {
  const lightsOn = lightsButton.getAttribute("aria-pressed") !== "true";
  lightsButton.setAttribute("aria-pressed", String(lightsOn));
  document.body.classList.toggle("lights-on", lightsOn);
  lightsButton.querySelector(".sound-label").textContent = lightsOn
    ? "APAGAR AS CHAMAS"
    : "ACENDER AS CHAMAS";
});

heroVideo.addEventListener("error", () => {
  videoStatus.hidden = false;
});

heroVideo.querySelector("source").addEventListener("error", () => {
  videoStatus.hidden = false;
});

heroVideo.addEventListener("loadeddata", () => {
  videoStatus.hidden = true;
});

if (heroVideo.error) {
  videoStatus.hidden = false;
}

if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  heroVideo.pause();
}

ticketForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const quantity = Number(document.querySelector("#ticket-quantity").value);
  const ticketLabel = quantity === 1 ? "ingresso" : "ingressos";
  confirmationSummary.textContent = `Solicitação demonstrativa para ${quantity} ${ticketLabel}.`;
  ticketForm.hidden = true;
  checkoutConfirmation.hidden = false;
  ticketForm.reset();
  checkoutConfirmation.querySelector("h3").focus();
});

confirmationReset.addEventListener("click", () => {
  checkoutConfirmation.hidden = true;
  ticketForm.hidden = false;
  document.querySelector("#customer-name").focus();
});
