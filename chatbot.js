// ================================
// HOTEL CHATBOT - HYBRID AI/FAQ SYSTEM
// ================================

class HotelChatbot {
    constructor(options = {}) {
        this.apiKey = options.apiKey || localStorage.getItem('chatbot_api_key') || '';
        this.useAI = options.useAI === true;
        this.conversationHistory = [];
        this.faqDatabase = this.initializeFAQ();
        this.quickReplies = this.initializeQuickReplies();
        this.followUpReplies = this.initializeFollowUpReplies();
        this.thirdLevelReplies = this.initializeThirdLevelReplies();
        this.alternativePaths = this.initializeAlternativePaths();
        this.fourthLevelReplies = this.initializeFourthLevelReplies();
        this.lastContextId = null;
        this.lastFollowUpId = null; // Track 2nd level selection
        this.init();
    }

    // Initialize FAQ Database
    initializeFAQ() {
        return [
            {
                keywords: ['check in', 'check-in', 'checkin', 'arrival'],
                response: 'Our check-in time is 3:00 PM. You can request early check-in based on availability. Would you like help with anything else?'
            },
            {
                keywords: ['check out', 'checkout', 'check-out', 'departure'],
                response: 'Check-out time is 12:00 PM.\n\nLate check-out may be available depending on occupancy. Please contact the front desk for approval.'
            },
            {
                keywords: ['wifi', 'internet', 'password'],
                response: 'Complimentary WiFi is available throughout the hotel.\n\nIf you need help connecting, the front desk can assist you.'
            },
            {
                keywords: ['print from wifi', 'printing service', 'printer', 'print document', 'business center', 'can i print'],
                response: 'Yes, printing support is available for guests.\n\nPlease contact the front desk or concierge if you need help printing boarding passes, travel documents, or other small items.'
            },
            {
                keywords: ['pool', 'swimming', 'gym', 'fitness'],
                response: 'Our hotel features a heated swimming pool (open 7 AM - 10 PM), 24/7 fitness center, spa, and tennis courts. Visit our Amenities page for more details.'
            },
            {
                keywords: ['restaurant', 'dining', 'breakfast', 'room service'],
                response: 'We offer on-site dining and room service.\n\nFor the latest dining details and availability, please check with the front desk or concierge.'
            },
            {
                keywords: ['parking', 'car', 'vehicle'],
                response: 'Secure parking is available at the hotel.\n\nValet parking is available for $20 per night.'
            },
            {
                keywords: ['pet', 'dog', 'cat', 'animal'],
                response: 'We are pet-friendly! Pets stay free of charge. Please inform us during booking or at check-in. Pet amenities include bowls, beds, and a designated relief area.'
            },
            {
                keywords: ['rate', 'price', 'cost', 'discount', 'special offer'],
                response: 'For the best rates and current promotions, please visit our booking page or contact our reservations team. We offer group, seasonal, and loyalty discounts.'
            },
            {
                keywords: ['contact', 'phone', 'email', 'reach'],
                response: 'You can contact Royal Crown Hotel here:\n\nPhone: +1 (234) 567-890\nEmail: info@royalcrown.com\n\nYou can also visit the Contact page for more options.'
            },
            {
                keywords: ['booking', 'reservation', 'book', 'reserve'],
                response: 'You can complete a reservation directly on the Booking page.\n\nIf you prefer, you can also contact the hotel team for booking assistance.'
            },
            {
                keywords: ['baggage', 'luggage', 'bags', 'storage'],
                response: 'Complimentary luggage storage is available before check-in and after check-out. Our bellhop team can assist with your bags. Let us know if you need help!'
            },
            {
                keywords: ['concierge', 'guest services', 'front desk support'],
                response: 'Our concierge and guest services team can assist with reservations, transportation, and local recommendations.\n\nFor immediate help, please contact the front desk.'
            },
            {
                keywords: ['transfer', 'shuttle', 'airport', 'transportation'],
                response: 'We offer airport shuttle service and car rental arrangements. Contact the front desk or concierge for bookings and rates.'
            },
            {
                keywords: ['event', 'meeting', 'conference', 'wedding'],
                response: 'We host events, meetings, and special occasions.\n\nPlease contact the hotel team for planning assistance and availability.'
            },
            {
                keywords: ['hello', 'hi', 'hey', 'greetings'],
                response: 'Welcome to Royal Crown Hotel.\n\nHow can I help you today?'
            },
            {
                keywords: ['thank', 'thanks', 'appreciate'],
                response: 'You\'re welcome.\n\nIf you need anything else about rooms, booking, amenities, or contact details, I can help.'
            },
            {
                keywords: ['housekeeping', 'cleaning', 'maid', 'clean room'],
                response: 'Our housekeeping team cleans daily. For additional cleaning or fresh towels, dial 0 from your room phone or use the service button. Same-day service available when requested.'
            },
            {
                keywords: ['iron', 'ironing board', 'press clothes'],
                response: 'Complimentary ironing boards and irons are available in every room. If you need pressing service, our concierge can arrange it. Professional laundry service also available.'
            },
            {
                keywords: ['hairdryer', 'hair dryer', 'bathroom amenities', 'toiletries'],
                response: 'All rooms include a hairdryer and premium toiletries. Additional amenities can be requested from housekeeping. We provide bath robes, slippers, and luxury bath products.'
            },
            {
                keywords: ['ac', 'air conditioning', 'temperature', 'cold', 'hot'],
                response: 'All rooms have individual climate control. Adjust temperature using the thermostat in your room. If you experience any issues, contact front desk immediately.'
            },
            {
                keywords: ['noise', 'quiet', 'loud', 'sound'],
                response: 'We maintain quiet hours from 10 PM to 7 AM. Enjoy our soundproof windows and luxurious bedding for a peaceful sleep. Contact front desk for any disturbances.'
            },
            {
                keywords: ['key', 'room key', 'lock', 'access'],
                response: 'Key cards are provided at check-in. Keep your key secure. If lost, replacement keys are immediately available at front desk (small fee may apply).'
            },
            {
                keywords: ['minibar', 'snacks', 'drinks', 'beverages'],
                response: 'Each room has a minibar stocked with beverages and snacks. Charges appear on your bill. Non-alcoholic options available. Order room service for more selections.'
            },
            {
                keywords: ['safe', 'valuables', 'security', 'deposit'],
                response: 'In-room safes are available in all rooms. For expensive items, use our front desk safety deposit boxes (complimentary). Our hotel has 24/7 security.'
            },
            {
                keywords: ['tv', 'television', 'channels', 'streaming', 'cable'],
                response: 'All rooms have flat-screen Smart TVs with cable, streaming services, and pay-per-view options. Remote controls in nightstand. Contact front desk for tech support.'
            },
            {
                keywords: ['phone', 'call', 'international', 'long distance'],
                response: 'Complimentary local and toll-free calls. International calling available (rates apply). WiFi calling available. Use your mobile for best rates.'
            },
            {
                keywords: ['wake up', 'alarm', 'morning call'],
                response: 'Set the alarm on your room phone or request wake-up calls from front desk. Ask for multiple reminders if needed. Our staff is reliable and punctual!'
            },
            {
                keywords: ['gym hours', 'fitness', 'exercise', 'workout'],
                response: 'Our 24/7 fitness center is open anytime. Complimentary for all guests. Personal trainers available for booking. Yoga classes offered daily at 7 AM.'
            },
            {
                keywords: ['menu', 'food', 'cuisine', 'special diet'],
                response: 'Restaurant menu available on room TV or request from room service. We cater to vegetarian, vegan, gluten-free, and other dietary requirements. Check our website for full menu.'
            },
            {
                keywords: ['local', 'attractions', 'sightseeing', 'tour', 'nearby'],
                response: 'Our concierge has excellent recommendations for local attractions, restaurants, and tours. Maps and guides available at front desk. We can arrange tickets and transportation.'
            },
            {
                keywords: ['credit card', 'payment', 'charges', 'bill'],
                response: 'We accept all major credit cards, debit cards, and cash. Review your bill upon checkout. Contact front desk immediately if you dispute any charges.'
            },
            {
                keywords: ['lost and found', 'lost item', 'found'],
                response: 'Contact front desk with details of any lost items. We keep found items for 30 days. Hotel not responsible for valuables left in rooms.'
            },
            {
                keywords: ['medical', 'doctor', 'emergency', 'hospital'],
                response: 'In case of emergency, dial 911. For non-emergency medical needs, our concierge can arrange doctor visits or direct you to nearby hospitals and clinics.'
            },
            {
                keywords: ['early checkout', 'express checkout'],
                response: 'Express checkout available. Leave room key at front desk or use TV express checkout option. Billing statement will be sent to registered email. No charges apply.'
            },
            {
                keywords: ['upgrade', 'room change', 'different room'],
                response: 'Room upgrades based on availability. Contact front desk about complimentary upgrades. Requests honored based on occupancy. Ask for reasons deserving courtesy upgrades!'
            },
            {
                keywords: ['feedback', 'review', 'rate', 'rating', 'experience'],
                response: 'We appreciate guest feedback.\n\nYou can share your experience through the hotel team or on your preferred review platform.'
            },
            {
                keywords: ['problem', 'issue', 'complaint', 'unhappy', 'dissatisfied'],
                response: 'I’m sorry something went wrong.\n\nPlease contact the front desk or hotel team so they can resolve the issue as quickly as possible.'
            },
            {
                keywords: ['special request', 'request', 'customize', 'arrangement'],
                response: 'Special requests can often be arranged.\n\nPlease mention them during booking or contact the hotel team directly with the details.'
            },
            {
                keywords: ['events', 'activities', 'entertainment', 'shows'],
                response: 'We offer daily activities: yoga, fitness classes, cooking demos, wine tastings! Check your room TV for the activities schedule. Book through concierge for special events.'
            },
            {
                keywords: ['weather', 'forecast', 'rain', 'temperature'],
                response: 'Check local weather on room TV or ask front desk for current conditions. We have indoor activities and covered areas for rainy days. Our concierge arranges all-weather options!'
            },
            {
                keywords: ['lost luggage', 'luggage delay', 'baggage claim'],
                response: 'Report missing luggage to front desk immediately. File a claim with the airline if arriving. We can provide toiletries and basics while searching. Most luggage arrives within 24 hours.'
            },
            {
                keywords: ['compliment', 'excellent', 'amazing', 'great service'],
                response: 'Thank you for the kind feedback.\n\nWe’re glad to hear that your experience has been a good one.'
            },
            {
                keywords: ['theft', 'stolen'],
                response: 'Please report any urgent security concern to the front desk immediately so the hotel team can assist.'
            },
            {
                keywords: ['recommendation', 'suggest', 'advice', 'help'],
                response: 'I can help with hotel details like rooms, booking, amenities, contact information, and guest services.\n\nIf you want local recommendations, the concierge is the best next step.'
            }
        ];
    }

    // Initialize Quick Replies Database
    initializeQuickReplies() {
        return [
            { text: '🛏️ Room Info', value: 'Tell me about your rooms', id: 'room-info' },
            { text: '⏰ Check-in Time', value: 'What is check-in time?', id: 'checkin' },
            { text: '🛎️ WiFi Password', value: 'What is the wifi password?', id: 'wifi' },
            { text: '🏊 Amenities', value: 'What amenities do you have?', id: 'amenities' },
            { text: '🍽️ Restaurant Info', value: 'Tell me about dining', id: 'dining' },
            { text: '🅿️ Parking', value: 'Do you have parking?', id: 'parking' },
            { text: '🦮 Pet Friendly', value: 'Are pets allowed?', id: 'pets' },
            { text: '📞 Contact Details', value: 'How can I contact you?', id: 'contact' },
            { text: '✈️ Airport Shuttle', value: 'Do you offer airport transfer?', id: 'shuttle' },
            { text: '💰 Pricing', value: 'What are your current rates?', id: 'pricing' },
            { text: '⭐ Rate Your Stay', value: 'How do I rate my experience?', id: 'feedback' },
            { text: '😞 Report Issue', value: 'I have a problem to report', id: 'complaint' },
            { text: '🎉 Special Requests', value: 'I need a special request', id: 'special-request' },
            { text: '🎭 Activities & Events', value: 'What activities available?', id: 'activities' }
        ];
    }

    // Initialize Follow-up Quick Replies for each main option
    initializeFollowUpReplies() {
        return {
            'checkin': [
                { text: '⏰ Early Check-in Available?', value: 'Can I check in early?', id: 'early-checkin' },
                { text: '⏳ Check-out Time?', value: 'What is check-out time?' },
                { text: '🧳 Luggage Storage', value: 'Can I store my luggage?', id: 'luggage-storage' },
                { text: '📋 Late Check-out', value: 'Is late check-out available?', id: 'late-checkout' }
            ],
            'room-info': [
                { text: '👥 Room Capacity', value: 'How many guests per room?', id: 'room-capacity' },
                { text: '🛏️ Bed Type Options', value: 'What bed types are available?', id: 'bed-types' },
                { text: '🏞️ Room Views', value: 'Do you have rooms with views?', id: 'room-views' },
                { text: '♿ Accessibility', value: 'Do you have accessible rooms?' }
            ],
            'wifi': [
                { text: '📶 WiFi Speed', value: 'How fast is your WiFi?', id: 'wifi-speed' },
                { text: '🔌 Ethernet Cable', value: 'Do you have wired internet?' },
                { text: '⚙️ WiFi Issues', value: 'Having WiFi problems?', id: 'wifi-issues' },
                { text: '🖨️ Printing Service', value: 'Can I print from WiFi?' }
            ],
            'amenities': [
                { text: '🏊 Pool Hours', value: 'What are pool hours?', id: 'pool-hours' },
                { text: '💪 Gym Facilities', value: 'Tell me about the gym', id: 'gym-details' },
                { text: '💆 Spa Services', value: 'Do you have spa services?', id: 'spa-services' },
                { text: '🎾 Recreation', value: 'What sports are available?' }
            ],
            'dining': [
                { text: '🍽️ Restaurant Hours', value: 'When is the restaurant open?', id: 'restaurant-hours' },
                { text: '🛎️ Room Service Hours', value: 'What are room service hours?', id: 'room-service-hours' },
                { text: '🥗 Special Diets', value: 'Do you cater to dietary needs?', id: 'special-diets' },
                { text: '☕ Breakfast Info', value: 'What\'s included in breakfast?' }
            ],
            'parking': [
                { text: '💰 Parking Cost', value: 'Is parking free or paid?', id: 'parking-cost' },
                { text: '🚗 Valet Service', value: 'Do you offer valet parking?', id: 'valet-service' },
                { text: '🔒 Secure Parking', value: 'Is parking secure?' },
                { text: '♿ Disabled Parking', value: 'Do you have disabled spots?' }
            ],
            'pets': [
                { text: '💰 Pet Fees', value: 'Are there pet fees?' },
                { text: '🐶 Pet Size Limit', value: 'Is there a size limit?' },
                { text: '🛏️ Pet Amenities', value: 'What amenities for pets?' },
                { text: '🚶 Relief Areas', value: 'Where can pets be walked?' }
            ],
            'contact': [
                { text: '📞 Phone Number', value: 'What\'s your phone number?' },
                { text: '📧 Email Address', value: 'What\'s your email?' },
                { text: '🕐 Hours of Operation', value: 'What are your hours?' },
                { text: '📍 Hotel Location', value: 'Where is your hotel located?' }
            ],
            'shuttle': [
                { text: '💰 Shuttle Cost', value: 'How much is the shuttle?' },
                { text: '🕐 Shuttle Schedule', value: 'What are shuttle times?' },
                { text: '🛫 Airport Info', value: 'Which airports do you serve?' },
                { text: '🚕 Taxi Service', value: 'Do you arrange taxis?' }
            ],
            'pricing': [
                { text: '🎁 Current Promotions', value: 'Do you have any deals?' },
                { text: '👥 Group Rates', value: 'Do you offer group discounts?' },
                { text: '📅 Seasonal Pricing', value: 'Are there seasonal rates?' },
                { text: '💳 Payment Methods', value: 'What payment methods do you accept?' }
            ],
            'feedback': [
                { text: '⭐ Write a Review', value: 'How do I write a review?', id: 'write-review' },
                { text: '🌟 Rate on Google', value: 'Can I review on Google?' },
                { text: '💬 Share Feedback', value: 'Where do I share feedback?' },
                { text: '📧 Email Manager', value: 'Can I email the manager?', id: 'speak-manager' }
            ],
            'complaint': [
                { text: '🔧 Room Issue', value: 'I have a room problem' },
                { text: '🍽️ Dining Issue', value: 'Problem with restaurant' },
                { text: '👥 Staff Issue', value: 'Issue with staff member' },
                { text: '📞 Speak to Manager', value: 'I need to speak to a manager', id: 'speak-manager' }
            ],
            'special-request': [
                { text: '💑 Romantic Setup', value: 'Can you arrange something romantic?' },
                { text: '🎂 Celebration', value: 'I am celebrating an occasion' },
                { text: '🍽️ Special Meal', value: 'Can I arrange special meals?' },
                { text: '🎁 Surprise', value: 'I want to arrange a surprise' }
            ],
            'activities': [
                { text: '💪 Fitness Classes', value: 'What fitness classes available?' },
                { text: '🧘 Yoga & Wellness', value: 'Tell me about yoga classes' },
                { text: '👨‍🍳 Cooking Class', value: 'Do you offer cooking classes?' },
                { text: '🍷 Wine Tasting', value: 'When is the wine tasting?' }
            ]
        };
    }

    // Initialize Third Level Follow-up Replies for deeper question chains
    initializeThirdLevelReplies() {
        return {
            // Room Info follow-ups → 3rd level
            'room-capacity': [
                { text: '👨‍👩‍👧‍👦 Family Rooms', value: 'Do you have family rooms?' },
                { text: '♿ Accessible Rooms', value: 'Are accessible rooms available?' },
                { text: '💑 Honeymoon Suite', value: 'Tell me about your suites' },
                { text: '🚪 Connecting Rooms', value: 'Do you have connecting rooms?' }
            ],
            'bed-types': [
                { text: '🛏️ Single Beds', value: 'What single bed options?' },
                { text: '👥 Twin Beds', value: 'Do you have twin beds?' },
                { text: '👨‍👩‍👧 Extra Beds', value: 'Can I add extra beds?' },
                { text: '🏃 Sofa Bed', value: 'Do your suites have sofa beds?' }
            ],
            'room-views': [
                { text: '🏖️ Ocean View', value: 'Do you have ocean views?' },
                { text: '🌆 City View', value: 'Are city views available?' },
                { text: '🏔️ Mountain View', value: 'Do you have mountain views?' },
                { text: '🌳 Garden View', value: 'What about garden views?' }
            ],
            // Check-in follow-ups → 3rd level
            'early-checkin': [
                { text: '⏰ 12 PM Check-in', value: 'Is noon check-in available?' },
                { text: '🌅 10 AM Check-in', value: 'Can I check in at 10 AM?' },
                { text: '📞 Request Process', value: 'How do I request this?' },
                { text: '💰 Is There Extra Cost?', value: 'Do I pay for early check-in?' }
            ],
            'luggage-storage': [
                { text: '🧳 Before Check-in', value: 'Can I store bags before 3 PM?' },
                { text: '⏳ After Check-out', value: 'Can I store after checkout?' },
                { text: '🔒 Secure Storage', value: 'Is storage secure?' },
                { text: '⏰ How Long?', value: 'How long can I store luggage?' }
            ],
            'late-checkout': [
                { text: '🕐 1 PM Check-out', value: 'Is 1 PM available?' },
                { text: '🕒 2 PM Check-out', value: 'Can I checkout at 2 PM?' },
                { text: '💰 Cost', value: 'What does late checkout cost?' },
                { text: '⚡ Same Day Stay', value: 'Can I use room same day?' }
            ],
            // WiFi follow-ups → 3rd level
            'wifi-speed': [
                { text: '📊 Mbps Speed', value: 'What is your WiFi speed?' },
                { text: '🎮 Gaming WiFi', value: 'Is WiFi good for gaming?' },
                { text: '📹 Streaming', value: 'Can I stream 4K video?' },
                { text: '⚡ Boost Available?', value: 'Can I upgrade WiFi?' }
            ],
            'wifi-issues': [
                { text: '📶 Connection Problem', value: 'WiFi keeps disconnecting' },
                { text: '🔌 Reset Needed', value: 'How do I reset router?' },
                { text: '📞 Tech Support', value: 'Can I get IT help?' },
                { text: '💻 Ethernet Option', value: 'Can I use cable instead?' }
            ],
            // Amenities follow-ups → 3rd level
            'pool-hours': [
                { text: '🌅 Morning Swim', value: 'What time does pool open?' },
                { text: '🌙 Night Swimming', value: 'Is night swimming available?' },
                { text: '🏊 Lap Lanes', value: 'Do you have lap lanes?' },
                { text: '👶 Kids Pool', value: 'Is there a kids pool?' }
            ],
            'gym-details': [
                { text: '🏃 Cardio Equipment', value: 'What cardio machines?' },
                { text: '💪 Weights', value: 'What weights available?' },
                { text: '👨‍🏫 Personal Trainer', value: 'Can I hire a trainer?' },
                { text: '🕐 Hours', value: 'When is gym open?' }
            ],
            'spa-services': [
                { text: '💆 Massage', value: 'What massages available?' },
                { text: '🧖 Facial', value: 'Do you offer facials?' },
                { text: '💅 Manicure', value: 'Manicure services?' },
                { text: '📅 Booking', value: 'How to book spa?' }
            ],
            // Dining follow-ups → 3rd level
            'restaurant-hours': [
                { text: '🌅 Breakfast Hours', value: 'When is breakfast?' },
                { text: '🍽️ Lunch Hours', value: 'When is lunch?' },
                { text: '🌙 Dinner Hours', value: 'When is dinner?' },
                { text: '🎉 Special Events', value: 'Weekend hours?' }
            ],
            'room-service-hours': [
                { text: '🌅 Early Morning', value: 'Room service at 6 AM?' },
                { text: '🌙 Late Night', value: 'Room service after 11 PM?' },
                { text: '📱 How to Order', value: 'How do I order?' },
                { text: '⏱️ Delivery Time', value: 'How long is delivery?' }
            ],
            'special-diets': [
                { text: '🥗 Vegetarian', value: 'Do you have vegetarian?' },
                { text: '🌱 Vegan', value: 'Is vegan available?' },
                { text: '🌾 Gluten-free', value: 'Gluten-free options?' },
                { text: '🚫 Allergies', value: 'How for you handle allergies?' }
            ],
            // Parking follow-ups → 3rd level
            'parking-cost': [
                { text: '📊 Daily Rate', value: 'What is daily parking rate?' },
                { text: '🕐 Hourly Rate', value: 'Is hourly parking available?' },
                { text: '📅 Weekly', value: 'What about weekly rates?' },
                { text: '🎁 Free Parking', value: 'Is any parking free?' }
            ],
            'valet-service': [
                { text: '🕐 Hours', value: 'When is valet available?' },
                { text: '💰 Valet Cost', value: 'What does valet cost?' },
                { text: '🔑 Process', value: 'How does valet work?' },
                { text: '🚗 Special Cars', value: 'Can valet handle sports cars?' }
            ],
            // Feedback follow-ups → 3rd level
            'write-review': [
                { text: '🌟 Google Reviews', value: 'How to review on Google?' },
                { text: '⭐ TripAdvisor', value: 'How to review on TripAdvisor?' },
                { text: '📱 App Review', value: 'Can I review on app?' },
                { text: '🎯 Direct Feedback', value: 'Email direct feedback?' }
            ],
            'speak-manager': [
                { text: '📞 Phone Call', value: 'What is manager phone?' },
                { text: '📧 Email Manager', value: 'Manager email address?' },
                { text: '🏢 In Person', value: 'Can I meet manager?' },
                { text: '⏰ Office Hours', value: 'When is manager available?' }
            ]
        };
    }

    // Initialize Alternative Paths - Different routes for same topics
    initializeAlternativePaths() {
        return {
            'checkin': {
                'path-a': [
                    { text: '⏰ Check-in Times', value: 'What time can I check in?', id: 'early-checkin' },
                    { text: '🔑 Key Card Info', value: 'How do I get my key?', id: 'key-process' },
                    { text: '🧾 Registration Info', value: 'What documents needed?', id: 'documents' },
                    { text: '🎫 Room Assignment', value: 'How is my room assigned?', id: 'room-assignment' }
                ],
                'path-b': [
                    { text: '🧳 Luggage Help', value: 'Can bellhop help with bags?', id: 'luggage-help' },
                    { text: '🚗 Parking on Arrival', value: 'Where do I park?', id: 'arrival-parking' },
                    { text: '🎁 Welcome Package', value: 'Do you have welcome gifts?', id: 'welcome' },
                    { text: '📍 Room Location', value: 'Where is my room?', id: 'room-location' }
                ],
                'path-c': [
                    { text: '🏥 Special Requirements', value: 'Special accessibility needs?', id: 'special-access' },
                    { text: '🍽️ Meal Preferences', value: 'Any dietary restrictions?', id: 'diet-prefs' },
                    { text: '🧒 Children Info', value: 'Bringing children?', id: 'kids-info' },
                    { text: '🐕 Pet Info', value: 'Bringing pets?', id: 'pet-info' }
                ]
            },
            'dining': {
                'path-a': [
                    { text: '🍽️ Restaurant Info', value: 'Tell me about main restaurant', id: 'main-restaurant' },
                    { text: '📍 Location', value: 'Where is the restaurant?', id: 'restaurant-location' },
                    { text: '👨‍🍳 Chef Specialties', value: 'What is the cuisine style?', id: 'cuisine-style' },
                    { text: '🎫 Reservations', value: 'Do I need reservations?', id: 'reservations' }
                ],
                'path-b': [
                    { text: '📱 Room Service', value: 'Tell me Room Service details', id: 'rs-details' },
                    { text: '📞 Ordering', value: 'How do I order?', id: 'rs-order' },
                    { text: '🚚 Delivery Time', value: 'How long for delivery?', id: 'rs-time' },
                    { text: '💳 Payment', value: 'How do I pay for room service?', id: 'rs-payment' }
                ],
                'path-c': [
                    { text: '☕ Snacks & Cafe', value: 'Cafe or snack bar?', id: 'snacks' },
                    { text: '🍷 Bar & Lounge', value: 'Tell me about the bar', id: 'bar' },
                    { text: '🥤 In-Room Options', value: 'Drinks in room?', id: 'minibar-drinks' },
                    { text: '🎉 Room Orders', value: 'Special occasions service?', id: 'special-meals' }
                ]
            },
            'amenities': {
                'path-a': [
                    { text: '🏊 Pool Details', value: 'Tell me about the pool', id: 'pool-details' },
                    { text: '🌊 Water Sports', value: 'Water sports available?', id: 'water-sports' },
                    { text: '☀️ Sunbathing', value: 'Sun lounges available?', id: 'sunbathing' },
                    { text: '🎫 Pool Access', value: 'Is pool free?', id: 'pool-free' }
                ],
                'path-b': [
                    { text: '💪 Fitness Details', value: 'Gym details', id: 'gym-full' },
                    { text: '🧘 Wellness', value: 'Yoga/meditation classes?', id: 'wellness' },
                    { text: '🏃 Sports', value: 'Sports facilities?', id: 'sports-full' },
                    { text: '👥 Classes', value: 'Group fitness classes?', id: 'group-classes' }
                ],
                'path-c': [
                    { text: '💆 Spa & Relaxation', value: 'Full spa menu?', id: 'spa-full' },
                    { text: '🧖 Beauty Services', value: 'Hair/beauty services?', id: 'beauty' },
                    { text: '🛀 Relaxation', value: 'Steam/sauna?', id: 'steam-sauna' },
                    { text: '💅 Treatments', value: 'Advanced treatments?', id: 'treatments' }
                ]
            }
        };
    }

    // Initialize Fourth Level Replies - Ultra-deep questions
    initializeFourthLevelReplies() {
        return {
            // Room info 4th level
            'room-capacity': [
                { text: '👨‍👩‍👧‍👦 Max Occupancy', value: 'What is maximum capacity?' },
                { text: '🛏️ Extra Bed Cost', value: 'Extra bed pricing?' },
                { text: '👶 Children Age Limit', value: 'Age for free children?' },
                { text: '✋ Occupancy Policy', value: 'Occupancy rules?' }
            ],
            'bed-types': [
                { text: '🛏️ Queen Size', value: 'Queen bed dimensions?' },
                { text: '🛌 King Size', value: 'King bed available?' },
                { text: '2️⃣ Twin Beds', value: 'Twin bed setup?' },
                { text: '🔄 Bed Selection', value: 'Can I choose bed type?' }
            ],
            'room-views': [
                { text: '🌅 Sunrise View', value: 'Best sunrise views?' },
                { text: '🌅 Sunset View', value: 'Best sunset views?' },
                { text: '📸 Photo View Quality', value: 'Great photo spots?' },
                { text: '🔭 View Guarantee', value: 'Is view guaranteed?' }
            ],
            // Check-in 4th level
            'early-checkin': [
                { text: '⏰ Exact Time', value: 'Exact early check-in time?' },
                { text: '📅 Same Day', value: 'Day before check-in date?' },
                { text: '💰 Cost Range', value: 'Cost estimate?' },
                { text: '✅ Guarantee', value: 'Is it guaranteed?' }
            ],
            'luggage-help': [
                { text: '🧳 Bellhop Service', value: 'Free bellhop service?' },
                { text: '📦 Room Delivery', value: 'Luggage to room?' },
                { text: '💼 Storage Time', value: 'How long can we store?' },
                { text: '🔐 Security', value: 'Luggage security?' }
            ],
            // WiFi 4th level
            'wifi-speed': [
                { text: '🎮 Gaming Latency', value: 'Ping for gaming?' },
                { text: '📺 4K Streaming', value: '4K Netflix possible?' },
                { text: '📡 Coverage', value: 'Coverage in all rooms?' },
                { text: '⚡ Upgrade', value: 'Can upgrade speed?' }
            ],
            'wifi-issues': [
                { text: '🔧 Tech Support Hours', value: 'IT support available?' },
                { text: '📞 Support Contact', value: 'How call tech support?' },
                { text: '⏱️ Response Time', value: 'How fast response?' },
                { text: '💻 Equipment', value: 'Can borrow WiFi device?' }
            ],
            // Pool 4th level
            'pool-hours': [
                { text: '🌅 Morning Open', value: 'Earliest pool opening?' },
                { text: '🌙 Late Night', value: 'Latest pool open?' },
                { text: '🎂 Special Hours', value: 'Weekend hours different?' },
                { text: '🚫 Closed Days', value: 'Maintenance schedule?' }
            ],
            'pool-details': [
                { text: '📏 Pool Size', value: 'Pool length/dimensions?' },
                { text: '🌡️ Temperature', value: 'Water temperature?' },
                { text: '👶 Shallow Area', value: 'Kids shallow area?' },
                { text: '🔬 Maintenance', value: 'How often cleaned?' }
            ],
            // Gym 4th level
            'gym-details': [
                { text: '🏋️ Equipment Brands', value: 'What gym brands?' },
                { text: '🕐 Peak Hours', value: 'When is busiest?' },
                { text: '🗺️ Layout', value: 'Size of gym?' },
                { text: '📺 Entertainment', value: 'TVs/music in gym?' }
            ],
            'group-classes': [
                { text: '🧘 Yoga Schedule', value: 'Yoga class times?' },
                { text: '🥊 Boxing', value: 'Boxing classes?' },
                { text: '💃 Dance', value: 'Zumba/dance classes?' },
                { text: '🏃 Running', value: 'Cardio classes?' }
            ],
            // Spa 4th level
            'spa-full': [
                { text: '💆 Massage Types', value: 'All massage types?' },
                { text: '⏱️ Duration', value: 'Session durations?' },
                { text: '💰 Pricing', value: 'Therapy pricing?' },
                { text: '👥 Availability', value: 'How book treatment?' }
            ],
            'treatments': [
                { text: '🧖 Facial Types', value: 'All facial options?' },
                { text: '💅 Pedicure', value: 'Pedi options?' },
                { text: '💇 Hair Treatment', value: 'Hair treatments?' },
                { text: '🌿 Natural Options', value: 'Organic treatments?' }
            ],
            // Restaurant/Dining 4th level
            'main-restaurant': [
                { text: '👨‍🍳 Chef Info', value: 'Who is the chef?' },
                { text: '⭐ Awards', value: 'Any cuisine awards?' },
                { text: '🍽️ Dress Code', value: 'Dress requirement?' },
                { text: '🎖️ Rating', value: 'Restaurant rating?' }
            ],
            'rs-details': [
                { text: '📋 Full Menu', value: 'Room service menu?' },
                { text: '🕐 Hours', value: 'Room service hours?' },
                { text: '🍽️ Trending', value: 'Popular items?' },
                { text: '🚚 Speed', value: 'Average delivery time?' }
            ],
            'snacks': [
                { text: '☕ Coffee Bar', value: 'Coffee quality?' },
                { text: '🥐 Pastries', value: 'Fresh pastries?' },
                { text: '🍪 Desserts', value: 'Dessert options?' },
                { text: '🥤 Beverages', value: 'All drink options?' }
            ],
            'bar': [
                { text: '🍷 Wine List', value: 'Wine selection?' },
                { text: '🍺 Beer', value: 'Beer types?' },
                { text: '🍸 Cocktails', value: 'Signature cocktails?' },
                { text: '🎼 Entertainment', value: 'Live music/DJ?' }
            ],
            // Feedback 4th level
            'write-review': [
                { text: '📱 Sites', value: 'All review sites?' },
                { text: '⭐ Rating Scale', value: 'How rating works?' },
                { text: '📝 Written Review', value: 'Guide for reviews?' },
                { text: '🏆 Featured Reviews', value: 'Best reviews highlighted?' }
            ],
            'speak-manager': [
                { text: '📞 Direct Line', value: 'Manager direct phone?' },
                { text: '📧 Email', value: 'Manager email?' },
                { text: '🕐 Available', value: 'Available hours?' },
                { text: '📋 Schedule', value: 'Book time with manager?' }
            ]
        };
    }

    init() {
        this.createChatbotWidget();
        this.attachEventListeners();
        setTimeout(() => this.showInitialQuickReplies(), 100);
    }

    normalizeMessage(text) {
        return text
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    // Create chatbot widget HTML
    createChatbotWidget() {
        if (document.getElementById('chatbot-widget')) return; // Prevent duplicates

        const widget = document.createElement('div');
        widget.id = 'chatbot-widget';
        widget.className = 'chatbot-widget';
        widget.innerHTML = `
            <div class="chatbot-container">
                <div class="chatbot-header">
                    <div class="chatbot-title">
                        <h3>Royal Crown Concierge</h3>
                        <span class="status-indicator" title="Online">●</span>
                    </div>
                    <button class="chatbot-close" aria-label="Close chatbot">✕</button>
                </div>
                <div class="chatbot-messages" id="chatbotMessages">
                    <div class="message bot-message">
                        <div class="message-bubble">
                            <div class="message-text">
                                <p>Welcome to Royal Crown Hotel.</p>
                                <p>Ask me about booking, rooms, amenities, contact details, or guest services.</p>
                            </div>
                        </div>
                    </div>
                    <div class="quick-replies-container" id="initialQuickReplies"></div>
                </div>
                <div class="chatbot-input-area">
                    <input 
                        type="text" 
                        id="chatbotInput" 
                        class="chatbot-input" 
                        placeholder="Ask me anything..." 
                        autocomplete="off"
                    >
                    <button class="chatbot-send" aria-label="Send message">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="22" y1="2" x2="11" y2="13"></line>
                            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                        </svg>
                    </button>
                </div>
            </div>
            <button class="chatbot-toggle" id="chatbotToggle" aria-label="Toggle chatbot">
                <span class="chatbot-icon">💬</span>
                <span class="badge">1</span>
            </button>
        `;

        document.body.appendChild(widget);
    }

    // Attach event listeners
    attachEventListeners() {
        const widget = document.getElementById('chatbot-widget');
        const toggle = document.getElementById('chatbotToggle');
        const close = document.querySelector('.chatbot-close');
        const input = document.getElementById('chatbotInput');
        const sendBtn = document.querySelector('.chatbot-send');

        toggle?.addEventListener('click', () => this.toggleChatbot());
        close?.addEventListener('click', () => this.hideChatbot());
        sendBtn?.addEventListener('click', () => this.handleSendMessage());
        input?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleSendMessage();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideChatbot();
            }
        });

        document.addEventListener('click', (e) => {
            const isOpen = widget?.classList.contains('active');
            if (!isOpen) return;
            if (widget && !widget.contains(e.target)) {
                this.hideChatbot();
            }
        });
    }

    // Toggle chatbot visibility
    toggleChatbot() {
        const widget = document.getElementById('chatbot-widget');
        if (widget) {
            widget.classList.toggle('active');
            const toggle = document.getElementById('chatbotToggle');
            toggle?.setAttribute('aria-expanded', widget.classList.contains('active') ? 'true' : 'false');
        }
    }

    // Hide chatbot
    hideChatbot() {
        const widget = document.getElementById('chatbot-widget');
        if (widget) {
            widget.classList.remove('active');
            const toggle = document.getElementById('chatbotToggle');
            toggle?.setAttribute('aria-expanded', 'false');
        }
    }

    // Handle sending message
    handleSendMessage() {
        const input = document.getElementById('chatbotInput');
        const message = input?.value.trim();

        if (!message) return;

        // Add user message
        this.addMessage(message, 'user');
        input.value = '';

        // Show typing indicator
        this.showTypingIndicator();

        // Process message
        setTimeout(() => {
            this.processMessage(message);
        }, 500);
    }

    // Add message to chat
    addMessage(text, sender = 'bot') {
        const messagesContainer = document.getElementById('chatbotMessages');
        if (!messagesContainer) return;

        const messageEl = document.createElement('div');
        messageEl.className = `message ${sender}-message`;
        messageEl.innerHTML = `
            <div class="message-bubble">
                <div class="message-text">${this.formatMessage(text)}</div>
            </div>
        `;

        messagesContainer.appendChild(messageEl);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;

        // Store in history
        this.conversationHistory.push({ role: sender, content: text });
    }

    formatMessage(text) {
        const safeText = this.escapeHtml(text);
        const paragraphs = safeText
            .split(/\n\s*\n/)
            .map((paragraph) => paragraph.trim())
            .filter(Boolean);

        return paragraphs
            .map((paragraph) => `<p>${paragraph.split('\n').map((line) => line.trim()).filter(Boolean).join('<br>')}</p>`)
            .join('');
    }

    // Show typing indicator
    showTypingIndicator() {
        const messagesContainer = document.getElementById('chatbotMessages');
        if (!messagesContainer) return;

        const typing = document.createElement('div');
        typing.className = 'message bot-message typing-indicator';
        typing.id = 'typing-indicator';
        typing.innerHTML = `<div class="typing-dots"><span></span><span></span><span></span></div>`;

        messagesContainer.appendChild(typing);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    // Remove typing indicator
    removeTypingIndicator() {
        const typing = document.getElementById('typing-indicator');
        if (typing) typing.remove();
    }

    // Show initial quick replies
    showInitialQuickReplies() {
        const container = document.getElementById('initialQuickReplies');
        if (!container || container.innerHTML) return;

        const replies = this.quickReplies.slice(0, 4).map((reply, index) => `
            <button class="quick-reply-btn" data-message="${this.escapeHtml(reply.value)}" data-context="${reply.id}" data-followup="" onclick="window.hotelChatbot.handleQuickReply(this.getAttribute('data-message'), this.getAttribute('data-context'), this.getAttribute('data-followup') || null)">
                ${reply.text}
            </button>
        `).join('');

        container.innerHTML = `<div class="quick-replies">${replies}</div>`;
    }

    // Check if we should show confirmation before next level
    shouldShowConfirmation(contextId, followUpId) {
        // Show confirmation only for follow-up levels (2nd, 3rd, 4th), not main level
        return (followUpId && this.thirdLevelReplies[followUpId]) ||
               (contextId && this.thirdLevelReplies[contextId]) ||
               (followUpId && this.fourthLevelReplies[followUpId]);
    }

    // Show confirmation prompt before proceeding to next level
    showConfirmationPrompt(contextId, followUpId) {
        const messagesContainer = document.getElementById('chatbotMessages');
        if (!messagesContainer) return;

        // Remove old quick replies
        const oldReplies = document.querySelectorAll('.quick-replies-container');
        oldReplies.forEach(el => el.remove());

        const confirmationHTML = `
            <button class="quick-reply-btn confirmation-btn" data-action="more-info" data-context="${contextId || ''}" data-followup="${followUpId || ''}">
                ✅ Yes, I want more details
            </button>
            <button class="quick-reply-btn confirmation-btn" data-action="satisfied">
                😊 No, I'm satisfied with this information
            </button>
        `;

        const repliesContainer = document.createElement('div');
        repliesContainer.className = 'quick-replies-container confirmation-container';
        repliesContainer.innerHTML = `<div class="quick-replies">${confirmationHTML}</div>`;

        messagesContainer.appendChild(repliesContainer);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;

        // Add event listeners for confirmation buttons
        repliesContainer.querySelectorAll('.confirmation-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.target.getAttribute('data-action');
                if (action === 'more-info') {
                    // Remove confirmation and show next level
                    repliesContainer.remove();
                    const ctxId = e.target.getAttribute('data-context');
                    const folId = e.target.getAttribute('data-followup');
                    this.showQuickReplies(false, ctxId, folId);
                } else if (action === 'satisfied') {
                    // Remove confirmation and show main menu
                    repliesContainer.remove();
                    this.addMessage("Great! I'm glad I could help. Feel free to ask me anything else about the hotel. 😊", 'bot');
                    setTimeout(() => {
                        this.showQuickReplies(false, null, null); // Show main buttons
                    }, 500);
                }
            });
        });
    }

    // Show quick replies after bot message
    showQuickReplies(showAll = false, contextId = null, followUpId = null) {
        const messagesContainer = document.getElementById('chatbotMessages');
        if (!messagesContainer) return;

        // Remove old quick replies
        const oldReplies = document.querySelectorAll('.quick-replies-container');
        oldReplies.forEach(el => el.remove());
        
        // Also hide initial quick replies if showing contextual ones
        if (contextId || followUpId) {
            const initialReplies = document.getElementById('initialQuickReplies');
            if (initialReplies) initialReplies.style.display = 'none';
        }

        let replies;
        // Check hierarchy: 4th level → 3rd level → 2nd level → 1st level
        if (followUpId && this.fourthLevelReplies[followUpId]) {
            // Show 4th level replies (ultra-deep)
            replies = this.fourthLevelReplies[followUpId];
        } else if (followUpId && this.thirdLevelReplies[followUpId]) {
            // Show 3rd level replies (follow-up follow-ups)
            replies = this.thirdLevelReplies[followUpId];
        } else if (contextId && this.thirdLevelReplies[contextId]) {
            // Show 3rd level replies when clicking 2nd level buttons
            replies = this.thirdLevelReplies[contextId];
        } else if (contextId && this.followUpReplies[contextId]) {
            // Show 2nd level replies (follow-ups)
            replies = this.followUpReplies[contextId];
        } else {
            // Show 1st level replies (main buttons)
            replies = this.quickReplies.slice(0, 4);
        }

        const repliesHTML = replies.map(reply => {
            const context = reply.id || '';
            const msgAttr = this.escapeHtml(reply.value);
            // Determine followUpId for the button
            let buttonFollowUp = followUpId || '';
            if (!buttonFollowUp && contextId && this.thirdLevelReplies[contextId]) {
                // When showing 3rd level from 2nd level click, set followUpId to contextId
                buttonFollowUp = contextId;
            }
            // For 4th level replies, don't set data-followup to prevent further levels
            if (followUpId && this.fourthLevelReplies[followUpId]) {
                buttonFollowUp = '';
            }
            return `
                <button class="quick-reply-btn" data-message="${msgAttr}" data-context="${context}" data-followup="${buttonFollowUp}" onclick="window.hotelChatbot.handleQuickReply(this.getAttribute('data-message'), this.getAttribute('data-context'), this.getAttribute('data-followup'))">
                    ${reply.text}
                </button>
            `;
        }).join('');

        const repliesContainer = document.createElement('div');
        repliesContainer.className = 'quick-replies-container';
        repliesContainer.innerHTML = `<div class="quick-replies">${repliesHTML}</div>`;

        messagesContainer.appendChild(repliesContainer);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    // Handle quick reply click
    handleQuickReply(message, contextId = null, followUpId = null) {
        // Remove old quick replies
        const oldReplies = document.querySelectorAll('.quick-replies-container');
        oldReplies.forEach(el => el.remove());

        // Send as user message
        this.addMessage(message, 'user');

        // Show typing indicator
        this.showTypingIndicator();

        // Store context for follow-up replies
        this.lastContextId = contextId;
        this.lastFollowUpId = followUpId || null;

        // Process message
        setTimeout(() => {
            this.processMessage(message);
        }, 500);
    }

    // Process incoming message
    processMessage(userMessage) {
        const response = this.getResponse(userMessage);
        this.removeTypingIndicator();
        this.addMessage(response, 'bot');
        // Show confirmation prompt instead of direct next level
        const contextId = this.lastContextId; // Store context before timeout
        const followUpId = this.lastFollowUpId; // Store follow-up ID
        setTimeout(() => {
            // Check if this is a follow-up question that should show confirmation
            if (this.shouldShowConfirmation(contextId, followUpId)) {
                this.showConfirmationPrompt(contextId, followUpId);
            } else {
                this.showQuickReplies(false, contextId, followUpId);
            }
            this.lastContextId = null; // Reset AFTER showing
            this.lastFollowUpId = null; // Reset follow-up ID
        }, 300);
    }

    // Get response using hybrid approach
    getResponse(message) {
        // First, try FAQ matching
        const faqResponse = this.matchFAQ(message);
        if (faqResponse) {
            return faqResponse;
        }

        // If no FAQ match and API key exists, use AI
        if (this.useAI && this.apiKey) {
            return this.getAIResponse(message);
        }

        // Default fallback
        return this.getDefaultResponse(message);
    }

    // Match message against FAQ
    matchFAQ(message) {
        const normalizedMessage = this.normalizeMessage(message);
        let bestMatch = null;
        let bestScore = 0;

        for (const faq of this.faqDatabase) {
            let score = 0;

            for (const keyword of faq.keywords) {
                const normalizedKeyword = this.normalizeMessage(keyword);
                if (!normalizedKeyword) continue;

                if (normalizedMessage.includes(normalizedKeyword)) {
                    score = Math.max(score, normalizedKeyword.split(' ').length);
                }
            }

            if (score > bestScore) {
                bestScore = score;
                bestMatch = faq.response;
            }
        }

        return bestScore > 0 ? bestMatch : null;
    }

    // Get AI response (OpenAI API)
    getAIResponse(message) {
        return this.getDefaultResponse(message);
    }

    // Get default response
    getDefaultResponse(message) {
        const normalizedMessage = this.normalizeMessage(message);

        if (normalizedMessage.includes('price') || normalizedMessage.includes('rate') || normalizedMessage.includes('cost')) {
            return 'For live pricing, please use the Booking page because rates change based on dates, room type, and availability.';
        }

        if (normalizedMessage.includes('location') || normalizedMessage.includes('address') || normalizedMessage.includes('map')) {
            return 'You can find the hotel address and map details on the Contact page.';
        }

        if (normalizedMessage.includes('room') || normalizedMessage.includes('suite')) {
            return 'The Rooms page is the best place to compare room types and suite details.';
        }

        return 'I can help with booking, rooms, amenities, contact details, and guest services.\n\nIf you need something very specific, please use the Contact page and the hotel team can assist you directly.';
    }

    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Set API key
    setAPIKey(key) {
        this.apiKey = key;
        localStorage.setItem('chatbot_api_key', key);
    }

    // Clear conversation
    clearConversation() {
        this.conversationHistory = [];
        const messagesContainer = document.getElementById('chatbotMessages');
        if (messagesContainer) {
            messagesContainer.innerHTML = `
                <div class="message bot-message">
                    <div class="message-bubble">
                        <div class="message-text">
                            <p>Welcome to Royal Crown Hotel.</p>
                            <p>Ask me about booking, rooms, amenities, contact details, or guest services.</p>
                        </div>
                    </div>
                </div>
            `;
        }
    }
}

// Initialize chatbot when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.hotelChatbot = new HotelChatbot({
        apiKey: localStorage.getItem('chatbot_api_key'),
        useAI: false
    });
});

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = HotelChatbot;
}
