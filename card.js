(() => {
  const reward = document.querySelector("#reward");
  const open = document.querySelector(".open");
  const accept = document.querySelector(".accept");
  const sound = document.querySelector(".sound");
  const notice = document.querySelector(".notice");
  const sparks = document.querySelector(".sparks");
  const forge = document.querySelector(".forge .art");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let received = false;

  // Keep the music switch in reach without covering the party's names.
  const masthead = document.querySelector(".masthead");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      masthead.classList.toggle("away", !entry.isIntersecting);
    });
    observer.observe(masthead);
  }

  open.addEventListener("click", () => {
    reward.querySelector(".letter").prepend(sound);
    reward.showModal();
    reward.scrollTop = 0;
    window.elvenMusic?.chime();
  });
  reward.addEventListener("close", () => {
    if (!reward.open) document.querySelector(".masthead").append(sound);
  });
  document.querySelector(".close").addEventListener("click", () => reward.close());
  reward.addEventListener("click", (event) => {
    if (event.target === reward) reward.close();
  });
  accept.addEventListener("click", () => {
    reward.close();
    if (received) return;
    received = true;
    accept.textContent = "Закрыть";
    open.querySelector(".chest").classList.add("unlocked");
    const label = open.querySelector(".action-label");
    label.textContent = "Баф получен";
    setTimeout(() => { label.textContent = "Читать снова"; }, 3400);
    open.title = "Перечитать поздравление";
    window.elvenMusic?.chime();
    notice.textContent = "Баф получен. Благословение клана действует вечно.";
    celebrate();
  });

  // Small embers float over the painting. Their positions do not affect layout.
  const random = (min, max) => min + Math.random() * (max - min);
  function mote(x, y, size) {
    const point = document.createElement("i");
    point.style.left = x;
    point.style.top = y;
    point.style.width = size + "px";
    return point;
  }

  function populateEffects() {
    sparks.replaceChildren();
    forge.querySelectorAll(".ember").forEach(ember => ember.remove());
    if (reduceMotion.matches) return;
    const count = innerWidth < 600 ? 32 : 68;
    for (let i = 0; i < count; i++) {
      const spark = mote(random(0, 100) + "%", random(28, 110) + "%", random(1.1, 3.2));
      spark.style.setProperty("--drift", random(-48, 48) + "px");
      spark.style.animationDuration = random(6, 14) + "s";
      spark.style.animationDelay = random(-16, 0) + "s";
      sparks.append(spark);
    }

    // A brief spray of sparks follows the flash on the monitor.
    for (let i = 0; i < 14; i++) {
      const spark = mote("var(--light-x)", "var(--light-y)", random(1.3, 3.5));
      spark.className = "ember";
      spark.style.setProperty("--dx", random(-12, 24) + "cqw");
      spark.style.setProperty("--dy", random(-23, -5) + "cqw");
      spark.style.animationDelay = random(.09, .18) + "s";
      forge.append(spark);
    }
  }

  function celebrate() {
    if (reduceMotion.matches || !open.animate) return;
    const box = open.getBoundingClientRect();
    const card = open.closest(".card");
    const x = box.left + box.width / 2;
    const y = box.top - card.getBoundingClientRect().top + box.height / 2;
    for (let i = 0; i < 56; i++) {
      const star = mote(x + "px", y + "px", random(2, 5));
      const angle = random(-2.95, -.19);
      const dx = Math.cos(angle) * random(70, 260);
      const dy = Math.sin(angle) * random(140, 370);
      card.append(star);
      star.className = "star";
      const flight = star.animate([
        { transform: "translate(0,0)", opacity: 0 },
        { opacity: 1, offset: .1 },
        { transform: "translate(" + dx + "px," + dy + "px)", opacity: 0 }
      ], { duration: random(850, 1850), easing: "cubic-bezier(.15,.55,.4,1)" });
      flight.onfinish = () => star.remove();
    }
  }
  populateEffects();
  reduceMotion.addEventListener?.("change", populateEffects);
})();
