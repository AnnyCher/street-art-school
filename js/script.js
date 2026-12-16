(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const coarsePointer = window.matchMedia(
    "(pointer: coarse)"
  ).matches;

  // =====================================
  // 1. SCROLL REVEAL
  // =====================================
  const revealItems = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -30px 0px"
      }
    );

    revealItems.forEach((item, index) => {
      item.style.setProperty("--delay", `${(index % 4) * 75}ms`);
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  // =====================================
  // 2. ACTIVE NAVIGATION (MULTI-PAGE)
  // =====================================
  const navLinks = Array.from(
    document.querySelectorAll(".main-nav a[href]")
  );

  const pathName = window.location.pathname;
  const currentFile = (
    pathName.split("/").pop() || "index.html"
  ).toLowerCase();

  function getFileName(href) {
    const clean = href.split("#")[0].split("?")[0];
    const file = clean.split("/").pop();
    return (file || "index.html").toLowerCase();
  }

  navLinks.forEach((link) => {
    const targetFile = getFileName(link.getAttribute("href") || "");
    const isCurrent = targetFile === currentFile;

    link.classList.toggle("is-current", isCurrent);

    if (isCurrent) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  // =====================================
  // 3. MOBILE NAVIGATION
  // =====================================
  const menuToggle = document.querySelector(".menu-toggle");
  const mainNav = document.querySelector(".main-nav");

  function setMenuState(isOpen) {
    if (!menuToggle || !mainNav) return;

    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Закрыть меню" : "Открыть меню"
    );
    mainNav.classList.toggle("is-open", isOpen);
    document.body.classList.toggle("menu-open", isOpen);
  }

  menuToggle?.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    setMenuState(!isOpen);
  });

  mainNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuState(false));
  });

  window.addEventListener(
    "resize",
    () => {
      if (window.innerWidth > 760) setMenuState(false);
    },
    { passive: true }
  );

  // =====================================
  // 4. SCROLL PROGRESS
  // =====================================
  const progressBar = document.querySelector(".scroll-progress span");
  let scrollTicking = false;

  function updateScrollProgress() {
    if (!progressBar) return;

    const scrollable =
      document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0
      ? (window.scrollY / scrollable) * 100
      : 0;

    progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    scrollTicking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollProgress);
    },
    { passive: true }
  );

  updateScrollProgress();

  // =====================================
  // 5. HERO PARALLAX
  // =====================================
  const heroArt = document.querySelector("[data-parallax]");
  const heroSection = heroArt?.closest(".hero");

  if (!coarsePointer && !prefersReducedMotion && heroArt && heroSection) {
    let pointerX = window.innerWidth / 2;
    let pointerY = window.innerHeight / 2;

    function resetHeroParallax() {
      heroArt.style.setProperty("--parallax-x", "0px");
      heroArt.style.setProperty("--parallax-y", "0px");
    }

    function updateHeroParallax() {
      if (window.innerWidth <= 760) {
        resetHeroParallax();
        return;
      }

      const heroRect = heroSection.getBoundingClientRect();
      const pointerIsInHero =
        pointerY >= heroRect.top &&
        pointerY < heroRect.bottom + 100;

      if (!pointerIsInHero) {
        resetHeroParallax();
        return;
      }

      const artRect = heroArt.getBoundingClientRect();
      const relativeX =
        (pointerX - (artRect.left + artRect.width / 2)) / artRect.width;
      const relativeY =
        (pointerY - (artRect.top + artRect.height / 2)) / artRect.height;

      heroArt.style.setProperty(
        "--parallax-x",
        `${Math.max(-1, Math.min(1, relativeX)) * -10}px`
      );
      heroArt.style.setProperty(
        "--parallax-y",
        `${Math.max(-1, Math.min(1, relativeY)) * -10}px`
      );
    }

    window.addEventListener(
      "pointermove",
      (event) => {
        pointerX = event.clientX;
        pointerY = event.clientY;
        updateHeroParallax();
      },
      { passive: true }
    );

    window.addEventListener("blur", resetHeroParallax);
    document.addEventListener("pointerleave", resetHeroParallax);
  }

  // =====================================
  // 6. GALLERY LIGHTBOX
  // =====================================
  const lightbox = document.querySelector("#work-lightbox");
  const lightboxImg = document.querySelector("#lightbox-img");
  const lightboxTag = document.querySelector("#lightbox-tag");
  const lightboxTitle = document.querySelector("#lightbox-title");
  const lightboxAuthor = document.querySelector("#lightbox-author");
  const lightboxClose = lightbox?.querySelector(".lightbox-close");
  const lightboxBackdrop = lightbox?.querySelector(".lightbox-backdrop");
  let lastFocusedCard = null;

  function openLightbox(card) {
    if (!lightbox || !lightboxImg) return;
    const img = card.querySelector("img");
    const tag = card.querySelector(".work-number");
    const title = card.querySelector(".work-meta h3");
    const author = card.querySelector(".work-meta span");

    lastFocusedCard = card;
    lightboxImg.src = img?.src || "";
    lightboxImg.alt = img?.alt || "";
    if (lightboxTag) lightboxTag.textContent = tag?.textContent || "";
    if (lightboxTitle) lightboxTitle.textContent = title?.textContent || "";
    if (lightboxAuthor) lightboxAuthor.textContent = author?.textContent || "";

    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");
    lightboxClose?.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");
    lastFocusedCard?.focus();
  }

  document.querySelectorAll(".work-card").forEach((card) => {
    card.addEventListener("click", () => openLightbox(card));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(card);
      }
    });
  });

  lightboxClose?.addEventListener("click", closeLightbox);
  lightboxBackdrop?.addEventListener("click", closeLightbox);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setMenuState(false);
      closeLightbox();
    }
  });

  // =====================================
  // 7. SIGNUP FORM
  // =====================================
  const signupForm = document.querySelector("#signup-form");
  const formMessage = document.querySelector("#form-message");
  const toast = document.querySelector("#form-toast");
  const formFields = signupForm
    ? Array.from(signupForm.querySelectorAll(".field input, .field select"))
    : [];

  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 5200);
  }

  function getFieldError(input) {
    const value = input.value.trim();

    if (input.validity.valueMissing) {
      return input.tagName === "SELECT"
        ? "Выбери направление."
        : "Заполни это поле.";
    }

    if (input.name === "name" && value.length < 2) {
      return "Имя должно содержать хотя бы 2 символа.";
    }

    if (input.name === "contact") {
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      const phoneDigits = value.replace(/\D/g, "");
      const isPhone = phoneDigits.length >= 7;

      if (!isEmail && !isPhone) {
        return "Укажи корректный телефон или e-mail.";
      }
    }

    if (input.validity.tooShort) {
      return `Минимум ${input.minLength} символа.`;
    }

    if (input.validity.typeMismatch) {
      return "Проверь формат введённых данных.";
    }

    return "";
  }

  function validateField(input) {
    const field = input.closest(".field");
    if (!field) return true;

    const message = getFieldError(input);
    const errorNode = field.querySelector(".field-error");
    input.setCustomValidity(message);

    const isValid = input.validity.valid;
    field.classList.toggle("is-invalid", !isValid);

    if (isValid) {
      input.removeAttribute("aria-invalid");
      if (errorNode) errorNode.textContent = "";
    } else {
      input.setAttribute("aria-invalid", "true");
      if (errorNode) errorNode.textContent = message;
    }

    return isValid;
  }

  function clearFieldError(input) {
    const field = input.closest(".field");
    if (!field) return;

    input.setCustomValidity("");
    input.removeAttribute("aria-invalid");
    field.classList.remove("is-invalid");

    const errorNode = field.querySelector(".field-error");
    if (errorNode) errorNode.textContent = "";
  }

  formFields.forEach((input) => {
    input.addEventListener("blur", () => validateField(input));
    input.addEventListener("input", () => clearFieldError(input));
    input.addEventListener("change", () => clearFieldError(input));
  });

  signupForm?.addEventListener("submit", (event) => {
    event.preventDefault();

    const fieldsAreValid = formFields
      .map((input) => validateField(input))
      .every(Boolean);

    const formIsValid = signupForm.reportValidity();

    if (!fieldsAreValid || !formIsValid) {
      const firstInvalid = signupForm.querySelector(
        '.field input[aria-invalid="true"], .field select[aria-invalid="true"]'
      );
      firstInvalid?.focus();
      return;
    }

    const contactValue = signupForm.elements.contact.value.trim();
    const name = signupForm.elements.name.value.trim();
    const course = signupForm.elements.course.value;

    if (contactValue.length < 5) {
      const contactInput = signupForm.elements.contact;
      contactInput.setCustomValidity("Укажи корректный телефон или e-mail.");
      validateField(contactInput);
      contactInput.focus();
      return;
    }

    const confirmation =
      `Спасибо, ${name}! Направление «${course}» выбрано. ` +
      "Это демо-форма: для реальной отправки подключи обработчик или CRM.";

    if (formMessage) {
      formMessage.textContent = confirmation;
      formMessage.classList.add("is-visible");
    }

    showToast(
      "Заявка заполнена. Осталось подключить отправку на сервер."
    );

    signupForm.reset();
    formFields.forEach((input) => clearFieldError(input));
  });

  // =====================================
  // 8. CURRENT YEAR & BACK TO TOP
  // =====================================
  const yearNode = document.querySelector("#current-year");
  if (yearNode) {
    yearNode.textContent = String(new Date().getFullYear());
  }

  const backTopLink = document.querySelector(".back-top");
  backTopLink?.addEventListener("click", (event) => {
    event.preventDefault();

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth"
    });

    if (window.history.replaceState) {
      window.history.replaceState(null, "", "#top");
    }
  });
})();