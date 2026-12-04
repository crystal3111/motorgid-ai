/**
 * МоторГид AI — общий скрипт для всех страниц.
 * Отвечает за: год в подвале, бургер-меню (мобильная навигация).
 * Не зависит от контента страницы — можно подключать на любой page.
 */
(function () {
  "use strict";

  /* ---------------------------------------------------------
     Год в подвале
     --------------------------------------------------------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------------------------------------------------
     Мобильное меню
     --------------------------------------------------------- */
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");

  if (!burger || !nav) return;

  function closeMenu() {
    nav.classList.remove("open");
    burger.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  }

  burger.addEventListener("click", function () {
    var isOpen = nav.classList.toggle("open");
    burger.classList.toggle("open", isOpen);
    burger.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });

  // Закрываем меню при переходе по ссылке
  Array.prototype.forEach.call(
    nav.querySelectorAll(".nav-link, .nav .btn"),
    function (link) {
      link.addEventListener("click", closeMenu);
    }
  );

  // Закрываем меню при клике вне шапки
  document.addEventListener("click", function (e) {
    if (!nav.contains(e.target) && !burger.contains(e.target)) {
      closeMenu();
    }
  });

  // Закрываем по Escape — для доступности
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });
})();