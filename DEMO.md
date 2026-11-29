# LocoMan demo

**[Watch the video and see every feature](https://locoman-client.vercel.app/demo)** · [Live app](https://locoman-client.vercel.app) · [Server code](https://github.com/77sauravkr/Locoman-server)

Recorded on a local copy of the app with sample AI answers and sample trip data. The interface and server are the real code; weather, exchange rates and map are real public services.

Video file: [public/demo/locoman-demo.mp4](public/demo/locoman-demo.mp4)

## Account

### Log in

Username and password, with a password reset option.

<img src="public/demo/shots/01-login.jpg" alt="Log in" width="800">

### Create account

No email address needed.

<img src="public/demo/shots/02-sign-up.jpg" alt="Create account" width="800">

### Recovery code

Shown once; resets a forgotten password.

<img src="public/demo/shots/03-recovery-code.jpg" alt="Recovery code" width="800">

### Account settings

Change password, new recovery code, delete account.

<img src="public/demo/shots/28-account.jpg" alt="Account settings" width="800">

### Privacy page

What is stored, in plain language.

<img src="public/demo/shots/29-privacy.jpg" alt="Privacy page" width="800">

## AI chat

### Home

Suggestions to start from.

<img src="public/demo/shots/04-home.jpg" alt="Home" width="800">

### Streaming replies

Markdown tables and Google Maps links for places.

<img src="public/demo/shots/05-chat-plan.jpg" alt="Streaming replies" width="800">

### Photo questions

The picture is resized in the browser and not stored.

<img src="public/demo/shots/06-photo-question.jpg" alt="Photo questions" width="800">

### Near me

Approximate location, only when switched on.

<img src="public/demo/shots/07-near-me.jpg" alt="Near me" width="800">

### Voice messages

Speak a question; the reply can be read aloud.

<img src="public/demo/shots/08-voice-message.jpg" alt="Voice messages" width="800">

### Live voice chat

Hands-free conversation.

<img src="public/demo/shots/09-live-voice.jpg" alt="Live voice chat" width="800">

### Saved chats

Search, rename, delete, share and download.

<img src="public/demo/shots/10-saved-chats.jpg" alt="Saved chats" width="800">

### Discover

Destination ideas for your budget, month and interests.

<img src="public/demo/shots/11-discover.jpg" alt="Discover" width="800">

## Trip planning

### New trip

Destination, dates, budget and interests.

<img src="public/demo/shots/12-new-trip.jpg" alt="New trip" width="800">

### Day-by-day itinerary

Calendar export and print to PDF.

<img src="public/demo/shots/13-itinerary.jpg" alt="Day-by-day itinerary" width="800">

### Edit the plan

Change, reorder and pin places.

<img src="public/demo/shots/14-edit-plan.jpg" alt="Edit the plan" width="800">

### Shorten route

Reorders a day's stops by distance.

<img src="public/demo/shots/15-shortened-route.jpg" alt="Shorten route" width="800">

### Ask AI to change it

Preview the new plan before saving.

<img src="public/demo/shots/16-ask-ai-preview.jpg" alt="Ask AI to change it" width="800">

### Map

Numbered pins in visiting order (OpenStreetMap).

<img src="public/demo/shots/17-map.jpg" alt="Map" width="800">

### Packing list

AI suggestions with a progress count.

<img src="public/demo/shots/19-packing.jpg" alt="Packing list" width="800">

## Group and money

### Expense splitting

Shared costs and who pays whom.

<img src="public/demo/shots/18-budget-split.jpg" alt="Expense splitting" width="800">

### Invite and publish

Invite link for friends, optional public page.

<img src="public/demo/shots/23-invite-and-publish.jpg" alt="Invite and publish" width="800">

### Votes and comments

Changes by others appear by themselves.

<img src="public/demo/shots/24-votes-and-comments.jpg" alt="Votes and comments" width="800">

### Public trip page

Read-only, without expenses, names or comments.

<img src="public/demo/shots/25-public-page.jpg" alt="Public trip page" width="800">

## Travel kit

### Weather and tickets

7-day forecast; tickets are stored only on the device.

<img src="public/demo/shots/20-weather-and-tickets.jpg" alt="Weather and tickets" width="800">

### Currency, emergency, booking

Converter, emergency numbers and links to travel and stay websites.

<img src="public/demo/shots/21-currency-emergency-booking.jpg" alt="Currency, emergency, booking" width="800">

## Everywhere

### Offline

Saved trips open without a connection (read-only).

<img src="public/demo/shots/26-offline.jpg" alt="Offline" width="800">

### Dark mode

Follows your choice.

<img src="public/demo/shots/27-dark-mode.jpg" alt="Dark mode" width="800">

### Mobile chat

Responsive layout, installable as an app.

<img src="public/demo/shots/31-mobile-chat.jpg" alt="Mobile chat" width="300">

### Mobile menu

Navigation and saved chats.

<img src="public/demo/shots/32-mobile-menu.jpg" alt="Mobile menu" width="300">

### Mobile trip

The same trip on a phone.

<img src="public/demo/shots/33-mobile-trip.jpg" alt="Mobile trip" width="300">

## Engineering

### API documentation

OpenAPI document, checked against the real routes by tests.

<img src="public/demo/shots/30-api-docs.jpg" alt="API documentation" width="800">

---

Regenerate after a UI change: `npm run build && node demo/capture.mjs` (see the top of `demo/capture.mjs`).
