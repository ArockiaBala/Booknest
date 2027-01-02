const books = [
  {
    id: 1,
    title: "The Alchemist",
    author: "Paulo Coelho",
    category: "Fiction",
    price: 12.99,
    moods: ["story", "calm"],
    pages: 208
  },
  {
    id: 2,
    title: "To Kill a Mockingbird",
    author: "Harper Lee",
    category: "Fiction",
    price: 13.99,
    moods: ["story"],
    pages: 336
  },
  {
    id: 3,
    title: "Clean Code",
    author: "Robert C. Martin",
    category: "Technology",
    price: 34.99,
    moods: ["curious"],
    pages: 464
  },
  {
    id: 4,
    title: "Eloquent JavaScript",
    author: "Marijn Haverbeke",
    category: "Technology",
    price: 29.99,
    moods: ["curious"],
    pages: 472
  },
  {
    id: 5,
    title: "The Lean Startup",
    author: "Eric Ries",
    category: "Business",
    price: 18.99,
    moods: ["exciting"],
    pages: 336
  },
  {
    id: 6,
    title: "Zero to One",
    author: "Peter Thiel",
    category: "Business",
    price: 17.99,
    moods: ["exciting", "curious"],
    pages: 224
  },
  {
    id: 7,
    title: "A Brief History of Time",
    author: "Stephen Hawking",
    category: "Science",
    price: 15.99,
    moods: ["curious", "calm"],
    pages: 212
  },
  {
    id: 8,
    title: "Cosmos",
    author: "Carl Sagan",
    category: "Science",
    price: 18.5,
    moods: ["curious", "calm"],
    pages: 384
  },
  {
    id: 9,
    title: "Atomic Habits",
    author: "James Clear",
    category: "Self Development",
    price: 16.99,
    moods: ["exciting", "calm"],
    pages: 320
  },
  {
    id: 10,
    title: "Ikigai",
    author: "Héctor García",
    category: "Self Development",
    price: 14.99,
    moods: ["calm"],
    pages: 208
  },
  {
    id: 11,
    title: "The Hobbit",
    author: "J.R.R. Tolkien",
    category: "Fiction",
    price: 14.5,
    moods: ["story", "exciting"],
    pages: 310
  },
  {
    id: 12,
    title: "Head First Java",
    author: "Kathy Sierra",
    category: "Technology",
    price: 39.99,
    moods: ["curious"],
    pages: 720
  },
  {
    id: 13,
    title: "Rich Dad Poor Dad",
    author: "Robert Kiyosaki",
    category: "Business",
    price: 11.99,
    moods: ["exciting"],
    pages: 336
  },
  {
    id: 14,
    title: "The Selfish Gene",
    author: "Richard Dawkins",
    category: "Science",
    price: 16.5,
    moods: ["curious"],
    pages: 360
  },
  {
    id: 15,
    title: "Deep Work",
    author: "Cal Newport",
    category: "Self Development",
    price: 15.5,
    moods: ["calm", "exciting"],
    pages: 304
  }
];

/* -----------------------------------------------------
   2. STATE
----------------------------------------------------- */
// Read saved data from the browser; use the fallback if nothing is saved
function loadData(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch (error) {
    return fallback;
  }
}

function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn("Could not save data:", error);
  }
}

let cart = loadData("booknestCart", []);     // Array of { id, quantity }
let wishlist = loadData("booknestWishlist", []); // Keys like "b3" (store book) or "f4" (free book)
let shelf = loadData("booknestShelf", {});   // { bookId: status }
const SHELF_STATUSES = ["Want to Read", "Reading", "Finished"];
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

  // Sort the list (copy it first, so the original order is kept)
  filtered = [...filtered];
  if (currentSort === "low") filtered.sort((a, b) => a.price - b.price);
  if (currentSort === "high") filtered.sort((a, b) => b.price - a.price);
  if (currentSort === "az") filtered.sort((a, b) => a.title.localeCompare(b.title));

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
        ${heartButton("b" + book.id)}
      </div>
      <div class="book-info">
        <h3 class="book-title">${book.title}</h3>
        <p class="book-author">by ${book.author}</p>
        <div class="book-price-row">
          <span class="book-price">$${book.price.toFixed(2)}</span>
        </div>
        ${shelfSelect(book.id)}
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
  saveData("booknestCart", cart);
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
   15. BOOK MATCH
   Scores every book against the reader's answers.
----------------------------------------------------- */
const MINUTES_PER_PAGE = 1.5; // Assumed average reading speed

const freeBooks = [
  { title: "Alice's Adventures in Wonderland", author: "Lewis Carroll", language: "English", topics: ["Feel Good"], moods: ["curious", "calm"], link: "https://www.gutenberg.org/ebooks/11" },
  { title: "Pride and Prejudice", author: "Jane Austen", language: "English", topics: ["Love"], moods: ["story"], link: "https://www.gutenberg.org/ebooks/1342" },
  { title: "The Adventures of Sherlock Holmes", author: "Arthur Conan Doyle", language: "English", topics: ["Feel Good"], moods: ["exciting"], link: "https://www.gutenberg.org/ebooks/1661" },
  { title: "Frankenstein", author: "Mary Shelley", language: "English", topics: [], moods: ["curious", "story"], link: "https://www.gutenberg.org/ebooks/84" },
  { title: "திருக்குறள்", author: "திருவள்ளுவர்", language: "Tamil", topics: ["Motivation", "Education", "Politics", "Love"], moods: ["calm", "curious"], link: "https://projectmadurai.org/pm_etexts/utf8/pmuni0001.html" },
  { title: "ஆத்திசூடி", author: "ஔவையார்", language: "Tamil", topics: ["Motivation", "Education"], moods: ["calm", "exciting"], link: "https://projectmadurai.org/pm_etexts/utf8/pmuni0002.html" },
  { title: "நாலடியார்", author: "பல ஆசிரியர்கள்", language: "Tamil", topics: ["Education"], moods: ["calm"], link: "https://projectmadurai.org/pm_etexts/utf8/pmuni0016.html" },
  { title: "வெற்றிவேற்கை", author: "அதிவீரராம பாண்டியன்", language: "Tamil", topics: ["Motivation", "Education"], moods: ["exciting"], link: "https://projectmadurai.org/pm_etexts/utf8/pmuni0139.html" },
  { title: "குறுந்தொகை", author: "பல ஆசிரியர்கள்", language: "Tamil", topics: ["Love"], moods: ["story", "calm"], link: "https://projectmadurai.org/pm_etexts/utf8/pmuni0110.html" },
  { title: "கலித்தொகை", author: "சங்க காலப் புலவர்கள்", language: "Tamil", topics: ["Love"], moods: ["story"], link: "https://projectmadurai.org/pm_etexts/utf8/pmuni0221.html" },
  { title: "கண்ணன் பாட்டு", author: "சி. சுப்ரமணிய பாரதியார்", language: "Tamil", topics: ["Feel Good", "Love"], moods: ["calm"], link: "https://projectmadurai.org/pm_etexts/utf8/pmuni0049.html" },
  { title: "தேசிய கீதங்கள்", author: "சி. சுப்ரமணிய பாரதியார்", language: "Tamil", topics: ["Motivation", "Politics"], moods: ["exciting"], link: "https://projectmadurai.org/pm_etexts/utf8/pmuni0012_01.html" },
  { title: "பொன்னியின் செல்வன்", author: "கல்கி கிருஷ்ணமூர்த்தி", language: "Tamil", topics: ["Feel Good"], moods: ["story", "exciting"], link: "https://projectmadurai.org/pm_etexts/utf8/pmuni0169_00.html" },
  { title: "பார்த்திபன் கனவு", author: "கல்கி கிருஷ்ணமூர்த்தி", language: "Tamil", topics: ["Love", "Feel Good"], moods: ["story"], link: "https://projectmadurai.org/pm_etexts/utf8/pmuni0214.html" },
  { title: "புறநானூறு", author: "சங்க காலப் புலவர்கள்", language: "Tamil", topics: ["Politics"], moods: ["exciting", "curious"], link: "https://projectmadurai.org/pm_etexts/utf8/pmuni0057.html" },
  { title: "பதிற்றுப்பத்து", author: "சங்க காலப் புலவர்கள்", language: "Tamil", topics: ["Politics"], moods: ["curious"], link: "https://projectmadurai.org/pm_etexts/utf8/pmuni0038.html" },
  { title: "காதல் நினைவுகள்", author: "பாரதிதாசன்", language: "Tamil", topics: ["Love"], moods: ["story"], link: "https://projectmadurai.org/pm_etexts/utf8/pmuni0090.html" },
  { title: "அழகின் சிரிப்பு", author: "பாரதிதாசன்", language: "Tamil", topics: ["Feel Good"], moods: ["calm"], link: "https://projectmadurai.org/pm_etexts/utf8/pmuni0037.html" }
];

/* ---------- Illustrated book covers (SVG, our own artwork) ---------- */
// title: [top color, bottom color, title color, main picture, small picture, scene]
const coverDesigns = {
  "திருக்குறள்": ["#7a1f2b", "#d9772e", "#fff3d6", "📜", "🪔", "rays"],
  "ஆத்திசூடி": ["#2e5e4e", "#9bd3a8", "#10301f", "🕯️", "📖", "dots"],
  "நாலடியார்": ["#244a73", "#8fb7e0", "#0e2440", "🎓", "📚", "rings"],
  "வெற்றிவேற்கை": ["#5b1d73", "#c06ee0", "#fff0b3", "🏹", "🏆", "stars"],
  "குறுந்தொகை": ["#a31d4f", "#ffb3c9", "#ffffff", "💞", "🦚", "waves"],
  "கலித்தொகை": ["#0d5c63", "#7fd1c7", "#fff3c4", "🌺", "🌊", "waves"],
  "கண்ணன் பாட்டு": ["#1b3a8a", "#79a9ee", "#ffe58a", "🪈", "🌼", "mountains"],
  "தேசிய கீதங்கள்": ["#ff9933", "#fff4e0", "#0b3d91", "🚩", "🕊️", "rays"],
  "பொன்னியின் செல்வன்": ["#143d59", "#2f8f9d", "#ffd166", "⛵", "🐘", "waves"],
  "பார்த்திபன் கனவு": ["#3d2c8d", "#a58cf0", "#fff0c7", "🏰", "🌙", "stars"],
  "புறநானூறு": ["#4a1f10", "#c1632f", "#ffe7b0", "⚔️", "👑", "mountains"],
  "பதிற்றுப்பத்து": ["#26324a", "#6b7fa8", "#ffe08a", "🛡️", "👑", "rings"],
  "காதல் நினைவுகள்": ["#c2185b", "#ffcdd2", "#4a0d2a", "🌹", "💌", "dots"],
  "அழகின் சிரிப்பு": ["#2e7d32", "#d7f2b0", "#0f3d14", "🦋", "🌻", "waves"],
  "The Alchemist": ["#f6b352", "#f9e0a2", "#6b2d0f", "🐪", "☀️", "dunes"],
  "To Kill a Mockingbird": ["#7b2d26", "#d9735b", "#fff1d6", "🐦", "🍂", "rays"],
  "Clean Code": ["#eef6f4", "#bfe3da", "#0f5c55", "🧹", "✨", "grid"],
  "Eloquent JavaScript": ["#f7df1e", "#f2b705", "#1d1d1d", "🦜", "💬", "dots"],
  "The Lean Startup": ["#ff7a59", "#ffc15e", "#3a1259", "🚀", "⭐", "rays"],
  "Zero to One": ["#111b2e", "#26466d", "#ffffff", "💡", "✨", "rings"],
  "A Brief History of Time": ["#130f2e", "#3d2a6d", "#ffd97d", "⏳", "🌟", "stars"],
  "Cosmos": ["#02040f", "#152a5e", "#9fe8ff", "🪐", "☄️", "stars"],
  "Atomic Habits": ["#fff7e6", "#ffd9a0", "#8a3b00", "🐜", "🧱", "dots"],
  "Ikigai": ["#ffd6e0", "#fff3f0", "#9d2449", "🌸", "⛩️", "waves"],
  "The Hobbit": ["#1d4d2b", "#8dbb5a", "#ffe9a8", "🐉", "💍", "mountains"],
  "Head First Java": ["#d7ecff", "#7fb8f0", "#7a1f1f", "☕", "🧠", "waves"],
  "Rich Dad Poor Dad": ["#14532d", "#4ea66b", "#fde68a", "💰", "🏠", "rings"],
  "The Selfish Gene": ["#4a1558", "#b0489b", "#ffffff", "🧬", "🔬", "dots"],
  "Deep Work": ["#063b4c", "#0f8a8d", "#f4f1d0", "🤿", "🐠", "waves"],
  "Alice's Adventures in Wonderland": ["#8fd3f4", "#d4b5f5", "#3b1f6b", "🐇", "🎩", "mountains"],
  "Pride and Prejudice": ["#f3e5d0", "#d9b99b", "#5b2333", "💌", "🌹", "rings"],
  "The Adventures of Sherlock Holmes": ["#2b2b2b", "#6e5a43", "#f5deb3", "🔍", "🕵️", "rays"],
  "Frankenstein": ["#0d1f1a", "#33594a", "#c6ff8a", "⚡", "🏚️", "mountains"],
  "The Next Great Read": ["#2b4c7e", "#5d86c2", "#ffe39a", "📖", "✨", "stars"]
};

// Background shapes, so that the layouts differ too
const coverScenes = {
  dunes: '<path d="M0 300Q90 230 190 300T300 285V400H0Z" fill="#c9772f"/><path d="M0 355Q120 300 300 360V400H0Z" fill="#8f4a1c"/>',
  mountains: '<path d="M0 340L80 220l60 90 60-110 100 150v50H0Z" fill="#000" opacity=".3"/>',
  waves: '<path d="M0 300q37-25 75 0t75 0 75 0 75 0v100H0Z" fill="#fff" opacity=".3"/><path d="M0 340q37-25 75 0t75 0 75 0 75 0v60H0Z" fill="#000" opacity=".2"/>',
  stars: '<path d="M30 190h4v4h-4zM255 170h5v5h-5zM70 320h3v3h-3zM230 310h4v4h-4zM45 250h2v2h-2zM270 250h3v3h-3zM190 185h2v2h-2z" stroke="#fff" stroke-width="2"/>',
  rays: '<path d="M150 255L0 180v50zM150 255L300 180v50zM150 255L0 330v50zM150 255l150 75v50zM150 255L90 400h40zM150 255l60 145h-40z" fill="#fff" opacity=".15"/>',
  rings: '<g fill="none" stroke="#fff" opacity=".25" stroke-width="8"><circle cx="150" cy="255" r="65"/><circle cx="150" cy="255" r="95"/></g>',
  dots: '<g fill="#fff" opacity=".35"><circle cx="45" cy="200" r="18"/><circle cx="250" cy="180" r="10"/><circle cx="265" cy="315" r="26"/><circle cx="55" cy="325" r="12"/></g>',
  grid: '<path d="M0 190h300M0 230h300M0 270h300M0 310h300M60 165v180M120 165v180M180 165v180M240 165v180" stroke="#0f5c55" opacity=".2"/>'
};

function makeCover(book) {
  const [top, bottom, ink, main, small, scene] = coverDesigns[book.title] || coverDesigns["The Next Great Read"];

  // Break the title into short lines so it fits on the cover
  const lines = [""];
  book.title.replace(/&/g, "and").split(" ").forEach(word => {
    const last = lines[lines.length - 1];
    if (last && (last + " " + word).length > 13) lines.push(word);
    else lines[lines.length - 1] = last ? last + " " + word : word;
  });
  const title = lines
    .map((line, i) => `<text x="150" y="${78 + i * 30}" font-size="27">${line}</text>`)
    .join("");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400">
    <linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>
    <rect width="300" height="400" fill="url(#s)"/>
    ${coverScenes[scene]}
    <g text-anchor="middle"><text x="150" y="295" font-size="105">${main}</text><text x="235" y="215" font-size="38">${small}</text></g>
    <g font-family="Georgia, 'Noto Serif Tamil', Latha, 'Nirmala UI', serif" font-weight="bold" text-anchor="middle" fill="${ink}">${title}</g>
    <rect x="30" y="362" width="240" height="26" rx="13" fill="#fffdf4"/>
    <text x="150" y="380" font-family="Georgia, 'Noto Serif Tamil', Latha, 'Nirmala UI', serif" font-size="14" text-anchor="middle" fill="#1c3557">${book.author}</text>
  </svg>`;

  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

[...books, ...freeBooks].forEach(book => (book.image = makeCover(book)));

// The animated book on the front page uses the same art style
const heroCover = makeCover({ title: "The Next Great Read", author: "BookNest", category: "Fiction" });
document.querySelector(".book3d-front").innerHTML = `<img src="${heroCover}" alt="" />`;

const matchForm = document.getElementById("matchForm");
const matchMessage = document.getElementById("matchMessage");
const matchResults = document.getElementById("matchResults");
const freeGrid = document.getElementById("freeGrid");

function getRecommendations(mood, category, minutes) {
  const pagesPerDay = Math.floor(minutes / MINUTES_PER_PAGE);

  return books
    .map(book => {
      const days = Math.ceil(book.pages / pagesPerDay);
      const reasons = [];
      let score = 0;

      if (book.moods.includes(mood)) { score += 3; reasons.push("fits your mood"); }
      if (book.category === category) { score += 2; reasons.push(`is in ${category}`); }
      if (days <= 30) { score += 1; reasons.push("can be finished within a month"); }
      if (reasons.length === 0) reasons.push("is another option to explore");

      return { book, days, pagesPerDay, score, reasons };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

function heartButton(key) {
  const on = wishlist.includes(key);
  return `<button class="heart-btn ${on ? "active" : ""}" data-key="${key}" aria-pressed="${on}" aria-label="Wishlist">${on ? "❤️" : "🤍"}</button>`;
}

function createFreeCard(book) {
  return `
    <div class="book-card">
      <div class="book-cover-wrap">
        <img src="${book.image}" alt="${book.title} cover" loading="lazy" />
        <span class="book-category-tag">${book.language}</span>
        ${heartButton("f" + freeBooks.indexOf(book))}
      </div>
      <div class="book-info">
        <span class="free-badge">FREE</span>
        <h3 class="book-title">${book.title}</h3>
        <p class="book-author">by ${book.author}</p>
        <div class="book-actions">
          <a class="btn btn-primary" href="${book.link}" target="_blank" rel="noopener">Read Free</a>
        </div>
      </div>
    </div>
  `;
}

matchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const mood = matchForm.mood.value;
  const category = matchForm.category.value;
  const minutes = Number(matchForm.minutes.value);

  if (!mood || !category || !minutes) {
    matchMessage.textContent = "Please answer all three questions.";
    matchResults.innerHTML = "";
    return;
  }
  matchMessage.textContent = "";

  const cards = getRecommendations(mood, category, minutes).map(({ book, days, pagesPerDay, reasons }) => `
    <div class="book-card">
      <div class="book-cover-wrap">
        <img src="${book.image}" alt="${book.title} cover" />
      </div>
      <div class="book-info">
        <h3 class="book-title">${book.title}</h3>
        <p class="book-author">by ${book.author}</p>
        <p class="match-reason">This book ${reasons.join(", ")}.</p>
        <p class="match-plan">About ${pagesPerDay} pages a day: ${days} days</p>
        <span class="book-price">$${book.price.toFixed(2)}</span>
        <div class="book-actions">
          <button class="btn btn-outline match-cart-btn" data-id="${book.id}">Add to Cart</button>
        </div>
      </div>
    </div>
  `);

  // Pick one free book for this mood (it changes day by day)
  const freeMatches = freeBooks.filter(book => book.moods.includes(mood));
  if (freeMatches.length) cards.push(createFreeCard(freeMatches[todayNumber() % freeMatches.length]));

  matchResults.innerHTML = cards.join("");
});

// One listener on the container, so clicks are never counted twice
matchResults.addEventListener("click", (e) => {
  const btn = e.target.closest(".match-cart-btn");
  if (btn) addToCart(Number(btn.dataset.id));
});

/* -----------------------------------------------------
   MY SHELF (saved in localStorage)
----------------------------------------------------- */
function shelfSelect(bookId) {
  const options = SHELF_STATUSES
    .map(status => `<option ${shelf[bookId] === status ? "selected" : ""}>${status}</option>`)
    .join("");
  return `
    <select class="shelf-select" data-id="${bookId}" aria-label="Shelf status">
      <option value="">Not on my shelf</option>${options}
    </select>`;
}

function renderShelf() {
  const saved = books.filter(book => shelf[book.id]);
  document.getElementById("shelfEmpty").hidden = saved.length > 0;
  document.getElementById("shelfGrid").innerHTML = saved.map(book => `
    <div class="book-card">
      <div class="book-info">
        <h3 class="book-title">${book.title}</h3>
        <p class="book-author">by ${book.author}</p>
        ${shelfSelect(book.id)}
      </div>
    </div>
  `).join("");
}

document.addEventListener("change", (e) => {
  if (!e.target.matches(".shelf-select")) return;
  const id = e.target.dataset.id;
  if (e.target.value) shelf[id] = e.target.value;
  else delete shelf[id];
  saveData("booknestShelf", shelf);
  renderBooks();
  renderShelf();
});

/* -----------------------------------------------------
   FREE BOOKS FILTER, WISHLIST, KURAL OF THE DAY, DARK MODE
----------------------------------------------------- */
function todayNumber() {
  return Math.floor(new Date().setHours(0, 0, 0, 0) / 86400000);
}

let freeLanguage = "All";
let freeTopic = "All";

function renderFree() {
  const list = freeBooks.filter(book =>
    (freeLanguage === "All" || book.language === freeLanguage) &&
    (freeTopic === "All" || book.topics.includes(freeTopic))
  );
  freeGrid.innerHTML = list.length
    ? list.map(createFreeCard).join("")
    : '<p class="match-message">No free books for this filter yet.</p>';
}

document.getElementById("freeFilters").addEventListener("click", (e) => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  chip.parentElement.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
  chip.classList.add("active");
  if (chip.dataset.lang) freeLanguage = chip.dataset.lang;
  if (chip.dataset.topic) freeTopic = chip.dataset.topic;
  renderFree();
});

function renderWishlist() {
  const items = wishlist
    .map(key => ({ key, book: key[0] === "b" ? books.find(b => b.id === Number(key.slice(1))) : freeBooks[Number(key.slice(1))] }))
    .filter(item => item.book);

  document.getElementById("wishlistEmpty").hidden = items.length > 0;
  document.getElementById("wishlistGrid").innerHTML = items.map(({ key, book }) =>
    key[0] === "f" ? createFreeCard(book) : `
      <div class="book-card">
        <div class="book-cover-wrap">
          <img src="${book.image}" alt="${book.title} cover" loading="lazy" />
          ${heartButton(key)}
        </div>
        <div class="book-info">
          <h3 class="book-title">${book.title}</h3>
          <p class="book-author">by ${book.author}</p>
        </div>
      </div>`
  ).join("");
}

document.addEventListener("click", (e) => {
  const heart = e.target.closest(".heart-btn");
  if (!heart) return;
  const key = heart.dataset.key;
  wishlist = wishlist.includes(key) ? wishlist.filter(k => k !== key) : [...wishlist, key];
  saveData("booknestWishlist", wishlist);
  renderBooks();
  renderFree();
  renderWishlist();
});

const kurals = [
  { no: 1, line1: "அகர முதல எழுத்தெல்லாம் ஆதி", line2: "பகவன் முதற்றே உலகு", meaning: "எழுத்துகளுக்கு 'அ' முதல். அதுபோல உலகுக்கு இறைவன் முதல்." },
  { no: 391, line1: "கற்க கசடறக் கற்பவை கற்றபின்", line2: "நிற்க அதற்குத் தக", meaning: "கற்க வேண்டியதைப் பிழையின்றிக் கற்று, கற்றபடி வாழ வேண்டும்." },
  { no: 619, line1: "தெய்வத்தான் ஆகா தெனினும் முயற்சிதன்", line2: "மெய்வருத்தக் கூலி தரும்", meaning: "விதி உதவாவிட்டாலும், உடல் வருத்தி முயன்றால் அதற்கான பலன் கிடைக்கும்." },
  { no: 616, line1: "முயற்சி திருவினை யாக்கும் முயற்றின்மை", line2: "இன்மை புகுத்தி விடும்", meaning: "முயற்சி செல்வத்தைத் தரும். முயலாமை வறுமையைத் தரும்." },
  { no: 392, line1: "எண்ணென்ப ஏனை எழுத்தென்ப இவ்விரண்டும்", line2: "கண்ணென்ப வாழும் உயிர்க்கு", meaning: "எண்ணும் எழுத்தும் வாழ்கின்ற மனிதர்க்குக் கண்கள் போன்றவை." },
  { no: 100, line1: "இனிய உளவாக இன்னாத கூறல்", line2: "கனியிருப்பக் காய்கவர்ந் தற்று", meaning: "இனிய சொற்கள் இருக்கக் கடுஞ்சொல் பேசுவது, பழம் இருக்கக் காயைப் பறிப்பது போன்றது." },
  { no: 71, line1: "அன்பிற்கும் உண்டோ அடைக்குந்தாழ் ஆர்வலர்", line2: "புன்கணீர் பூசல் தரும்", meaning: "அன்பை மூடி வைக்கும் தாழ்ப்பாள் இல்லை. அன்பானவரின் கண்ணீரே அதை வெளிப்படுத்திவிடும்." },
  { no: 430, line1: "அறிவுடையார் எல்லாம் உடையார் அறிவிலார்", line2: "என்னுடைய ரேனும் இலர்", meaning: "அறிவுள்ளவர் எல்லாம் உடையவர். அறிவில்லாதவர் எது இருந்தாலும் ஏழையே." },
  { no: 412, line1: "செவிக்குணவு இல்லாத போழ்து சிறிது", line2: "வயிற்றுக்கும் ஈயப் படும்", meaning: "கேள்வி அறிவு என்னும் உணவு இல்லாதபோதுதான் வயிற்றுக்கு உணவு கொடுக்கலாம்." },
  { no: 882, line1: "வாள்போல் பகைவரை அஞ்சற்க அஞ்சுக", line2: "கேள்போல் பகைவர் தொடர்பு", meaning: "வெளிப்படையான பகைவருக்கு அஞ்ச வேண்டாம். உறவினர் போல் நடிக்கும் பகைவரிடம் எச்சரிக்கை." },
  { no: 423, line1: "எப்பொருள் யார்யார்வாய்க் கேட்பினும் அப்பொருள்", line2: "மெய்ப்பொருள் காண்பது அறிவு", meaning: "யார் சொன்னாலும், அதன் உண்மையை ஆராய்ந்து அறிவதே அறிவு." },
  { no: 706, line1: "அடுத்தது காட்டும் பளிங்குபோல் நெஞ்சம்", line2: "கடுத்தது காட்டும் முகம்", meaning: "கண்ணாடி எதிரில் உள்ளதைக் காட்டுவது போல, முகம் மனதில் உள்ளதைக் காட்டும்." }
];

function renderKural() {
  const kural = kurals[todayNumber() % kurals.length];
  document.getElementById("kuralBox").innerHTML = `
    <p class="kural-label">இன்றைய குறள் · Kural of the Day</p>
    <p class="kural-text">${kural.line1}<br />${kural.line2}</p>
    <p class="kural-meaning">${kural.meaning}</p>
    <p class="kural-no">குறள் ${kural.no} · திருவள்ளுவர்</p>`;
}

const themeBtn = document.getElementById("themeBtn");

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeBtn.textContent = theme === "dark" ? "☀️" : "🌙";
}

themeBtn.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next);
  saveData("booknestTheme", next);
});

let currentSort = "default";
document.getElementById("sortSelect").addEventListener("change", (e) => {
  currentSort = e.target.value;
  renderBooks();
});

/* -----------------------------------------------------
   16. INITIALIZE APP
----------------------------------------------------- */
// ---------- Tamil Nadu school books ----------
// Each class has its own book list page (independent site, not the government one)
function getClassLink(std) {
  const suffix = std === 1 ? "st" : std === 2 ? "nd" : std === 3 ? "rd" : "th";
  return `https://www.tntextbooks.in/p/${std}${suffix}-books.html`;
}
const classSelect = document.getElementById("classSelect");
const schoolGrid = document.getElementById("schoolGrid");

function getSubjects(std) {
  if (std <= 2) return "Tamil, English, Maths, EVS";
  if (std <= 10) return "Tamil, English, Maths, Science, Social Science";
  return "Tamil, English and your group subjects";
}

function renderSchool() {
  const selected = classSelect.value;
  let html = "";

  for (let std = 1; std <= 12; std++) {
    if (selected !== "All" && Number(selected) !== std) continue;

    const image = makeCover({ title: "Class " + std, author: "TN School Books", category: "Science" });

    html += `
      <div class="book-card">
        <a class="book-cover-wrap" href="${getClassLink(std)}" target="_blank" rel="noopener"><img src="${image}" alt="Class ${std} books" /></a>
        <div class="book-info">
          <h3 class="book-title">Class ${std}</h3>
          <p class="book-author">${getSubjects(std)}</p>
          <div class="book-actions">
            <a class="btn btn-primary" href="${getClassLink(std)}" target="_blank" rel="noopener">Open Books</a>
          </div>
        </div>
      </div>`;
  }
  schoolGrid.innerHTML = html;
}

classSelect.innerHTML = '<option value="All">All</option>';
for (let std = 1; std <= 12; std++) {
  classSelect.innerHTML += `<option value="${std}">Class ${std}</option>`;
}
classSelect.addEventListener("change", renderSchool);

function init() {
  renderBooks();
  renderShelf();
  updateCartUI();
  renderFree();
  renderSchool();
  renderWishlist();
  renderKural();
  applyTheme(loadData("booknestTheme", "light"));
}

document.addEventListener("DOMContentLoaded", init);
