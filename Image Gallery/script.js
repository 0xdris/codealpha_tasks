/* =========================================
   LUMINA GALLERY - JAVASCRIPT
   CodeAlpha Internship Project
   ========================================= */

// ---- Gallery Data ----
const galleryData = [
    { id: 1, src: "https://images.unsplash.com/photo-1501854140884-074cf2b21d25?w=800&q=80", title: "Misty Mountains", category: "nature", date: "2024-03-15", aspect: "tall" },
    { id: 2, src: "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800&q=80", title: "Urban Canyon", category: "architecture", date: "2024-04-02", aspect: "wide" },
    { id: 3, src: "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=800&q=80", title: "Deep Blue", category: "ocean", date: "2024-02-20", aspect: "tall" },
    { id: 4, src: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=800&q=80", title: "Color Burst", category: "abstract", date: "2024-05-10", aspect: "wide" },
    { id: 5, src: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&q=80", title: "Forest Whisper", category: "nature", date: "2024-01-18", aspect: "wide" },
    { id: 6, src: "https://images.unsplash.com/photo-1518005020951-eccb494ad742?w=800&q=80", title: "Glass Spire", category: "architecture", date: "2024-06-05", aspect: "tall" },
    { id: 7, src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80", title: "Golden Shore", category: "ocean", date: "2024-03-28", aspect: "wide" },
    { id: 8, src: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=800&q=80", title: "Neon Flow", category: "abstract", date: "2024-07-12", aspect: "tall" },
    { id: 9, src: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&q=80", title: "Solitude", category: "nature", date: "2024-02-01", aspect: "wide" },
    { id: 10, src: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800&q=80", title: "City Lights", category: "architecture", date: "2024-04-22", aspect: "tall" },
    { id: 11, src: "https://images.unsplash.com/photo-1439405326854-014607f694d7?w=800&q=80", title: "Wave Crest", category: "ocean", date: "2024-05-30", aspect: "wide" },
    { id: 12, src: "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=800&q=80", title: "Geometric Soul", category: "abstract", date: "2024-06-18", aspect: "tall" },
    { id: 13, src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80", title: "Sunlit Path", category: "nature", date: "2024-01-05", aspect: "tall" },
    { id: 14, src: "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80", title: "Steel Curves", category: "architecture", date: "2024-03-08", aspect: "wide" },
    { id: 15, src: "https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=800&q=80", title: "Tide Pool", category: "ocean", date: "2024-04-14", aspect: "tall" },
    { id: 16, src: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=800&q=80", title: "Gradient Dreams", category: "abstract", date: "2024-07-01", aspect: "wide" },
];

// ---- State ----
let currentFilter = 'all';
let filteredImages = [...galleryData];
let currentIndex = 0;
let touchStartX = 0;

// ---- DOM Elements ----
const grid = document.getElementById('gallery-grid');
const emptyState = document.getElementById('empty-state');
const filterBtns = document.querySelectorAll('.filter-btn');
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lb-img');
const lbTitle = document.getElementById('lb-title');
const lbCat = document.getElementById('lb-cat');
const lbDate = document.getElementById('lb-date');
const lbThumbs = document.getElementById('lb-thumbs');
const lbClose = document.getElementById('lb-close');
const lbPrev = document.getElementById('lb-prev');
const lbNext = document.getElementById('lb-next');

// ---- Helpers ----
function getCategoryIcon(cat) {
    const icons = {
        nature: 'fa-leaf',
        architecture: 'fa-city',
        ocean: 'fa-water',
        abstract: 'fa-shapes'
    };
    return icons[cat] || 'fa-image';
}

function getCategoryClass(cat) {
    return 'cat-' + cat;
}

// ---- Render Gallery ----
function renderGallery() {
    grid.innerHTML = '';

    filteredImages = currentFilter === 'all'
        ? [...galleryData]
        : galleryData.filter(img => img.category === currentFilter);

    if (filteredImages.length === 0) {
        emptyState.classList.add('visible');
        return;
    }
    emptyState.classList.remove('visible');

    filteredImages.forEach((img, idx) => {
        const item = document.createElement('div');
        item.className = 'gallery-item';
        item.onclick = () => openLightbox(idx);

        const catIcon = getCategoryIcon(img.category);
        const catClass = getCategoryClass(img.category);

        item.innerHTML = `
            <div class="item-img-wrap ${img.aspect}">
                <img src="${img.src}" alt="${img.title}" loading="lazy">
            </div>
            <div class="item-overlay">
                <h3 class="item-title">${img.title}</h3>
                <p class="item-meta">
                    <i class="fa-solid ${catIcon} ${catClass}"></i>
                    <span class="capitalize">${img.category}</span>
                </p>
            </div>
            <div class="item-expand">
                <div class="expand-icon">
                    <i class="fa-solid fa-expand"></i>
                </div>
            </div>
        `;
        grid.appendChild(item);
    });
}

// ---- Lightbox Functions ----
function openLightbox(idx) {
    currentIndex = idx;
    updateLightbox();
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => lightbox.classList.add('visible'));
}

function closeLightbox() {
    lightbox.classList.remove('visible');
    setTimeout(() => {
        lightbox.classList.remove('open');
        document.body.style.overflow = '';
    }, 300);
}

function updateLightbox() {
    const img = filteredImages[currentIndex];
    lbImg.src = img.src;
    lbImg.alt = img.title;
    lbTitle.textContent = img.title;

    const catIcon = getCategoryIcon(img.category);
    const catClass = getCategoryClass(img.category);
    lbCat.innerHTML = `<i class="fa-solid ${catIcon} ${catClass} mr-1"></i>${img.category}`;
    lbDate.textContent = img.date;

    // Render thumbnails
    lbThumbs.innerHTML = '';
    filteredImages.forEach((thumb, i) => {
        const thumbBtn = document.createElement('button');
        thumbBtn.className = 'lb-thumb' + (i === currentIndex ? ' active' : '');
        thumbBtn.innerHTML = `<img src="${thumb.src}" alt="${thumb.title}" loading="lazy">`;
        thumbBtn.onclick = (e) => {
            e.stopPropagation();
            currentIndex = i;
            updateLightbox();
        };
        lbThumbs.appendChild(thumbBtn);
    });
}

function nextImage() {
    currentIndex = (currentIndex + 1) % filteredImages.length;
    updateLightbox();
}

function prevImage() {
    currentIndex = (currentIndex - 1 + filteredImages.length) % filteredImages.length;
    updateLightbox();
}

// ---- Filter Events ----
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderGallery();
    });
});

// ---- Lightbox Events ----
lbClose.addEventListener('click', closeLightbox);
lbNext.addEventListener('click', (e) => { e.stopPropagation(); nextImage(); });
lbPrev.addEventListener('click', (e) => { e.stopPropagation(); prevImage(); });
lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
});

// ---- Keyboard Support ----
document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') nextImage();
    if (e.key === 'ArrowLeft') prevImage();
});

// ---- Touch Swipe Support ----
lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
}, { passive: true });

lightbox.addEventListener('touchend', (e) => {
    const touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;
    if (diff > 50) nextImage();
    if (diff < -50) prevImage();
}, { passive: true });

// ---- Initialize ----
document.addEventListener('DOMContentLoaded', renderGallery);
