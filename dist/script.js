(() => {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Always begin a freshly loaded page at the opening frame. This prevents a
  // browser restoring a previous visit's scroll position or a retained in-page
  // hash such as #contact on refresh.
  if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
  function startAtTop() {
    if (window.location.hash) {
      window.history.replaceState({}, "", `${window.location.pathname}${window.location.search}`);
    }
    window.scrollTo(0, 0);
  }
  requestAnimationFrame(startAtTop);
  window.addEventListener("load", startAtTop, { once: true });
  window.addEventListener("pageshow", startAtTop, { once: true });

  const isCinematic = () => !reducedMotion && !root.classList.contains("is-lightweight");
  const cinematicVideo = document.querySelector("[data-cinematic-video]");
  const lightweightSwitch = document.querySelector("[data-lightweight-switch]");
  const themeToggle = document.querySelector("[data-theme-toggle]");
  const themeToggleLabel = document.querySelector("[data-theme-toggle-label]");
  const themeColor = document.querySelector('meta[name="theme-color"]');

  function updateThemeToggle() {
    const isLight = root.dataset.theme === "light";
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(isLight));
      themeToggle.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
    }
    if (themeToggleLabel) themeToggleLabel.textContent = isLight ? "Dark mode" : "Light mode";
    themeColor?.setAttribute("content", isLight ? "#f2f4ed" : "#06070a");
  }

  function setTheme(theme, { persist = false } = {}) {
    if (theme === "light") root.dataset.theme = "light";
    else delete root.dataset.theme;
    if (persist) {
      try { localStorage.setItem("dhruv-portfolio-theme", theme); } catch {}
    }
    updateThemeToggle();
  }

  function updateLightweightSwitch() {
    if (!lightweightSwitch) return;
    lightweightSwitch.textContent = root.classList.contains("is-lightweight") ? "Return to cinematic view" : "Use lighter view";
  }

  function setLightweightMode({ persist = false } = {}) {
    if (root.classList.contains("is-lightweight")) return;
    root.classList.add("is-lightweight");
    root.dataset.viewMode = persist ? "manual" : "adaptive";
    cinematicVideo?.pause();
    document.querySelectorAll("[data-face-message]").forEach((message, index, messages) => {
      const isFinal = index === messages.length - 1;
      message.classList.toggle("is-active", isFinal);
      message.toggleAttribute("inert", !isFinal);
      message.setAttribute("aria-hidden", String(!isFinal));
    });
    if (persist) {
      try { localStorage.setItem("dhruv-portfolio-view", "light"); } catch {}
      const url = new URL(window.location.href);
      url.searchParams.set("view", "light");
      window.history.replaceState({}, "", url);
    }
    updateLightweightSwitch();
  }

  function loadCinematicVideo() {
    if (!cinematicVideo || !isCinematic()) return;
    cinematicVideo.querySelectorAll("source[data-src]").forEach((source) => { source.src = source.dataset.src; source.removeAttribute("data-src"); });
    cinematicVideo.load();
    cinematicVideo.play().catch(() => {});
  }

  function watchForSlowFrames() {
    if (!isCinematic()) return;
    let frames = 0;
    let totalFrameTime = 0;
    let slowFrames = 0;
    let last = performance.now();
    function sample(now) {
      if (!isCinematic()) return;
      const elapsed = now - last;
      last = now;
      frames += 1;
      totalFrameTime += elapsed;
      slowFrames = elapsed > 65 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      const initialAverage = totalFrameTime / frames;
      if ((frames >= 48 && initialAverage > 39) || (frames >= 28 && slowFrames >= 7)) {
        setLightweightMode();
        return;
      }
      if (frames < 180) requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  }

  if (lightweightSwitch) {
    updateLightweightSwitch();
    lightweightSwitch.addEventListener("click", () => {
      if (!root.classList.contains("is-lightweight")) {
        setLightweightMode({ persist: true });
        return;
      }
      try { localStorage.removeItem("dhruv-portfolio-view"); } catch {}
      const url = new URL(window.location.href);
      url.searchParams.set("view", "cinematic");
      window.location.assign(url);
    });
  }
  updateThemeToggle();
  themeToggle?.addEventListener("click", () => {
    setTheme(root.dataset.theme === "light" ? "dark" : "light", { persist: true });
  });

  // Keep the navigation useful without leaving an anchor in the address bar
  // that would send a later refresh back to a lower section.
  document.querySelectorAll('a[href^="#"]:not(.skip-link)').forEach((link) => {
    link.addEventListener("click", (event) => {
      const target = document.querySelector(link.getAttribute("href"));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
      window.history.replaceState({}, "", `${window.location.pathname}${window.location.search}`);
    });
  });

  watchForSlowFrames();
  window.setTimeout(loadCinematicVideo, 360);

  const cases = {
    lineage: {
      label: "Complex organisations",
      title: "Make complexity visible before it becomes a decision bottleneck.",
      summary: "A perspective shaped by data-intensive, regulated environments, where the quality of a decision depends on seeing the wider context around it.",
      challenge: "Information, systems and teams often evolve independently. That makes the impact of a change difficult to see before it reaches the people who depend on it.",
      approach: "Make relationships visible enough to support a better conversation: what connects, who is affected and where a small change may have a larger consequence.",
      outcome: "A clearer shared picture gives business and technology stakeholders a stronger starting point for prioritising what to explore next.",
      tags: ["Context", "Decisions", "Information", "Visibility"]
    },
    migration: {
      label: "Important change",
      title: "Modernise without losing trust.",
      summary: "A perspective on critical platform change shaped by situations where continuity, reliability and improvement matter at the same time.",
      challenge: "A business can need to move forward while still protecting the customers, colleagues and daily work that rely on what already exists.",
      approach: "Frame the change around risk, dependencies, learning and a sequence people can understand—not just the target technology.",
      outcome: "The goal is confidence: a practical path that makes progress possible without treating operational reality as an afterthought.",
      tags: ["Change", "Risk", "Sequencing", "Confidence"]
    },
    openlineage: {
      label: "Future readiness",
      title: "Move from AI interest to a testable business hypothesis.",
      summary: "A business-first lens on emerging technology: begin with the question, the information and the decision rather than the excitement around the tool.",
      challenge: "AI can feel urgent even when a business has not yet agreed on the problem, the information it can trust or the outcome it wants to improve.",
      approach: "Identify a bounded opportunity, the evidence it needs and the smallest credible way to learn whether the idea deserves a larger commitment.",
      outcome: "The result is a more grounded conversation about possibility—ambitious enough to be useful and practical enough to be tested.",
      tags: ["AI", "POCs", "Evidence", "Readiness"]
    }
  };

  const dialog = document.querySelector("#case-dialog");
  const fields = {
    label: document.querySelector("#dialog-label"), title: document.querySelector("#dialog-title"), summary: document.querySelector("#dialog-summary"),
    challenge: document.querySelector("#dialog-challenge"), approach: document.querySelector("#dialog-approach"), outcome: document.querySelector("#dialog-outcome"), tags: document.querySelector("#dialog-tags")
  };
  document.querySelectorAll("[data-open-case]").forEach((button) => {
    button.addEventListener("click", () => {
      const item = cases[button.dataset.openCase];
      fields.label.textContent = item.label; fields.title.textContent = item.title; fields.summary.textContent = item.summary;
      fields.challenge.textContent = item.challenge; fields.approach.textContent = item.approach; fields.outcome.textContent = item.outcome;
      fields.tags.replaceChildren(...item.tags.map((tag) => { const li = document.createElement("li"); li.textContent = tag; return li; }));
      dialog.showModal();
    });
  });
  document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });

  const contactDialog = document.querySelector("#contact-dialog");
  const contactOpeners = document.querySelectorAll("[data-open-contact]");
  const contactCloser = document.querySelector("[data-close-contact]");
  const copyEmail = document.querySelector("[data-copy-email]");
  const contactEmail = "dhruv.sharma.mailbox@gmail.com";
  contactOpeners.forEach((opener) => opener.addEventListener("click", () => contactDialog.showModal()));
  contactCloser.addEventListener("click", () => contactDialog.close());
  contactDialog.addEventListener("click", (event) => { if (event.target === contactDialog) contactDialog.close(); });
  copyEmail.addEventListener("click", async () => {
    const defaultLabel = "Copy email address";
    try {
      await navigator.clipboard.writeText(contactEmail);
      copyEmail.textContent = "Email copied";
    } catch {
      window.prompt("Copy this email address:", contactEmail);
    }
    window.setTimeout(() => { copyEmail.textContent = defaultLabel; }, 1800);
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add("in-view"); observer.unobserve(entry.target); } });
  }, { threshold: 0.16 });
  document.querySelectorAll(".reveal-on-scroll").forEach((element) => observer.observe(element));

  const hero = document.querySelector(".hero");
  const portrait = document.querySelector("[data-portrait]");
  const reel = document.querySelector(".scroll-reel");
  const chapters = [...document.querySelectorAll("[data-reel-chapter]")];
  const faceHero = document.querySelector("[data-face-hero]");
  const faceMessages = [...document.querySelectorAll("[data-face-message]")];
  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function updateCinematicScroll() {
    if (!isCinematic()) return;
    const heroSpan = Math.max(1, hero.offsetHeight - window.innerHeight);
    root.style.setProperty("--hero-progress", clamp(window.scrollY / heroSpan, 0, 1).toFixed(3));
    const reelBox = reel.getBoundingClientRect();
    const reelSpan = Math.max(1, reel.offsetHeight - window.innerHeight);
    const progress = clamp(-reelBox.top / reelSpan, 0, .999);
    const step = Math.min(2, Math.floor(progress * 3));
    if (reel.dataset.step !== String(step)) {
      reel.dataset.step = String(step);
      chapters.forEach((chapter, index) => chapter.classList.toggle("is-active", index === step));
    }
  }
  if (portrait && isCinematic()) {
    window.addEventListener("pointermove", (event) => {
      portrait.style.setProperty("--px", (((event.clientX / window.innerWidth) - .5) * 2).toFixed(3));
      portrait.style.setProperty("--py", (((event.clientY / window.innerHeight) - .5) * 2).toFixed(3));
    }, { passive: true });
  }
  window.addEventListener("scroll", updateCinematicScroll, { passive: true });
  window.addEventListener("resize", updateCinematicScroll);
  updateCinematicScroll();

  const identityReel = document.querySelector("[data-identity-reel]");
  const identityMessages = [...document.querySelectorAll("[data-identity-message]")];
  const faceCanvas = document.querySelector("#identity-cloud");
  const faceSource = document.querySelector("#identity-source");
  const proofBand = document.querySelector("[data-identity-residue]");
  const proofCanvas = document.querySelector("#proof-residue");
  const manifesto = document.querySelector("[data-identity-constellation]");
  const manifestoCanvas = document.querySelector("#manifesto-residue");
  let facePoints = [];
  let faceContext;
  let faceBox = { width: 0, height: 0 };
  let facePointer = { x: 0, y: 0 };
  let proofContext;
  let proofBox = { width: 0, height: 0 };
  let manifestoContext;
  let manifestoBox = { width: 0, height: 0 };
  function prepareFaceCloud() {
    if (!faceCanvas || !faceSource || !faceSource.naturalWidth) return;
    const bounds = faceCanvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    faceBox = { width: bounds.width, height: bounds.height };
    faceCanvas.width = Math.max(1, Math.round(bounds.width * ratio));
    faceCanvas.height = Math.max(1, Math.round(bounds.height * ratio));
    faceContext = faceCanvas.getContext("2d");
    faceContext.setTransform(ratio, 0, 0, ratio, 0, 0);
    const sampler = document.createElement("canvas");
    const sampleSize = 144;
    sampler.width = sampleSize; sampler.height = sampleSize;
    const sampleContext = sampler.getContext("2d", { willReadFrequently: true });
    sampleContext.drawImage(faceSource, 0, 0, sampleSize, sampleSize);
    const pixels = sampleContext.getImageData(0, 0, sampleSize, sampleSize).data;
    facePoints = [];
    for (let y = 5; y < sampleSize - 5; y += 3) {
      for (let x = 5; x < sampleSize - 5; x += 3) {
        const ellipse = ((x - 73) ** 2) / 39 ** 2 + ((y - 68) ** 2) / 57 ** 2;
        if (ellipse > 1.12 || Math.random() < .13) continue;
        const index = (y * sampleSize + x) * 4;
        const r = pixels[index], g = pixels[index + 1], b = pixels[index + 2];
        if (r + g + b < 35) continue;
        facePoints.push({ x: x / sampleSize, y: y / sampleSize, r, g, b, seed: Math.random() * Math.PI * 2, size: .8 + Math.random() * 1.65 });
      }
    }
    drawFaceCloud();
    drawIdentityResidue();
  }
  function drawFaceCloud() {
    if (!faceContext || !identityReel || !isCinematic()) return;
    const progress = Number.parseFloat(getComputedStyle(identityReel).getPropertyValue("--identity-progress")) || 0;
    const photo = clamp((progress - .25) / .5, 0, 1);
    const assembly = clamp(.12 + progress * 1.25, 0, 1);
    const { width, height } = faceBox;
    faceContext.clearRect(0, 0, width, height);
    facePoints.forEach((point) => {
      const pulse = Math.sin(point.seed + progress * 15) * (1 - assembly) * 9;
      const dx = (Math.cos(point.seed) * 44 + facePointer.x * 11) * (1 - assembly);
      const dy = (Math.sin(point.seed * 1.7) * 44 + facePointer.y * 11 + pulse) * (1 - assembly);
      const x = point.x * width + dx;
      const y = point.y * height + dy;
      const glow = progress < .52 ? 1 : 1 - photo * .82;
      faceContext.beginPath();
      faceContext.arc(x, y, point.size + glow * .8, 0, Math.PI * 2);
      const mix = progress < .26 ? .65 : .18;
      const r = Math.round(point.r * (1 - mix) + 200 * mix);
      const g = Math.round(point.g * (1 - mix) + 255 * mix);
      const b = Math.round(point.b * (1 - mix) + 84 * mix);
      faceContext.fillStyle = `rgba(${r}, ${g}, ${b}, ${(.82 - photo * .54).toFixed(2)})`;
      faceContext.fill();
    });
  }
  function updateIdentityReveal() {
    if (!identityReel) return;
    const box = identityReel.getBoundingClientRect();
    const span = Math.max(1, identityReel.offsetHeight - window.innerHeight);
    const progress = clamp(-box.top / span, 0, 1);
    const step = Math.min(2, Math.floor(progress * 3));
    const photo = clamp((progress - .25) / .5, 0, 1);
    identityReel.style.setProperty("--identity-progress", progress.toFixed(3));
    identityReel.style.setProperty("--identity-photo", photo.toFixed(3));
    if (identityReel.dataset.identityStep !== String(step)) {
      identityReel.dataset.identityStep = String(step);
      identityMessages.forEach((message, index) => {
        const isActive = index === step;
        message.classList.toggle("is-active", isActive);
        message.toggleAttribute("inert", !isActive);
        message.setAttribute("aria-hidden", String(!isActive));
      });
    }
    drawFaceCloud();
    drawIdentityResidue();
  }

  function updateFaceReveal() {
    if (!isCinematic()) return;
    if (faceHero) {
      const box = faceHero.getBoundingClientRect();
      const span = Math.max(1, faceHero.offsetHeight - window.innerHeight);
      const progress = clamp(-box.top / span, 0, 1);
      const step = Math.min(faceMessages.length - 1, Math.floor(progress * faceMessages.length));
      faceHero.style.setProperty("--face-progress", progress.toFixed(3));
      if (faceHero.dataset.faceStep !== String(step)) {
        faceHero.dataset.faceStep = String(step);
        faceMessages.forEach((message, index) => {
          const isActive = index === step;
          message.classList.toggle("is-active", isActive);
          message.toggleAttribute("inert", !isActive);
          message.setAttribute("aria-hidden", String(!isActive));
        });
      }
    }
    updateIdentityReveal();
  }

  const pipelineStage = document.querySelector(".pipeline-stage");
  const pipelineCanvas = document.querySelector("#pipeline-canvas");
  let pipelineContext;
  let pipelineBox = { width: 0, height: 0 };
  let pipelineFrame;
  function pipelinePoint(x, y) { return { x: x * pipelineBox.width, y: y * pipelineBox.height }; }
  function blendPoint(from, to, amount) { return { x: from.x + (to.x - from.x) * amount, y: from.y + (to.y - from.y) * amount }; }
  function drawPipelineLink(from, to, alpha, width = 1) {
    if (!pipelineContext || alpha <= 0) return;
    const gradient = pipelineContext.createLinearGradient(from.x, from.y, to.x, to.y);
    gradient.addColorStop(0, `rgba(136,168,255,${(alpha * .18).toFixed(3)})`);
    gradient.addColorStop(.48, `rgba(110,231,255,${alpha.toFixed(3)})`);
    gradient.addColorStop(1, `rgba(110,231,255,${(alpha * .14).toFixed(3)})`);
    pipelineContext.strokeStyle = gradient;
    pipelineContext.lineWidth = width;
    pipelineContext.beginPath(); pipelineContext.moveTo(from.x, from.y); pipelineContext.lineTo(to.x, to.y); pipelineContext.stroke();
  }
  function drawPipelinePacket(from, to, offset, alpha) {
    if (!pipelineContext || alpha <= 0) return;
    const point = blendPoint(from, to, offset);
    pipelineContext.beginPath(); pipelineContext.arc(point.x, point.y, 2.25, 0, Math.PI * 2);
    pipelineContext.fillStyle = `rgba(142,239,255,${alpha.toFixed(3)})`; pipelineContext.fill();
  }
  function preparePipelineCanvas() {
    if (!pipelineCanvas) return;
    const bounds = pipelineCanvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    pipelineBox = { width: bounds.width, height: bounds.height };
    pipelineCanvas.width = Math.max(1, Math.round(bounds.width * ratio));
    pipelineCanvas.height = Math.max(1, Math.round(bounds.height * ratio));
    pipelineContext = pipelineCanvas.getContext("2d");
    pipelineContext.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  function drawPipeline(now = performance.now()) {
    if (!pipelineContext || !pipelineStage || !isCinematic()) return;
    const bounds = pipelineStage.getBoundingClientRect();
    if (bounds.bottom < -80 || bounds.top > window.innerHeight + 80) { pipelineFrame = requestAnimationFrame(drawPipeline); return; }
    const progress = Number.parseFloat(getComputedStyle(pipelineStage.closest("[data-face-hero]")).getPropertyValue("--face-progress")) || 0;
    const map = clamp((progress - .18) / .22, 0, 1);
    const ai = clamp((progress - .45) / .2, 0, 1);
    const outcomes = clamp((progress - .68) / .2, 0, 1);
    const { width, height } = pipelineBox;
    pipelineContext.clearRect(0, 0, width, height);
    const hub = pipelinePoint(.5, .5);
    const sources = [[.08,.3],[.26,.11],[.91,.3],[.22,.79],[.78,.85]].map(([x, y]) => blendPoint(pipelinePoint(x, y), hub, map * .32));
    const destinations = [[.1,.21],[.92,.52],[.34,.93],[.88,.75]].map(([x, y]) => pipelinePoint(x, y));
    const sourceAlpha = .06 + map * .48 + ai * .14;
    sources.forEach((source, index) => {
      drawPipelineLink(source, hub, sourceAlpha, .8 + ai * .45);
      const travel = (now / 1900 + index * .18) % 1;
      drawPipelinePacket(source, hub, travel, map * .86 + ai * .16);
    });
    if (ai > 0) {
      const signalLength = Math.min(width, height) * (.12 + ai * .05);
      pipelineContext.strokeStyle = `rgba(110,231,255,${(.13 + ai * .28).toFixed(3)})`;
      pipelineContext.lineWidth = 1;
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => {
        pipelineContext.beginPath(); pipelineContext.moveTo(hub.x, hub.y); pipelineContext.lineTo(hub.x + dx * signalLength, hub.y + dy * signalLength); pipelineContext.stroke();
      });
    }
    destinations.forEach((destination, index) => {
      drawPipelineLink(hub, destination, outcomes * .7 + ai * .18, 1 + outcomes * .35);
      const travel = (now / 1700 + index * .22) % 1;
      drawPipelinePacket(hub, destination, travel, outcomes * .9);
    });
    pipelineFrame = requestAnimationFrame(drawPipeline);
  }
  if (pipelineCanvas && isCinematic()) {
    preparePipelineCanvas();
    window.addEventListener("resize", preparePipelineCanvas);
    pipelineFrame = requestAnimationFrame(drawPipeline);
  }

  function prepareCanvas(canvas) {
    if (!canvas) return null;
    const bounds = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(bounds.width * ratio));
    canvas.height = Math.max(1, Math.round(bounds.height * ratio));
    const context = canvas.getContext("2d");
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    return { context, box: { width: bounds.width, height: bounds.height } };
  }
  function sectionProgress(section) {
    if (!section) return 0;
    const bounds = section.getBoundingClientRect();
    return clamp((window.innerHeight - bounds.top) / (window.innerHeight + bounds.height), 0, 1);
  }
  function prepareIdentityResidue() {
    const proof = prepareCanvas(proofCanvas);
    const chapter = prepareCanvas(manifestoCanvas);
    if (proof) { proofContext = proof.context; proofBox = proof.box; }
    if (chapter) { manifestoContext = chapter.context; manifestoBox = chapter.box; }
    drawIdentityResidue();
  }
  function drawProofResidue() {
    if (!proofContext || !facePoints.length) return;
    const progress = sectionProgress(proofBand);
    const dissolve = clamp((progress - .2) / .62, 0, 1);
    const { width, height } = proofBox;
    proofContext.clearRect(0, 0, width, height);
    const scale = Math.min(width * .44, height * 3.65);
    const anchors = [[.13, .43], [.38, .53], [.63, .4], [.88, .56]];
    facePoints.forEach((point, index) => {
      if (index % 3) return;
      const faceX = width * .5 + (point.x - .5) * scale;
      const faceY = height * .48 + (point.y - .48) * scale;
      const anchor = anchors[Math.floor((point.seed * 10) % anchors.length)];
      const driftX = width * anchor[0] + Math.cos(point.seed * 3 + progress * 7) * 28;
      const driftY = height * anchor[1] + Math.sin(point.seed * 2 + progress * 6) * 18;
      const x = faceX * (1 - dissolve) + driftX * dissolve;
      const y = faceY * (1 - dissolve) + driftY * dissolve;
      const alpha = (.26 * (1 - dissolve) + .17 * dissolve) * Math.sin(Math.min(1, progress * 3) * Math.PI / 2);
      proofContext.beginPath();
      proofContext.arc(x, y, point.size * (1.1 - dissolve * .18), 0, Math.PI * 2);
      proofContext.fillStyle = dissolve > .54 ? `rgba(200,255,84,${alpha.toFixed(3)})` : `rgba(${point.r},${point.g},${point.b},${alpha.toFixed(3)})`;
      proofContext.fill();
    });
    if (dissolve > .35) {
      proofContext.strokeStyle = `rgba(200,255,84,${(.12 * dissolve).toFixed(3)})`;
      proofContext.lineWidth = 1;
      anchors.forEach((anchor, index) => {
        const next = anchors[(index + 1) % anchors.length];
        proofContext.beginPath();
        proofContext.moveTo(width * anchor[0], height * anchor[1]);
        proofContext.lineTo(width * next[0], height * next[1]);
        proofContext.stroke();
      });
    }
  }
  function drawManifestoResidue() {
    if (!manifestoContext || !facePoints.length) return;
    const progress = sectionProgress(manifesto);
    const reveal = clamp((progress - .08) / .48, 0, 1);
    const settle = clamp((progress - .45) / .55, 0, 1);
    const { width, height } = manifestoBox;
    manifestoContext.clearRect(0, 0, width, height);
    const nodes = [[.16,.22],[.34,.68],[.58,.27],[.76,.61],[.9,.19]];
    manifestoContext.lineWidth = 1;
    manifestoContext.strokeStyle = `rgba(200,255,84,${(.13 * reveal).toFixed(3)})`;
    [[0,2],[0,1],[1,3],[2,3],[2,4]].forEach(([start,end]) => {
      manifestoContext.beginPath();
      manifestoContext.moveTo(nodes[start][0] * width, nodes[start][1] * height);
      manifestoContext.lineTo(nodes[end][0] * width, nodes[end][1] * height);
      manifestoContext.stroke();
    });
    facePoints.forEach((point, index) => {
      if (index % 5) return;
      const node = nodes[Math.floor((point.seed * 9) % nodes.length)];
      const sourceX = width * .5 + (point.x - .5) * Math.min(width * .38, height * .76);
      const sourceY = height * .38 + (point.y - .48) * Math.min(width * .38, height * .76);
      const spread = 18 + settle * 72;
      const targetX = node[0] * width + Math.cos(point.seed * 4 + progress * 7) * spread;
      const targetY = node[1] * height + Math.sin(point.seed * 2 + progress * 5) * spread;
      const x = sourceX * (1 - reveal) + targetX * reveal;
      const y = sourceY * (1 - reveal) + targetY * reveal;
      manifestoContext.beginPath();
      manifestoContext.arc(x, y, point.size * .72, 0, Math.PI * 2);
      manifestoContext.fillStyle = `rgba(200,255,84,${(.17 * reveal).toFixed(3)})`;
      manifestoContext.fill();
    });
    nodes.forEach((node) => {
      manifestoContext.beginPath();
      manifestoContext.arc(node[0] * width, node[1] * height, 2.6, 0, Math.PI * 2);
      manifestoContext.fillStyle = `rgba(200,255,84,${(.42 * reveal).toFixed(3)})`;
      manifestoContext.fill();
    });
  }
  function drawIdentityResidue() {
    if (!isCinematic()) return;
    drawProofResidue();
    drawManifestoResidue();
  }
  if (faceSource && isCinematic()) {
    if (faceSource.complete) prepareFaceCloud();
    else faceSource.addEventListener("load", prepareFaceCloud, { once: true });
  }
  if (faceCanvas && isCinematic()) {
    faceCanvas.addEventListener("pointermove", (event) => {
      const bounds = faceCanvas.getBoundingClientRect();
      facePointer = { x: ((event.clientX - bounds.left) / bounds.width - .5) * 2, y: ((event.clientY - bounds.top) / bounds.height - .5) * 2 };
      drawFaceCloud();
    });
    window.addEventListener("resize", prepareFaceCloud);
  }
  if (isCinematic()) {
    window.addEventListener("resize", prepareIdentityResidue);
    prepareIdentityResidue();
    window.addEventListener("scroll", updateFaceReveal, { passive: true });
    window.addEventListener("resize", updateFaceReveal);
    updateFaceReveal();
  }

  const scenarios = {
    customer: {
      hot: ["moment", "workflow", "decision", "outcome"], related: ["signal", "owner"],
      insight: "A customer-facing change can influence teams, decisions and the information that supports them."
    },
    friction: {
      hot: ["workflow", "signal", "decision"], related: ["moment", "owner"],
      insight: "Operating friction often becomes visible when a team, a decision and the information around it stop moving together."
    },
    ownership: {
      hot: ["owner", "outcome", "decision"], related: ["signal", "moment"],
      insight: "Clear ownership connects a business outcome to the people and information needed to move it forward."
    }
  };
  const graphNodes = [
    { id: "moment", label: "Customer\nmoment", x: 9, y: 50 }, { id: "workflow", label: "Team\nworkflow", x: 32, y: 21 },
    { id: "signal", label: "Business\nsignal", x: 47, y: 71 }, { id: "decision", label: "Decision\npoint", x: 64, y: 36 },
    { id: "outcome", label: "Customer\noutcome", x: 84, y: 19 }, { id: "owner", label: "Business\nowner", x: 84, y: 74 }
  ];
  const graphLinks = [["moment", "workflow"], ["workflow", "signal"], ["workflow", "decision"], ["decision", "outcome"], ["signal", "owner"], ["owner", "outcome"]];
  const stage = document.querySelector("#graph-stage");
  const lookup = Object.fromEntries(graphNodes.map((node) => [node.id, node]));
  const nodes = {};
  function buildGraph() {
    graphLinks.forEach(([from, to]) => {
      const a = lookup[from], b = lookup[to], link = document.createElement("div");
      link.className = "graph-link"; link.dataset.from = from; link.dataset.to = to;
      const x = a.x + 5, y = a.y + 5, dx = b.x - a.x, dy = b.y - a.y;
      const length = Math.hypot(dx, dy); const angle = Math.atan2(dy, dx) * (180 / Math.PI);
      link.style.left = `${x}%`; link.style.top = `${y}%`; link.style.width = `${length}%`; link.style.transform = `rotate(${angle}deg)`;
      stage.appendChild(link);
    });
    graphNodes.forEach((node) => {
      const element = document.createElement("div"); element.className = "graph-node"; element.dataset.node = node.id;
      element.style.left = `${node.x}%`; element.style.top = `${node.y}%`; element.innerHTML = node.label.replace("\n", "<br>");
      nodes[node.id] = element; stage.appendChild(element);
    });
  }
  function updateGraph(name) {
    const scenario = scenarios[name];
    Object.entries(nodes).forEach(([id, element]) => element.className = `graph-node${scenario.hot.includes(id) ? " is-hot" : scenario.related.includes(id) ? " is-related" : ""}`);
    stage.querySelectorAll(".graph-link").forEach((link) => { link.classList.toggle("is-hot", scenario.hot.includes(link.dataset.from) && scenario.hot.includes(link.dataset.to)); });
    document.querySelector("#graph-insight").textContent = scenario.insight;
  }
  buildGraph(); updateGraph("customer");
  document.querySelectorAll(".scenario").forEach((button) => button.addEventListener("click", () => {
    document.querySelectorAll(".scenario").forEach((item) => item.classList.toggle("is-active", item === button)); updateGraph(button.dataset.scenario);
  }));

  function drawField(canvas, muted) {
    if (!isCinematic()) return;
    const context = canvas.getContext("2d"); let width, height, points, frame; let pointer = { x: 0, y: 0 };
    function reset() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2); width = canvas.clientWidth; height = canvas.clientHeight;
      canvas.width = width * ratio; canvas.height = height * ratio; context.setTransform(ratio, 0, 0, ratio, 0, 0);
      points = Array.from({ length: Math.max(22, Math.floor(width / 50)) }, () => ({ x: Math.random() * width, y: Math.random() * height, z: .3 + Math.random() * .8, vx: (-.5 + Math.random()) * .23, vy: (-.5 + Math.random()) * .23 }));
    }
    function loop() {
      if (!isCinematic()) return;
      context.clearRect(0, 0, width, height); const limit = Math.min(165, width * .15);
      points.forEach((point) => { point.x += point.vx; point.y += point.vy; if (point.x < -20 || point.x > width + 20) point.vx *= -1; if (point.y < -20 || point.y > height + 20) point.vy *= -1; });
      for (let i = 0; i < points.length; i++) for (let j = i + 1; j < points.length; j++) {
        const a = points[i], b = points[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
        if (d < limit) { context.beginPath(); context.moveTo(a.x, a.y); context.lineTo(b.x, b.y); context.strokeStyle = muted ? `rgba(200,255,84,${.075 * (1 - d / limit)})` : `rgba(171,196,255,${.13 * (1 - d / limit)})`; context.lineWidth = .65; context.stroke(); }
      }
      points.forEach((point) => { const glow = Math.max(0, 1 - Math.hypot(pointer.x - point.x, pointer.y - point.y) / 180); context.beginPath(); context.arc(point.x, point.y, 1.15 + glow * 1.6, 0, Math.PI * 2); context.fillStyle = muted ? "rgba(200,255,84,.7)" : "rgba(215,227,255,.66)"; context.fill(); });
      frame = requestAnimationFrame(loop);
    }
    canvas.addEventListener("pointermove", (event) => { const bounds = canvas.getBoundingClientRect(); pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top }; });
    window.addEventListener("resize", reset); reset(); loop();
    return () => cancelAnimationFrame(frame);
  }
  if (isCinematic()) {
    drawField(document.querySelector("#signal-field"), false);
    drawField(document.querySelector("#closing-field"), true);
  }
})();
