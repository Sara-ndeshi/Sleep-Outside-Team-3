import { getLocalStorage, alertMessage, removeAllAlerts } from './utils.mjs';
import ExternalServices from './ExternalServices.mjs';

const services = new ExternalServices();

// takes a form element and returns an object keyed by each input's "name"
function formDataToJSON(formElement) {
  const formData = new FormData(formElement);
  const convertedJSON = {};
  formData.forEach((value, key) => {
    convertedJSON[key] = value;
  });
  return convertedJSON;
}

// simplifies the cart items into the form the server expects
function packageItems(items) {
  return items.map((item) => ({
    id: item.Id,
    name: item.Name,
    price: item.FinalPrice,
    quantity: 1,
  }));
}

export default class CheckoutProcess {
  constructor(key, outputSelector) {
    this.key = key;
    this.outputSelector = outputSelector;
    this.list = [];
    this.itemTotal = 0;
    this.shipping = 0;
    this.tax = 0;
    this.orderTotal = 0;
  }

  init() {
    this.list = getLocalStorage(this.key) || [];
    this.calculateItemSubTotal();
  }

  calculateItemSubTotal() {
    this.itemTotal = this.list.reduce((sum, item) => sum + item.FinalPrice, 0);
    document.querySelector(`${this.outputSelector} #num-items`).innerText =
      this.list.length;
    document.querySelector(`${this.outputSelector} #subtotal`).innerText =
      `$${this.itemTotal.toFixed(2)}`;
  }

  calculateOrderTotal() {
    this.tax = this.itemTotal * 0.06;
    this.shipping = this.list.length > 0 ? 10 + (this.list.length - 1) * 2 : 0;
    this.orderTotal = this.itemTotal + this.tax + this.shipping;
    this.displayOrderTotals();
  }

  displayOrderTotals() {
    const summary = document.querySelector(this.outputSelector);
    summary.querySelector('#tax').innerText = `$${this.tax.toFixed(2)}`;
    summary.querySelector('#shipping').innerText =
      `$${this.shipping.toFixed(2)}`;
    summary.querySelector('#order-total').innerText =
      `$${this.orderTotal.toFixed(2)}`;
  }

    async checkout(form) {
    this.calculateOrderTotal();
    const order = formDataToJSON(form);
    order.orderDate = new Date().toISOString();
    order.orderTotal = this.orderTotal.toFixed(2);
    order.tax = this.tax.toFixed(2);
    order.shipping = this.shipping;
    order.items = packageItems(this.list);

    try {
      await services.checkout(order);
      localStorage.removeItem(this.key);
      window.location.assign('/checkout/success.html');
    } catch (err) {
      removeAllAlerts();
      const details = err.message;
      if (details && typeof details === 'object') {
        Object.values(details).forEach((msg) => alertMessage(msg));
      } else {
        alertMessage(details || 'Something went wrong. Please try again.');
      }
    }
  }
}