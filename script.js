/*
  QUICK CUSTOMIZATION:
  1. Replace the sample names, date, time and venue below.
  2. Put your MP3 file at assets/music.mp3.
  3. Add your Google Maps link in mapUrl.
*/
const wedding = {
  bride: "Bride's Name",
  groom: "Groom's Name",
  // Use YYYY-MM-DDTHH:MM:SS in 24-hour time. Example: 2027-06-20T11:00:00
  dateTime: "2027-06-20T11:00:00",
  dateDisplay: "Sunday, 20 June 2027",
  time: "11:00 AM",
  venue: "The Wedding Venue, Kerala",
  mapUrl: "https://maps.google.com",
  rsvpEmail: "your-email@example.com"
};

const $ = (id) => document.getElementById(id);

function applyWeddingDetails() {
  $("brideName").textContent = wedding.bride;
  $("groomName").textContent = wedding.groom;
  $("footerNames").textContent = `${wedding.bride} & ${wedding.groom}`;
  $("dateText").textContent = wedding.dateDisplay;
  $("timeText").textContent = wedding.time;
  $("venueText").textContent = wedding.venue;
  $("scratchDate").textContent = wedding.dateDisplay;
  $("scratchVenue").textContent = wedding.venue;
  $("mapLink").href = wedding.mapUrl;
}

const music = $("backgroundMusic");
$("openInvitation").addEventListener("click", async () => {
  $("welcomeScreen").classList.add("hidden");
  $("invitation").classList.remove("hidden");
  document.body.classList.add("invitation-open");
  setupScratchCard();
  try {
    await music.play();
  } catch (error) {
    console.info("Audio playback needs another user interaction or a valid MP3 file.", error);
  }
});

function updateCountdown() {
  const target = new Date(wedding.dateTime).getTime();
  const now = Date.now();
  let difference = target - now;
  if (Number.isNaN(target)) difference = 0;
  if (difference <= 0) {
    ["days", "hours", "minutes", "seconds"].forEach(id => $(id).textContent = "00");
    return;
  }
  const days = Math.floor(difference / 86400000);
  difference %= 86400000;
  const hours = Math.floor(difference / 3600000);
  difference %= 3600000;
  const minutes = Math.floor(difference / 60000);
  const seconds = Math.floor((difference % 60000) / 1000);
  $("days").textContent = String(days).padStart(2, "0");
  $("hours").textContent = String(hours).padStart(2, "0");
  $("minutes").textContent = String(minutes).padStart(2, "0");
  $("seconds").textContent = String(seconds).padStart(2, "0");
}
applyWeddingDetails();
updateCountdown();
setInterval(updateCountdown, 1000);

function setupScratchCard() {
  const canvas = $("scratchCanvas");
  if (canvas.dataset.ready) return;
  canvas.dataset.ready = "true";
  const ctx = canvas.getContext("2d");
  let drawing = false;
  let scratched = false;

  function paintCover() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const gradient = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    gradient.addColorStop(0, "#d8b8a7");
    gradient.addColorStop(0.5, "#f0ddd2");
    gradient.addColorStop(1, "#c99b91");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, rect.width, rect.height);
    ctx.fillStyle = "rgba(255,255,255,.42)";
    ctx.font = "13px DM Sans, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✧  SCRATCH HERE  ✧", rect.width / 2, rect.height / 2 - 3);
    ctx.font = "10px DM Sans, sans-serif";
    ctx.fillText("A SPECIAL DAY IS WAITING FOR YOU", rect.width / 2, rect.height / 2 + 20);
  }

  function point(event) {
    const rect = canvas.getBoundingClientRect();
    const touch = event.touches ? event.touches[0] : event;
    return { x: touch.clientX - rect.left, y: touch.clientY - rect.top };
  }
  function scratch(event) {
    if (!drawing) return;
    event.preventDefault();
    const p = point(event);
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(p.x, p.y, 22, 0, Math.PI * 2);
    ctx.fill();
    if (!scratched) {
      scratched = true;
      setTimeout(checkReveal, 250);
    }
  }
  function checkReveal() {
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparent = 0;
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] < 80) transparent++;
    }
    if (transparent / (pixels.length / 4) > 0.42) {
      canvas.style.transition = "opacity .7s ease";
      canvas.style.opacity = "0";
      setTimeout(() => canvas.remove(), 750);
    } else {
      scratched = false;
    }
  }
  canvas.addEventListener("pointerdown", event => {
    drawing = true;
    canvas.setPointerCapture(event.pointerId);
    scratch(event);
  });
  canvas.addEventListener("pointermove", scratch);
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(type =>
    canvas.addEventListener(type, () => drawing = false)
  );
  paintCover();
  window.addEventListener("resize", () => {
    if (document.body.contains(canvas)) paintCover();
  });
}

$("rsvpForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const guestName = $("guestName").value.trim();
  const attendance = $("attendance").value;
  const guestCount = $("guestCount").value;
  if (!guestName || !attendance) return;
  const subject = encodeURIComponent(`Nikah RSVP - ${guestName}`);
  const body = encodeURIComponent(
    `Assalamu Alaikum,\n\nName: ${guestName}\nResponse: ${attendance}\nNumber of guests: ${guestCount}\n\nBest wishes!`
  );
  window.location.href = `mailto:${wedding.rsvpEmail}?subject=${subject}&body=${body}`;
});
