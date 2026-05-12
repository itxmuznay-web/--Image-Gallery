// =============================================
//  Gallery Filter + Lightbox + Zoom
// =============================================

const filterBtns  = document.querySelectorAll('.filter-btn');
const galleryImgs = document.querySelectorAll('.pic-All img');
const modal       = document.getElementById('imgModal');
const modalImg    = document.getElementById('modalImg');
const closeModal  = document.getElementById('closeModal');
const zoomInBtn   = document.getElementById('zoomIn');
const zoomOutBtn  = document.getElementById('zoomOut');
const zoomReset   = document.getElementById('zoomReset');
const zoomLabel   = document.getElementById('zoomLevel');

// ---------- Filter Logic ----------
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.getAttribute('data-filter');
    galleryImgs.forEach(img => {
      const category = img.getAttribute('data-category');
      if (filter === 'all' || category === filter) {
        img.style.display = 'block';
        img.style.animation = 'fadeIn 0.4s ease';
      } else {
        img.style.display = 'none';
      }
    });
  });
});

// ---------- Zoom State ----------
const ZOOM_STEP = 0.25;
const ZOOM_MIN  = 0.5;
const ZOOM_MAX  = 4;
let currentZoom = 1;

function applyZoom(zoom, smooth = true) {
  currentZoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom));
  modalImg.style.transition = smooth ? 'transform 0.2s ease' : 'none';
  modalImg.style.transform  = `scale(${currentZoom})`;
  zoomLabel.textContent     = Math.round(currentZoom * 100) + '%';
}

function resetZoom() {
  applyZoom(1, true);
}

// ---------- Zoom Buttons ----------
zoomInBtn.addEventListener('click',  (e) => { e.stopPropagation(); applyZoom(currentZoom + ZOOM_STEP); });
zoomOutBtn.addEventListener('click', (e) => { e.stopPropagation(); applyZoom(currentZoom - ZOOM_STEP); });
zoomReset.addEventListener('click',  (e) => { e.stopPropagation(); resetZoom(); });

// ---------- Mouse Wheel Zoom ----------
modal.addEventListener('wheel', (e) => {
  e.preventDefault();
  const delta = e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP;
  applyZoom(currentZoom + delta, false); // no transition for smooth wheel feel
}, { passive: false });

// ---------- Keyboard Zoom ----------
document.addEventListener('keydown', (e) => {
  if (!modal.classList.contains('open')) return;
  if (e.key === '+' || e.key === '=') applyZoom(currentZoom + ZOOM_STEP);
  if (e.key === '-')                   applyZoom(currentZoom - ZOOM_STEP);
  if (e.key === '0')                   resetZoom();
  if (e.key === 'Escape')              closeLightbox();
});

// ---------- Pinch-to-Zoom (Mobile) ----------
let lastPinchDist = null;

modal.addEventListener('touchmove', (e) => {
  if (e.touches.length !== 2) return;
  e.preventDefault();
  const dx   = e.touches[0].clientX - e.touches[1].clientX;
  const dy   = e.touches[0].clientY - e.touches[1].clientY;
  const dist = Math.hypot(dx, dy);
  if (lastPinchDist !== null) {
    const delta = (dist - lastPinchDist) * 0.01;
    applyZoom(currentZoom + delta, false);
  }
  lastPinchDist = dist;
}, { passive: false });

modal.addEventListener('touchend', () => { lastPinchDist = null; });

// ---------- Lightbox Open / Close ----------
function openLightbox(img) {
  modal.classList.add('open');
  modalImg.src = img.src;
  modalImg.alt = img.alt;
  document.body.style.overflow = 'hidden';
  resetZoom();
}

function closeLightbox() {
  modal.classList.remove('open');
  modalImg.src = '';
  document.body.style.overflow = '';
  resetZoom();
}

galleryImgs.forEach(img => {
  img.addEventListener('click', () => openLightbox(img));
});

closeModal.addEventListener('click', (e) => {
  e.stopPropagation();
  closeLightbox();
});

// Close on backdrop click
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeLightbox();
});
