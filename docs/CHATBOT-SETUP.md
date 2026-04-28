# 🤖 Hotel Website AI Chatbot - Setup & Customization Guide

## ✅ What's Been Installed

Your Royal Crown Hotel website now includes a **complete hybrid AI chatbot system** with:

### Features:
- **💬 Floating Widget** - 24/7 chat button (bottom right corner) on all pages
- **📄 Dedicated Helpdesk Page** - `/helpdesk.html` with FAQ and live chat preview
- **🧠 Hybrid Intelligence**:
  - FAQ-based responses for common hotel questions (instant, no API needed)
  - AI fallback for complex questions (optional OpenAI integration)
- **📱 Fully Responsive** - Works perfectly on mobile, tablet, and desktop
- **🎨 Luxury Styling** - Matches your Royal Crown Hotel brand colors

---

## 🚀 Quick Start (No Setup Required)

The chatbot works **immediately** with built-in FAQ responses:

1. **Open any page** on your website
2. **Click the 💬 button** (bottom right)
3. **Ask hotel questions** like:
   - "What are check-in hours?"
   - "Do you have WiFi?"
   - "Can I bring my pet?"
   - "Where's the gym?"

**The FAQ database has 15+ pre-configured hotel questions.**

---

## 🔑 Enhanced Features (Optional: Add OpenAI API)

To enable advanced AI responses for custom questions:

### Step 1: Get OpenAI API Key
1. Visit [platform.openai.com](https://platform.openai.com/account/api-keys)
2. Sign up or log in
3. Create an API key
4. Copy your key (keep it private!)

### Step 2: Set API Key in Chatbot

Add this code to any page before the chatbot loads (or in browser console):

```javascript
// Method 1: Direct in JavaScript
window.hotelChatbot.setAPIKey('sk-your-openai-api-key-here');

// Method 2: Store in local device (persists across sessions)
localStorage.setItem('chatbot_api_key', 'sk-your-openai-api-key-here');
```

Or add a settings page/modal where users can input their own keys.

### Step 3: Backend Integration (Important for Production!)

⚠️ **Security Note**: Never expose API keys in frontend code in production!

For production, you should:
1. Create a backend endpoint (Node.js, Python, PHP, etc.)
2. Handle API calls server-side
3. Use environment variables for API keys

Example Node.js backend:
```javascript
// server.js
const express = require('express');
const app = express();
app.post('/api/chat', async (req, res) => {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    headers: { 'Authorization': `Bearer ${process.env.OPENAI_API_KEY}` },
    // ... rest of implementation
  });
  res.json(response);
});
```

---

## 📝 Customizing the FAQ Database

### Edit FAQ Questions & Answers

**File:** `chatbot.js` (Lines 21-75)

Find the `initializeFAQ()` method and modify entries:

```javascript
{
    keywords: ['your', 'keywords', 'here'],
    response: 'Your custom response text here'
}
```

### Example: Add a Custom FAQ

```javascript
{
    keywords: ['wedding', 'event', 'ceremony', 'venue'],
    response: 'We offer beautiful wedding venues and professional event planning! Contact our events team at events@royalcrown.com for packages and availability.'
}
```

### Tips:
- Use **lowercase keywords** (system auto-converts user input)
- Use **multiple keywords** to match different phrasings
- Keep responses **direct and helpful**
- Use **emojis** for visual appeal (✨, 🎉, 🎯, etc.)

---

## 🎨 Customizing Appearance

### Change Colors

**File:** `chatbot.css` (look for the primary colors)

```css
/* In #chatbot-widget section */
background: linear-gradient(135deg, #YOUR-COLOR-1 0%, #YOUR-COLOR-2 100%);
```

Or use your website colors (from `styles.css`):
```css
background: linear-gradient(135deg, var(--primary-color) 0%, var(--primary-dark) 100%);
```

### Change Widget Size

```css
/* In .chatbot-container */
width: 380px;      /* Change width */
height: 600px;     /* Change height */
```

### Change Widget Position

```css
/* In #chatbot-widget */
bottom: 20px;      /* Distance from bottom */
right: 20px;       /* Distance from right */
```

### Mobile Adjustments

The chatbot automatically adapts to mobile screens. Customize mobile behavior in the `@media (max-width: 768px)` section.

---

## 📊 JavaScript API Reference

### Initialize Chatbot
```javascript
const chatbot = new HotelChatbot({
    apiKey: 'your-openai-key',  // Optional
    useAI: true                 // Enable/disable AI
});
```

### Add Message Programmatically
```javascript
window.hotelChatbot.addMessage('Hello user!', 'bot');
```

### Clear Conversation
```javascript
window.hotelChatbot.clearConversation();
```

### Set API Key
```javascript
window.hotelChatbot.setAPIKey('sk-...');
```

### Toggle Chat Widget
```javascript
window.hotelChatbot.toggleChatbot();
```

### Hide Chat Widget
```javascript
window.hotelChatbot.hideChatbot();
```

---

## 🔍 Testing Checklist

- [ ] Click chatbot button on home page
- [ ] Ask a FAQ question (e.g., "wifi password")
- [ ] Test on mobile device
- [ ] Check helpdesk.html page
- [ ] Expand FAQ items on helpdesk page
- [ ] Test "Open Full Chat" button on helpdesk
- [ ] Check typing indicator appearance
- [ ] Verify responsive design on all screen sizes

---

## 📁 Files Created

```
your-website/
├── chatbot.js           (Core chatbot logic & FAQ database)
├── chatbot.css          (Widget and chat styling)
├── helpdesk.html        (Dedicated helpdesk page)
├── index.html           (Updated - now includes chatbot)
├── rooms.html           (Updated - now includes chatbot)
├── amenities.html       (Updated - now includes chatbot)
├── gallery.html         (Updated - now includes chatbot)
├── contact.html         (Updated - now includes chatbot)
└── booking.html         (Updated - now includes chatbot)
```

---

## 🐛 Troubleshooting

### Chatbot doesn't appear
- Check browser console for errors (F12 → Console)
- Verify `chatbot.js` is loaded in page source
- Clear browser cache and refresh

### FAQ responses not working
- Check spelling of keywords in `chatbot.js`
- Remember keywords are case-insensitive
- Test with multiple variations

### Styling issues
- Make sure `chatbot.css` is linked in `<head>`
- Check for CSS conflicts with your main styles
- Verify color variables exist in `styles.css`

### API issues (when using OpenAI)
- Verify API key is correct
- Check API key has remaining quota
- Ensure backend is properly configured for production

---

## 💡 Enhancement Ideas

### Future Upgrades:
1. **Multi-language support** - Add language selector
2. **Chat history** - Save conversations to database
3. **Sentiment analysis** - Route angry users to human support
4. **Custom branding** - Upload hotel logo to chat header
5. **Department routing** - Button shortcuts to different departments
6. **Integration with booking system** - Check availability mid-chat
7. **Chatbot personality** - Different response styles (formal/casual)
8. **Rich media** - Send images, links, and promotions in chat

---

## 📞 Need Help?

Common customization tasks:

**Q: How do I change the chat header title?**
A: In `chatbot.js`, find the `createChatbotWidget()` method and change "Royal Crown Concierge" to your preferred title.

**Q: Can I limit chat to certain pages only?**
A: Don't include the `chatbot.js` script on pages where you don't want it.

**Q: How do I collect user emails/phone numbers?**
A: See the JavaScript API section to add custom input handlers.

**Q: Can I integrate with customer support systems?**
A: Yes! You can modify `chatbot.js` to send chat to platforms like Intercom, Zendesk, or Slack.

---

## ✨ You're All Set!

Your hotel chatbot is ready to serve guests 24/7! 🎉

**Next Steps:**
1. Customize the FAQ database with your specific Q&As
2. Add helpdesk.html link to your main navigation
3. Test on mobile devices
4. (Optional) Add OpenAI API for enhanced AI responses
5. Monitor user interactions and improve responses based on feedback

Happy hosting! 🏨💬
