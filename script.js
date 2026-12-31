(() => {
  const root = document.documentElement;
  const track = document.getElementById("scrollTrack");
  const hudPercent = document.getElementById("hudPercent");
  const sparksLayer = document.getElementById("sparksLayer");

  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  // Smooth easing for cinematic curtain opening
  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

  // Generate parallax energy sparks across the viewport
  const sparkColors = ["#00f0ff", "#1a6dff", "#ff2e63", "#ffffff"];
  const sparkCount = 26;

  for (let i = 0; i < sparkCount; i++) {
    const spark = document.createElement("span");
    spark.className = "spark";
    const x = Math.random() * 100;
    const y = Math.random() * 100;
    const size = 2 + Math.random() * 4.5;
    const color = sparkColors[i % sparkColors.length];
    const baseOpacity = 0.25 + Math.random() * 0.55;
    // Outward parallax drift away from center as X opens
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

  const applyProgress = (p) => {
    // Stage 1: Curtain opens smoothly between 0% and 46% scroll
    const curtainRaw = clamp01(p / 0.46);
    const curtainEased = easeInOutCubic(curtainRaw);

    // Stage 2: "Welcome to 2027" fades in (30% -> 48%), holds (48% -> 62%), then exits upward (62% -> 76%)
    const welcomeIn = easeOutQuart(clamp01((p - 0.30) / 0.18));
    const welcomeOut = easeInOutCubic(clamp01((p - 0.62) / 0.14));
    const welcomeOpacity = clamp01(welcomeIn * (1 - welcomeOut));
    const welcomeY = (1 - welcomeIn) * 60 - welcomeOut * 90;
    const welcomeScale = 0.88 + welcomeIn * 0.12 + welcomeOut * 0.14;

    // Stage 3: "Upcomming Project X 2027" rises and fades in (70% -> 94%)
    const revealRaw = clamp01((p - 0.70) / 0.24);
    const revealEased = easeOutQuart(revealRaw);

    root.style.setProperty("--p", p.toFixed(4));
    root.style.setProperty("--p-curtain", curtainEased.toFixed(4));
    root.style.setProperty("--p-welcome", welcomeOpacity.toFixed(4));
    root.style.setProperty("--p-welcome-y", `${welcomeY.toFixed(1)}px`);
    root.style.setProperty("--p-welcome-scale", welcomeScale.toFixed(4));
    root.style.setProperty("--p-reveal", revealEased.toFixed(4));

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

  // Initialize on load
  targetProgress = computeScrollProgress();
  currentProgress = targetProgress;
  applyProgress(currentProgress);
})();
