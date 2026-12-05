/**
 * cart.js — نظام السلة الموحّد (تخزين ذكي في متصفح العميل)
 * -----------------------------------------------------------
 * يحفظ سلة العميل في localStorage لتبقى محفوظة بين الصفحات والجلسات.
 * تشاركه صفحات: index.html (المتجر) و cartepage.html (السلة).
 *
 * بنية السلة: مصفوفة منتجات، كل منتج:
 *   { name, desc, price (number), img, qty (int) }
 * المفتاح المستخدم: localStorage['cart']
 */
(function () {
  const CART_KEY = 'cart';

  function safeParse(str, fallback) {
    try {
      const parsed = JSON.parse(str);
      return parsed == null ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  }

  function normalizeItem(item) {
    if (!item || typeof item.name !== 'string' || !item.name.trim()) return null;
    const price = parseFloat(item.price);
    const qty = parseInt(item.qty, 10);
    return {
      name: item.name,
      desc: typeof item.desc === 'string' ? item.desc : '',
      price: Number.isFinite(price) ? price : 0,
      img: typeof item.img === 'string' ? item.img : '',
      qty: Number.isFinite(qty) && qty > 0 ? qty : 0
    };
  }

  function normalizeCart(value) {
    if (!Array.isArray(value)) return [];
    return value
      .map(normalizeItem)
      .filter(function (item) { return item && item.qty > 0; });
  }

  /** قراءة السلة من localStorage */
  window.CartGet = function () {
    return normalizeCart(safeParse(localStorage.getItem(CART_KEY), []));
  };

  /** حفظ السلة كاملة في localStorage */
  window.CartSave = function (cart) {
    if (!Array.isArray(cart)) return;
    try { localStorage.setItem(CART_KEY, JSON.stringify(normalizeCart(cart))); }
    catch (e) {}
  };

  /** العثور على منتج في السلة بالاسم (المعرف الفريد) */
  function findIndex(cart, name) {
    return cart.findIndex(function (p) { return p.name === name; });
  }

  /** إضافة منتج إلى السلة (أو زيادة الكمية إن كان موجوداً) */
  window.CartAdd = function (product, qty) {
    if (!product || typeof product.name !== 'string' || !product.name.trim()) {
      return window.CartGet();
    }
    const addQty = Math.max(1, parseInt(qty, 10) || 1);
    const cart = window.CartGet();
    const idx = findIndex(cart, product.name);
    if (idx >= 0) {
      cart[idx].qty += addQty;
    } else {
      cart.push({
        name: product.name,
        desc: product.desc || '',
        price: product.price,
        img: product.img,
        qty: addQty
      });
    }
    window.CartSave(cart);
    return cart;
  };

  /** ضبط كمية منتج بقيمة مطلقة (يحذفه إن وصل صفر) */
  window.CartSetQty = function (name, qty) {
    const targetQty = parseInt(qty, 10) || 0;
    let cart = window.CartGet();
    const idx = findIndex(cart, name);
    if (targetQty <= 0) {
      if (idx >= 0) cart.splice(idx, 1);
    } else if (idx >= 0) {
      cart[idx].qty = targetQty;
    } else {
      cart.push({ name: name, desc: '', price: 0, img: '', qty: targetQty });
    }
    window.CartSave(cart);
    return cart;
  };

  /** زيادة/نقصان كمية منتج بمقدار change (يحذفه إن وصل صفر) */
  window.CartChangeQty = function (name, change) {
    const delta = parseInt(change, 10) || 0;
    if (!delta) return window.CartGet();
    const cart = window.CartGet();
    const idx = findIndex(cart, name);
    if (idx < 0) {
      if (delta > 0) {
        cart.push({ name: name, desc: '', price: 0, img: '', qty: delta });
      }
    } else {
      cart[idx].qty += delta;
      if (cart[idx].qty <= 0) cart.splice(idx, 1);
    }
    window.CartSave(cart);
    return cart;
  };

  /** حذف منتج من السلة بالاسم */
  window.CartRemove = function (name) {
    let cart = window.CartGet();
    const idx = findIndex(cart, name);
    if (idx >= 0) cart.splice(idx, 1);
    window.CartSave(cart);
    return cart;
  };

  /** تفريغ السلة كاملة */
  window.CartClear = function () {
    window.CartSave([]);
  };

  /** عدد القطع الإجمالي في السلة */
  window.CartCount = function () {
    return window.CartGet().reduce(function (sum, p) { return sum + p.qty; }, 0);
  };

  /** الإجمالي المالي للسلة (رقم) */
  window.CartTotal = function () {
    return window.CartGet().reduce(function (sum, p) {
      return sum + p.price * p.qty;
    }, 0);
  };

  /** تنسيق مبلغ بصيغة الريال العماني */
  window.CartFormatKWD = function (num) {
    return (Number(num) || 0).toFixed(3) + ' ر.ع';
  };
})();
