import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* ============================================================
   THREE.JS — particle field + floating wireframe geometry
   ============================================================ */

const canvas = document.getElementById("webgl");
const scene = new THREE.Scene();

const sizes = { width: window.innerWidth, height: window.innerHeight };

const camera = new THREE.PerspectiveCamera(
  55,
  sizes.width / sizes.height,
  0.1,
  100
);
camera.position.set(0, 0, 6);
scene.add(camera);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
});
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

/* ---------- Particle starfield ---------- */
const PARTICLE_COUNT = 1800;
const positions = new Float32Array(PARTICLE_COUNT * 3);
const colors = new Float32Array(PARTICLE_COUNT * 3);

const accentA = new THREE.Color("#64f4d2");
const accentB = new THREE.Color("#8b7bff");

for (let i = 0; i < PARTICLE_COUNT; i++) {
  positions[i * 3] = (Math.random() - 0.5) * 22;
  positions[i * 3 + 1] = (Math.random() - 0.5) * 22;
  positions[i * 3 + 2] = (Math.random() - 0.5) * 14;

  const mixed = accentA.clone().lerp(accentB, Math.random());
  colors[i * 3] = mixed.r;
  colors[i * 3 + 1] = mixed.g;
  colors[i * 3 + 2] = mixed.b;
}

const particleGeometry = new THREE.BufferGeometry();
particleGeometry.setAttribute(
  "position",
  new THREE.BufferAttribute(positions, 3)
);
particleGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

const particleMaterial = new THREE.PointsMaterial({
  size: 0.025,
  sizeAttenuation: true,
  vertexColors: true,
  transparent: true,
  opacity: 0.75,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});

const particles = new THREE.Points(particleGeometry, particleMaterial);
scene.add(particles);

/* ---------- Floating wireframe shapes ---------- */
const wireMaterial = new THREE.MeshBasicMaterial({
  color: 0x64f4d2,
  wireframe: true,
  transparent: true,
  opacity: 0.14,
});
const wireMaterialPurple = new THREE.MeshBasicMaterial({
  color: 0x8b7bff,
  wireframe: true,
  transparent: true,
  opacity: 0.12,
});

const icosahedron = new THREE.Mesh(
  new THREE.IcosahedronGeometry(1.7, 1),
  wireMaterial
);
icosahedron.position.set(3.4, 0.6, -1.5);
scene.add(icosahedron);

const torusKnot = new THREE.Mesh(
  new THREE.TorusKnotGeometry(0.9, 0.26, 90, 14),
  wireMaterialPurple
);
torusKnot.position.set(-3.8, -1.6, -2.5);
scene.add(torusKnot);

const octahedron = new THREE.Mesh(
  new THREE.OctahedronGeometry(0.8, 0),
  wireMaterial.clone()
);
octahedron.material.opacity = 0.1;
octahedron.position.set(-2.6, 2.4, -3.5);
scene.add(octahedron);

/* ---------- Mouse parallax ---------- */
const mouse = { x: 0, y: 0 };
window.addEventListener("mousemove", (e) => {
  mouse.x = (e.clientX / sizes.width - 0.5) * 2;
  mouse.y = (e.clientY / sizes.height - 0.5) * 2;
});

/* ---------- Scroll-linked camera drift ---------- */
let scrollProgress = 0;
ScrollTrigger.create({
  trigger: document.body,
  start: "top top",
  end: "bottom bottom",
  onUpdate: (self) => (scrollProgress = self.progress),
});

/* ---------- Render loop ---------- */
const clock = new THREE.Clock();

function tick() {
  const t = clock.getElapsedTime();

  particles.rotation.y = t * 0.018;
  particles.rotation.x = Math.sin(t * 0.05) * 0.04;

  icosahedron.rotation.x = t * 0.12;
  icosahedron.rotation.y = t * 0.16;
  icosahedron.position.y = 0.6 + Math.sin(t * 0.6) * 0.25;

  torusKnot.rotation.x = t * 0.1;
  torusKnot.rotation.z = t * 0.14;
  torusKnot.position.y = -1.6 + Math.cos(t * 0.5) * 0.3;

  octahedron.rotation.y = t * 0.2;
  octahedron.position.x = -2.6 + Math.sin(t * 0.4) * 0.3;

  // gentle camera response to mouse + scroll
  camera.position.x += (mouse.x * 0.45 - camera.position.x) * 0.04;
  camera.position.y +=
    (-mouse.y * 0.35 - scrollProgress * 1.6 - camera.position.y) * 0.04;
  camera.lookAt(0, -scrollProgress * 1.6, 0);

  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
tick();

window.addEventListener("resize", () => {
  sizes.width = window.innerWidth;
  sizes.height = window.innerHeight;
  camera.aspect = sizes.width / sizes.height;
  camera.updateProjectionMatrix();
  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

/* ============================================================
   GSAP — loader, hero intro, scroll reveals
   ============================================================ */

const loader = document.getElementById("loader");

const intro = gsap.timeline();

intro
  .to(".loader__bar span", {
    width: "100%",
    duration: 0.9,
    ease: "power2.inOut",
  })
  .to(loader, {
    autoAlpha: 0,
    duration: 0.6,
    ease: "power2.out",
    onComplete: () => loader.remove(),
  })
  // hero text slides up out of its overflow-hidden line
  .from(
    ".hero__line > span",
    {
      yPercent: 110,
      duration: 1,
      stagger: 0.12,
      ease: "power4.out",
    },
    "-=0.25"
  )
  .from(
    ".hero__eyebrow, .hero__desc, .hero__actions, .hero__scroll",
    {
      y: 24,
      autoAlpha: 0,
      duration: 0.8,
      stagger: 0.1,
      ease: "power3.out",
    },
    "-=0.6"
  )
  .from(
    ".nav",
    { y: -60, autoAlpha: 0, duration: 0.7, ease: "power3.out" },
    "-=0.7"
  );

/* ---------- Section reveals on scroll ---------- */
gsap.utils.toArray("[data-reveal]").forEach((el) => {
  gsap.from(el, {
    y: 50,
    autoAlpha: 0,
    duration: 0.9,
    ease: "power3.out",
    scrollTrigger: {
      trigger: el,
      start: "top 85%",
      toggleActions: "play none none none",
    },
  });
});

/* ---------- Skill pills stagger ---------- */
gsap.from(".skills li", {
  scale: 0.85,
  autoAlpha: 0,
  duration: 0.45,
  stagger: 0.04,
  ease: "back.out(1.8)",
  scrollTrigger: {
    trigger: ".skills",
    start: "top 88%",
  },
});

/* ---------- Nav background on scroll ---------- */
const nav = document.getElementById("nav");
ScrollTrigger.create({
  start: "top -60",
  onUpdate: (self) =>
    nav.classList.toggle("nav--scrolled", self.scroll() > 60),
});

/* ---------- Project card spotlight follows cursor ---------- */
document.querySelectorAll(".project").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    card.style.setProperty("--my", `${e.clientY - rect.top}px`);
  });
});

/* ---------- Mobile menu ---------- */
const burger = document.getElementById("burger");
const navLinks = document.querySelector(".nav__links");

burger.addEventListener("click", () => {
  burger.classList.toggle("is-open");
  navLinks.classList.toggle("is-open");
});

navLinks.querySelectorAll("a").forEach((link) =>
  link.addEventListener("click", () => {
    burger.classList.remove("is-open");
    navLinks.classList.remove("is-open");
  })
);
