const slides = document.querySelector(".slides");
const imagens = document.querySelectorAll(".slides img");
const slidesEl = document.getElementById('slides');
const carousel = document.getElementById('carousel');
const year = document.getElementById('year');


let index = 0;

document.querySelector(".next").addEventListener("click", () => {
  index++;
  if (index >= imagens.length) index = 0;
  atualizarCarrossel();
});

document.querySelector(".prev").addEventListener("click", () => {
  index--;
  if (index < 0) index = imagens.length - 1;
  atualizarCarrossel();
});

function atualizarCarrossel() {
  slides.style.transform = `translateX(${-index * 100}%)`;
}

// Auto slide
setInterval(() => {
  index++;
  if (index >= imagens.length) index = 0;
  atualizarCarrossel();
}, 3000);

const faders = document.querySelectorAll('.fade');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('show');
      }
    });
  }, { threshold: 0.2 }); // 0.2 = começa o efeito quando 20% do elemento aparece

  faders.forEach(fade => observer.observe(fade));


/* =========================
   VARIÁVEIS
========================= */
let isDown = false;
let startX = 0;

let current = 0;
let target = 0;
let velocity = 0;

let currentIndex = 0;

/* =========================
   BLOQUEAR DRAG NATIVO
========================= */
slidesEl.addEventListener('dragstart', (e) => {
  e.preventDefault();
});

/* =========================
   ANIMAÇÃO SUAVE
========================= */
function animate(){
  current += (target - current) * 0.12;

  slidesEl.style.transform = `translateX(${current}px)`;

  requestAnimationFrame(animate);
}
animate();

/* =========================
   CENTRALIZAR SLIDE (FIXO)
========================= */
function centerSlide(index){
  const slides = document.querySelectorAll('.slide');
  const slide = slides[index];

  if (!slide) return;

  const slideRect = slide.getBoundingClientRect();
  const carouselRect = carousel.getBoundingClientRect();

  const slideCenter = slideRect.left + slideRect.width / 2;
  const carouselCenter = carouselRect.left + carouselRect.width / 2;

  const offset = slideCenter - carouselCenter;

  // 🔥 FIXA no centro (sem acumular erro)
  target = current - offset;

  currentIndex = index;

  updateSlides();
}

/* =========================
   CLASSES 3D DINÂMICAS
========================= */
function updateSlides(){
  const slides = document.querySelectorAll('.slide');

  slides.forEach((slide, i) => {
    slide.className = 'slide';

    const diff = i - currentIndex;

    if (diff === 0){
      slide.classList.add('center');
    }
    else if (diff === -1){
      slide.classList.add('middle-left');
    }
    else if (diff === 1){
      slide.classList.add('middle-right');
    }
    else if (diff === -2){
      slide.classList.add('side-left');
    }
    else if (diff === 2){
      slide.classList.add('side-right');
    }
  });
}

/* =========================
   DRAG (ARRASTAR)
========================= */
slidesEl.addEventListener('pointerdown', (e) => {
  if (e.button && e.button !== 0) return;

  isDown = true;
  slidesEl.classList.add('dragging');

  startX = e.clientX;
  velocity = 0;
});

slidesEl.addEventListener('pointermove', (e) => {
  if (!isDown) return;

  const dx = e.clientX - startX;

  target += dx;
  startX = e.clientX;

  velocity = dx;
});

function endDrag(){
  if (!isDown) return;

  isDown = false;
  slidesEl.classList.remove('dragging');

  // 🔥 inércia controlada
  target += velocity * 1.2;

  snapToClosest();
}

slidesEl.addEventListener('pointerup', endDrag);
slidesEl.addEventListener('pointerleave', endDrag);
slidesEl.addEventListener('pointercancel', endDrag);

/* =========================
   SNAP FORTE (CENTRO)
========================= */
function snapToClosest(){
  const slides = document.querySelectorAll('.slide');

  let closestIndex = 0;
  let closestDistance = Infinity;

  slides.forEach((slide, index) => {
    const rect = slide.getBoundingClientRect();
    const carouselRect = carousel.getBoundingClientRect();

    const slideCenter = rect.left + rect.width / 2;
    const carouselCenter = carouselRect.left + carouselRect.width / 2;

    const distance = Math.abs(slideCenter - carouselCenter);

    if (distance < closestDistance) {
      closestDistance = distance;
      closestIndex = index;
    }
  });

  centerSlide(closestIndex);

  // 🔥 evita escapar depois do snap
  velocity = 0;
}

/* =========================
   BOTÕES (LOOP INFINITO)
========================= */
function scrollSlides(dir){
  const slides = document.querySelectorAll('.slide');

  currentIndex += dir;

  if (currentIndex < 0) currentIndex = slides.length - 1;
  if (currentIndex >= slides.length) currentIndex = 0;

  centerSlide(currentIndex);
}

document.querySelectorAll('.chev').forEach(btn=>{
  btn.addEventListener('click', ()=> {
    scrollSlides(Number(btn.dataset.dir));
  });
});

/* =========================
   INIT
========================= */
window.addEventListener('load', () => {
  centerSlide(0);
});