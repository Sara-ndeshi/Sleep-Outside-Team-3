// wrapper for querySelector...returns matching element
export function qs(selector, parent = document) {
  return parent.querySelector(selector);
}
// or a more concise version if you are into that sort of thing:
// export const qs = (selector, parent = document) => parent.querySelector(selector);

// retrieve data from localstorage
export function getLocalStorage(key) {
  return JSON.parse(localStorage.getItem(key));
}
// save data to local storage
export function setLocalStorage(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}
// set a listener for both touchend and click
export function setClick(selector, callback) {
  qs(selector).addEventListener('touchend', (event) => {
    event.preventDefault();
    callback();
  });
  qs(selector).addEventListener('click', callback);
}

export function getParam(param) {
  const queryString = window.location.search;
  const urlParams = new URLSearchParams(queryString);
  return urlParams.get(param);
}

export function renderListWithTemplate(
  templateFn,
  parentElement,
  list,
  position = 'afterbegin',
  clear = false,
) {
  if (clear) {
    parentElement.innerHTML = '';
  }
  const htmlStrings = list.map(templateFn);
  parentElement.insertAdjacentHTML(position, htmlStrings.join(''));
}

export function getDiscountPercent(product) {
  const retail = product.SuggestedRetailPrice;
  const price = product.FinalPrice;
  if (!retail || retail <= price) return 0;
  return Math.round(((retail - price) / retail) * 100);
}

export function renderWithTemplate(template, parentElement, data, callback) {
  parentElement.innerHTML = template;
  if (callback) {
    callback(data);
  }
}

export async function loadTemplate(path) {
  const res = await fetch(path);
  const template = await res.text();
  return template;
}

export async function loadHeaderFooter() {
  const headerTemplate = await loadTemplate('/partials/header.html');
  const footerTemplate = await loadTemplate('/partials/footer.html');

  const headerElement = document.querySelector('#main-header');
  const footerElement = document.querySelector('#main-footer');

  renderWithTemplate(headerTemplate, headerElement, null, updateCartCount);
  renderWithTemplate(footerTemplate, footerElement);
}

export function alertMessage(message, scroll = true) {
  const main = document.querySelector('main');
  const alert = document.createElement('div');
  alert.classList.add('alert');

  const text = document.createElement('p');
  text.textContent = message;
  const close = document.createElement('span');
  close.classList.add('alert-close');
  close.textContent = 'X';
  alert.append(text, close);

  alert.addEventListener('click', function (e) {
    if (e.target.classList.contains('alert-close')) {
      main.removeChild(this);
    }
  });

  main.prepend(alert);
  if (scroll) window.scrollTo(0, 0);
}

export function removeAllAlerts() {
  document.querySelectorAll('.alert').forEach((alert) => alert.remove());
}

export function updateCartCount() {
  const cartItems = getLocalStorage('so-cart') || [];
  const cartLink = document.querySelector('.cart a');
  if (!cartLink) return;

  let badge = cartLink.querySelector('.cart-count');
  if (!badge) {
    badge = document.createElement('sup');
    badge.className = 'cart-count';
    cartLink.appendChild(badge);
  }

  badge.textContent = cartItems.length;
  badge.hidden = cartItems.length === 0;
}