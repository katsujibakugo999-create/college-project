import gsap from "gsap";
import Lenis from "lenis";
import { createIcons, Bike, Mountain, Zap, ArrowRight } from "lucide";

// Render Lucide icons
createIcons({
  icons: { Bike, Mountain, Zap, ArrowRight },
});

// Smooth scrolling with Lenis
const lenis = new Lenis({ duration: 1.1, smoothWheel: true });

function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// Animate in-page anchor links through Lenis
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    lenis.scrollTo(target, { offset: -64 });
  });
});

// Intro animation
gsap.from(".hero > .container > *", {
  y: 24,
  opacity: 0,
  duration: 0.8,
  ease: "power3.out",
  stagger: 0.1,
});

// Small footer touch
document.querySelector("#year").textContent = new Date().getFullYear();
