export function scrollToSection(sectionId: string) {
  const section = document.getElementById(sectionId);
  if (!section) return;

  // Land on the green section label (e.g. "Work", "About") — centered in the viewport
  const label =
    section.querySelector<HTMLElement>("[data-section-label]") ??
    section.querySelector<HTMLElement>("[data-section-anchor]") ??
    section;

  const rect = label.getBoundingClientRect();
  const labelCenter = window.scrollY + rect.top + rect.height / 2;
  const scrollTop = labelCenter - window.innerHeight / 2;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

  window.scrollTo({
    top: Math.max(0, Math.min(scrollTop, maxScroll)),
    behavior: "smooth",
  });

  window.history.replaceState(null, "", `#${sectionId}`);
}
