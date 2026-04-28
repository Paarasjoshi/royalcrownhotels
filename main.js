// ================================
// HOTEL WEBSITE - MAIN JAVASCRIPT
// ================================

// Utility Functions
const utils = {
    // Format date to readable string
    formatDate: (dateString) => {
        if (!dateString) return '-';
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('en-US', options);
    },

    // Calculate days between two dates
    calculateDays: (start, end) => {
        if (!start || !end) return 0;
        const startDate = new Date(start);
        const endDate = new Date(end);
        const diffTime = Math.abs(endDate - startDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    },

    // Generate random booking reference
    generateBookingRef: () => {
        return 'RC' + Date.now().toString().slice(-8) + Math.random().toString(36).substr(2, 4).toUpperCase();
    },

    // Validate email
    isValidEmail: (email) => {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    },

    // Validate phone
    isValidPhone: (phone) => {
        const re = /^[\d\s\-\+\(\)]+$/;
        return phone.length >= 10 && re.test(phone);
    },

    // Smooth scroll to element
    scrollTo: (element) => {
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    },

    // Debounce function
    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    postJSON: async (url, data) => {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        let payload = {};
        try {
            payload = await response.json();
        } catch {
            payload = {};
        }

        if (!response.ok) {
            throw new Error(payload.error || 'Something went wrong. Please try again.');
        }

        return payload;
    }
};

// ================================
// NAVIGATION
// ================================
class Navigation {
    constructor() {
        this.navbar = document.getElementById('navbar');
        this.mobileMenuToggle = document.getElementById('mobileMenuToggle');
        this.navMenu = document.getElementById('navMenu');
        this.init();
    }

    init() {
        // Sticky navbar on scroll
        window.addEventListener('scroll', () => {
            if (window.scrollY > 100) {
                this.navbar?.classList.add('scrolled');
            } else {
                this.navbar?.classList.remove('scrolled');
            }
        });

        // Mobile menu toggle
        this.mobileMenuToggle?.addEventListener('click', () => {
            this.navMenu?.classList.toggle('active');
            this.mobileMenuToggle.classList.toggle('active');
        });

        // Close mobile menu when clicking on a link
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                this.navMenu?.classList.remove('active');
                this.mobileMenuToggle?.classList.remove('active');
            });
        });

        // Close mobile menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!this.navbar?.contains(e.target)) {
                this.navMenu?.classList.remove('active');
                this.mobileMenuToggle?.classList.remove('active');
            }
        });
    }
}

// ================================
// BACK TO TOP BUTTON
// ================================
class BackToTop {
    constructor() {
        this.button = document.getElementById('backToTop');
        this.init();
    }

    init() {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 500) {
                this.button?.classList.add('show');
            } else {
                this.button?.classList.remove('show');
            }
        });

        this.button?.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
}

// ================================
// QUICK BOOKING FORM (Homepage)
// ================================
class QuickBookingForm {
    constructor() {
        this.form = document.getElementById('quickBookingForm');
        this.checkinInput = document.getElementById('checkin');
        this.checkoutInput = document.getElementById('checkout');
        this.init();
    }

    init() {
        if (!this.form) return;

        // Set minimum date to today
        const today = new Date().toISOString().split('T')[0];
        if (this.checkinInput) this.checkinInput.min = today;
        if (this.checkoutInput) this.checkoutInput.min = today;

        // Update checkout min date when checkin changes
        this.checkinInput?.addEventListener('change', (e) => {
            const checkinDate = new Date(e.target.value);
            checkinDate.setDate(checkinDate.getDate() + 1);
            if (this.checkoutInput) {
                this.checkoutInput.min = checkinDate.toISOString().split('T')[0];
            }
        });

        // Form submission
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(this.form);
            const params = new URLSearchParams();
            for (const [key, value] of formData) {
                params.append(key, value);
            }
            window.location.href = `booking.html?${params.toString()}`;
        });
    }
}

// ================================
// REVIEWS SLIDER
// ================================
class ReviewsSlider {
    constructor() {
        this.slider = document.getElementById('reviewsSlider');
        this.track = document.getElementById('reviewsTrack');
        this.prevBtn = document.getElementById('prevReview');
        this.nextBtn = document.getElementById('nextReview');
        this.dotsContainer = document.getElementById('reviewsDots');
        this.currentIndex = 0;
        this.reviews = [];
        this.autoPlayInterval = null;
        this.autoPlayDuration = 6000; // 6 seconds
        this.isTransitioning = false;
        this.init();
    }

    init() {
        if (!this.track) return;

        this.reviews = Array.from(this.track.querySelectorAll('.review-card'));
        if (this.reviews.length === 0) return;

        // Create dots
        this.createDots();

        // Show first review
        this.showReview(0, false);

        // Event listeners
        this.prevBtn?.addEventListener('click', () => {
            if (!this.isTransitioning) {
                this.prevReview();
            }
        });
        
        this.nextBtn?.addEventListener('click', () => {
            if (!this.isTransitioning) {
                this.nextReview();
            }
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (this.slider && this.isInViewport(this.slider)) {
                if (e.key === 'ArrowLeft' && !this.isTransitioning) this.prevReview();
                if (e.key === 'ArrowRight' && !this.isTransitioning) this.nextReview();
            }
        });

        // Touch/swipe support
        this.addSwipeSupport();

        // Auto play
        this.startAutoPlay();

        // Pause on hover
        this.slider?.addEventListener('mouseenter', () => this.pauseAutoPlay());
        this.slider?.addEventListener('mouseleave', () => this.resumeAutoPlay());

        // Pause when not visible
        this.handleVisibilityChange();
    }

    createDots() {
        if (!this.dotsContainer) return;
        this.reviews.forEach((_, index) => {
            const dot = document.createElement('button');
            dot.classList.add('slider-dot');
            dot.setAttribute('aria-label', `Go to review ${index + 1}`);
            dot.addEventListener('click', () => {
                if (!this.isTransitioning) {
                    this.showReview(index, true);
                }
            });
            this.dotsContainer.appendChild(dot);
        });
    }

    showReview(index, animated = true) {
        if (this.isTransitioning && animated) return;
        
        const previousIndex = this.currentIndex;
        
        if (previousIndex === index) return;
        
        this.currentIndex = index;

        if (animated) {
            this.isTransitioning = true;
            
            const currentCard = this.reviews[previousIndex];
            const nextCard = this.reviews[index];
            
            // Fade out current card
            currentCard.classList.remove('fade-in');
            currentCard.classList.add('fade-out');
            
            // Wait for fade out, then switch
            setTimeout(() => {
                currentCard.classList.remove('active', 'fade-out');
                
                // Fade in next card
                nextCard.classList.add('active', 'fade-in');
                
                setTimeout(() => {
                    nextCard.classList.remove('fade-in');
                    this.isTransitioning = false;
                }, 600);
            }, 400);
        } else {
            // No animation, just show
            this.reviews.forEach((review, i) => {
                if (i === index) {
                    review.classList.add('active');
                } else {
                    review.classList.remove('active');
                }
            });
        }

        // Update dots
        this.updateDots();

        // Restart auto play
        if (animated) {
            this.resetAutoPlay();
        }
    }

    updateDots() {
        const dots = this.dotsContainer?.querySelectorAll('.slider-dot');
        dots?.forEach((dot, i) => {
            dot.classList.toggle('active', i === this.currentIndex);
            dot.setAttribute('aria-current', i === this.currentIndex ? 'true' : 'false');
        });
    }

    nextReview() {
        const nextIndex = (this.currentIndex + 1) % this.reviews.length;
        this.showReview(nextIndex, true);
    }

    prevReview() {
        const prevIndex = (this.currentIndex - 1 + this.reviews.length) % this.reviews.length;
        this.showReview(prevIndex, true);
    }

    startAutoPlay() {
        this.stopAutoPlay();
        this.autoPlayInterval = setInterval(() => {
            this.nextReview();
        }, this.autoPlayDuration);
    }

    stopAutoPlay() {
        if (this.autoPlayInterval) {
            clearInterval(this.autoPlayInterval);
            this.autoPlayInterval = null;
        }
    }

    pauseAutoPlay() {
        this.stopAutoPlay();
    }

    resumeAutoPlay() {
        this.startAutoPlay();
    }

    resetAutoPlay() {
        this.stopAutoPlay();
        this.startAutoPlay();
    }

    addSwipeSupport() {
        if (!this.slider) return;

        let touchStartX = 0;
        let touchEndX = 0;

        this.slider.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        this.slider.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            this.handleSwipe(touchStartX, touchEndX);
        }, { passive: true });
    }

    handleSwipe(startX, endX) {
        const swipeThreshold = 50;
        const diff = startX - endX;

        if (Math.abs(diff) > swipeThreshold && !this.isTransitioning) {
            if (diff > 0) {
                // Swipe left - next
                this.nextReview();
            } else {
                // Swipe right - prev
                this.prevReview();
            }
        }
    }

    handleVisibilityChange() {
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pauseAutoPlay();
            } else {
                this.resumeAutoPlay();
            }
        });
    }

    isInViewport(element) {
        const rect = element.getBoundingClientRect();
        return (
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
            rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
    }
}

// ================================
// ROOMS PAGE - FILTERS
// ================================
class RoomFilters {
    constructor() {
        this.priceFilter = document.getElementById('priceFilter');
        this.guestsFilter = document.getElementById('guestsFilter');
        this.typeFilter = document.getElementById('roomTypeFilter');
        this.resetBtn = document.getElementById('resetFilters');
        this.roomsList = document.getElementById('roomsList');
        this.init();
    }

    init() {
        if (!this.roomsList) return;

        this.priceFilter?.addEventListener('change', () => this.applyFilters());
        this.guestsFilter?.addEventListener('change', () => this.applyFilters());
        this.typeFilter?.addEventListener('change', () => this.applyFilters());
        this.resetBtn?.addEventListener('click', () => this.resetFilters());
    }

    applyFilters() {
        const priceRange = this.priceFilter?.value || 'all';
        const guestsCount = this.guestsFilter?.value || 'all';
        const roomType = this.typeFilter?.value || 'all';

        const rooms = this.roomsList.querySelectorAll('.room-item');

        rooms.forEach(room => {
            let show = true;

            // Price filter
            if (priceRange !== 'all') {
                const price = parseInt(room.dataset.price);
                if (priceRange === '0-300' && (price < 0 || price > 300)) show = false;
                if (priceRange === '300-500' && (price < 300 || price > 500)) show = false;
                if (priceRange === '500-1000' && (price < 500 || price > 1000)) show = false;
                if (priceRange === '1000+' && price < 1000) show = false;
            }

            // Guests filter
            if (guestsCount !== 'all') {
                const guests = parseInt(room.dataset.guests);
                if (guestsCount === '4+' && guests < 4) show = false;
                else if (guestsCount !== '4+' && guests < parseInt(guestsCount)) show = false;
            }

            // Type filter
            if (roomType !== 'all' && room.dataset.type !== roomType) {
                show = false;
            }

            room.style.display = show ? 'grid' : 'none';
        });
    }

    resetFilters() {
        if (this.priceFilter) this.priceFilter.value = 'all';
        if (this.guestsFilter) this.guestsFilter.value = 'all';
        if (this.typeFilter) this.typeFilter.value = 'all';
        this.applyFilters();
    }
}

// ================================
// ROOM DETAILS MODAL
// ================================
class RoomModal {
    constructor() {
        this.modal = document.getElementById('roomModal');
        this.modalOverlay = document.getElementById('modalOverlay');
        this.modalClose = document.getElementById('modalClose');
        this.modalTitle = document.getElementById('modalTitle');
        this.modalPrice = document.getElementById('modalPrice');
        this.modalDescription = document.getElementById('modalDescription');
        this.modalAmenities = document.getElementById('modalAmenities');
        this.modalBookBtn = document.getElementById('modalBookBtn');
        this.modalMainImage = document.getElementById('modalMainImage');
        this.modalThumbs = document.getElementById('modalThumbs');
        this.modalPrevBtn = document.getElementById('modalPrevImage');
        this.modalNextBtn = document.getElementById('modalNextImage');
        this.currentRoom = null;
        this.currentImageIndex = 0;
        this.currentImages = [];
        this.init();
    }

    init() {
        if (!this.modal) return;

        // View details buttons
        const viewDetailsBtns = document.querySelectorAll('.view-details-btn');
        viewDetailsBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const roomType = btn.dataset.room;
                this.showRoom(roomType);
            });
        });

        // Close modal
        this.modalClose?.addEventListener('click', () => this.close());
        this.modalOverlay?.addEventListener('click', () => this.close());

        // Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.modal?.classList.contains('show')) {
                this.close();
            }
        });

        // Gallery navigation
        this.modalPrevBtn?.addEventListener('click', () => this.prevImage());
        this.modalNextBtn?.addEventListener('click', () => this.nextImage());
    }

    showRoom(roomType) {
        // Room data
        const roomData = {
            standard: {
                title: 'Standard Room',
                price: '$199/night',
                description: 'Comfortable and elegantly appointed room featuring modern amenities, plush bedding, and a private bathroom with premium toiletries.',
                amenities: ['Queen Bed', '2 Guests', '30 m²', 'City View', 'Free WiFi', 'Air Conditioning', 'Flat Screen TV', 'Mini Bar', 'Safe'],
                images: [
                    'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80',
                    'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80',
                    'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&q=80'
                ]
            },
            deluxe: {
                title: 'Deluxe Suite',
                price: '$299/night',
                description: 'Spacious suite with king bed, marble bathroom, separate seating area, and stunning city views. Perfect blend of luxury and comfort.',
                amenities: ['King Bed', '2 Guests', '45 m²', 'Panoramic View', 'Luxury Bathroom', 'Nespresso Machine', 'Free WiFi', 'Work Desk', 'Bathrobe & Slippers'],
                images: [
                    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=80',
                    'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&q=80',
                    'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800&q=80'
                ]
            },
            executive: {
                title: 'Executive Suite',
                price: '$449/night',
                description: 'Luxurious suite featuring separate living room, dining area, and master bedroom. Ideal for extended stays and business travelers.',
                amenities: ['King Bed', '3 Guests', '65 m²', 'City & Ocean View', 'Living Room', 'Dining Area', 'Kitchenette', 'Executive Lounge Access', 'Butler Service'],
                images: [
                    'https://images.unsplash.com/photo-1591088398332-8a7791972843?w=800&q=80',
                    'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=80',
                    'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=800&q=80'
                ]
            },
            family: {
                title: 'Family Suite',
                price: '$549/night',
                description: 'Spacious two-bedroom suite perfect for families. Features connecting rooms, two bathrooms, and a comfortable living area.',
                amenities: ['King + Twin Beds', '4-5 Guests', '85 m²', '2 Bedrooms', '2 Bathrooms', 'Kid-Friendly', 'Living Area', 'Gaming Console', 'Complimentary Snacks'],
                images: [
                    'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=800&q=80',
                    'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=800&q=80',
                    'https://images.unsplash.com/photo-1602002418082-a4443e081dd1?w=800&q=80'
                ]
            },
            penthouse: {
                title: 'Penthouse Suite',
                price: '$749/night',
                description: 'Exclusive penthouse with private terrace, jacuzzi, full kitchen, and 360-degree panoramic views. The epitome of luxury living.',
                amenities: ['King Bed', '4 Guests', '95 m²', 'Private Terrace', 'Jacuzzi', 'Full Kitchen', 'Panoramic Views', 'Premium Amenities', 'Concierge Service'],
                images: [
                    'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80',
                    'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?w=800&q=80',
                    'https://images.unsplash.com/photo-1629140727571-9b5c6f6267b4?w=800&q=80'
                ]
            },
            presidential: {
                title: 'Presidential Suite',
                price: '$899/night',
                description: 'The ultimate luxury experience. Two-bedroom suite with private butler service, grand piano, wine cellar, and unmatched opulence.',
                amenities: ['King + Twin Beds', '4-6 Guests', '120 m²', 'Grand Piano', 'Wine Cellar', 'Butler Service', 'Private Chef Available', 'Luxury Furnishings', 'VIP Treatment'],
                images: [
                    'https://images.unsplash.com/photo-1631049035182-249067d7618e?w=800&q=80',
                    'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80',
                    'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=800&q=80'
                ]
            }
        };

        const room = roomData[roomType];
        if (!room) return;

        this.currentRoom = roomType;
        this.currentImages = room.images;
        this.currentImageIndex = 0;

        // Update modal content
        this.modalTitle.textContent = room.title;
        this.modalPrice.textContent = room.price;
        this.modalDescription.textContent = room.description;

        // Clear and populate amenities
        this.modalAmenities.innerHTML = '';
        room.amenities.forEach(amenity => {
            const li = document.createElement('li');
            li.textContent = '✓ ' + amenity;
            this.modalAmenities.appendChild(li);
        });

        // Setup gallery
        this.setupGallery();

        // Update book button
        this.modalBookBtn.href = `booking.html?room=${roomType}`;

        // Show modal
        this.modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }

    setupGallery() {
        if (!this.currentImages || this.currentImages.length === 0) return;

        // Set main image
        this.showImage(0);

        // Create thumbnails
        this.modalThumbs.innerHTML = '';
        this.currentImages.forEach((img, index) => {
            const thumb = document.createElement('div');
            thumb.className = 'modal-thumb';
            if (index === 0) thumb.classList.add('active');
            thumb.style.backgroundImage = `url(${img})`;
            thumb.addEventListener('click', () => this.showImage(index));
            this.modalThumbs.appendChild(thumb);
        });
    }

    showImage(index) {
        if (!this.currentImages || index < 0 || index >= this.currentImages.length) return;
        
        this.currentImageIndex = index;
        this.modalMainImage.src = this.currentImages[index];
        
        // Update thumbnails
        const thumbs = this.modalThumbs.querySelectorAll('.modal-thumb');
        thumbs.forEach((thumb, i) => {
            thumb.classList.toggle('active', i === index);
        });
    }

    prevImage() {
        const newIndex = this.currentImageIndex > 0 ? this.currentImageIndex - 1 : this.currentImages.length - 1;
        this.showImage(newIndex);
    }

    nextImage() {
        const newIndex = this.currentImageIndex < this.currentImages.length - 1 ? this.currentImageIndex + 1 : 0;
        this.showImage(newIndex);
    }

    close() {
        this.modal?.classList.remove('show');
        document.body.style.overflow = '';
    }
}

// ================================
// BOOKING PAGE
// ================================
class BookingPage {
    constructor() {
        this.form = document.getElementById('bookingForm');
        this.submitButton = this.form?.querySelector('button[type="submit"]');
        this.formMessage = document.getElementById('bookingFormMessage');
        this.checkinInput = document.getElementById('bookingCheckin');
        this.checkoutInput = document.getElementById('bookingCheckout');
        this.roomInputs = document.querySelectorAll('input[name="roomType"]');
        this.extrasInputs = document.querySelectorAll('input[name="extras"]');
        this.adultsSelect = document.getElementById('adults');
        
        // Summary elements
        this.summaryRoom = document.getElementById('summaryRoom');
        this.summaryCheckin = document.getElementById('summaryCheckin');
        this.summaryCheckout = document.getElementById('summaryCheckout');
        this.summaryNights = document.getElementById('summaryNights');
        this.summaryRoomRate = document.getElementById('summaryRoomRate');
        this.summaryExtras = document.getElementById('summaryExtras');
        this.summaryExtrasLine = document.getElementById('summaryExtrasLine');
        this.summaryServiceFee = document.getElementById('summaryServiceFee');
        this.summaryTax = document.getElementById('summaryTax');
        this.summaryTotal = document.getElementById('summaryTotal');
        
        this.nightsDisplay = document.getElementById('nightsDisplay');
        this.confirmationModal = document.getElementById('confirmationModal');
        
        this.init();
    }

    init() {
        if (!this.form) return;

        // Set minimum date to today
        const today = new Date().toISOString().split('T')[0];
        if (this.checkinInput) this.checkinInput.min = today;
        if (this.checkoutInput) this.checkoutInput.min = today;

        // Load URL parameters
        this.loadURLParams();

        // Event listeners
        this.checkinInput?.addEventListener('change', () => this.updateSummary());
        this.checkoutInput?.addEventListener('change', () => this.updateSummary());
        this.roomInputs.forEach(input => {
            input.addEventListener('change', () => this.updateSummary());
        });
        this.extrasInputs.forEach(input => {
            input.addEventListener('change', () => this.updateSummary());
        });
        this.adultsSelect?.addEventListener('change', () => this.updateSummary());

        // Form submission
        this.form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (this.validateForm()) {
                await this.submitBooking();
            }
        });

        // Initial summary update
        this.updateSummary();
    }

    loadURLParams() {
        const params = new URLSearchParams(window.location.search);
        
        const checkin = params.get('checkin');
        const checkout = params.get('checkout');
        const room = params.get('room');
        
        if (checkin && this.checkinInput) this.checkinInput.value = checkin;
        if (checkout && this.checkoutInput) this.checkoutInput.value = checkout;
        
        if (room) {
            const roomInput = document.querySelector(`input[name="roomType"][value="${room}"]`);
            if (roomInput) roomInput.checked = true;
        }
    }

    updateSummary() {
        // Get selected room
        const selectedRoom = document.querySelector('input[name="roomType"]:checked');
        if (!selectedRoom) return;

        const roomPrice = parseInt(selectedRoom.dataset.price);
        const roomName = selectedRoom.dataset.name;

        // Update room name
        if (this.summaryRoom) this.summaryRoom.textContent = roomName;

        // Get dates
        const checkin = this.checkinInput?.value;
        const checkout = this.checkoutInput?.value;

        // Update dates display
        if (this.summaryCheckin) this.summaryCheckin.textContent = utils.formatDate(checkin);
        if (this.summaryCheckout) this.summaryCheckout.textContent = utils.formatDate(checkout);

        // Calculate nights
        const nights = utils.calculateDays(checkin, checkout);
        if (this.summaryNights) {
            this.summaryNights.textContent = nights > 0 ? `${nights} ${nights === 1 ? 'night' : 'nights'}` : '0 nights';
        }

        // Update nights display
        if (this.nightsDisplay) {
            const nightsText = nights > 0 
                ? `${nights} ${nights === 1 ? 'night' : 'nights'} selected`
                : 'Please select check-in and check-out dates';
            this.nightsDisplay.querySelector('.nights-text').textContent = nightsText;
        }

        // Calculate room rate
        const roomTotal = roomPrice * nights;
        if (this.summaryRoomRate) this.summaryRoomRate.textContent = `$${roomTotal}`;

        // Calculate extras
        let extrasTotal = 0;
        const checkedExtras = document.querySelectorAll('input[name="extras"]:checked');
        checkedExtras.forEach(extra => {
            const extraPrice = parseInt(extra.dataset.price);
            const extraValue = extra.value;
            
            if (extraValue === 'breakfast') {
                const adults = parseInt(this.adultsSelect?.value || 2);
                extrasTotal += extraPrice * adults * nights;
            } else if (extraValue === 'parking') {
                extrasTotal += extraPrice * nights;
            } else if (extraValue === 'spa') {
                const adults = parseInt(this.adultsSelect?.value || 2);
                extrasTotal += extraPrice * adults;
            } else if (extraValue === 'airport') {
                extrasTotal += extraPrice * 2; // Round trip
            }
        });

        if (this.summaryExtras) this.summaryExtras.textContent = `$${extrasTotal}`;
        if (this.summaryExtrasLine) {
            this.summaryExtrasLine.style.display = extrasTotal > 0 ? 'flex' : 'none';
        }

        // Calculate subtotal
        const subtotal = roomTotal + extrasTotal;

        // Calculate service fee and tax
        const serviceFee = Math.round(subtotal * 0.10);
        const tax = Math.round(subtotal * 0.08);

        if (this.summaryServiceFee) this.summaryServiceFee.textContent = `$${serviceFee}`;
        if (this.summaryTax) this.summaryTax.textContent = `$${tax}`;

        // Calculate total
        const total = subtotal + serviceFee + tax;
        if (this.summaryTotal) this.summaryTotal.textContent = `$${total}`;
    }

    validateForm() {
        let isValid = true;
        const errors = {};
        let firstInvalidField = null;

        if (this.formMessage) {
            this.formMessage.textContent = '';
            this.formMessage.classList.remove('show', 'success');
        }

        // Clear previous errors
        document.querySelectorAll('.form-error').forEach(el => {
            el.textContent = '';
            el.classList.remove('show');
        });

        // Validate dates
        const checkin = this.checkinInput?.value;
        const checkout = this.checkoutInput?.value;

        if (!checkin) {
            errors.checkin = 'Please select check-in date';
            isValid = false;
            firstInvalidField ||= this.checkinInput;
        }

        if (!checkout) {
            errors.checkout = 'Please select check-out date';
            isValid = false;
            firstInvalidField ||= this.checkoutInput;
        }

        if (checkin && checkout && new Date(checkin) >= new Date(checkout)) {
            errors.checkout = 'Check-out must be after check-in';
            isValid = false;
            firstInvalidField ||= this.checkoutInput;
        }

        // Validate room selection
        const selectedRoom = document.querySelector('input[name="roomType"]:checked');
        if (!selectedRoom) {
            errors.room = 'Please select a room type';
            isValid = false;
            firstInvalidField ||= this.roomInputs[0];
        }

        // Validate guest information
        const firstName = document.getElementById('firstName')?.value.trim();
        const lastName = document.getElementById('lastName')?.value.trim();
        const email = document.getElementById('email')?.value.trim();
        const phone = document.getElementById('phone')?.value.trim();

        if (!firstName) {
            errors.firstName = 'First name is required';
            isValid = false;
            firstInvalidField ||= document.getElementById('firstName');
        }

        if (!lastName) {
            errors.lastName = 'Last name is required';
            isValid = false;
            firstInvalidField ||= document.getElementById('lastName');
        }

        if (!email) {
            errors.email = 'Email is required';
            isValid = false;
            firstInvalidField ||= document.getElementById('email');
        } else if (!utils.isValidEmail(email)) {
            errors.email = 'Please enter a valid email';
            isValid = false;
            firstInvalidField ||= document.getElementById('email');
        }

        if (!phone) {
            errors.phone = 'Phone number is required';
            isValid = false;
            firstInvalidField ||= document.getElementById('phone');
        } else if (!utils.isValidPhone(phone)) {
            errors.phone = 'Please enter a valid phone number';
            isValid = false;
            firstInvalidField ||= document.getElementById('phone');
        }

        // Display errors
        Object.keys(errors).forEach(key => {
            const errorEl = document.getElementById(`${key}Error`);
            if (errorEl) {
                errorEl.textContent = errors[key];
                errorEl.classList.add('show');
            }
        });

        if (!isValid) {
            if (this.formMessage) {
                const firstErrorMessage = Object.values(errors)[0] || 'Please check the form and try again.';
                this.formMessage.textContent = firstErrorMessage;
                this.formMessage.classList.add('show');
            }
            firstInvalidField?.focus();
            firstInvalidField?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        return isValid;
    }

    collectBookingData() {
        const selectedRoom = document.querySelector('input[name="roomType"]:checked');
        const checkedExtras = Array.from(document.querySelectorAll('input[name="extras"]:checked'));
        const adults = parseInt(this.adultsSelect?.value || '2', 10);
        const children = parseInt(document.getElementById('children')?.value || '0', 10);
        const roomTotal = parseInt((this.summaryRoomRate?.textContent || '$0').replace(/[^\d]/g, ''), 10) || 0;
        const extrasTotal = parseInt((this.summaryExtras?.textContent || '$0').replace(/[^\d]/g, ''), 10) || 0;
        const serviceFee = parseInt((this.summaryServiceFee?.textContent || '$0').replace(/[^\d]/g, ''), 10) || 0;
        const tax = parseInt((this.summaryTax?.textContent || '$0').replace(/[^\d]/g, ''), 10) || 0;
        const total = parseInt((this.summaryTotal?.textContent || '$0').replace(/[^\d]/g, ''), 10) || 0;

        return {
            firstName: document.getElementById('firstName')?.value.trim(),
            lastName: document.getElementById('lastName')?.value.trim(),
            email: document.getElementById('email')?.value.trim(),
            phone: document.getElementById('phone')?.value.trim(),
            checkin: this.checkinInput?.value,
            checkout: this.checkoutInput?.value,
            roomCode: selectedRoom?.value || '',
            roomName: selectedRoom?.dataset.name || '',
            adults,
            children,
            specialRequests: document.getElementById('specialRequests')?.value.trim() || '',
            extras: checkedExtras.map((extra) => ({
                code: extra.value,
                price: parseInt(extra.dataset.price || '0', 10)
            })),
            roomTotal,
            extrasTotal,
            serviceFee,
            tax,
            total
        };
    }

    async submitBooking() {
        const formData = this.collectBookingData();
        const originalButtonText = this.submitButton?.textContent;

        if (this.submitButton) {
            this.submitButton.disabled = true;
            this.submitButton.textContent = 'Saving Booking...';
        }

        try {
            const result = await utils.postJSON('/api/bookings', formData);

            if (this.formMessage) {
                this.formMessage.textContent = `Booking saved to the database. Reference: ${result.reference}`;
                this.formMessage.classList.remove('show');
            }

            document.getElementById('confirmationRef').textContent = result.reference;
            document.getElementById('confirmationName').textContent = `${formData.firstName} ${formData.lastName}`;
            document.getElementById('confirmationRoom').textContent = formData.roomName;
            document.getElementById('confirmationCheckin').textContent = utils.formatDate(formData.checkin);
            document.getElementById('confirmationCheckout').textContent = utils.formatDate(formData.checkout);
            document.getElementById('confirmationTotal').textContent = `$${formData.total}`;

            this.confirmationModal?.classList.add('show');
            document.body.style.overflow = 'hidden';
        } catch (error) {
            if (this.formMessage) {
                this.formMessage.textContent = error.message || 'Unable to complete your booking right now.';
                this.formMessage.classList.add('show');
                this.formMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            alert(error.message || 'Unable to complete your booking right now.');
        } finally {
            if (this.submitButton) {
                this.submitButton.disabled = false;
                this.submitButton.textContent = originalButtonText || 'Complete Booking';
            }
        }
    }
}

// ================================
// GALLERY PAGE
// ================================
class Gallery {
    constructor() {
        this.filterBtns = document.querySelectorAll('.gallery-filter-btn');
        this.galleryItems = document.querySelectorAll('.gallery-masonry-item');
        this.viewBtns = document.querySelectorAll('.gallery-view-btn');
        this.lightbox = document.getElementById('lightbox');
        this.lightboxImage = document.getElementById('lightboxImage');
        this.lightboxTitle = document.getElementById('lightboxTitle');
        this.lightboxDescription = document.getElementById('lightboxDescription');
        this.lightboxCounter = document.getElementById('lightboxCounter');
        this.lightboxClose = document.getElementById('lightboxClose');
        this.lightboxPrev = document.getElementById('lightboxPrev');
        this.lightboxNext = document.getElementById('lightboxNext');
        this.currentIndex = 0;
        this.visibleImages = [];
        this.init();
    }

    init() {
        if (!this.lightbox) return;

        // Filter buttons
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Update active button
                this.filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                // Filter gallery
                const filter = btn.dataset.filter;
                this.filterGallery(filter);
            });
        });

        // View buttons
        this.viewBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                this.openLightbox(index);
            });
        });

        // Lightbox controls
        this.lightboxClose?.addEventListener('click', () => this.closeLightbox());
        this.lightboxPrev?.addEventListener('click', () => this.prevImage());
        this.lightboxNext?.addEventListener('click', () => this.nextImage());

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (!this.lightbox?.classList.contains('show')) return;
            
            if (e.key === 'Escape') this.closeLightbox();
            if (e.key === 'ArrowLeft') this.prevImage();
            if (e.key === 'ArrowRight') this.nextImage();
        });

        // Close on background click
        this.lightbox?.addEventListener('click', (e) => {
            if (e.target === this.lightbox) this.closeLightbox();
        });

        // Initialize visible images
        this.updateVisibleImages();
    }

    filterGallery(filter) {
        this.galleryItems.forEach(item => {
            if (filter === 'all' || item.dataset.category === filter) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });

        this.updateVisibleImages();
    }

    updateVisibleImages() {
        this.visibleImages = Array.from(this.galleryItems).filter(item => {
            return item.style.display !== 'none';
        });
    }

    openLightbox(index) {
        this.currentIndex = index;
        this.showImage();
        this.lightbox?.classList.add('show');
        document.body.style.overflow = 'hidden';
    }

    closeLightbox() {
        this.lightbox?.classList.remove('show');
        document.body.style.overflow = '';
    }

    showImage() {
        // Real copyright-free images from Unsplash
        const images = [
            { title: 'Hotel Exterior', description: 'Architectural Excellence', url: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=1200&q=80' },
            { title: 'Grand Entrance', description: 'Welcome to Luxury', url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80' },
            { title: 'Night View', description: 'Illuminated Elegance', url: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&q=80' },
            { title: 'Deluxe Suite', description: 'Sophisticated Comfort', url: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1200&q=80' },
            { title: 'Executive Suite', description: 'Premium Living Space', url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1200&q=80' },
            { title: 'Presidential Suite', description: 'Ultimate Luxury', url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1200&q=80' },
            { title: 'Luxury Bathroom', description: 'Marble & Elegance', url: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=1200&q=80' },
            { title: 'Main Restaurant', description: 'Fine Dining Experience', url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80' },
            { title: 'Restaurant Interior', description: 'Elegant Ambiance', url: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=1200&q=80' },
            { title: 'Private Dining', description: 'Intimate Setting', url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&q=80' },
            { title: 'Infinity Pool', description: 'Rooftop Paradise', url: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?w=1200&q=80' },
            { title: 'Luxury Spa', description: 'Relaxation & Wellness', url: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&q=80' },
            { title: 'Fitness Center', description: 'State-of-the-Art Equipment', url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&q=80' },
            { title: 'Pool Lounge', description: 'Luxury Relaxation', url: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1200&q=80' },
            { title: 'Grand Ballroom', description: 'Events & Celebrations', url: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1200&q=80' },
            { title: 'Conference Room', description: 'Business Facilities', url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80' },
            { title: 'Grand Lobby', description: 'First Impressions', url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80' },
            { title: 'Lounge Area', description: 'Sophisticated Comfort', url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&q=80' }
        ];

        const image = images[this.currentIndex];
        
        if (this.lightboxTitle) this.lightboxTitle.textContent = image.title;
        if (this.lightboxDescription) this.lightboxDescription.textContent = image.description;
        if (this.lightboxCounter) {
            this.lightboxCounter.textContent = `${this.currentIndex + 1} / ${images.length}`;
        }

        // Set real image URL from Unsplash
        if (this.lightboxImage) {
            this.lightboxImage.src = image.url;
            this.lightboxImage.alt = image.title;
        }
    }

    nextImage() {
        this.currentIndex = (this.currentIndex + 1) % 18;
        this.showImage();
    }

    prevImage() {
        this.currentIndex = (this.currentIndex - 1 + 18) % 18;
        this.showImage();
    }
}

// ================================
// CONTACT PAGE
// ================================
class ContactForm {
    constructor() {
        this.form = document.getElementById('contactForm');
        this.submitButton = this.form?.querySelector('button[type="submit"]');
        this.formSuccess = document.getElementById('formSuccess');
        this.faqItems = document.querySelectorAll('.faq-item');
        this.init();
    }

    init() {
        if (this.form) {
            this.form.addEventListener('submit', async (e) => {
                e.preventDefault();
                if (this.validateForm()) {
                    await this.submitForm();
                }
            });
        }

        // FAQ accordion
        this.faqItems.forEach(item => {
            const question = item.querySelector('.faq-question');
            question?.addEventListener('click', () => {
                const isExpanded = question.getAttribute('aria-expanded') === 'true';
                question.setAttribute('aria-expanded', !isExpanded);
            });
        });
    }

    validateForm() {
        let isValid = true;
        const errors = {};

        // Clear previous errors
        document.querySelectorAll('.form-error').forEach(el => {
            el.textContent = '';
            el.classList.remove('show');
        });

        // Get form values
        const name = document.getElementById('contactName')?.value.trim();
        const email = document.getElementById('contactEmail')?.value.trim();
        const phone = document.getElementById('contactPhone')?.value.trim();
        const subject = document.getElementById('contactSubject')?.value;
        const message = document.getElementById('contactMessage')?.value.trim();
        const consent = document.getElementById('contactConsent')?.checked;

        // Validate name
        if (!name) {
            errors.name = 'Name is required';
            isValid = false;
        }

        // Validate email
        if (!email) {
            errors.email = 'Email is required';
            isValid = false;
        } else if (!utils.isValidEmail(email)) {
            errors.email = 'Please enter a valid email';
            isValid = false;
        }

        // Validate phone (optional, but if provided, must be valid)
        if (phone && !utils.isValidPhone(phone)) {
            errors.phone = 'Please enter a valid phone number';
            isValid = false;
        }

        // Validate subject
        if (!subject) {
            errors.subject = 'Please select a subject';
            isValid = false;
        }

        // Validate message
        if (!message) {
            errors.message = 'Message is required';
            isValid = false;
        } else if (message.length < 10) {
            errors.message = 'Message must be at least 10 characters';
            isValid = false;
        }

        // Validate consent
        if (!consent) {
            errors.consent = 'You must agree to the privacy policy';
            isValid = false;
        }

        // Display errors
        Object.keys(errors).forEach(key => {
            const errorEl = document.getElementById(`${key}Error`);
            if (errorEl) {
                errorEl.textContent = errors[key];
                errorEl.classList.add('show');
            }
        });

        return isValid;
    }

    async submitForm() {
        const formData = {
            name: document.getElementById('contactName')?.value.trim(),
            email: document.getElementById('contactEmail')?.value.trim(),
            phone: document.getElementById('contactPhone')?.value.trim(),
            subject: document.getElementById('contactSubject')?.value,
            message: document.getElementById('contactMessage')?.value.trim(),
            consent: document.getElementById('contactConsent')?.checked === true
        };

        const originalButtonText = this.submitButton?.textContent;

        if (this.submitButton) {
            this.submitButton.disabled = true;
            this.submitButton.textContent = 'Sending...';
        }

        try {
            await utils.postJSON('/api/contact-messages', formData);

            this.form.style.display = 'none';
            if (this.formSuccess) {
                this.formSuccess.style.display = 'block';
            }

            this.form.reset();
            this.formSuccess?.scrollIntoView({ behavior: 'smooth' });
        } catch (error) {
            alert(error.message || 'Unable to send your message right now.');
        } finally {
            if (this.submitButton) {
                this.submitButton.disabled = false;
                this.submitButton.textContent = originalButtonText || 'Send Message';
            }
        }
    }
}

// ================================
// SCROLL ANIMATIONS
// ================================
class ScrollAnimations {
    constructor() {
        this.elements = document.querySelectorAll('[data-aos]');
        this.init();
    }

    init() {
        if (this.elements.length === 0) return;

        // Initial check
        this.checkElements();

        // Check on scroll
        window.addEventListener('scroll', utils.debounce(() => {
            this.checkElements();
        }, 100));
    }

    checkElements() {
        const windowHeight = window.innerHeight;

        this.elements.forEach(element => {
            const elementTop = element.getBoundingClientRect().top;
            const elementVisible = 150;

            if (elementTop < windowHeight - elementVisible) {
                element.classList.add('aos-animate');
            }
        });
    }
}

// ================================
// INITIALIZE
// ================================
document.addEventListener('DOMContentLoaded', () => {
    // Initialize common components
    new Navigation();
    new BackToTop();
    new ScrollAnimations();

    // Initialize page-specific components
    if (document.getElementById('quickBookingForm')) {
        new QuickBookingForm();
    }

    if (document.getElementById('reviewsSlider')) {
        new ReviewsSlider();
    }

    if (document.getElementById('roomsList')) {
        new RoomFilters();
        new RoomModal();
    }

    if (document.getElementById('bookingForm')) {
        new BookingPage();
    }

    if (document.getElementById('lightbox')) {
        new Gallery();
    }

    if (document.getElementById('contactForm')) {
        new ContactForm();
    }
});
