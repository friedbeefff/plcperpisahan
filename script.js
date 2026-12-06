/* ============================================
   KONFIGURASI
   ← GANTI TANGGAL DI SINI
============================================ */
const targetDate = new Date('2026-12-07T16:50:00').getTime();
const targetDateString = '7 Desember 2026, 16:50';

/* ============================================
   ELEMENT REFERENCES
============================================ */
const daysEl = document.getElementById('days');
const hoursEl = document.getElementById('hours');
const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');
const countdownSection = document.getElementById('countdownSection');
const videoSection = document.getElementById('videoSection');
const countdownTargetEl = document.getElementById('countdownTarget');
const typingText = document.getElementById('typingText');
const driveBtn = document.getElementById('driveBtn');

/* ============================================
   TAMPILKAN TANGGAL TARGET
============================================ */
if (countdownTargetEl) {
    countdownTargetEl.textContent = `Target: ${targetDateString}`;
}

/* ============================================
   SINKRONISASI WAKTU SERVER
   (biar countdown presisi, tidak tergantung jam device)
============================================ */
let serverOffset = 0;

async function syncTime() {
    try {
        const res = await fetch('https://worldtimeapi.org/api/ip');
        const data = await res.json();
        const serverTime = new Date(data.utc_datetime).getTime();
        const deviceTime = Date.now();
        serverOffset = serverTime - deviceTime;
        console.log('✅ Sinkron waktu server. Offset:', serverOffset, 'ms');
    } catch (err) {
        console.warn('⚠️ Gagal sinkron waktu server, pakai jam device.', err);
        serverOffset = 0;
    }
}

function getNow() {
    return Date.now() + serverOffset;
}

/* ============================================
   UPDATE COUNTDOWN
============================================ */
let countdownInterval = null;
let videoShown = false;

function updateCountdown() {
    const now = getNow();
    const distance = targetDate - now;

    if (distance <= 0) {
        clearInterval(countdownInterval);
        daysEl.textContent = '00';
        hoursEl.textContent = '00';
        minutesEl.textContent = '00';
        secondsEl.textContent = '00';
        showVideo();
        return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    daysEl.textContent = String(days).padStart(2, '0');
    hoursEl.textContent = String(hours).padStart(2, '0');
    minutesEl.textContent = String(minutes).padStart(2, '0');
    secondsEl.textContent = String(seconds).padStart(2, '0');
}

/* ============================================
   TAMPILKAN VIDEO SECTION + KONFETI
============================================ */
function showVideo() {
    if (videoShown) return;
    videoShown = true;

    // Sembunyikan countdown
    countdownSection.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    countdownSection.style.opacity = '0';
    countdownSection.style.transform = 'scale(0.95)';

    setTimeout(() => {
        countdownSection.style.display = 'none';
        videoSection.classList.remove('hidden-section');
        videoSection.classList.add('show');
        videoSection.scrollIntoView({ behavior: 'smooth', block: 'center' });

        // 🎉 Konfeti
        if (typeof confetti === 'function') {
            setTimeout(() => {
                confetti({
                    particleCount: 150,
                    spread: 100,
                    origin: { y: 0.6 },
                    colors: ['#E52521', '#FBD000', '#4CAF50', '#049CD8']
                });
            }, 300);
        }
    }, 700);
}

/* ============================================
   TYPING EFFECT
============================================ */
const typingTextContent = 'Til We Meet Again';
let typingIndex = 0;
let typingDeleting = false;

function typeLoop() {
    if (!typingText) return;

    if (!typingDeleting) {
        typingIndex++;
        typingText.textContent = typingTextContent.substring(0, typingIndex);
        if (typingIndex === typingTextContent.length) {
            typingDeleting = true;
            setTimeout(typeLoop, 2000);
            return;
        }
        setTimeout(typeLoop, 120);
    } else {
        typingIndex--;
        typingText.textContent = typingTextContent.substring(0, typingIndex);
        if (typingIndex === 0) {
            typingDeleting = false;
            setTimeout(typeLoop, 500);
            return;
        }
        setTimeout(typeLoop, 60);
    }
}

/* ============================================
   INIT
============================================ */
document.addEventListener('DOMContentLoaded', async () => {
    // Sinkron waktu dulu (tunggu sebentar, kalau gagal tetap lanjut)
    await syncTime();

    // Mulai countdown
    updateCountdown();
    countdownInterval = setInterval(updateCountdown, 1000);

    // Typing effect
    setTimeout(typeLoop, 1000);

    // Kalau sudah lewat target, langsung tampilkan video
    if (targetDate - getNow() <= 0) {
        showVideo();
    }
});
