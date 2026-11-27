/* ========== 0. 锁定马来西亚时间（UTC+8） ========== */
function getMalaysiaNow() {
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  return new Date(utcMs + 8 * 3600 * 1000);
}

/* ========== 1. 天数 + 年月日时分秒 ========== */
const startDate = new Date("2023-01-05T00:00:00+08:00");

function updateNum(id, value) {
  const el = document.getElementById(id);
  if (!el) return;
  if (el.textContent !== String(value)) {
    el.textContent = value;
    el.classList.remove("flip");
    void el.offsetWidth;
    el.classList.add("flip");
  }
}

function updateCounter() {
  const now = getMalaysiaNow();
  const diffMs = now - startDate;
  const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const daysEl = document.getElementById("days");
  if (daysEl) daysEl.textContent = totalDays.toLocaleString();

  let years = now.getFullYear() - startDate.getFullYear();
  let months = now.getMonth() - startDate.getMonth();
  let days = now.getDate() - startDate.getDate();
  let hours = now.getHours() - startDate.getHours();
  let minutes = now.getMinutes() - startDate.getMinutes();
  let seconds = now.getSeconds() - startDate.getSeconds();

  if (seconds < 0) { seconds += 60; minutes--; }
  if (minutes < 0) { minutes += 60; hours--; }
  if (hours < 0)   { hours += 24; days--; }
  if (days < 0) {
    const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    days += prevMonth;
    months--;
  }
  if (months < 0) { months += 12; years--; }

  updateNum("y", years);
  updateNum("mo", months);
  updateNum("d", days);
  updateNum("h", hours);
  updateNum("mi", minutes);
  updateNum("s", seconds);
}

function animateNumber(el, target, duration = 3.5) {
  const startTime = performance.now();
  function step(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const value = Math.floor(target * progress);
    el.textContent = value.toLocaleString();
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

const nowInit = getMalaysiaNow();
const realDays = Math.floor((nowInit - startDate) / (1000 * 60 * 60 * 24));
const daysEl = document.getElementById("days");
if (daysEl) daysEl.textContent = "0";

/* ========== 2. 读取保存的主题状态 ========== */
const themeBtn = document.getElementById("theme-btn");
const currentTheme = localStorage.getItem("theme");

if (currentTheme === "fun") {
  document.body.classList.add("theme-fun");
  themeBtn.textContent = "👑";
} else {
  document.body.classList.remove("theme-fun");
  themeBtn.textContent = "🌸";
}

/* ========== 3. 掉落物 ========== */
const sakuraContainer = document.getElementById("sakura");
const PETAL_COUNT = 25;
const PETAL_INTERVAL = 1500;
const MAX_PETALS = 25;
const USE_IMAGE = false;
const FUN_EMOJIS = ["🦊", "🦁", "⛓️‍💥", "👑", "🗡️"];
const FUN_IMAGES = [
  "images/joker/bathjoker.png",
  "images/joker/whitejoker.png",
  "images/joker/studentjoker.png",
  "images/joker/woffjoker.png"
];

function createPetal(instant) {
  if (sakuraContainer.children.length >= MAX_PETALS) return;
  const isFun = document.body.classList.contains("theme-fun");
  const petal = document.createElement("div");
  petal.className = "petal";
  const size = Math.random() * 12 + 8;

  if (isFun) {
    petal.classList.add("img-petal");
    let pick = USE_IMAGE ? FUN_IMAGES[Math.floor(Math.random() * FUN_IMAGES.length)] : FUN_EMOJIS[Math.floor(Math.random() * FUN_EMOJIS.length)];
    if (USE_IMAGE) {
      petal.style.width = (size + 30) + "px";
      petal.style.height = (size + 30) + "px";
      petal.style.backgroundImage = `url(${pick})`;
    } else {
      petal.style.width = (size + 14) + "px";
      petal.style.height = (size + 14) + "px";
      petal.style.fontSize = (size + 8) + "px";
      petal.textContent = pick;
    }
  } else {
    petal.style.width = size + "px";
    petal.style.height = size + "px";
  }

  petal.style.left = Math.random() * 100 + "vw";
  const duration = Math.random() * 8 + 8;
  petal.style.animationDuration = duration + "s";
  petal.style.animationDelay = instant ? (-Math.random() * duration) + "s" : Math.random() * 2 + "s";
  petal.style.opacity = Math.random() * 0.5 + 0.4;
  petal.addEventListener("animationend", () => petal.remove());
  sakuraContainer.appendChild(petal);
}

function fillPetals() {
  sakuraContainer.innerHTML = "";
  for (let i = 0; i < PETAL_COUNT; i++) createPetal(true);
}
fillPetals();

let petalTimer = setInterval(() => createPetal(false), PETAL_INTERVAL);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    clearInterval(petalTimer);
    petalTimer = null;
  } else {
    if (petalTimer) clearInterval(petalTimer);
    petalTimer = setInterval(() => createPetal(false), PETAL_INTERVAL);
  }
});

/* ========== 4. 时间线按年份折叠 + 滚动淡入淡出 ========== */
const timelineContainer = document.querySelector(".timeline");
const rawEvents = document.querySelectorAll(".event");

if (timelineContainer && rawEvents.length > 0) {
  const yearsData = {};
  let nowEvent = null;
  rawEvents.forEach(event => {
    const dateText = event.querySelector(".date").textContent.trim();
    if (dateText === "现在") {
      nowEvent = event;
      return;
    }
    const year = dateText.substring(0, 4);
    if (!yearsData[year]) yearsData[year] = [];
    yearsData[year].push(event);
  });

  timelineContainer.innerHTML = "";
  Object.keys(yearsData).forEach(year => {
    const groupWrapper = document.createElement("div");
    groupWrapper.className = "year-group";
    const header = document.createElement("div");
    header.className = "year-header";
    header.innerHTML = `<span>${year}</span> <span class="arrow"></span>`;
    const content = document.createElement("div");
    content.className = "year-content";

    yearsData[year].forEach(event => content.appendChild(event));
    groupWrapper.appendChild(header);
    groupWrapper.appendChild(content);
    timelineContainer.appendChild(groupWrapper);

    setTimeout(() => { content.style.maxHeight = content.scrollHeight + "px"; }, 100);

    content.querySelectorAll('img').forEach(img => {
      img.addEventListener('load', () => {
        if (!groupWrapper.classList.contains("collapsed")) {
          content.style.maxHeight = content.scrollHeight + "px";
        }
      });
    });

    header.addEventListener("click", () => {
      if (groupWrapper.classList.contains("collapsed")) {
        groupWrapper.classList.remove("collapsed");
        content.style.maxHeight = content.scrollHeight + "px";
        setTimeout(() => {
          if (!groupWrapper.classList.contains("collapsed")) content.style.maxHeight = "none";
        }, 600);
      } else {
        content.style.maxHeight = content.scrollHeight + "px";
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            groupWrapper.classList.add("collapsed");
            content.style.maxHeight = "0";
          });
        });
      }
    });
  });
  if (nowEvent) timelineContainer.appendChild(nowEvent);
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    const el = entry.target;
    if (el.closest(".year-group.collapsed")) return;
    if (entry.isIntersecting) {
      el.classList.add("show");
      el.classList.remove("fade-out");
    } else {
      el.classList.remove("show");
      el.classList.add("fade-out");
    }
  });
}, { threshold: 0, rootMargin: "-50px 0px -50px 0px" });
document.querySelectorAll(".event").forEach(event => observer.observe(event));

/* ========== 5. 图片点击放大 ========== */
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const flipWrapper = document.getElementById("flip-wrapper");
const backText = document.getElementById("lightbox-back-text");

let currentSourceImg = null;
let isFlipped = false;
let isAnimating = false;
let savedRect = null;
let currentSourceEvent = null;
let savedSourceEventStyles = null;

function freezeTimelineSource(sourceImg) {
  restoreTimelineSource();
  const event = sourceImg && sourceImg.closest(".event");
  if (!event) return;
  const computedTransform = getComputedStyle(event).transform;
  currentSourceEvent = event;
  savedSourceEventStyles = { transition: event.style.transition, transform: event.style.transform };
  event.style.transition = "none";
  event.style.transform = computedTransform === "none" ? "none" : computedTransform;
  void event.offsetWidth;
}

function restoreTimelineSource() {
  if (!currentSourceEvent || !savedSourceEventStyles) return;
  currentSourceEvent.style.transition = savedSourceEventStyles.transition;
  currentSourceEvent.style.transform = savedSourceEventStyles.transform;
  currentSourceEvent = null;
  savedSourceEventStyles = null;
}

const photoSecrets = {
  "cindybirthday2023.jpg": "当初要记得你朋友的名字难了我好一阵子。",
  "genting.jpg": "我们是cool people🥶",
  "1stanniversary.jpg": "一周年快乐，未来的日子也请多指教。",
  "putuovillage.jpg": "第一次觉得可以晒到阳光真好。",
  "tianwailaiwu.jpg": "买来的不一定天长 租的不一定就廉价",
  "osoto.jpg": "吃 吃 吃",
  "1707.jpg": "是我们人生中的第一辆新车！",
  "catcafe.jpg": "猫咪:人类，罐罐呢？",
  "photo2.jpg": "冷天吃火锅，完美！"
};

function preventScroll(e) { if (e.cancelable) e.preventDefault(); }

function resetLightboxVisual() {
  flipWrapper.style.transition = "none";
  flipWrapper.style.transform = "rotateY(0deg)";
  flipWrapper.style.opacity = "1";
  flipWrapper.style.width = "";
  flipWrapper.style.height = "";
  lightboxImg.style.transition = "none";
  lightboxImg.style.transform = "none";
  lightboxImg.style.clipPath = "none";
  lightboxImg.style.opacity = "1";
  lightboxImg.style.width = "";
  lightboxImg.style.height = "";
  const backTextEl = document.querySelector('.text-paper');
  if (backTextEl) {
    backTextEl.style.transition = "none";
    backTextEl.style.transform = "none";
    backTextEl.style.opacity = "1";
  }
}

function openLightbox(src, sourceImg) {
  currentSourceImg = sourceImg;
  freezeTimelineSource(sourceImg);
  savedRect = sourceImg.getBoundingClientRect();
  resetLightboxVisual();
  lightboxImg.src = src;

  const imgName = src.split('/').pop();
  const existingMarker = flipWrapper.querySelector('.secret-marker');
  if (existingMarker) existingMarker.remove();

  if (photoSecrets[imgName]) {
    backText.textContent = photoSecrets[imgName];
    const marker = document.createElement('div');
    marker.className = 'secret-marker';
    marker.textContent = '✨';
    document.querySelector('.flip-front').appendChild(marker);
    setTimeout(() => {
      if (lightbox.classList.contains("show")) marker.classList.add("show");
    }, 450);
  } else {
    backText.textContent = "";
  }

  isFlipped = false;
  isAnimating = false;
  if (sourceImg) {
    sourceImg.style.opacity = "0";
    sourceImg.style.transition = "none";
  }

  lightbox.classList.add("show");
  document.body.classList.add("hide-buttons");
  window.addEventListener('wheel', preventScroll, { passive: false });
  window.addEventListener('touchmove', preventScroll, { passive: false });

  const startRect = savedRect;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if (!lightbox.classList.contains("show")) return;
      const rect = startRect;
      const imgCenterX = rect.left + rect.width / 2;
      const imgCenterY = rect.top + rect.height / 2;
      const lbRect = lightboxImg.getBoundingClientRect();
      const lightboxCenterX = lbRect.left + lbRect.width / 2;
      const lightboxCenterY = lbRect.top + lbRect.height / 2;
      const translateX = imgCenterX - lightboxCenterX;
      const translateY = imgCenterY - lightboxCenterY;
      const currentWidth = lbRect.width || 300;
      const currentHeight = lbRect.height || 300;
      const scaleX = rect.width / currentWidth;
      const scaleY = rect.height / currentHeight;
      const targetScale = Math.max(scaleX, scaleY) || 0.1;
      const finalW = currentWidth * targetScale;
      const finalH = currentHeight * targetScale;
      const insetX = Math.max(0, (finalW - rect.width) / 2);
      const insetY = Math.max(0, (finalH - rect.height) / 2);

      lightboxImg.style.clipPath = `inset(${insetY}px ${insetX}px)`;
      lightboxImg.style.transition = "none";
      lightboxImg.style.transform = `translate(${translateX}px, ${translateY}px) scale(${targetScale})`;

      void lightboxImg.offsetWidth;

      requestAnimationFrame(() => {
        lightboxImg.style.transition = "transform 0.45s cubic-bezier(0.25, 1, 0.5, 1), clip-path 0.45s cubic-bezier(0.25, 1, 0.5, 1)";
        lightboxImg.style.transform = "translate(0, 0) scale(1)";
        lightboxImg.style.clipPath = "inset(0px 0px)";
      });
    });
  });
}

function closeLightbox() {
  isAnimating = false;
  const existingMarker = flipWrapper.querySelector('.secret-marker');
  if (existingMarker) {
    existingMarker.style.transition = "opacity 0.2s ease";
    existingMarker.style.opacity = "0";
    setTimeout(() => existingMarker.remove(), 200);
  }

  if (!currentSourceImg) {
    restoreTimelineSource();
    flipWrapper.style.transition = "transform 0.25s ease, opacity 0.25s ease";
    flipWrapper.style.transform = "scale(0.8) rotateY(0deg)";
    flipWrapper.style.opacity = "0";
    setTimeout(() => {
      lightbox.classList.remove("show");
      setTimeout(() => resetLightboxVisual(), 350);
    }, 250);
    return;
  }

  const doFlyBack = (wasFlipped) => {
    const rect = currentSourceImg ? currentSourceImg.getBoundingClientRect() : savedRect;
    const imgCenterX = rect.left + rect.width / 2;
    const imgCenterY = rect.top + rect.height / 2;
    const imgNaturalW = lightboxImg.naturalWidth;
    const imgNaturalH = lightboxImg.naturalHeight;
    const targetRatio = rect.width / rect.height;
    const imgRatio = imgNaturalW / imgNaturalH;
    const lbRect = lightboxImg.getBoundingClientRect();
    const lbWidth = lbRect.width || lightboxImg.clientWidth || 300;
    const lbHeight = lbRect.height || lightboxImg.clientHeight || 300;
    const lightboxCenterX = lbRect.left + lbRect.width / 2;
    const lightboxCenterY = lbRect.top + lbRect.height / 2;
    const translateX = imgCenterX - lightboxCenterX;
    let translateY = imgCenterY - lightboxCenterY;

    const isMobileTimeline = currentSourceImg && currentSourceEvent && window.matchMedia("(max-width: 700px)").matches;
    if (isMobileTimeline && !wasFlipped) translateY += 3;

    let clipInsetX = 0;
    let clipInsetY = 0;
    if (imgRatio > targetRatio) {
      clipInsetX = (lbWidth * (1 - targetRatio / imgRatio)) / 2;
    } else {
      clipInsetY = (lbHeight * (1 - imgRatio / targetRatio)) / 2;
    }

    const targetScaleW = rect.width / (lbWidth - clipInsetX * 2);
    const targetScaleH = rect.height / (lbHeight - clipInsetY * 2);
    const finalScale = Math.max(targetScaleW, targetScaleH);

    lightboxImg.style.transition = `transform 0.4s cubic-bezier(0.4, 0, 0.2, 1), clip-path 0.4s cubic-bezier(0.4, 0, 0.2, 1)`;
    lightboxImg.style.transform = `translate(${translateX}px, ${translateY}px) scale(${finalScale})`;
    lightboxImg.style.clipPath = `inset(${clipInsetY}px ${clipInsetX}px)`;

    setTimeout(() => {
      const isMobileTimelineNow = currentSourceImg && currentSourceEvent && window.matchMedia("(max-width: 700px)").matches;
      if (isMobileTimelineNow) {
        currentSourceImg.style.opacity = "0";
        restoreTimelineSource();
        void currentSourceImg.offsetWidth;
      }
      lightbox.style.transition = "none";
      lightbox.classList.remove("show");
      void lightbox.offsetWidth;
      if (currentSourceImg) {
        currentSourceImg.style.opacity = "1";
        if (!isMobileTimelineNow) restoreTimelineSource();
      }
      setTimeout(() => {
        currentSourceImg = null;
        isFlipped = false;
        savedRect = null;
        resetLightboxVisual();
        lightbox.style.transition = "opacity 0.35s ease, visibility 0.35s ease";
      }, 10);
    document.body.classList.remove("hide-buttons");
    }, 420);
  };

  if (isFlipped) {
    const wasFlipped = true;
    isFlipped = false;
    isAnimating = true;
    const backTextEl = document.querySelector('.text-paper');
    if (backTextEl) {
      backTextEl.style.transition = "opacity 0.2s ease";
      backTextEl.style.opacity = "0";
    }
    flipWrapper.style.transition = "transform 0.45s cubic-bezier(0.4, 0, 0.2, 1)";
    flipWrapper.style.transform = "rotateY(0deg)";
    setTimeout(() => {
      isAnimating = false;
      doFlyBack(wasFlipped);
    }, 450);
  } else {
    doFlyBack(false);
  }

  window.removeEventListener('wheel', preventScroll);
  window.removeEventListener('touchmove', preventScroll);
}

/* ================= 手势翻转 & 点击判定逻辑 ================= */
let pointerStartX = 0, pointerStartY = 0, pointerStartTime = 0, isPointerDown = false;
lightbox.addEventListener('pointerdown', (e) => {
  isPointerDown = true;
  pointerStartX = e.clientX; pointerStartY = e.clientY;
  pointerStartTime = new Date().getTime();
});

lightbox.addEventListener('pointerup', (e) => {
  if (!isPointerDown) return;
  isPointerDown = false;
  const deltaX = e.clientX - pointerStartX;
  const deltaY = e.clientY - pointerStartY;
  const timeDiff = new Date().getTime() - pointerStartTime;
  const distance = Math.hypot(deltaX, deltaY);
  if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY) && timeDiff < 500) {
    triggerFlip(deltaX < 0 ? 1 : -1);
  } else if (distance < 10) {
    if (e.target.id === "lightbox") closeLightbox();
  }
});

lightbox.addEventListener('contextmenu', e => e.preventDefault());

let touchStartX = 0, touchStartY = 0, touchStartTime = 0;
let mouseStartX = 0, mouseStartTime = 0, isMouseDown = false;

function triggerFlip(direction) {
  if (isAnimating) return;
  const imgName = lightboxImg.src.split('/').pop();
  if (!photoSecrets[imgName]) return;
  if (isFlipped) direction = -direction;
  isAnimating = true;
  playSfx("music/soundeff/flip.mp3", 0.5);
  if (direction === 1) {
    flipWrapper.style.transform = isFlipped ? "rotateY(0deg)" : "rotateY(180deg)";
  } else {
    flipWrapper.style.transform = isFlipped ? "rotateY(0deg)" : "rotateY(-180deg)";
  }
  flipWrapper.style.transition = "transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1)";
  isFlipped = !isFlipped;
  setTimeout(() => {
    isAnimating = false;
    if (isFlipped) {
      flipWrapper.style.transition = "none";
      flipWrapper.style.transform = "rotateY(180deg)";
    }
  }, 600);
}

lightbox.addEventListener('touchstart', (e) => {
  if (e.touches.length !== 1) return;
  touchStartX = e.touches[0].clientX; touchStartY = e.touches[0].clientY;
  touchStartTime = new Date().getTime();
}, { passive: true });

lightbox.addEventListener('touchend', (e) => {
  if (e.changedTouches.length !== 1) return;
  const deltaX = e.changedTouches[0].clientX - touchStartX;
  const deltaY = e.changedTouches[0].clientY - touchStartY;
  const timeDiff = new Date().getTime() - touchStartTime;
  if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY) && timeDiff < 500) {
    triggerFlip(deltaX < 0 ? 1 : -1);
  }
}, { passive: true });

lightbox.addEventListener('mousedown', (e) => {
  isMouseDown = true;
  mouseStartX = e.clientX;
  mouseStartTime = new Date().getTime();
});

lightbox.addEventListener('mouseup', (e) => {
  if (!isMouseDown) return;
  isMouseDown = false;
  const deltaX = e.clientX - mouseStartX;
  const timeDiff = new Date().getTime() - mouseStartTime;
  if (Math.abs(deltaX) > 50 && timeDiff < 500) {
    triggerFlip(deltaX < 0 ? 1 : -1);
  }
});

document.querySelectorAll(".event .card img").forEach(img => {
  img.addEventListener("click", () => openLightbox(img.src, img));
});

lightbox.addEventListener("click", (e) => {
  if (e.target.id === "lightbox") {
    if (isAnimating) return;
    closeLightbox();
  }
});

/* ========== 6. 主题切换并保存状态 ========== */
themeBtn.addEventListener("click", () => {
  if (window.isCelebratingAnim) return; 
  document.body.classList.toggle("theme-fun");
  const isFun = document.body.classList.contains("theme-fun");
  themeBtn.textContent = isFun ? "👑" : "🌸";
  localStorage.setItem("theme", isFun ? "fun" : "romantic");
  fillPetals();
});

/* ========== 7. 里程碑进度条 ========== */
const TOTAL_DAYS = 3650;
const milestoneFill = document.getElementById("milestone-fill");
const milestoneMarker = document.getElementById("milestone-marker");
const milestoneLabels = document.getElementById("milestone-labels");
const milestoneBar = document.querySelector(".milestone-bar");
const NODE_COUNT = 11;
const nodes = [];

for (let i = 0; i < NODE_COUNT; i++) {
  const day = Math.round((TOTAL_DAYS / (NODE_COUNT - 1)) * i);
  const percent = (day / TOTAL_DAYS) * 100;
  const node = document.createElement("div");
  node.className = "milestone-node";
  node.style.left = percent + "%";
  node.dataset.day = day;
  milestoneBar.appendChild(node);
  nodes.push(node);
  const label = document.createElement("div");
  label.className = "milestone-label";
  label.style.left = percent + "%";
  label.dataset.day = day;
  label.textContent = i === 0 ? "相遇" : (day / 365).toFixed(0) + "年";
  milestoneLabels.appendChild(label);
}

function getCurrentDays() {
  const now = getMalaysiaNow();
  return Math.floor((now - startDate) / (1000 * 60 * 60 * 24));
}

function updateMilestone() {
  const days = getCurrentDays();
  const percent = Math.min((days / TOTAL_DAYS) * 100, 100);
  requestAnimationFrame(() => {
    milestoneFill.style.width = percent + "%";
    milestoneMarker.style.left = percent + "%";
  });
  const labelEls = milestoneLabels.querySelectorAll(".milestone-label");
  const startTime = performance.now();
  const DURATION = 2500;
  function step(now) {
    const progress = Math.min((now - startTime) / DURATION, 1);
    const currentDay = days * progress;
    nodes.forEach((node, i) => {
      if (parseInt(node.dataset.day) <= currentDay) {
        if (!node.classList.contains("passed")) {
          node.classList.add("passed");
          if (labelEls[i]) labelEls[i].classList.add("passed");
        }
      }
    });
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

/* ========== 倒计时逻辑 ========== */
const START_YEAR = 2023;
const HER_BIRTH_YEAR = 2005;
const HIS_BIRTH_YEAR = 2001;
const HER_BIRTHDAY = { month: 5, day: 3 };
const HIS_BIRTHDAY = { month: 0, day: 26 };
const ANNIVERSARY = { month: 0, day: 5 };

function getDaysUntil(targetMonth, targetDay) {
  const now = getMalaysiaNow();
  now.setHours(0, 0, 0, 0);
  let target = new Date(now.getFullYear(), targetMonth, targetDay);
  if (target < now) target = new Date(now.getFullYear() + 1, targetMonth, targetDay);
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
}

function renderCountdownValue(cardEl, isToday, days, todayEmoji) {
  if (!cardEl) return;
  const valueEl = cardEl.querySelector(".countdown-value");
  if (!valueEl) return;
  if (isToday) {
    if (!valueEl.querySelector(".cd-today-emoji")) {
      valueEl.innerHTML = `<span class="cd-today-emoji" style="font-size:1.5rem;letter-spacing:2px;color:var(--main);font-weight:bold;">${todayEmoji}</span>`;
    } else {
      const emojiEl = valueEl.querySelector(".cd-today-emoji");
      if (emojiEl.textContent !== todayEmoji) emojiEl.textContent = todayEmoji;
    }
  } else {
    const numEl = valueEl.querySelector(".cd-num");
    if (!numEl) {
      valueEl.innerHTML = `<span class="cd-num">${days}</span> 天`;
    } else {
      if (numEl.textContent !== String(days)) numEl.textContent = days;
    }
  }
}

function updateCountdowns() {
  const now = getMalaysiaNow();
  now.setHours(0, 0, 0, 0);
  const currentYear = now.getFullYear();
  const cardAnn = document.getElementById("card-anniversary");
  const cardHer = document.getElementById("card-her");
  const cardHim = document.getElementById("card-him");
  const titleAnniversary = document.getElementById("title-anniversary");
  const titleHer = document.getElementById("title-her");
  const titleHim = document.getElementById("title-him");

  let nextAnnYear = currentYear;
  if (now > new Date(currentYear, ANNIVERSARY.month, ANNIVERSARY.day)) nextAnnYear = currentYear + 1;
  const anniversaryCount = nextAnnYear - START_YEAR;
  const isTodayAnn = (now.getMonth() === ANNIVERSARY.month && now.getDate() === ANNIVERSARY.day);

  if (cardAnn && titleAnniversary) {
    if (isTodayAnn) {
      cardAnn.classList.add("is-today");
      titleAnniversary.innerHTML = `第 ${anniversaryCount} 周年<br>纪念日快乐`;
      renderCountdownValue(cardAnn, true, 0, "❤️❤️");
    } else {
      cardAnn.classList.remove("is-today");
      titleAnniversary.textContent = anniversaryCount === 1 ? "距离 1 周年纪念" : `距离 ${anniversaryCount} 周年纪念`;
      renderCountdownValue(cardAnn, false, getDaysUntil(ANNIVERSARY.month, ANNIVERSARY.day), "");
    }
  }

  let nextHerYear = currentYear;
  if (now > new Date(currentYear, HER_BIRTHDAY.month, HER_BIRTHDAY.day)) nextHerYear = currentYear + 1;
  const herAge = nextHerYear - HER_BIRTH_YEAR;
  const isTodayHer = (now.getMonth() === HER_BIRTHDAY.month && now.getDate() === HER_BIRTHDAY.day);

  if (cardHer && titleHer) {
    if (isTodayHer) {
      cardHer.classList.add("is-today");
      titleHer.innerHTML = `Cindy<br>${herAge}岁生日快乐`;
      renderCountdownValue(cardHer, true, 0, "🎉🎂");
    } else {
      cardHer.classList.remove("is-today");
      titleHer.textContent = `距离Cindy ${herAge}岁生日`;
      renderCountdownValue(cardHer, false, getDaysUntil(HER_BIRTHDAY.month, HER_BIRTHDAY.day), "");
    }
  }

  let nextHimYear = currentYear;
  if (now > new Date(currentYear, HIS_BIRTHDAY.month, HIS_BIRTHDAY.day)) nextHimYear = currentYear + 1;
  const hisAge = nextHimYear - HIS_BIRTH_YEAR;
  const isTodayHim = (now.getMonth() === HIS_BIRTHDAY.month && now.getDate() === HIS_BIRTHDAY.day);

  if (cardHim && titleHim) {
    if (isTodayHim) {
      cardHim.classList.add("is-today");
      titleHim.innerHTML = `Kai Peng<br>${hisAge}岁生日快乐`;
      renderCountdownValue(cardHim, true, 0, "🎉🎂");
    } else {
      cardHim.classList.remove("is-today");
      titleHim.textContent = `距离Kai Peng ${hisAge}岁生日`;
      renderCountdownValue(cardHim, false, getDaysUntil(HIS_BIRTHDAY.month, HIS_BIRTHDAY.day), "");
    }
  }
}

/* ========== 统一的每秒 tick ========== */
let globalTickTimer = null;
function startGlobalTick() {
  if (globalTickTimer) return;
  globalTickTimer = setInterval(() => {
    updateCounter();
    updateCountdowns();
  }, 1000);
}
function stopGlobalTick() {
  if (globalTickTimer) {
    clearInterval(globalTickTimer);
    globalTickTimer = null;
  }
}
updateCountdowns();
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    stopGlobalTick();
  } else {
    updateCounter();
    updateCountdowns();
    startGlobalTick();
  }
});
window.addEventListener("focus", () => {
  updateCounter();
  updateCountdowns();
});

window.addEventListener("load", () => {
  milestoneFill.style.width = "0%";
  milestoneMarker.style.left = "0%";
  setTimeout(updateMilestone, 500);
  setTimeout(() => { animateNumber(daysEl, realDays, 3500); }, 500);
  setTimeout(() => {
    updateCounter();
    updateCountdowns();
    startGlobalTick();
  }, 4000);
});

const loveWords = ["喜欢你！", "贴贴~", "今天也很想你", "薛之谦！", "❤️", "抱抱", "喵🐱", "￣3￣", "平凡但幸福"];
const normalMarker = document.getElementById("milestone-marker");
const clockMarker = document.getElementById("clock-m-marker");

function jumpAndSpeak(markerEl, event) {
  if (!markerEl) return;
  markerEl.classList.remove("jump");
  void markerEl.offsetWidth;
  markerEl.classList.add("jump");
  
  const randomWord = loveWords[Math.floor(Math.random() * loveWords.length)];
  const bubble = document.createElement("div");
  bubble.textContent = randomWord;
  
  const isFunTheme = document.body.classList.contains("theme-fun");
  const textColor = isFunTheme ? "#0a0a0f" : "#ffffff";
  
  bubble.style.cssText = `
    position: absolute; top: -30px; left: 50%; transform: translateX(-50%);
    background: var(--main); 
    color: ${textColor};
    padding: 4px 10px; border-radius: 10px;
    font-size: 12px; font-weight: bold; white-space: nowrap; pointer-events: none;
    animation: bubblePop 2.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; z-index: 99;
  `;
  markerEl.appendChild(bubble);
  setTimeout(() => bubble.remove(), 1000);
}

if (clockMarker) clockMarker.addEventListener("click", () => jumpAndSpeak(clockMarker));

/* ========== 8. 照片墙 ========== */
const wallPhotos = [
  "images/photowall/photo12.jpg", "images/photowall/photo11.jpg", "images/photowall/photo10.jpg",
  "images/photowall/photo9.jpg", "images/photowall/photo8.jpg", "images/photowall/photo7.jpg",
  "images/photowall/photo6.jpg", "images/photowall/photo5.jpg", "images/photowall/photo4.jpg",
  "images/photowall/photo3.jpg", "images/photowall/photo2.jpg", "images/photowall/photo1.jpg"
];

const photoWall = document.getElementById("photo-wall");
if (photoWall) {
  wallPhotos.forEach(src => {
    const img = document.createElement("img");
    img.src = src;
    img.alt = "我们的照片";
    img.addEventListener("click", () => openLightbox(img.src, img));
    photoWall.appendChild(img);
  });
}

/* ========== 9. 节点导航 ========== */
const jumpNav = document.getElementById("jump-nav");
const jumpNavBtn = document.getElementById("jump-nav-btn");
const jumpNavMenu = document.getElementById("jump-nav-menu");
const photoSection = document.querySelector(".photo-wall-section");
const endingEl = document.querySelector(".ending");
const yearGroups = document.querySelectorAll(".year-group");
const jumpTargets = [];

jumpTargets.push({ label: "顶部", getEl: () => document.querySelector("header") });
yearGroups.forEach(group => {
  const yearText = group.querySelector(".year-header span")?.textContent?.trim();
  if (yearText) jumpTargets.push({ label: yearText, getEl: () => group, isYear: true });
});
if (endingEl) {
  jumpTargets.push({
    label: "最近", isYear: true,
    getEl: () => {
      const allEvents = document.querySelectorAll(".timeline .event");
      return allEvents[allEvents.length - 1] || endingEl;
    }
  });
}
if (photoSection) jumpTargets.push({ label: "照片墙", getEl: () => photoSection });

const slotSection = document.querySelector(".slot-section");
if (slotSection) jumpTargets.push({ label: "游戏机", getEl: () => slotSection });

function renderJumpMenu() {
  if (!jumpNavMenu) return;
  jumpNavMenu.innerHTML = "";
  jumpTargets.forEach((target, index) => {
    const btn = document.createElement("button");
    btn.className = "jump-nav-item";
    btn.type = "button";
    btn.textContent = target.label;
    btn.dataset.index = index;
    btn.addEventListener("click", () => {
      const el = target.getEl();
      if (!el) return;
      if (target.isYear) {
        const group = el;
        if (group.classList.contains("collapsed")) group.querySelector(".year-header")?.click();
      }
      const targetTop = window.scrollY + el.getBoundingClientRect().top - 20;
      window.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
      closeJumpMenu();
    });
    jumpNavMenu.appendChild(btn);
  });
}
renderJumpMenu();

function openJumpMenu() { jumpNav?.classList.add("open"); updateCurrentJumpItem(); }
function closeJumpMenu() { jumpNav?.classList.remove("open"); }

if (jumpNavBtn) {
  jumpNavBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    jumpNav.classList.contains("open") ? closeJumpMenu() : openJumpMenu();
  });
}

document.addEventListener("click", (e) => {
  if (jumpNav && jumpNav.classList.contains("open") && !jumpNav.contains(e.target)) closeJumpMenu();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeJumpMenu();
});

function updateCurrentJumpItem() {
  if (!jumpNavMenu) return;
  const scrollPos = window.scrollY + window.innerHeight * 0.35;
  let activeIndex = 0;
  jumpTargets.forEach((target, index) => {
    const el = target.getEl();
    if (el && scrollPos >= window.scrollY + el.getBoundingClientRect().top) activeIndex = index;
  });
  jumpNavMenu.querySelectorAll(".jump-nav-item").forEach(btn => {
    btn.classList.toggle("current", Number(btn.dataset.index) === activeIndex);
  });
}
window.addEventListener("scroll", () => {
  if (jumpNav && jumpNav.classList.contains("open")) updateCurrentJumpItem();
});

/* ========== 10. 时钟模式 ========== */
const clockBtn = document.getElementById("clock-btn");
const clockOverlay = document.getElementById("clock-overlay");
const closeClockMobile = document.getElementById("close-clock-mobile");
const toggleBtn = document.getElementById("clock-toggle-btn");
const ampmDisplay = document.getElementById("clock-ampm");
const dateDisplay = document.getElementById("clock-date");
const dateToggleBtn = document.getElementById("clock-date-toggle-btn");

let is12HourFormat = localStorage.getItem("clockFormat") === "12";
if (is12HourFormat && toggleBtn) toggleBtn.textContent = "12小时制";

let dateFormatIndex = parseInt(localStorage.getItem("clockDateFormat") || "0");
if (dateToggleBtn) dateToggleBtn.textContent = "日期格式";

if (toggleBtn) {
  toggleBtn.addEventListener("click", () => {
    is12HourFormat = !is12HourFormat;
    toggleBtn.textContent = is12HourFormat ? "12小时制" : "24小时制";
    localStorage.setItem("clockFormat", is12HourFormat ? "12" : "24");
    updateClock();
  });
}

if (dateToggleBtn) {
  dateToggleBtn.addEventListener("click", () => {
    dateFormatIndex = (dateFormatIndex + 1) % 4;
    localStorage.setItem("clockDateFormat", String(dateFormatIndex));
    updateClock();
  });
}

function initFlipClock() {
  const flipClock = document.getElementById("flip-clock");
  if (!flipClock) return;
  flipClock.innerHTML = `
    <div class="flip-digit" id="clock-h1">0</div><div class="flip-digit" id="clock-h2">0</div>
    <div class="flip-colon">:</div>
    <div class="flip-digit" id="clock-m1">0</div><div class="flip-digit" id="clock-m2">0</div>
    <div class="flip-colon">:</div>
    <div class="flip-digit" id="clock-s1">0</div><div class="flip-digit" id="clock-s2">0</div>
  `;
}
initFlipClock();

function flipDigit(id, newValue) {
  const el = document.getElementById(id);
  if (!el || el.textContent === String(newValue)) return;
  el.style.opacity = "0.3";
  el.style.transform = "scaleY(0.8)";
  setTimeout(() => {
    el.textContent = newValue;
    el.style.opacity = "1";
    el.style.transform = "scaleY(1)";
  }, 150);
}

function formatDate(now) {
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  if (dateFormatIndex === 0) return `${yyyy}-${mm}-${dd}`;
  if (dateFormatIndex === 1) return `${dd}/${mm}/${yyyy}`;
  if (dateFormatIndex === 2) return `${mm}/${dd}/${yyyy}`;
  const monthsEn = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${now.getDate()} ${monthsEn[now.getMonth()]} ${yyyy}`;
}

function setCdCard(boxEl, titleEl, cdValueContainerEl, isToday, titleHtml, normalTitle, days, todayEmoji) {
  if (!boxEl || !titleEl || !cdValueContainerEl) return;
  if (isToday) {
    boxEl.classList.add("is-today");
    titleEl.innerHTML = titleHtml;
    if (cdValueContainerEl.innerHTML !== `<span style="font-size:1.5rem;letter-spacing:2px;color:var(--main);font-weight:bold;">${todayEmoji}</span>`) {
      cdValueContainerEl.innerHTML = `<span style="font-size:1.5rem;letter-spacing:2px;color:var(--main);font-weight:bold;">${todayEmoji}</span>`;
    }
  } else {
    boxEl.classList.remove("is-today");
    titleEl.innerHTML = normalTitle;
    if (cdValueContainerEl.innerHTML.indexOf("天") === -1 || cdValueContainerEl.querySelector("span")?.textContent !== String(days)) {
      cdValueContainerEl.innerHTML = `<span>${days}</span> 天`;
    }
  }
}

function updateClock() {
  if (!clockOverlay.classList.contains("show")) return;
  const now = getMalaysiaNow();
  let hours = now.getHours();
  let ampm = "";
  if (is12HourFormat) {
    ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    hours = hours ? hours : 12;
    if(ampmDisplay) { ampmDisplay.textContent = ampm; ampmDisplay.style.opacity = "1"; }
  } else {
    if(ampmDisplay) { ampmDisplay.textContent = ""; ampmDisplay.style.opacity = "0"; }
  }
  if (dateDisplay) dateDisplay.textContent = formatDate(now);

  const hh = String(hours).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');

  flipDigit("clock-h1", hh[0]); flipDigit("clock-h2", hh[1]);
  flipDigit("clock-m1", mm[0]); flipDigit("clock-m2", mm[1]);
  flipDigit("clock-s1", ss[0]); flipDigit("clock-s2", ss[1]);

  const days = getCurrentDays();
  const clockDaysEl = document.getElementById("clock-days");
  if (clockDaysEl) clockDaysEl.textContent = days.toLocaleString();

  const today = getMalaysiaNow();
  today.setHours(0, 0, 0, 0);
  const currentYear = today.getFullYear();
  const isTodayAnn = (today.getMonth() === ANNIVERSARY.month && today.getDate() === ANNIVERSARY.day);
  const isTodayHer = (today.getMonth() === HER_BIRTHDAY.month && today.getDate() === HER_BIRTHDAY.day);
  const isTodayHim = (today.getMonth() === HIS_BIRTHDAY.month && today.getDate() === HIS_BIRTHDAY.day);

  const clockBoxAnn = document.querySelector(".left-col .box-cd");
  const clockBoxHer = document.querySelector(".right-col .box-cd");
  const clockBoxHim = document.querySelector(".right-col .box-cd:last-child");

  let nextAnnYear = currentYear;
  if (today > new Date(currentYear, ANNIVERSARY.month, ANNIVERSARY.day)) nextAnnYear = currentYear + 1;
  const anniversaryCount = nextAnnYear - START_YEAR;
  const clockTitleAnn = document.getElementById("clock-title-ann");
  setCdCard(clockBoxAnn, clockTitleAnn, clockTitleAnn ? clockTitleAnn.nextElementSibling : null, isTodayAnn,
    `第 ${anniversaryCount} 周年<br>纪念日快乐`,
    anniversaryCount === 1 ? "距离 1 周年<br>纪念日" : `距离 ${anniversaryCount} 周年<br>纪念日`,
    getDaysUntil(ANNIVERSARY.month, ANNIVERSARY.day), "❤️❤️");

  let nextHerYear = currentYear;
  if (today > new Date(currentYear, HER_BIRTHDAY.month, HER_BIRTHDAY.day)) nextHerYear = currentYear + 1;
  const herAge = nextHerYear - HER_BIRTH_YEAR;
  const clockTitleHer = document.getElementById("clock-title-her");
  setCdCard(clockBoxHer, clockTitleHer, clockTitleHer ? clockTitleHer.nextElementSibling : null, isTodayHer,
    `Cindy<br>${herAge}岁生日快乐`, `距离Cindy<br>${herAge}岁生日`,
    getDaysUntil(HER_BIRTHDAY.month, HER_BIRTHDAY.day), "🎉🎂");

  let nextHimYear = currentYear;
  if (today > new Date(currentYear, HIS_BIRTHDAY.month, HIS_BIRTHDAY.day)) nextHimYear = currentYear + 1;
  const hisAge = nextHimYear - HIS_BIRTH_YEAR;
  const clockTitleHim = document.getElementById("clock-title-him");
  setCdCard(clockBoxHim, clockTitleHim, clockTitleHim ? clockTitleHim.nextElementSibling : null, isTodayHim,
    `Kai Peng<br>${hisAge}岁生日快乐`, `距离Kai Peng<br>${hisAge}岁生日`,
    getDaysUntil(HIS_BIRTHDAY.month, HIS_BIRTHDAY.day), "🎉🎂");

  const percent = Math.min((days / 3650) * 100, 100);
  const fillEl = document.getElementById("clock-m-fill");
  const markerEl = document.getElementById("clock-m-marker");
  if (fillEl) fillEl.style.width = percent + "%";
  if (markerEl) markerEl.style.left = percent + "%";

  const barContainer = document.querySelector(".clock-m-bar");
  const labelsContainer = document.getElementById("clock-m-labels");

  if (barContainer && labelsContainer && labelsContainer.children.length === 0) {
    for (let i = 0; i < 11; i++) {
      const day = Math.round((3650 / 10) * i);
      const p = (day / 3650) * 100;
      const node = document.createElement("div");
      node.className = "clock-m-node";
      node.style.left = p + "%";
      node.dataset.day = day;
      barContainer.appendChild(node);

      const lbl = document.createElement("div");
      lbl.className = "clock-m-label";
      lbl.style.left = p + "%";
      lbl.textContent = i === 0 ? "相遇" : (day / 365).toFixed(0) + "年";
      labelsContainer.appendChild(lbl);
    }
  }
  if (barContainer && labelsContainer) {
    const allNodes = barContainer.querySelectorAll(".clock-m-node");
    const allLabels = labelsContainer.querySelectorAll(".clock-m-label");
    allNodes.forEach((node, i) => {
      if (parseInt(node.dataset.day) <= days) {
        node.classList.add("passed"); if (allLabels[i]) allLabels[i].classList.add("passed");
      } else {
        node.classList.remove("passed"); if (allLabels[i]) allLabels[i].classList.remove("passed");
      }
    });
  }
}

let clockTimeout = null;
let hideButtonsTimer = null;

function clockTick() {
  if (!clockOverlay.classList.contains("show")) return;
  updateClock();
  clockTimeout = setTimeout(clockTick, 1000 - getMalaysiaNow().getMilliseconds());
}

function resetHideTimer() {
  if (!document.body.classList.contains("in-clock-mode")) return;
  document.body.classList.remove("hide-buttons");
  if (hideButtonsTimer) clearTimeout(hideButtonsTimer);
  hideButtonsTimer = setTimeout(() => {
    if (document.body.classList.contains("in-clock-mode")) document.body.classList.add("hide-buttons");
  }, 3000);
}

function toggleClock(enter) {
  if (enter) {
    clockOverlay.classList.add("show");
    document.body.classList.add("in-clock-mode");
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    clockBtn.innerHTML = "❌";
    clockBtn.title = "退出时钟模式";
    if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
    if (clockTimeout) { clearTimeout(clockTimeout); clockTimeout = null; }
    clockTick(); resetHideTimer();
  } else {
    clockOverlay.classList.remove("show");
    document.body.classList.remove("in-clock-mode");
    document.body.classList.remove("hide-buttons");
    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";
    clockBtn.innerHTML = "⏰";
    clockBtn.title = "进入时钟模式";
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    if (clockTimeout) { clearTimeout(clockTimeout); clockTimeout = null; }
    if (hideButtonsTimer) { clearTimeout(hideButtonsTimer); hideButtonsTimer = null; }
  }
}

clockBtn.addEventListener("click", () => {
  toggleClock(!clockOverlay.classList.contains("show"));
  if (typeof closeLayoutMenu === "function") closeLayoutMenu();
});
if (closeClockMobile) closeClockMobile.addEventListener("click", () => toggleClock(false));
clockOverlay.addEventListener("click", (e) => { if (!e.target.closest('.theme-btn')) resetHideTimer(); });
clockBtn.addEventListener("mouseenter", () => { if (hideButtonsTimer) clearTimeout(hideButtonsTimer); document.body.classList.remove("hide-buttons"); });
clockBtn.addEventListener("mouseleave", resetHideTimer);
themeBtn.addEventListener("mouseenter", () => { if (hideButtonsTimer) clearTimeout(hideButtonsTimer); document.body.classList.remove("hide-buttons"); });
themeBtn.addEventListener("mouseleave", resetHideTimer);

const layoutPicker = document.getElementById("layout-picker");
const layoutPickerToggle = document.getElementById("layout-picker-toggle");
const layoutPickerCurrent = document.getElementById("layout-picker-current");
const layoutOptions = document.querySelectorAll(".layout-option");
const clockContainer = document.querySelector(".clock-container");
const LAYOUT_NAMES = ["网格布局", "左右分屏", "上下结构", "极简时钟"];

let currentLayoutIndex = parseInt(localStorage.getItem("clockLayoutIndex")) || 0;
if (isNaN(currentLayoutIndex) || currentLayoutIndex < 0 || currentLayoutIndex > 3) currentLayoutIndex = 0;

function applyLayout() {
  if (!clockContainer) return;
  clockContainer.classList.remove("layout-minimal", "layout-stacked", "layout-pure");
  if (currentLayoutIndex === 1) clockContainer.classList.add("layout-minimal");
  else if (currentLayoutIndex === 2) clockContainer.classList.add("layout-stacked");
  else if (currentLayoutIndex === 3) clockContainer.classList.add("layout-pure");

  if (layoutPickerCurrent) layoutPickerCurrent.textContent = LAYOUT_NAMES[currentLayoutIndex];
  layoutOptions.forEach(opt => opt.classList.toggle("active", parseInt(opt.dataset.layout) === currentLayoutIndex));
  localStorage.setItem("clockLayoutIndex", currentLayoutIndex);
}

function openLayoutMenu() { if (layoutPicker) layoutPicker.classList.add("open"); }
function closeLayoutMenu() { if (layoutPicker) layoutPicker.classList.remove("open"); }

if (layoutPickerToggle) {
  layoutPickerToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    layoutPicker.classList.contains("open") ? closeLayoutMenu() : openLayoutMenu();
  });
}

layoutOptions.forEach(opt => {
  opt.addEventListener("click", (e) => {
    e.stopPropagation();
    const idx = parseInt(opt.dataset.layout);
    if (!isNaN(idx) && idx >= 0 && idx <= 3) {
      currentLayoutIndex = idx; applyLayout(); closeLayoutMenu();
    }
  });
});

document.addEventListener("click", (e) => {
  if (layoutPicker && layoutPicker.classList.contains("open") && !layoutPicker.contains(e.target)) closeLayoutMenu();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && layoutPicker && layoutPicker.classList.contains("open")) closeLayoutMenu();
});
applyLayout();

let letterScrollLocked = false;
function preventLetterBgScroll(e) {
  if (!letterScrollLocked) return;
  if (!e.target.closest('.letter-paper') && e.cancelable) e.preventDefault();
}

function openLetter(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.style.display = 'flex';
    letterScrollLocked = true;
    window.addEventListener('wheel', preventLetterBgScroll, { passive: false });
    window.addEventListener('touchmove', preventLetterBgScroll, { passive: false });
    document.body.classList.add('hide-buttons');
    setTimeout(() => modal.classList.add('show'), 10);
  }
}

function closeLetter(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.remove('show');
    letterScrollLocked = false;
    window.removeEventListener('wheel', preventLetterBgScroll);
    window.removeEventListener('touchmove', preventLetterBgScroll);
    document.body.classList.remove('hide-buttons');
    setTimeout(() => modal.style.display = 'none', 400);
  }
}

/* ========== 完整功能的音乐播放器 ========== */
const bgm = document.getElementById("bgm");
const musicControls = document.getElementById("music-controls");
const musicToggleBtn = document.getElementById("music-toggle-btn");
const musicPrevBtn = document.getElementById("music-prev-btn");
const musicNextBtn = document.getElementById("music-next-btn");
const musicRandomBtn = document.getElementById("music-random-btn");
const musicListBtn = document.getElementById("music-list-btn");
const musicListContainer = document.getElementById("music-list");
const musicCurrentTitle = document.getElementById("music-current-title");

const MUSIC_PLAYLIST = [
  { title: "刻在我心底的名字", src: "music/kezaixindi.mp3" },
  { title: "任性", src: "music/renxing.mp3" },
  { title: "如果可以", src: "music/ruguokeyi.mp3" },
  { title: "想见你想见你想见你", src: "music/xiangjianni.mp3" },
  { title: "初爱-日", src: "music/firstlove.mp3" }
];

let currentTrackIndex = 0;
let isRandomMusic = false;
let isMusicEnabled = false;
let fadeInterval = null;
const MUSIC_VOLUME = 1;
let isHoveringMusic = false, isTouchingMusic = false, lastInteractionTime = 0;

function refreshMusicInteractionTimer() {
  lastInteractionTime = Date.now();

  if (document.body.classList.contains("in-clock-mode")) {
    resetHideTimer();
  }
}

function setMusicMutedState() {
  musicControls.classList.remove("state-collapsed");
  musicToggleBtn.title = "开启音乐";
  const expandedContent = document.querySelector(".music-expanded-content");
  if (expandedContent) { expandedContent.style.opacity = "0"; expandedContent.style.pointerEvents = "none"; }
}

function setMusicExpandedState() {
  musicControls.classList.remove("state-collapsed");
  musicToggleBtn.title = "暂停音乐";
  lastInteractionTime = Date.now();
  const expandedContent = document.querySelector(".music-expanded-content");
  if (expandedContent) { expandedContent.style.opacity = "1"; expandedContent.style.pointerEvents = "auto"; }
}

function setMusicCollapsedState() {
  if (!isMusicEnabled) return;
  musicControls.classList.add("state-collapsed");
  musicToggleBtn.title = "展开控制";
  const expandedContent = document.querySelector(".music-expanded-content");
  if (expandedContent) { expandedContent.style.opacity = "0"; expandedContent.style.pointerEvents = "none"; }
}

setInterval(() => {
  if (!isMusicEnabled || musicControls.classList.contains("state-collapsed") || musicControls.classList.contains("is-open")) return;
  if (isHoveringMusic || isTouchingMusic) return;
  if (Date.now() - lastInteractionTime > 2000) setMusicCollapsedState();
}, 500);

function renderMusicList() {
  if (!musicListContainer) return;
  musicListContainer.innerHTML = "";
  MUSIC_PLAYLIST.forEach((track, index) => {
    const btn = document.createElement("button");
    btn.className = "music-item" + (index === currentTrackIndex ? " active" : "");
    btn.textContent = track.title;
    btn.title = track.title;
    btn.addEventListener("click", () => {
      loadMusicTrack(index, isMusicEnabled);
      if (musicControls) musicControls.classList.remove("is-open");
      lastInteractionTime = Date.now();
    });
    musicListContainer.appendChild(btn);
  });
}

function updateMusicUI() {
  if (!musicControls || !musicToggleBtn) return;
  musicControls.classList.toggle("is-muted", !isMusicEnabled);
  if (musicCurrentTitle) {
    musicCurrentTitle.textContent = MUSIC_PLAYLIST[currentTrackIndex].title;
    musicCurrentTitle.classList.remove("scrolling");
    musicCurrentTitle.style.transform = "translateX(0)";
    musicCurrentTitle.style.removeProperty("--scroll-distance");
    setTimeout(() => {
      const containerWidth = musicCurrentTitle.parentElement.offsetWidth;
      const textWidth = musicCurrentTitle.scrollWidth;
      if (textWidth > containerWidth && containerWidth > 0) {
        const scrollDistance = textWidth - containerWidth + 10;
        musicCurrentTitle.style.setProperty("--scroll-distance", `-${scrollDistance}px`);
        const duration = Math.max(3, scrollDistance * 0.1);
        musicCurrentTitle.style.animationDuration = `${duration}s`;
        musicCurrentTitle.classList.add("scrolling");
      }
    }, 400);
  }
  if (musicRandomBtn) {
    musicRandomBtn.classList.toggle("active", isRandomMusic);
    musicRandomBtn.title = isRandomMusic ? "随机播放：开启" : "随机播放：关闭";
  }
  renderMusicList();
}

function fadeAudio(targetVolume, callback) {
  if (!bgm) return;
  clearInterval(fadeInterval);
  const step = 0.05, intervalTime = 50;
  fadeInterval = setInterval(() => {
    const currentVolume = bgm.volume;
    const nextVolume = currentVolume < targetVolume ? Math.min(currentVolume + step, targetVolume) : Math.max(currentVolume - step, targetVolume);
    bgm.volume = nextVolume;
    if (nextVolume === targetVolume) {
      clearInterval(fadeInterval);
      fadeInterval = null;
      if (callback) callback();
    }
  }, intervalTime);
}

function loadMusicTrack(index, autoplay = false) {
  if (!bgm || !MUSIC_PLAYLIST.length) return;
  currentTrackIndex = (index + MUSIC_PLAYLIST.length) % MUSIC_PLAYLIST.length;
  const track = MUSIC_PLAYLIST[currentTrackIndex];
  lastInteractionTime = Date.now();
  if (isMusicEnabled && !bgm.paused) {
    fadeAudio(0, () => {
      bgm.pause(); bgm.src = track.src; bgm.load(); updateMusicUI();
      if (autoplay && isMusicEnabled) {
        bgm.volume = 0;
        bgm.play().then(() => { fadeAudio(MUSIC_VOLUME); setMusicExpandedState(); }).catch(() => {
          isMusicEnabled = false; updateMusicUI(); setMusicMutedState();
        });
      }
    });
  } else {
    bgm.pause(); bgm.src = track.src; bgm.load(); updateMusicUI();
    if (autoplay && isMusicEnabled) {
      bgm.volume = 0;
      bgm.play().then(() => { fadeAudio(MUSIC_VOLUME); setMusicExpandedState(); }).catch(() => {
        isMusicEnabled = false; updateMusicUI(); setMusicMutedState();
      });
    }
  }
}

function playNextTrack() {
  if (MUSIC_PLAYLIST.length <= 1) return;
  let nextIndex;
  if (isRandomMusic) { do { nextIndex = Math.floor(Math.random() * MUSIC_PLAYLIST.length); } while (nextIndex === currentTrackIndex); }
  else { nextIndex = (currentTrackIndex + 1) % MUSIC_PLAYLIST.length; }
  loadMusicTrack(nextIndex, isMusicEnabled);
}

function playPrevTrack() {
  if (MUSIC_PLAYLIST.length <= 1) return;
  let prevIndex;
  if (isRandomMusic) { do { prevIndex = Math.floor(Math.random() * MUSIC_PLAYLIST.length); } while (prevIndex === currentTrackIndex); }
  else { prevIndex = (currentTrackIndex - 1 + MUSIC_PLAYLIST.length) % MUSIC_PLAYLIST.length; }
  loadMusicTrack(prevIndex, isMusicEnabled);
}

musicToggleBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  refreshMusicInteractionTimer();
  if (!isMusicEnabled) {
    isMusicEnabled = true;
    bgm.volume = 0;
    bgm.play().then(() => { updateMusicUI(); fadeAudio(MUSIC_VOLUME); setMusicExpandedState(); }).catch(() => {
      isMusicEnabled = false; setMusicMutedState();
    });
  } else if (musicControls.classList.contains("state-collapsed")) {
    setMusicExpandedState();
  } else {
    isMusicEnabled = false; updateMusicUI();
    fadeAudio(0, () => bgm.pause());
    setMusicMutedState(); musicControls.classList.remove("is-open");
  }
});

musicControls.addEventListener("click", (e) => {
  lastInteractionTime = Date.now();
  if (typeof resetHideTimer === "function" && document.body.classList.contains("in-clock-mode")) resetHideTimer();
  if (e.target.closest("#music-toggle-btn") || e.target.closest("#music-list-btn")) return;
  if (isMusicEnabled && !musicControls.classList.contains("state-collapsed")) setMusicExpandedState();
});

if (musicNextBtn) {
  musicNextBtn.addEventListener("click", () => {
    refreshMusicInteractionTimer();
    playNextTrack();
  });
}

if (musicPrevBtn) {
  musicPrevBtn.addEventListener("click", () => {
    refreshMusicInteractionTimer();
    playPrevTrack();
  });
}

if (musicRandomBtn) {
  musicRandomBtn.addEventListener("click", () => {
    refreshMusicInteractionTimer();

    isRandomMusic = !isRandomMusic;
    updateMusicUI();

    if (isRandomMusic && MUSIC_PLAYLIST.length > 1) {
      playNextTrack();
    }
  });
}
if (musicListBtn) {
  musicListBtn.addEventListener("click", (e) => {
    e.stopPropagation();

    refreshMusicInteractionTimer();

    musicControls.classList.toggle("is-open");
  });
}

document.addEventListener("click", (e) => {
  if (musicControls && musicControls.classList.contains("is-open") && !musicControls.contains(e.target)) {
    musicControls.classList.remove("is-open");
    lastInteractionTime = Date.now();
  }
});

bgm.addEventListener("ended", () => { if (isMusicEnabled) playNextTrack(); });

musicControls.addEventListener("mouseenter", () => { isHoveringMusic = true; lastInteractionTime = Date.now(); if (typeof resetHideTimer === "function" && document.body.classList.contains("in-clock-mode")) resetHideTimer(); });
musicControls.addEventListener("mousemove", () => { lastInteractionTime = Date.now(); if (typeof resetHideTimer === "function" && document.body.classList.contains("in-clock-mode")) resetHideTimer(); });
musicControls.addEventListener("mouseleave", () => { isHoveringMusic = false; lastInteractionTime = Date.now(); });
musicControls.addEventListener("touchstart", () => { isTouchingMusic = true; lastInteractionTime = Date.now(); if (typeof resetHideTimer === "function" && document.body.classList.contains("in-clock-mode")) resetHideTimer(); }, { passive: true });
musicControls.addEventListener("touchend", () => { isTouchingMusic = false; lastInteractionTime = Date.now(); }, { passive: true });

bgm.volume = 0;
loadMusicTrack(0);
updateMusicUI();
setMusicMutedState();

/* ========== 加载遮罩层 ========== */
const loadingScreen = document.getElementById("loading-screen");
if (sessionStorage.getItem("hasVisited")) {
  if (loadingScreen) loadingScreen.style.display = "none";
} else {
  sessionStorage.setItem("hasVisited", "true");
  let progress = 0;
  const loaderBar = document.getElementById("loader-bar");
  const progressInterval = setInterval(() => {
    progress += Math.random() * 10 + 5;
    if (progress > 90) progress = 90;
    if (loaderBar) loaderBar.style.width = progress + "%";
  }, 200);
  window.addEventListener("load", () => {
    clearInterval(progressInterval);
    if (loaderBar) loaderBar.style.width = "100%";
    setTimeout(() => {
      if (loadingScreen) loadingScreen.classList.add("hidden");
      setTimeout(() => { if (loadingScreen) loadingScreen.remove(); }, 800);
    }, 300);
  });
}

/* ========== 25. 老虎机（网页底部）========== */
(function initSlotMachine() {
  const machine = document.getElementById("slot-machine");
  if (!machine) return;

  const reelEls = [
    document.getElementById("slot-reel-1"),
    document.getElementById("slot-reel-2"),
    document.getElementById("slot-reel-3")
  ];
  if (reelEls.some(el => !el)) return;

  const ITEM_SIZE = 120;
  const ITEM_SIZE_MOBILE = 86;
  const WINDOW_SIZE = 360;
  const WINDOW_SIZE_MOBILE = 258;

  function getItemSize() { return window.matchMedia("(max-width: 700px)").matches ? ITEM_SIZE_MOBILE : ITEM_SIZE; }
  function getWindowSize() { return window.matchMedia("(max-width: 700px)").matches ? WINDOW_SIZE_MOBILE : WINDOW_SIZE; }

  const FUN_SLOT_IMAGES = [
    "images/machine/joker/bathjoker.png",
    "images/machine/joker/whitejoker.png",
    "images/machine/joker/studentjoker.png",
    "images/machine/joker/woffjoker.png",
    "images/machine/joker/pinkjoker.png"
  ];

  const ROMANTIC_IMAGES = [
    "images/machine/romantic/desaru.png",
    "images/machine/romantic/genting.png",
    "images/machine/romantic/home.png",
    "images/machine/romantic/osoto.png",
    "images/machine/romantic/street.png",
    "images/machine/romantic/xiaod.png"
  ];

  function getImageList() {
    return document.body.classList.contains("theme-fun") ? FUN_SLOT_IMAGES : ROMANTIC_IMAGES;
  }
  function getTypeCount() {
    return document.body.classList.contains("theme-fun") ? 5 : 6;
  }

  const POOL_SIZE = 6; 
  const R = 200;
  
  const reelStates = reelEls.map(reel => {
    const pool = [];
    for (let i = 0; i < POOL_SIZE; i++) {
      const item = document.createElement("div");
      item.className = "slot-item";
      const img = document.createElement("img");
      img.alt = "";
      item.appendChild(img);
      reel.appendChild(item);
      pool.push({ el: item, img, virtualIndex: -1, lastSrc: "" });
    }
    return { reel, pool };
  });

  function mod(n, m) { return ((n % m) + m) % m; }

  function setItemImage(node, typeCount) {
    const list = getImageList();
    const src = list[mod(node.virtualIndex, typeCount)];
    if (node.lastSrc !== src) {
      node.img.src = src;
      node.lastSrc = src;
    }
  }

  function renderReel(state, currentY, itemSize, windowSize) {
    const { pool } = state;
    const typeCount = getTypeCount();
    const windowCenter = windowSize / 2;

    const centerVirtual = (windowCenter - itemSize / 2 - currentY) / itemSize;
    const baseIndex = Math.round(centerVirtual);

    for (let i = 0; i < POOL_SIZE; i++) {
      const node = pool[i];
      const vIndex = baseIndex + (i - 2);
      
      if (node.virtualIndex !== vIndex) {
        node.virtualIndex = vIndex;
        setItemImage(node, typeCount);
      }

      const itemCenterY = vIndex * itemSize + itemSize / 2 + currentY;
      const dy = itemCenterY - windowCenter;

      if (Math.abs(dy) > itemSize * 1.5) {
        node.el.style.display = "none";
        continue;
      }

      node.el.style.display = "block";

      const theta = Math.asin(Math.max(-1, Math.min(1, dy / R)));
      const yTranslate = Math.sin(theta) * R - dy;
      const zTranslate = Math.cos(theta) * R - R;
      const rotateX = -theta * (180 / Math.PI);
      const scaleY = Math.max(0.25, Math.cos(theta));
      const opacity = Math.max(0.4, 1 - Math.abs(theta) * 1.0);

      node.el.style.transform = `translateY(${yTranslate}px) translateZ(${zTranslate}px) rotateX(${rotateX}deg) scaleY(${scaleY})`;
      node.el.style.opacity = opacity;
    }
  }

  const reelCenterIndices = [null, null, null];

  function fillReels(randomize = false) {
    const itemSize = getItemSize();
    const windowSize = getWindowSize();

    reelEls.forEach((reel, idx) => {
      const state = reelStates[idx];

      if (randomize || reelCenterIndices[idx] === null) {
        reelCenterIndices[idx] = Math.floor(Math.random() * 200) + 50;
      }

      const centerIndex = reelCenterIndices[idx];
      const initY = (windowSize / 2) -
        (centerIndex * itemSize + itemSize / 2);

      reel.style.transition = "none";
      reel.style.transform = "translateY(0px)";

      renderReel(state, initY, itemSize, windowSize);
    });
  }

  fillReels(true);

  const themeBtnEl = document.getElementById("theme-btn");
  if (themeBtnEl) {
    themeBtnEl.addEventListener("click", () => {
      setTimeout(() => fillReels(true), 60);
    });
  }

  let isSpinning = false;
  let isCelebrating = false;
  let activeConfetti = [];
  let jackpotTimer = null;

  function shootConfetti() {
    const isFun = document.body.classList.contains("theme-fun");
    const colors = isFun
      ? ["#c9a04a", "#e0b458", "#ffe08a", "#ffffff", "#8a7a68"]
      : ["#d98c8c", "#e8c4c4", "#ff9a9e", "#fecfef", "#ffd1dc", "#a1c4fd"];
    const shapes = ["square", "rect", "circle"];

    activeConfetti = [];

    for (let i = 0; i < 400; i++) {
      setTimeout(() => {
        const confetti = document.createElement("div");
        confetti.classList.add("confetti");
        confetti.classList.add(shapes[Math.floor(Math.random() * shapes.length)]);
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.left = Math.random() * 100 + "vw";
        confetti.style.setProperty("--tx", (Math.random() - 0.5) * 400 + "px");
        confetti.style.setProperty("--ty", -(Math.random() * 800 + 400) + "px");
        confetti.style.setProperty("--rot", (Math.random() * 1440 - 720) + "deg");
        confetti.style.animationDuration = (Math.random() * 1 + 5) + "s";
        document.body.appendChild(confetti);

        activeConfetti.push(confetti);

        setTimeout(() => {
          confetti.remove();
          const idx = activeConfetti.indexOf(confetti);
          if (idx > -1) activeConfetti.splice(idx, 1);
        }, 8000);
      }, i * 20);
    }
  }

  function forceEndJackpot() {
    clearTimeout(jackpotTimer);
    jackpotTimer = null;

    machine.classList.remove("jackpot");
    isCelebrating = false;
    stopJackpotSound();

    activeConfetti.forEach(el => {
      el.style.transition = "opacity 0.3s ease";
      el.style.opacity = "0";
      setTimeout(() => el.remove(), 300);
    });
    activeConfetti = [];
  }

  window.forceEndJackpot = forceEndJackpot;

  function spin() {
    if (isSpinning || isCelebrating) return;
    isSpinning = true;

    stopLeverSound();
    startLeverSound(); 

    machine.classList.add("pulling");
    machine.classList.remove("jackpot");
    setTimeout(() => machine.classList.remove("pulling"), 320);

    const itemSize = getItemSize();
    const windowSize = getWindowSize();

    let isWin = Math.random() < 0.12;
    const typeCount = getTypeCount();
    let winIndex = Math.floor(Math.random() * typeCount);

    let results = [];
    let finished = 0;
    const globalStartTime = performance.now();

    reelEls.forEach((reel, idx) => {
      const state = reelStates[idx];

      let stopIndex;
      if (isWin) {
        stopIndex = winIndex;
      } else {
        do {
          stopIndex = Math.floor(Math.random() * typeCount);
        } while (stopIndex === winIndex);
        if (results.length === 2 && results[0] === results[1] && stopIndex === results[0]) {
          stopIndex = (stopIndex + 1) % typeCount;
        }
      }
      results.push(stopIndex);

      const duration = 1200 + idx * 1000;
      const baseLoops = 8 + idx * 2;
      const totalItems = baseLoops * 30 + stopIndex;  

      const targetY = windowSize / 2 - (totalItems * itemSize + itemSize / 2);
      const startY = windowSize / 2 - (itemSize * 1 + itemSize / 2);

      renderReel(state, startY, itemSize, windowSize);

      function step(now) {
        const elapsed = now - globalStartTime;
        if (elapsed < duration) {
          const t = elapsed / duration;
          const eased = 1 - Math.pow(1 - t, 3);
          const y = startY + (targetY - startY) * eased;
          renderReel(state, y, itemSize, windowSize);
          requestAnimationFrame(step);
        } else {
          renderReel(state, targetY, itemSize, windowSize);
          reelCenterIndices[idx] = totalItems;

          playSfx("music/soundeff/stop.mp3", 0.55);

          finished++;
          if (finished === reelEls.length) {
            stopLeverSound();
            isSpinning = false;
            if (isWin) {
              startJackpotSound(); 
              machine.classList.add("jackpot");
              isCelebrating = true;
              shootConfetti();
              setTimeout(() => showCoupon(), 1200);

              clearTimeout(jackpotTimer);
              jackpotTimer = setTimeout(() => {
                machine.classList.remove("jackpot");
                isCelebrating = false;
                stopJackpotSound();
                jackpotTimer = null;
              }, 8000);
            }
          }
        }
      }
      requestAnimationFrame(step);
    });
  }

  machine.addEventListener("click", spin);

  let resizeTimer = null;

  window.addEventListener("resize", () => {
    if (resizeTimer) clearTimeout(resizeTimer);

    resizeTimer = setTimeout(() => {
      if (isSpinning) return;
      fillReels(false);
    }, 200);
  });
})();

/* ========== 26. 声音与音效 ========== */

function playSfx(src, volume = 0.6) {
  const a = new Audio(src);
  a.volume = volume;
  a.play().catch(() => {});
}

normalMarker.addEventListener("click", () => {
  playSfx("music/soundeff/jump.mp3");
  jumpAndSpeak(normalMarker);
});

let leverSound = null;

function startLeverSound() {
  if (leverSound) return;
  leverSound = new Audio("music/soundeff/roll.mp3");
  leverSound.loop = true;
  leverSound.volume = 0.5;
  leverSound.play().catch(() => {});
}

function stopLeverSound() {
  if (!leverSound) return;
  leverSound.pause();
  leverSound.currentTime = 0;
  leverSound = null;
}

let jackpotSound = null;

function startJackpotSound() {
  if (jackpotSound) return;
  jackpotSound = new Audio("music/soundeff/win.mp3");
  jackpotSound.loop = true;
  jackpotSound.volume = 0.5;
  jackpotSound.play().catch(() => {});
}

function stopJackpotSound() {
  if (!jackpotSound) return;
  jackpotSound.pause();
  jackpotSound.currentTime = 0;
  jackpotSound = null;
}

/* ========== 27. 中奖奖券 ========== */
const COUPON_POOL = [
  { text: "试着点看看里程碑的小人", emoji: "❓", weight: 1 },
  { text: "网页底部藏着一封信", emoji: "❓", weight: 1  },
  { text: "一些照片能够翻转哦", emoji: "❓", weight: 1  },
  { text: "霸王茶姬或其他奶茶 ×1", emoji: "🧋", weight: 1  },
  { text: "抱抱卷 ×1", emoji: "🤗", weight: 5  },
  { text: "亲亲卷 ×1", emoji: "😘", weight: 5  },
  { text: "免吵架卷 ×1", emoji: "🕊️", weight: 1  },
  { text: "丧失一天洗碗权", emoji: "🍽️", weight: 5  },
  { text: "请吃一餐", emoji: "🍜", weight: 1  },
  { text: "任选一部电影陪你看", emoji: "🎬", weight: 5  }
];

function pickWeighted(pool) {
  const total = pool.reduce((sum, item) => sum + item.weight, 0);
  let r = Math.random() * total;
  for (const item of pool) {
    r -= item.weight;
    if (r < 0) return item;
  }
  return pool[pool.length - 1];
}

function formatCouponTime(d) {
  const yyyy = d.getFullYear();
  const MM = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  let hh = d.getHours();
  const mm = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  const tt = hh >= 12 ? "PM" : "AM";
  hh = hh % 12; hh = hh ? hh : 12;
  hh = String(hh).padStart(2, "0");
  return `${dd}/${MM}/${yyyy} ${hh}:${mm}:${ss} ${tt}`;
}

function showCoupon() {
  const modal = document.getElementById("coupon-modal");
  const card = document.getElementById("coupon-card");
  const textEl = document.getElementById("coupon-text");
  const emojiEl = document.getElementById("coupon-emoji");
  const timeEl = document.getElementById("coupon-time");
  if (!modal || !card || !textEl) return;

  const pick = pickWeighted(COUPON_POOL);
  textEl.textContent = pick.text;
  if (emojiEl) emojiEl.textContent = pick.emoji;
  if (timeEl) timeEl.textContent = formatCouponTime(getMalaysiaNow());

  modal.classList.add("show");
  document.body.classList.add("hide-buttons");
}

function closeCoupon() {
  const modal = document.getElementById("coupon-modal");
  if (!modal) return;
  modal.classList.remove("show");
  document.body.classList.remove("hide-buttons");

  if (typeof window.forceEndJackpot === "function") {
    window.forceEndJackpot();
  }
}

document.getElementById("coupon-close-btn")?.addEventListener("click", closeCoupon);

document.getElementById("coupon-share-btn")?.addEventListener("click", async () => {
  const card = document.getElementById("coupon-card");
  if (!card) return;
  if (typeof html2canvas === "undefined") {
    alert("分享功能加载失败，请刷新重试");
    return;
  }

  try {
    const canvas = await html2canvas(card, {
      scale: 2,
      useCORS: true,
      backgroundColor: null
    });

    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], "coupon.png", { type: "image/png" });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: "我的奖券" });
        } catch (e) {
          // 用户取消，不处理
        }
      } else {
        alert("当前浏览器不支持直接分享图片，请长按奖券保存后再发送");
      }
    }, "image/png");
  } catch (e) {
    alert("生成奖券图片失败，请重试");
  }
});

/* ========== 28. 刮刮乐 ========== */
(function initScratchCard() {
  const card = document.getElementById("scratch-card");
  const questionEl = document.getElementById("scratch-question");
  const answerEl = document.getElementById("scratch-answer");
  const canvas = document.getElementById("scratch-canvas");
  const hintEl = document.getElementById("scratch-hint");
  const nextHintEl = document.getElementById("scratch-next-hint");
  if (!card || !canvas || !questionEl || !answerEl) return;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });

  // 直接使用 jokes.js 里定义的数据
  let jokes = typeof JOKES_DATA !== "undefined" ? JOKES_DATA : [];
  let currentJoke = null; // 记录当前正在显示的题目对象
  let isRevealed = false;
  let isSwitching = false;
  let isDrawing = false;
  let lastX = null, lastY = null;
  let checkScheduled = false;
  let dpr = 1;
  let canvasW = 0, canvasH = 0;

  if (jokes.length === 0) {
    questionEl.textContent = "题库加载失败，请检查 jokes.js";
    return;
  }

  function getSilverGradient() {
    const isFun = document.body.classList.contains("theme-fun");
    return isFun
      ? ["#1a1410", "#3a2e1e", "#c9a04a", "#5a4630", "#1a1410"]
      : ["#c8c8c8", "#e8e8e8", "#f5f5f5", "#dcdcdc", "#b8b8b8"];
  }

  function drawSilverLayer() {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    dpr = window.devicePixelRatio || 1;
    canvasW = rect.width;
    canvasH = rect.height;
    canvas.width = Math.round(canvasW * dpr);
    canvas.height = Math.round(canvasH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = getSilverGradient();
    const grad = ctx.createLinearGradient(0, 0, canvasW, canvasH);
    colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c));

    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvasW, canvasH);

    const isFun = document.body.classList.contains("theme-fun");
    ctx.fillStyle = isFun ? "rgba(201,160,74,0.18)" : "rgba(255,255,255,0.5)";
    for (let i = 0; i < 260; i++) {
      const x = Math.random() * canvasW;
      const y = Math.random() * canvasH;
      const r = Math.random() * 1.2 + 0.3;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = isFun ? "rgba(224,180,88,0.55)" : "rgba(120,120,120,0.35)";
    ctx.font = `bold ${Math.max(14, canvasW * 0.045)}px "MainFont", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("刮开看答案", canvasW / 2, canvasH / 2);

    canvas.style.opacity = "1";
    canvas.style.pointerEvents = "auto";
    isRevealed = false;
    hintEl?.classList.remove("hidden");
    nextHintEl?.classList.remove("show");
  }

  // 修改为接收整道题的对象，而不是索引
  function renderJoke(joke) {
    if (!joke) return;
    currentJoke = joke;
    questionEl.textContent = joke.q;
    answerEl.textContent = joke.a;
    isRevealed = false;
    lastX = null;
    lastY = null;

    canvas.style.opacity = "1";
    canvas.style.pointerEvents = "auto";
    canvas.style.transition = "none";
    hintEl?.classList.remove("hidden");
    nextHintEl?.classList.remove("show");

    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = document.body.classList.contains("theme-fun") ? "#1a1410" : "#c8c8c8";
    ctx.fillRect(0, 0, canvasW || 1, canvasH || 1);

    requestAnimationFrame(() => {
      drawSilverLayer();
    });
  }

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  function scratchAt(x, y) {
    if (isRevealed) return;
    const radius = Math.max(16, canvasW * 0.06);
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    if (lastX !== null && lastY !== null) {
      ctx.lineWidth = radius * 1.6;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    lastX = x;
    lastY = y;

    scheduleRevealCheck();
  }

  function scheduleRevealCheck() {
    if (checkScheduled || isRevealed) return;
    checkScheduled = true;
    requestAnimationFrame(() => {
      checkScheduled = false;
      checkRevealProgress();
    });
  }

  function checkRevealProgress() {
    if (isRevealed) return;
    const sw = Math.floor(canvasW / 4);
    const sh = Math.floor(canvasH / 4);
    if (sw <= 0 || sh <= 0) return;

    const sx = Math.floor((canvasW - sw) / 2);
    const sy = Math.floor((canvasH - sh) / 2);
    let data;
    try {
      data = ctx.getImageData(sx * dpr, sy * dpr, sw * dpr, sh * dpr).data;
    } catch (err) {
      return;
    }

    let transparent = 0;
    const total = data.length / 4;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 40) transparent++;
    }
    if (transparent / total >= 0.7) revealAll();
  }

  function revealAll() {
    if (isRevealed) return;
    isRevealed = true;
    canvas.style.transition = "opacity 0.45s ease";
    canvas.style.opacity = "0";
    canvas.style.pointerEvents = "none";
    hintEl?.classList.add("hidden");
    nextHintEl?.classList.add("show");
    playSfx("music/soundeff/scratch-done.mp3", 0.5);
  }

  function goNext() {
    if (isSwitching || jokes.length === 0) return;
    isSwitching = true;
    card.classList.add("switching");
    playSfx("music/soundeff/page.mp3", 0.4);

    setTimeout(() => {
      card.classList.remove("switching");

      // 随机抽题逻辑
      let nextJoke;
      if (jokes.length === 1) {
        nextJoke = jokes[0];
      } else {
        // 确保不会连续抽到同样的题
        do {
          nextJoke = jokes[Math.floor(Math.random() * jokes.length)];
        } while (nextJoke.q === currentJoke.q);
      }

      renderJoke(nextJoke);
      isSwitching = false;
    }, 340);
  }

  // 指针事件（鼠标 + 触摸统一走 pointer）
  canvas.addEventListener("pointerdown", (e) => {
    if (isRevealed) return;
    e.preventDefault();
    isDrawing = true;
    lastX = null;
    lastY = null;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    const { x, y } = getPos(e);
    scratchAt(x, y);
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!isDrawing || isRevealed) return;
    e.preventDefault();
    const { x, y } = getPos(e);
    scratchAt(x, y);
  });

  const endDrawing = (e) => {
    if (!isDrawing) return;
    isDrawing = false;
    lastX = null;
    lastY = null;
    try { canvas.releasePointerCapture(e.pointerId); } catch (err) {}
    checkRevealProgress();
  };
  canvas.addEventListener("pointerup", endDrawing);
  canvas.addEventListener("pointercancel", endDrawing);
  canvas.addEventListener("pointerleave", endDrawing);
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  // ---- 左滑切题（答案揭示后生效，手机触摸 + 电脑鼠标都支持）----
  let swipeStartX = 0, swipeStartY = 0, swipeTracking = false;

  // 手机触摸
  card.addEventListener("touchstart", (e) => {
    if (!isRevealed || e.touches.length !== 1) return;
    swipeTracking = true;
    swipeStartX = e.touches[0].clientX;
    swipeStartY = e.touches[0].clientY;
  }, { passive: true });

  card.addEventListener("touchend", (e) => {
    if (!swipeTracking) return;
    swipeTracking = false;
    if (!e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - swipeStartX;
    const dy = e.changedTouches[0].clientY - swipeStartY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) && dx < 0) goNext();
  }, { passive: true });

  card.addEventListener("touchcancel", () => {
    swipeTracking = false;
  }, { passive: true });

  // 电脑鼠标
  card.addEventListener("pointerdown", (e) => {
    if (!isRevealed || e.pointerType !== "mouse" || e.button !== 0) return;
    swipeTracking = true;
    swipeStartX = e.clientX;
    swipeStartY = e.clientY;
  });

  card.addEventListener("pointerup", (e) => {
    if (!swipeTracking || e.pointerType !== "mouse") return;
    swipeTracking = false;
    const dx = e.clientX - swipeStartX;
    const dy = e.clientY - swipeStartY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) && dx < 0) goNext();
  });

  // 主题切换后重绘银色层颜色
  document.getElementById("theme-btn")?.addEventListener("click", () => {
    setTimeout(() => {
      if (!isRevealed) drawSilverLayer();
    }, 80);
  });

  // 窗口尺寸变化：重置画布
  let resizeTimer = null;
  window.addEventListener("resize", () => {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!isRevealed && jokes.length) drawSilverLayer();
    }, 200);
  });

  // 首次渲染：随机抽一题
  const randomIndex = Math.floor(Math.random() * jokes.length);
  renderJoke(jokes[randomIndex]);
})();

/* ========== 29. 游戏说明弹窗 ========== */
const infoModal = document.getElementById("info-modal");

window.openInfo = function(pageId) {
  if (!infoModal) return;
  
  // 隐藏所有页面
  document.querySelectorAll(".info-page").forEach(el => el.classList.remove("active"));
  
  // 显示目标页面
  const targetPage = document.getElementById(pageId);
  if (targetPage) targetPage.classList.add("active");
  
  // 显示弹窗
  infoModal.classList.add("show");
  document.body.classList.add("hide-buttons");
};

window.closeInfo = function(e) {
  if (!infoModal) return;
  // 如果点击的是弹窗背景，或者点击了关闭按钮
  if (e && (e.target === infoModal || e.target.classList.contains("info-close"))) {
    infoModal.classList.remove("show");
    document.body.classList.remove("hide-buttons");
  }
};

// 绑定 ESC 键关闭
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && infoModal && infoModal.classList.contains("show")) {
    infoModal.classList.remove("show");
    document.body.classList.remove("hide-buttons");
  }
});
