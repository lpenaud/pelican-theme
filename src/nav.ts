function* parents(node: HTMLElement | null) {
  while (node !== null) {
    yield node;
    node = node.parentElement;
  }
}

(function () {
  const navbar = document.getElementById("navbar");
  const burger = document.getElementById("burger-button");

  if (burger === null) {
    console.error("Cannot find the burger");
    return 1;
  }
  if (navbar === null) {
    console.error("Cannot find the navbar");
    return 1;
  }

  burger.addEventListener("click", () => {
    burger.classList.toggle("is-active");
    navbar.classList.toggle("is-active");
  });

  navbar.addEventListener("click", (ev) => {
    for (const node of parents(ev.target as HTMLElement | null)) {
      if (node.classList.contains("has-dropdown")) {
        node.classList.toggle("is-active");
        break;
      }
    }
  });
})();
