(() => {
  const root = document.documentElement;
  const track = document.getElementById("scrollTrack");
  const hudPercent = document.getElementById("hudPercent");
  const sparksLayer = document.getElementById("sparksLayer");
  const slides = Array.from(document.querySelectorAll(".event-slide"));
  const summaryLayer = document.getElementById("summaryLayer");
  const scrollHint = document.getElementById("scrollHint");
  const hintText = document.getElementById("hintText");

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

  // Afterline palette sparks (electric violet + soft ice cyan + white)
  const sparkColors = ["#7c3aed", "#a78bfa", "#cdeef7", "#ffffff"];
  const sparkCount = 26;

  for (let i = 0; i < sparkCount; i++) {
    const spark = document.createElement("span");
    spark.className = "spark";
    const x = Math.random() * 100;
    const y = Math.random() * 100;
    const size = 2 + Math.random() * 4.5;
    const color = sparkColors[i % sparkColors.length];
    const baseOpacity = 0.25 + Math.random() * 0.55;
    const dx = (x - 50) * (3 + Math.random() * 4);
    const dy = (y - 50) * (2.5 + Math.random() * 3.5);

    spark.style.setProperty("--x", `${x.toFixed(2)}%`);
    spark.style.setProperty("--y", `${y.toFixed(2)}%`);
    spark.style.setProperty("--size", `${size.toFixed(1)}px`);
    spark.style.setProperty("--color", color);
    spark.style.setProperty("--base-o", baseOpacity.toFixed(2));
    spark.style.setProperty("--dx", `${dx.toFixed(1)}px`);
    spark.style.setProperty("--dy", `${dy.toFixed(1)}px`);

    sparksLayer.appendChild(spark);
  }

  let targetProgress = 0;
  let currentProgress = 0;
  let ticking = false;

  const computeScrollProgress = () => {
    const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    return clamp01(window.scrollY / maxScroll);
  };

  // Helper to animate a single centered slide (fade in -> hold -> fade out)
  const updateSlide = (el, p, start, holdStart, holdEnd, end, stayAtEnd = false) => {
    const enter = easeOutQuart(clamp01((p - start) / Math.max(0.001, holdStart - start)));
    const exit = stayAtEnd
      ? 0
      : easeInOutCubic(clamp01((p - holdEnd) / Math.max(0.001, end - holdEnd)));
    const opacity = clamp01(enter * (1 - exit));
    const y = (1 - enter) * 76 - exit * 96;
    const scale = 0.9 + enter * 0.1 + exit * 0.08;

    el.style.opacity = opacity.toFixed(4);
    el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
    el.style.pointerEvents = opacity > 0.5 ? "auto" : "none";
  };

  const applyProgress = (p) => {
    // Stage 1: Seamless Afterline logo curtain opens (0% -> 15%)
    const curtainEased = easeInOutCubic(clamp01(p / 0.15));

    // Stage 2: "Welcome to 2027" (10% -> 25%)
    const welcomeIn = easeOutQuart(clamp01((p - 0.10) / 0.05));
    const welcomeOut = easeInOutCubic(clamp01((p - 0.20) / 0.05));
    const welcomeOpacity = clamp01(welcomeIn * (1 - welcomeOut));
    const welcomeY = (1 - welcomeIn) * 60 - welcomeOut * 90;
    const welcomeScale = 0.88 + welcomeIn * 0.12 + welcomeOut * 0.12;

    root.style.setProperty("--p", p.toFixed(4));
    root.style.setProperty("--p-curtain", curtainEased.toFixed(4));
    root.style.setProperty("--p-welcome", welcomeOpacity.toFixed(4));
    root.style.setProperty("--p-welcome-y", `${welcomeY.toFixed(1)}px`);
    root.style.setProperty("--p-welcome-scale", welcomeScale.toFixed(4));

    // Stage 3–6: One-by-one event spotlight slides
    const windows = [
      [0.24, 0.29, 0.34, 0.38, false], // Event 01: BEST of the BEST BATTLE
      [0.37, 0.42, 0.47, 0.51, false], // Event 02: GIRL's ONLY BATTLE
      [0.50, 0.55, 0.60, 0.64, false], // Event 03: KIDDO BATTLE
      [0.63, 0.68, 0.73, 0.77, false], // Event 04: G3 TOURNAMENT
    ];

    slides.forEach((slide, i) => {
      const [s, hs, he, e, stay] = windows[i];
      updateSlide(slide, p, s, hs, he, e, stay);
    });

    // Stage 7: Final summary showing ALL 4 events together (76% -> 100%)
    updateSlide(summaryLayer, p, 0.76, 0.84, 1.00, 1.00, true);

    // Dynamic scroll-down indicator across every stage
    if (p < 0.14) {
      hintText.textContent = "SCROLL DOWN TO OPEN";
      scrollHint.classList.remove("is-hidden");
    } else if (p < 0.70) {
      hintText.textContent = "SCROLL FOR NEXT";
      scrollHint.classList.remove("is-hidden");
    } else if (p < 0.86) {
      hintText.textContent = "SCROLL FOR FULL SCHEDULE";
      scrollHint.classList.remove("is-hidden");
    } else {
      scrollHint.classList.add("is-hidden");
    }

    const pct = Math.round(p * 100);
    hudPercent.textContent = `${String(pct).padStart(2, "0")}%`;
  };

  const animate = () => {
    const diff = targetProgress - currentProgress;
    if (Math.abs(diff) > 0.0004) {
      currentProgress += diff * 0.11;
      applyProgress(currentProgress);
      requestAnimationFrame(animate);
    } else {
      currentProgress = targetProgress;
      applyProgress(currentProgress);
      ticking = false;
    }
  };

  const onScroll = () => {
    targetProgress = computeScrollProgress();
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(animate);
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  targetProgress = computeScrollProgress();
  currentProgress = targetProgress;
  applyProgress(currentProgress);
})();
