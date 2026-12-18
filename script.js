const books = [
  {
    id: 1,
    title: "The Silent Horizon",
    author: "Elena Marsh",
    category: "Fiction",
    price: 14.99,
    rating: 4.5,
    image: "https://placehold.co/300x400/2b4c7e/ffffff?text=The+Silent+Horizon"
  },
  {
    id: 2,
    title: "Whispers of the Old Town",
    author: "Daniel Cross",
    category: "Fiction",
    price: 12.5,
    rating: 4.2,
    image: "https://placehold.co/300x400/4a6fa5/ffffff?text=Whispers+of+Old+Town"
  },
  {
    id: 3,
    title: "Clean Code Habits",
    author: "Robert Hail",
    category: "Technology",
    price: 29.99,
    rating: 4.8,
    image: "https://placehold.co/300x400/1c3557/ffffff?text=Clean+Code+Habits"
  },
  {
    id: 4,
    title: "JavaScript Deep Dive",
    author: "Priya Nathan",
    category: "Technology",
    price: 27.0,
    rating: 4.6,
    image: "https://placehold.co/300x400/2b4c7e/ffffff?text=JavaScript+Deep+Dive"
  },
  {
    id: 5,
    title: "The Startup Blueprint",
    author: "Marcus Lee",
    category: "Business",
    price: 19.99,
    rating: 4.3,
    image: "https://placehold.co/300x400/e0793e/ffffff?text=Startup+Blueprint"
  },
  {
    id: 6,
    title: "Negotiate to Win",
    author: "Sarah Thompson",
    category: "Business",
    price: 16.75,
    rating: 4.1,
    image: "https://placehold.co/300x400/c9622a/ffffff?text=Negotiate+to+Win"
  },
  {
    id: 7,
    title: "The Universe Explained",
    author: "Dr. Amir Farouk",
    category: "Science",
    price: 22.5,
    rating: 4.7,
    image: "https://placehold.co/300x400/2f9e5c/ffffff?text=The+Universe+Explained"
  },
  {
    id: 8,
    title: "Quantum Curiosities",
    author: "Lena Kowalski",
    category: "Science",
    price: 24.0,
    rating: 4.4,
    image: "https://placehold.co/300x400/1c3557/ffffff?text=Quantum+Curiosities"
  },
  {
    id: 9,
    title: "Atomic Focus",
    author: "James Wheeler",
    category: "Self Development",
    price: 15.99,
    rating: 4.9,
    image: "https://placehold.co/300x400/e0793e/ffffff?text=Atomic+Focus"
  },
  {
    id: 10,
    title: "The Mindful Path",
    author: "Anita Roy",
    category: "Self Development",
    price: 13.25,
    rating: 4.5,
    image: "https://placehold.co/300x400/4a6fa5/ffffff?text=The+Mindful+Path"
  },
  {
    id: 11,
    title: "Shadows Over Rivendale",
    author: "Elena Marsh",
    category: "Fiction",
    price: 17.5,
    rating: 4.0,
    image: "https://placehold.co/300x400/2b4c7e/ffffff?text=Shadows+Over+Rivendale"
  },
  {
    id: 12,
    title: "Building Scalable Apps",
    author: "Priya Nathan",
    category: "Technology",
    price: 31.99,
    rating: 4.6,
    image: "https://placehold.co/300x400/1c3557/ffffff?text=Building+Scalable+Apps"
  },
  {
    id: 13,
    title: "The Wealth Mindset",
    author: "Marcus Lee",
    category: "Business",
    price: 18.0,
    rating: 4.2,
    image: "https://placehold.co/300x400/c9622a/ffffff?text=The+Wealth+Mindset"
  },
  {
    id: 14,
    title: "Stars, Space & Time",
    author: "Dr. Amir Farouk",
    category: "Science",
    price: 20.5,
    rating: 4.3,
    image: "https://placehold.co/300x400/2f9e5c/ffffff?text=Stars+Space+Time"
  },
  {
    id: 15,
    title: "Habits That Stick",
    author: "James Wheeler",
    category: "Self Development",
    price: 14.0,
    rating: 4.7,
    image: "https://placehold.co/300x400/e0793e/ffffff?text=Habits+That+Stick"
  }
];

/* -----------------------------------------------------
   2. STATE
----------------------------------------------------- */
let cart = [];               // Array of { id, quantity }
let currentCategory = "All"; // Currently selected category filter
let currentSearchTerm = "";  // Currently typed search term
const SHIPPING_FEE = 4.99;   // Flat shipping fee for demo purposes

/* -----------------------------------------------------
   3. DOM REFERENCES
----------------------------------------------------- */
const booksGrid = document.getElementById("booksGrid");
const noResults = document.getElementById("noResults");
const categoryList = document.getElementById("categoryList");

const searchInput = document.getElementById("searchInput");
const searchInputMobile = document.getElementById("searchInputMobile");
const searchBtn = document.getElementById("searchBtn");

const cartBtn = document.getElementById("cartBtn");
const cartCount = document.getElementById("cartCount");
const cartSidebar = document.getElementById("cartSidebar");
const cartItemsWrap = document.getElementById("cartItems");
const emptyCartMsg = document.getElementById("emptyCartMsg");
const cartFooter = document.getElementById("cartFooter");
const cartSubtotalEl = document.getElementById("cartSubtotal");
const cartShippingEl = document.getElementById("cartShipping");
const cartTotalEl = document.getElementById("cartTotal");
const closeCartBtn = document.getElementById("closeCartBtn");
const overlay = document.getElementById("overlay");
const checkoutBtn = document.getElementById("checkoutBtn");

const hamburgerBtn = document.getElementById("hamburgerBtn");
const mainNav = document.getElementById("mainNav");
const mobileSearchWrap = document.getElementById("mobileSearchWrap");

const checkoutOverlay = document.getElementById("checkoutOverlay");
const closeCheckoutBtn = document.getElementById("closeCheckoutBtn");
const checkoutFormView = document.getElementById("checkoutFormView");
const checkoutSummary = document.getElementById("checkoutSummary");
const checkoutTotalAmount = document.getElementById("checkoutTotalAmount");
const orderForm = document.getElementById("orderForm");
const orderSuccessView = document.getElementById("orderSuccessView");
const generatedOrderId = document.getElementById("generatedOrderId");
const continueShoppingBtn = document.getElementById("continueShoppingBtn");

const newsletterForm = document.getElementById("newsletterForm");

/* "Buy Now" flow needs to know if it's a direct single-book purchase
   or a checkout from the full cart. */
let buyNowBookId = null;

/* -----------------------------------------------------
   4. RENDER BOOKS
   Builds book cards dynamically based on category + search filters.
----------------------------------------------------- */
function renderBooks() {
  // Filter books by category
  let filtered = currentCategory === "All"
    ? books
    : books.filter(book => book.category === currentCategory);

  // Filter further by search term (title or author, case-insensitive)
  if (currentSearchTerm.trim() !== "") {
    const term = currentSearchTerm.trim().toLowerCase();
    filtered = filtered.filter(
      book =>
        book.title.toLowerCase().includes(term) ||
        book.author.toLowerCase().includes(term)
    );
  }

  // Clear existing grid
  booksGrid.innerHTML = "";

  // Show "no results" message if nothing matches
  if (filtered.length === 0) {
    noResults.style.display = "block";
    return;
  } else {
    noResults.style.display = "none";
  }

  // Build a card for each book
  filtered.forEach(book => {
    const card = document.createElement("div");
    card.className = "book-card";
    card.innerHTML = `
      <div class="book-cover-wrap">
        <img src="${book.image}" alt="${book.title} cover" loading="lazy" />
        <span class="book-category-tag">${book.category}</span>
      </div>
      <div class="book-info">
        <h3 class="book-title">${book.title}</h3>
        <p class="book-author">by ${book.author}</p>
        <p class="book-rating">${renderStars(book.rating)} (${book.rating})</p>
        <div class="book-price-row">
          <span class="book-price">$${book.price.toFixed(2)}</span>
        </div>
        <div class="book-actions">
          <button class="btn btn-outline add-to-cart-btn" data-id="${book.id}">Add to Cart</button>
          <button class="btn btn-primary buy-now-btn" data-id="${book.id}">Buy Now</button>
        </div>
      </div>
    `;
    booksGrid.appendChild(card);
  });

  // Attach event listeners to newly created buttons
  document.querySelectorAll(".add-to-cart-btn").forEach(btn => {
    btn.addEventListener("click", () => addToCart(Number(btn.dataset.id)));
  });

  document.querySelectorAll(".buy-now-btn").forEach(btn => {
    btn.addEventListener("click", () => buyNow(Number(btn.dataset.id)));
  });
}

/* Convert a numeric rating into a star string, e.g. 4.5 -> "★★★★½" */
function renderStars(rating) {
  const fullStars = Math.floor(rating);
  const hasHalf = rating - fullStars >= 0.5;
  let stars = "★".repeat(fullStars);
  if (hasHalf) stars += "½";
  return stars;
}

/* -----------------------------------------------------
   5. CATEGORY FILTERING
----------------------------------------------------- */
categoryList.addEventListener("click", (e) => {
  const btn = e.target.closest(".category-btn");
  if (!btn) return;

  // Update active state
  document.querySelectorAll(".category-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");

  currentCategory = btn.dataset.category;
  renderBooks();
});

/* -----------------------------------------------------
   6. SEARCH FUNCTIONALITY
   Keeps desktop and mobile search inputs in sync.
----------------------------------------------------- */
function handleSearch(value) {
  currentSearchTerm = value;
  searchInput.value = value;
  searchInputMobile.value = value;
  renderBooks();
}

searchInput.addEventListener("input", (e) => handleSearch(e.target.value));
searchInputMobile.addEventListener("input", (e) => handleSearch(e.target.value));

searchBtn.addEventListener("click", () => handleSearch(searchInput.value));

/* -----------------------------------------------------
   7. CART FUNCTIONS
----------------------------------------------------- */

/* Add a book to the cart, or increase quantity if it already exists */
function addToCart(bookId) {
  const existing = cart.find(item => item.id === bookId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ id: bookId, quantity: 1 });
  }
  updateCartUI();
  openCart();
}

/* Remove a book entirely from the cart */
function removeFromCart(bookId) {
  cart = cart.filter(item => item.id !== bookId);
  updateCartUI();
}

/* Increase quantity of a specific cart item */
function increaseQty(bookId) {
  const item = cart.find(i => i.id === bookId);
  if (item) item.quantity += 1;
  updateCartUI();
}

/* Decrease quantity; remove item if it hits zero */
function decreaseQty(bookId) {
  const item = cart.find(i => i.id === bookId);
  if (!item) return;
  item.quantity -= 1;
  if (item.quantity <= 0) {
    removeFromCart(bookId);
  } else {
    updateCartUI();
  }
}

/* Calculate subtotal of all items currently in the cart */
function getCartSubtotal() {
  return cart.reduce((sum, item) => {
    const book = books.find(b => b.id === item.id);
    return sum + (book ? book.price * item.quantity : 0);
  }, 0);
}

/* Total items count (used for the navbar badge) */
function getCartItemCount() {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

/* Re-render the cart sidebar and totals whenever the cart changes */
function updateCartUI() {
  cartCount.textContent = getCartItemCount();

  // Empty cart state
  if (cart.length === 0) {
    cartItemsWrap.innerHTML = "";
    emptyCartMsg.style.display = "block";
    cartFooter.style.display = "none";
    return;
  }

  emptyCartMsg.style.display = "none";
  cartFooter.style.display = "block";

  // Build cart item rows
  cartItemsWrap.innerHTML = cart.map(item => {
    const book = books.find(b => b.id === item.id);
    if (!book) return "";
    return `
      <div class="cart-item">
        <img src="${book.image}" alt="${book.title}" />
        <div class="cart-item-info">
          <span class="cart-item-title">${book.title}</span>
          <span class="cart-item-price">$${book.price.toFixed(2)} each</span>
          <div class="cart-item-controls">
            <button class="qty-btn decrease-btn" data-id="${book.id}">−</button>
            <span class="qty-value">${item.quantity}</span>
            <button class="qty-btn increase-btn" data-id="${book.id}">+</button>
            <button class="remove-item-btn" data-id="${book.id}">Remove</button>
          </div>
        </div>
      </div>
    `;
  }).join("");

  // Attach listeners for quantity controls and remove buttons
  document.querySelectorAll(".increase-btn").forEach(btn =>
    btn.addEventListener("click", () => increaseQty(Number(btn.dataset.id)))
  );
  document.querySelectorAll(".decrease-btn").forEach(btn =>
    btn.addEventListener("click", () => decreaseQty(Number(btn.dataset.id)))
  );
  document.querySelectorAll(".remove-item-btn").forEach(btn =>
    btn.addEventListener("click", () => removeFromCart(Number(btn.dataset.id)))
  );

  // Update totals
  const subtotal = getCartSubtotal();
  const shipping = subtotal > 0 ? SHIPPING_FEE : 0;
  const total = subtotal + shipping;

  cartSubtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  cartShippingEl.textContent = `$${shipping.toFixed(2)}`;
  cartTotalEl.textContent = `$${total.toFixed(2)}`;
}

/* -----------------------------------------------------
   8. CART SIDEBAR OPEN / CLOSE
----------------------------------------------------- */
function openCart() {
  cartSidebar.classList.add("active");
  overlay.classList.add("active");
}

function closeCart() {
  cartSidebar.classList.remove("active");
  overlay.classList.remove("active");
}

cartBtn.addEventListener("click", openCart);
closeCartBtn.addEventListener("click", closeCart);
overlay.addEventListener("click", () => {
  closeCart();
  closeCheckoutModal();
});

/* -----------------------------------------------------
   9. BUY NOW (single-book direct checkout)
----------------------------------------------------- */
function buyNow(bookId) {
  buyNowBookId = bookId;
  openCheckoutModal();
}

/* -----------------------------------------------------
   10. CHECKOUT MODAL
----------------------------------------------------- */
function openCheckoutModal() {
  // Build the list of items being purchased:
  // either the single "Buy Now" book, or the entire cart.
  let itemsToCheckout = [];

  if (buyNowBookId !== null) {
    const book = books.find(b => b.id === buyNowBookId);
    if (book) itemsToCheckout.push({ id: book.id, quantity: 1 });
  } else {
    if (cart.length === 0) {
      alert("Your cart is empty. Add some books before checking out!");
      return;
    }
    itemsToCheckout = cart;
  }

  // Render order summary
  checkoutSummary.innerHTML = itemsToCheckout.map(item => {
    const book = books.find(b => b.id === item.id);
    if (!book) return "";
    const lineTotal = (book.price * item.quantity).toFixed(2);
    return `
      <div class="checkout-summary-item">
        <span>${book.title} × ${item.quantity}</span>
        <span>$${lineTotal}</span>
      </div>
    `;
  }).join("");

  // Calculate total for this checkout session
  const subtotal = itemsToCheckout.reduce((sum, item) => {
    const book = books.find(b => b.id === item.id);
    return sum + (book ? book.price * item.quantity : 0);
  }, 0);
  const total = subtotal + SHIPPING_FEE;
  checkoutTotalAmount.textContent = `$${total.toFixed(2)}`;

  // Reset form view to show the form (not the success message)
  checkoutFormView.style.display = "block";
  orderSuccessView.style.display = "none";
  orderForm.reset();
  clearFormErrors();

  checkoutOverlay.classList.add("active");
  overlay.classList.add("active");
}

function closeCheckoutModal() {
  checkoutOverlay.classList.remove("active");
  overlay.classList.remove("active");
  buyNowBookId = null; // reset buy-now state
}

checkoutBtn.addEventListener("click", () => {
  buyNowBookId = null; // full cart checkout, not single buy-now
  closeCart();
  openCheckoutModal();
});

closeCheckoutBtn.addEventListener("click", closeCheckoutModal);

/* -----------------------------------------------------
   11. FORM VALIDATION
----------------------------------------------------- */
function clearFormErrors() {
  document.querySelectorAll(".error-msg").forEach(el => (el.textContent = ""));
  document.querySelectorAll(".form-group input, .form-group textarea").forEach(el =>
    el.classList.remove("invalid")
  );
}

function showFieldError(inputEl, errorEl, message) {
  inputEl.classList.add("invalid");
  errorEl.textContent = message;
}

function validateOrderForm() {
  clearFormErrors();
  let isValid = true;

  const fullName = document.getElementById("fullName");
  const email = document.getElementById("email");
  const phone = document.getElementById("phone");
  const address = document.getElementById("address");

  // Full name: required, at least 2 characters
  if (fullName.value.trim().length < 2) {
    showFieldError(fullName, document.getElementById("fullNameError"), "Please enter your full name.");
    isValid = false;
  }

  // Email: basic pattern check
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email.value.trim())) {
    showFieldError(email, document.getElementById("emailError"), "Please enter a valid email address.");
    isValid = false;
  }

  // Phone: at least 7 digits
  const digitsOnly = phone.value.replace(/\D/g, "");
  if (digitsOnly.length < 7) {
    showFieldError(phone, document.getElementById("phoneError"), "Please enter a valid phone number.");
    isValid = false;
  }

  // Address: required, at least 5 characters
  if (address.value.trim().length < 5) {
    showFieldError(address, document.getElementById("addressError"), "Please enter your shipping address.");
    isValid = false;
  }

  return isValid;
}

/* -----------------------------------------------------
   12. PLACE ORDER
----------------------------------------------------- */
function generateOrderId() {
  const timestamp = Date.now().toString().slice(-6);
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `BN-${timestamp}-${randomPart}`;
}

orderForm.addEventListener("submit", (e) => {
  e.preventDefault();

  if (!validateOrderForm()) {
    return; // Stop here if validation fails
  }

  // Generate a simple unique order ID
  const orderId = generateOrderId();
  generatedOrderId.textContent = orderId;

  // Show success view, hide the form
  checkoutFormView.style.display = "none";
  orderSuccessView.style.display = "block";

  // Clear the cart after a successful order
  cart = [];
  updateCartUI();
  buyNowBookId = null;
});

continueShoppingBtn.addEventListener("click", () => {
  closeCheckoutModal();
});

/* -----------------------------------------------------
   13. NEWSLETTER FORM (demo only)
----------------------------------------------------- */
newsletterForm.addEventListener("submit", (e) => {
  e.preventDefault();
  alert("Thanks for subscribing to BookNest updates!");
  newsletterForm.reset();
});

/* -----------------------------------------------------
   14. MOBILE HAMBURGER MENU
----------------------------------------------------- */
hamburgerBtn.addEventListener("click", () => {
  mainNav.classList.toggle("open");
  hamburgerBtn.classList.toggle("open");
  mobileSearchWrap.style.display =
    mobileSearchWrap.style.display === "block" ? "none" : "block";
});

// Close mobile menu when a nav link is clicked
document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    hamburgerBtn.classList.remove("open");

    // Update active link state
    document.querySelectorAll(".nav-link").forEach(l => l.classList.remove("active"));
    link.classList.add("active");
  });
});

/* -----------------------------------------------------
   15. INITIALIZE APP
----------------------------------------------------- */
function init() {
  renderBooks();
  updateCartUI();
}

document.addEventListener("DOMContentLoaded", init);
