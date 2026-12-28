const menu = document.querySelector("#menu");
const nav = document.querySelector("#nav");
const links = [...nav.querySelectorAll("a")];
const sections = links.map(link => document.querySelector(link.hash));

function closeMenu() {
  menu.setAttribute("aria-expanded", "false");
}

menu.addEventListener("click", () => {
  const open = menu.getAttribute("aria-expanded") === "true";
  menu.setAttribute("aria-expanded", String(!open));
});

nav.addEventListener("click", closeMenu);
document.addEventListener("click", event => {
  if (!event.target.closest("header")) closeMenu();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menu.focus();
  }
});

// Keep the biography readable even without JavaScript.
for (const button of document.querySelectorAll("[data-expanded-label]")) {
  const panel = document.getElementById(button.getAttribute("aria-controls"));
  const collapsedLabel = button.textContent;
  panel.hidden = true;
  button.hidden = false;
  button.addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    button.setAttribute("aria-expanded", String(!panel.hidden));
    button.textContent = panel.hidden ? collapsedLabel : button.dataset.expandedLabel;
    highlightSection();
  });
}

// Closing a longer entry above the selected one can push its title behind the header.
for (const program of document.querySelectorAll(".intern-item")) {
  program.addEventListener("toggle", async () => {
    if (!program.open) return;
    const transitions = program.getAnimations({ subtree: true });
    await Promise.allSettled(transitions.map(transition => transition.finished));
    if (program.open) program.scrollIntoView({ block: "nearest" });
  });
}

function highlightSection() {
  const tops = sections.map(section => section.getBoundingClientRect().top);
  const threshold = menu.parentElement.offsetHeight + 30;
  const target = links.findIndex(link => link.hash === location.hash);
  let current = tops.findLastIndex(top => top <= threshold);

  // About and News share a row on desktop. The last sections can also
  // share a scroll position when there isn't enough space below them.
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1) {
    current = target >= current ? target : links.length - 1;
  } else if (current === 1 && tops[0] === tops[1] && target !== 1) {
    current = 0;
  }

  links.forEach((link, index) => {
    if (index === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

window.addEventListener("scroll", highlightSection, { passive: true });
window.addEventListener("resize", highlightSection);
window.addEventListener("hashchange", highlightSection);
window.addEventListener("load", highlightSection);
highlightSection();
