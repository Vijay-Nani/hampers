document.addEventListener('DOMContentLoaded', () => {
    // --- Global Elements ---
    const miniCart = document.getElementById('mini-cart-overlay');
    const openCartBtn = document.querySelector('.icon.cart.open-cart');
    const closeCartBtn = miniCart ? miniCart.querySelector('.close-cart') : null;
    const addToCartBtns = document.querySelectorAll('.add-to-cart-btn');

    // Initial Cart State (Used across all pages)
    let cartItems = [
        { id: 1, name: "Fireside Feast Hamper", price: 79.00, qty: 1, image: 'https://via.placeholder.com/90x90?text=FF' },
        { id: 2, name: "Trick or Treat Halloween Hamper", price: 42.00, qty: 2, image: 'https://via.placeholder.com/90x90?text=TT' }
    ];

    // --- Core Cart Functions ---

    /**
     * Renders and updates the Mini-Cart content (Page 3 view).
     */
    function renderMiniCart() {
        if (!miniCart) return;

        const cartList = miniCart.querySelector('.cart-items-list');
        const totalElement = miniCart.querySelector('.total-price');
        const cartCountElement = document.querySelector('.icon.cart.open-cart');
        
        let total = 0;
        let totalItems = 0;
        let html = '';

        cartItems.forEach(item => {
            const itemTotal = item.price * item.qty;
            total += itemTotal;
            totalItems += item.qty;
            html += `
                <div class="cart-item" data-item-id="${item.id}">
                    <img src="${item.image}" alt="${item.name}">
                    <div class="item-details">
                        <p class="item-name">${item.name}</p>
                        <p class="item-price">£${item.price.toFixed(2)}</p>
                        <div class="quantity-controls">
                            <button class="qty-btn minus" data-id="${item.id}">-</button>
                            <span class="qty">${item.qty}</span>
                            <button class="qty-btn plus" data-id="${item.id}">+</button>
                        </div>
                        <a href="#" class="remove-link" data-id="${item.id}">Remove</a>
                    </div>
                </div>
            `;
        });

        cartList.innerHTML = html || '<p style="text-align:center; padding: 20px;">Your cart is empty.</p>';
        totalElement.textContent = `£${total.toFixed(2)} GBP`;

        if (cartCountElement) {
            cartCountElement.setAttribute('data-item-count', totalItems);
            cartCountElement.textContent = totalItems > 0 ? totalItems : '';
        }
        
        // Update total for checkout pages if they are present
        updateCheckoutSummary(total, totalItems);
    }
    
    /**
     * Updates the full cart table and summary (Page 4 view).
     */
    function updateFullCartDisplay() {
        const fullCartPage = document.querySelector('.full-cart-page');
        if (!fullCartPage) return; 

        // Since the cart is static in the HTML, we'll only update the dynamic parts
        let total = 0;
        let totalItems = 0;
        
        // This should dynamically regenerate the table in a real app, 
        // but for this structure, we'll loop through the table rows if they exist.
        const tableBody = fullCartPage.querySelector('.cart-items-table tbody');
        if (tableBody) {
             // Simple DOM update for the static HTML structure
            cartItems.forEach((item, index) => {
                const row = tableBody.children[index]; // Assuming initial setup matches cartItems array
                if (row) {
                    const qtySpan = row.querySelector('.qty');
                    const totalCell = row.querySelector('.item-total');
                    if (qtySpan) qtySpan.textContent = item.qty;
                    if (totalCell) totalCell.textContent = `£${(item.price * item.qty).toFixed(2)}`;
                }
                total += item.price * item.qty;
                totalItems += item.qty;
            });

            // Re-render the full table to reflect removals
            // A more complete dynamic render function would be needed here.
        } else {
            // Calculate from array if table doesn't exist (e.g., in checkout pages)
            cartItems.forEach(item => {
                total += item.price * item.qty;
                totalItems += item.qty;
            });
        }

        const subtotalElement = fullCartPage.querySelector('.order-summary-box .total-price');
        const cartHeading = fullCartPage.querySelector('h2');

        if (subtotalElement) subtotalElement.textContent = `£${total.toFixed(2)} GBP`;
        if (cartHeading) cartHeading.textContent = `Your Cart (${totalItems} items)`;

        // Also update the global cart icon
        const cartCountElement = document.querySelector('.icon.cart.open-cart');
        if (cartCountElement) {
            cartCountElement.setAttribute('data-item-count', totalItems);
            cartCountElement.textContent = totalItems > 0 ? totalItems : '';
        }

        updateCheckoutSummary(total, totalItems);
    }

    /**
     * Updates the Order Summary column totals on Checkout Pages (Pages 5, 6, 7).
     */
    function updateCheckoutSummary(total, totalItems) {
        const summaryColumn = document.querySelector('.order-summary-column');
        if (!summaryColumn) return;

        const subtotalLine = summaryColumn.querySelector('.order-totals .summary-line:first-child span:last-child');
        const totalItemsCount = summaryColumn.querySelector('.order-totals .summary-line:first-child span:first-child');
        const grandTotal = summaryColumn.querySelector('.order-totals .total-line span:last-child');
        
        if (subtotalLine) subtotalLine.textContent = `£${total.toFixed(2)}`;
        if (grandTotal) grandTotal.textContent = `GBP £${total.toFixed(2)}`;
        if (totalItemsCount) totalItemsCount.textContent = `Subtotal: ${totalItems} items`;
    }

    // --- Event Handlers and Initialization ---

    function initListeners() {
        // Mini-Cart Toggle
        if (openCartBtn) {
            openCartBtn.addEventListener('click', () => {
                renderMiniCart();
                miniCart.classList.toggle('hidden');
            });
        }
        if (closeCartBtn) {
            closeCartBtn.addEventListener('click', () => {
                miniCart.classList.add('hidden');
            });
        }

        // Add to Cart buttons
        addToCartBtns.forEach(button => {
            button.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.getAttribute('data-product-id'));
                const price = parseFloat(e.currentTarget.getAttribute('data-price'));
                const name = e.currentTarget.getAttribute('data-name') || 'Generic Hamper';
                
                const existingItem = cartItems.find(item => item.id === id);
                if (existingItem) {
                    existingItem.qty += 1;
                } else {
                    cartItems.push({ id, name, price, qty: 1, image: `https://via.placeholder.com/90x90?text=${id}` });
                }

                renderMiniCart();
                miniCart.classList.remove('hidden');
            });
        });

        // Event delegation for Quantity/Remove across all cart/mini-cart pages
        document.addEventListener('click', (e) => {
            const target = e.target;
            const isQtyButton = target.classList.contains('qty-btn');
            const isRemoveLink = target.classList.contains('remove-link');
            
            if (isQtyButton || isRemoveLink) {
                e.preventDefault();
                const id = parseInt(target.getAttribute('data-id') || target.closest('[data-item-id]').getAttribute('data-item-id'));
                const itemIndex = cartItems.findIndex(item => item.id === id);
                
                if (itemIndex > -1) {
                    if (isQtyButton) {
                        const action = target.classList.contains('plus') ? 1 : -1;
                        cartItems[itemIndex].qty = Math.max(1, cartItems[itemIndex].qty + action);
                    } else if (isRemoveLink) {
                        cartItems.splice(itemIndex, 1);
                    }
                    
                    // Re-render relevant parts
                    if (target.closest('.mini-cart')) {
                        renderMiniCart();
                    } else if (target.closest('.full-cart-page')) {
                        updateFullCartDisplay();
                    } else if (target.closest('.checkout-layout')) {
                         // Update checkout summary only
                         let total = cartItems.reduce((sum, item) => sum + (item.price * item.qty), 0);
                         let totalItems = cartItems.reduce((sum, item) => sum + item.qty, 0);
                         updateCheckoutSummary(total, totalItems);
                         // Also update global cart count
                         const cartCountElement = document.querySelector('.icon.cart.open-cart');
                         if (cartCountElement) {
                             cartCountElement.setAttribute('data-item-count', totalItems);
                             cartCountElement.textContent = totalItems > 0 ? totalItems : '';
                         }
                    }
                }
            }
        });
        
        // Checkout Payment Method Toggle (Page 7)
        const paymentRadios = document.querySelectorAll('input[name="payment-method"]');
        if (paymentRadios.length) {
            paymentRadios.forEach(radio => {
                radio.addEventListener('change', (e) => {
                    document.querySelectorAll('.payment-option').forEach(opt => opt.classList.remove('selected'));
                    e.target.closest('.payment-option').classList.add('selected');
                });
            });
        }
    }

    // Run initial rendering
    initListeners();
    renderMiniCart(); // Initializes global cart count
    updateFullCartDisplay(); // Updates full cart totals if on that page
});











document.addEventListener('DOMContentLoaded', function() {
    const slides = document.querySelectorAll('#hero-background-slideshow .slide');
    let currentSlide = 0;
    const transitionTime = 1000; // 1 second (Must match CSS transition)
    const displayTime = 4000; // 3 seconds (Time each image is fully visible)

    function nextSlide() {
        // 1. Hide the current slide by removing the 'current' class
        slides[currentSlide].classList.remove('current');
        // 2. Calculate the next slide index
        currentSlide = (currentSlide + 1) % slides.length;

        // 3. Show the new slide by adding the 'current' class
        slides[currentSlide].classList.add('current');
    }

    // Start the slideshow after the first image has loaded
    // The total cycle time is displayTime + transitionTime
    setInterval(nextSlide, displayTime); 
    
    // Ensure the first slide is visible when the page loads (done in HTML/CSS, but good practice)
    slides[0].classList.add('current');
});