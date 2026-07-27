const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const photo = document.getElementById('photo');
const captureBtn = document.getElementById('captureBtn');
const switchBtn = document.getElementById('switchBtn');
const settingsBtn = document.getElementById('settingsBtn');
const settingsMenu = document.getElementById('settingsMenu');
const downloadBtn = document.getElementById('downloadBtn');
const resultContainer = document.getElementById('resultContainer');
const overlayControls = document.getElementById('overlayControls');
const retakeBtn = document.getElementById('retakeBtn');

// Elemen Tombol Filter
const prevFilterBtn = document.getElementById('prevFilterBtn');
const nextFilterBtn = document.getElementById('nextFilterBtn');
const filterNameDisplay = document.getElementById('filterNameDisplay');

let currentStream;
let useFrontCamera = true;

// Daftar 6 Mode: 1 Normal + 5 Efek Instagram
const filters = [
    { name: 'Normal', css: 'none' }, // Index 0
    { name: 'B & W', css: 'grayscale(100%)' }, // Index 1
    { name: 'Sepia', css: 'sepia(100%)' }, // Index 2
    { name: 'Vibrant', css: 'contrast(150%) saturate(150%)' }, // Index 3
    { name: 'Retro', css: 'sepia(50%) hue-rotate(30deg) saturate(140%)' }, // Index 4
    { name: 'Cool', css: 'hue-rotate(180deg) saturate(120%)' } // Index 5
];

let currentFilterIndex = 0; 

// Fungsi untuk menerapkan efek ke Video dan Text UI
function applyFilter() {
    const selectedFilter = filters[currentFilterIndex];
    filterNameDisplay.textContent = selectedFilter.name;
    video.style.filter = selectedFilter.css;
}

// 1. Fungsi menyalakan kamera
async function initCamera() {
    if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
    }

    const constraints = {
        video: {
            facingMode: useFrontCamera ? "user" : "environment",
            width: { ideal: 1280 },
            height: { ideal: 720 }
        }
    };

    try {
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        currentStream = stream;
        video.srcObject = stream;
        
        if(useFrontCamera) {
            video.classList.remove('environment');
        } else {
            video.classList.add('environment');
        }
    } catch (err) {
        console.error("Error mengakses kamera: ", err);
        alert("Tidak dapat mengakses kamera. Pastikan izin kamera diizinkan di browser.");
    }
}

// 2. Navigasi Efek Filter
nextFilterBtn.addEventListener('click', () => {
    // Geser kanan: 0 -> 1 -> 2 -> 3 -> 4 -> 5 -> kembali ke 0
    currentFilterIndex = (currentFilterIndex + 1) % filters.length;
    applyFilter();
});

prevFilterBtn.addEventListener('click', () => {
    // Geser kiri: 0 -> 5 -> 4 -> 3 -> 2 -> 1 -> kembali ke 0
    currentFilterIndex = (currentFilterIndex - 1 + filters.length) % filters.length;
    applyFilter();
});

// 3. Tombol Pengaturan (Buka/Tutup Menu)
settingsBtn.addEventListener('click', () => {
    if (settingsMenu.style.display === 'none') {
        settingsMenu.style.display = 'flex';
    } else {
        settingsMenu.style.display = 'none';
    }
});

// 4. Tombol Ganti Kamera
switchBtn.addEventListener('click', () => {
    useFrontCamera = !useFrontCamera;
    initCamera();
    settingsMenu.style.display = 'none'; 
});

// 5. Tombol Jepret
captureBtn.addEventListener('click', () => {
    const context = canvas.getContext('2d');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Terapkan efek (filter) ke canvas SEBELUM gambar di-draw
    context.filter = filters[currentFilterIndex].css;

    // Atur mirror canvas jika kamera depan
    if (useFrontCamera) {
        context.translate(canvas.width, 0);
        context.scale(-1, 1);
    }

    // Gambar video (berserta efeknya) ke dalam canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const imageData = canvas.toDataURL('image/png');
    
    photo.setAttribute('src', imageData);
    downloadBtn.setAttribute('href', imageData);
    
    settingsMenu.style.display = 'none';
    overlayControls.style.display = 'none';
    resultContainer.style.display = 'flex';
});

// 6. Tombol Ulangi Foto
retakeBtn.addEventListener('click', () => {
    resultContainer.style.display = 'none';
    overlayControls.style.display = 'flex';
});

// Jalankan saat aplikasi dimulai
applyFilter();
initCamera();