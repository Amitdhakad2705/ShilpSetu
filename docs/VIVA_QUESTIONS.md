# ShilpSetu — 30 Comprehensive Viva & Technical Interview Questions with In-Depth Answers

Designed for B.Tech CSE Final Year Major Project Evaluation (Truba / RGPV Session 2026–27).

---

### Q1. What is ShilpSetu and what real-world problem does it solve?
**Answer:**
ShilpSetu is a full-stack MERN digital marketplace designed to empower traditional Indian artisans (such as Jaipur Blue Pottery makers, Mithila Madhubani painters, and Saharanpur woodcarvers). It solves two major problems:
1. **Middlemen exploitation:** Traditional artisans often receive less than 20% of retail sale prices due to multiple layers of brokers.
2. **Impersonal retail e-commerce:** Mass e-commerce platforms do not facilitate custom dimensional commissions or direct cultural dialogue. ShilpSetu operates as an *enquiry-based marketplace* where buyers enquire directly with verified master craftsmen.

---

### Q2. Why did you choose the MERN stack for this project?
**Answer:**
MERN (MongoDB, Express.js, React.js, Node.js) offers several key architectural advantages:
- **Single language (JavaScript):** Used across both frontend and backend, streamlining data validation and developer cognitive load.
- **Document Model (MongoDB):** Handcrafted artifacts possess diverse attributes (materials arrays, custom dimensions, status history). MongoDB's flexible BSON document model represents this natively without complex relational table joins.
- **Reactive SPA (React.js):** Provides an instantaneous mobile app-like experience with zero full-page reloads.
- **Asynchronous Non-Blocking I/O (Node.js & Express):** Lightweight, scalable event-loop architecture capable of handling concurrent enquiry traffic.

---

### Q3. Explain the folder structure of your application.
**Answer:**
The project follows a clean separation of concerns:
- `client/`: Contains the React Vite single-page application.
  - `src/components/`: Reusable presentational components (Navbar, MobileBottomNav, ProductCard).
  - `src/layouts/`: Distinct role-based layouts (`PublicLayout`, `ArtisanLayout`, `AdminLayout`).
  - `src/pages/`: Route views (Home, Explore, ProductDetails, Dashboards).
  - `src/context/`: Global states (`AuthContext`, `WishlistContext`, `ToastContext`).
  - `src/services/`: HTTP client wrapper for backend REST API communication.
  - `src/styles/`: Design tokens (`variables.css`), resets (`global.css`), and responsive breakpoints (`responsive.css`).
- `server/`: Contains the Node.js Express backend.
  - `src/models/`: Mongoose schemas with validation and indexes (`User`, `ArtisanProfile`, `Product`, `Enquiry`, `Wishlist`).
  - `src/controllers/`: Business logic for route handlers.
  - `src/middleware/`: Security guards (`protect`, `authorize`, `upload`, `errorHandler`).
  - `src/routes/`: Versioned route definitions (`/api/v1/...`).
  - `scripts/`: Database seeding utilities (`seedAdmin.js`, `seedSampleData.js`).
- `docs/`: Academic capstone documentation and architecture diagrams.

---

### Q4. How does the frontend communicate with the backend?
**Answer:**
Communication occurs through asynchronous HTTP requests over RESTful endpoints (`/api/v1`). The frontend uses a centralized `ApiClient` class (`client/src/services/api.js`) built on the browser `fetch` API. It automatically attaches the user's JSON Web Token (JWT) in the `Authorization: Bearer <token>` header for private routes and normalizes JSON responses and error states.

---

### Q5. What is JWT and how is it used in ShilpSetu?
**Answer:**
JSON Web Token (JWT) is a compact, URL-safe, stateless authentication standard. When a customer, artisan, or admin logs in:
1. The server signs a payload `{ id, role, email }` using a secret key (`JWT_SECRET`) and setting an expiration (`7d`).
2. The client receives and persists the token in `localStorage`.
3. For subsequent protected requests (e.g., adding a craft, submitting an enquiry), the token is sent in the `Authorization` header.
4. The server verifies the signature without needing to perform a database session lookup, making authentication stateless and highly scalable.

---

### Q6. Why do you use bcrypt for passwords instead of standard encryption or MD5/SHA-256?
**Answer:**
Symmetric encryption (AES) can be decrypted if the key is compromised. Simple hash algorithms like MD5 or SHA-256 are vulnerable to precomputed Rainbow Table attacks and GPU brute-forcing because they compute too fast.
`bcryptjs` is a slow, salted, one-way adaptive hashing function. It incorporates a salt (random bits) to ensure identical passwords generate completely different hashes, and its configurable work factor (10 salt rounds) forces attackers to expend significant computational time, protecting user credentials.

---

### Q7. How is Role-Based Access Control (RBAC) enforced?
**Answer:**
RBAC is enforced on the backend via the `authorize(...roles)` middleware (`server/src/middleware/auth.js`).
Even if a customer tries to forge an HTTP request to `POST /api/v1/products` or `PATCH /api/v1/admin/moderate`, the server checks `req.user.role`. If the user's role is not in the allowed list, the server rejects the request with `403 Forbidden`. Frontend route guards in React (`ProtectedRoute`) provide a clean UX redirect, but security is strictly enforced on the server.

---

### Q8. How do you prevent public users from registering as administrators?
**Answer:**
In `authController.js`, the registration controller explicitly checks:
```javascript
if (role === 'admin') {
  return res.status(403).json({ success: false, message: 'Security Violation: Administrator accounts cannot be created via public registration.' });
}
```
Admin accounts can only be provisioned through a secured database seed script (`server/scripts/seedAdmin.js`) executed directly on the host console with environment credentials.

---

### Q9. What happens if a customer and artisan use the same email address?
**Answer:**
In ShilpSetu, email addresses are enforced as strictly unique in the `User` schema via `{ unique: true, lowercase: true, index: true }`. If a user attempts to register an artisan account with an email already belonging to a customer, MongoDB code 11000 triggers and returns `409 Conflict: An account with this email already exists`. This prevents accidental profile overwrite or unauthorized privilege mixing.

---

### Q10. What is Mongoose and how does it differ from raw MongoDB?
**Answer:**
MongoDB is a NoSQL document database that is schema-less by default. Mongoose is an Object Data Modeling (ODM) library that sits on top of the MongoDB driver to provide:
1. Strict schema definition and type casting.
2. Built-in validation rules (e.g., minimum price > 0, required fields, regex checks).
3. Middleware hooks (pre-save, post-save).
4. Model helper methods and relationship population (`.populate()`).

---

### Q11. Explain the Product Moderation workflow.
**Answer:**
1. When an artisan submits a new craft or edits an existing one, its `moderationStatus` is automatically set to `'pending'`.
2. The public catalogue query (`GET /products`) filters with `{ moderationStatus: 'approved' }`, so pending items remain hidden from public visitors.
3. The platform administrator opens `/admin/moderation`, reviews the craft images, description, and materials, and either clicks *Approve* or *Reject with Feedback*.
4. Once marked `'approved'`, the craft is instantly indexed and rendered on the public website.

---

### Q12. Explain the Enquiry workflow.
**Answer:**
1. An authenticated customer clicks *"Submit Enquiry"* on an approved product or fills out the *"Custom Order"* form.
2. The server records an `Enquiry` document linking `customerId`, `artisanId`, and optionally `productId`.
3. The initial status is `'new'`.
4. The artisan views the enquiry in their workshop dashboard (`/artisan/enquiries`), updates status (`in_discussion`, `quote_provided`, `accepted`), and attaches studio notes.
5. A direct WhatsApp click-to-chat integration (`wa.me/<phone>?text=...`) enables real-time messaging between buyer and artisan.

---

### Q13. Why did you not include automated payments and courier shipping?
**Answer:**
In academic capstone integrity, ShilpSetu is deliberately scoped as an **enquiry-based cultural commerce platform**. Indian heritage handicrafts—such as customized bridal sarees or hand-carved temple mirrors—require prior communication regarding bespoke dimensions, natural pigments, and wood curing times before payment. Faking an automated checkout without actual payment gateway integration would violate academic ethics.

---

### Q14. How is the mobile experience different from the desktop experience?
**Answer:**
ShilpSetu does not merely shrink desktop elements.
- **Mobile (`< 768px`):** Has a compact sticky header, safe-area-padded content, a persistent 5-item bottom navigation bar (Home, Explore, Wishlist, Enquiries, Account), bottom-sheet filter drawers, and a 2-column touch-friendly product grid.
- **Desktop (`1024px+`):** The mobile bottom navigation is completely removed (`display: none`). Instead, it features a full header with search bar, categories, a sticky 280px left sidebar filter panel, and a 3-4 column grid.

---

### Q15. How do you handle mobile safe areas for iOS and Android gesture bars?
**Answer:**
In `index.html`, we set `<meta name="viewport" content="viewport-fit=cover">`.
In `variables.css` and `responsive.css`, we declare CSS environment variables:
```css
--safe-bottom: env(safe-area-inset-bottom, 0px);
```
The fixed mobile bottom navigation applies `padding-bottom: var(--safe-bottom)`, and pages apply `.has-bottom-nav` with `padding-bottom: calc(var(--height-bottom-nav) + var(--safe-bottom) + 16px)`, ensuring buttons are never covered by phone navigation bars.

---

### Q16. What is express-rate-limit and why is it used?
**Answer:**
`express-rate-limit` is a middleware that monitors incoming IP addresses and limits the number of requests within a defined time window (e.g., maximum 300 requests per 15 minutes). It protects the server from Denial of Service (DoS) attacks, brute-force password guessing, and malicious web scrapers.

---

### Q17. What does Helmet middleware do?
**Answer:**
`helmet` is a security middleware that sets HTTP response headers (such as `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, and Cross-Origin Resource Policies) to protect against common web vulnerabilities like cross-site scripting (XSS), clickjacking, and MIME-sniffing.

---

### Q18. How do you handle image uploads in development vs production?
**Answer:**
ShilpSetu uses a resilient dual-strategy:
- **Local Fallback:** Multer stores uploaded files locally in the `uploads/` directory, served statically by Express (`/uploads`).
- **Production Cloudinary:** When `CLOUDINARY_CLOUD_NAME`, `API_KEY`, and `API_SECRET` are provided in `.env`, the server automatically streams uploads to Cloudinary CDN and stores the secure URL in MongoDB.

---

### Q19. What is React Context and why is it used instead of Redux?
**Answer:**
React Context provides a way to pass data through the component tree without prop-drilling. For ShilpSetu, we implemented lightweight contexts:
1. `AuthContext`: Manages current user session, token, and role helpers (`isCustomer`, `isArtisan`, `isAdmin`).
2. `WishlistContext`: Manages persistent wishlist array across pages.
3. `ToastContext`: Delivers non-intrusive action feedback toasts.
Redux would introduce unnecessary boilerplate and external dependencies for this scope.

---

### Q20. What is database indexing and which indexes did you create?
**Answer:**
Indexing creates a sorted auxiliary data structure (B-Tree) that allows MongoDB to locate documents in $O(\log N)$ time rather than scanning every document in $O(N)$ time.
We created:
1. Compound index on `{ moderationStatus: 1, category: 1, price: 1 }` for catalogue filters.
2. Unique index on `User.email`.
3. Compound indexes on `Enquiry.customerId` and `Enquiry.artisanId`.
4. Text search indexes on product title, description, and region.

---

### Q21. How does Vite work and why is it faster than Create React App (Webpack)?
**Answer:**
Create React App (CRA) bundles the entire application code before serving it, resulting in slow cold starts. Vite leverages native browser ES Modules (ESM) during development, compiling only the files requested by the browser via esbuild (written in Go), resulting in near-instant hot module replacement (HMR) and rapid build times.

---

### Q22. What happens if the MongoDB daemon is offline during testing?
**Answer:**
In `server/src/config/db.js`, `mongoose.connect()` has a 5-second connection timeout with structured try/catch logging. If MongoDB is temporarily offline, the server logs a diagnostic warning rather than crashing unhandled, and the client gracefully falls back to mock craft data so the reviewer never sees a broken screen.

---

### Q23. How do you handle cross-origin requests (CORS)?
**Answer:**
CORS (Cross-Origin Resource Sharing) is configured via `cors()` middleware in `app.js`. It restricts API access to specified origins (`http://localhost:5173` and production client domains) and permits `credentials: true` for passing authentication cookies and headers.

---

### Q24. What are React controlled components?
**Answer:**
A controlled component is an input element whose value is controlled by React state (e.g., `value={searchKeyword}` with `onChange={(e) => setSearchKeyword(e.target.value)}`). This ensures the UI input and JavaScript state are always in sync.

---

### Q25. What is the difference between `authentication` and `authorization`?
**Answer:**
- **Authentication:** Verifying *who you are* (e.g., logging in with email and password to prove identity).
- **Authorization:** Verifying *what you are permitted to do* (e.g., verifying whether an authenticated user has the role `admin` to approve products or `artisan` to publish listings).

---

### Q26. Explain the purpose of `express.json({ limit: '10mb' })`.
**Answer:**
It is a built-in Express middleware that parses incoming requests with JSON payloads and makes the parsed data available under `req.body`. Setting `limit: '10mb'` ensures larger payloads (such as base64 images or rich craft descriptions) do not throw `PayloadTooLargeError`.

---

### Q27. How does the Wishlist toggle work optimistically?
**Answer:**
When a customer clicks the heart icon on a `ProductCard`, `WishlistContext` immediately updates the state and saves the array to `localStorage` (optimistic UI update). Concurrently, if the user is authenticated, it sends a background request to `POST /api/v1/wishlist/:productId`. This eliminates UI lag for the user.

---

### Q28. What are the key visual design principles used for ShilpSetu?
**Answer:**
ShilpSetu follows a *"Premium Modern Fusion"* design system rooted in traditional Indian heritage aesthetics:
- **Terracotta Primary (`#8C3B24`):** Represents baked earth and kiln pottery.
- **Warm Ivory / Cream (`#FAF7F2`):** Evokes handmade khadi paper and raw cotton.
- **Antique Gold Highlights (`#C49746`):** Symbolizes traditional brassware and zari embroidery.
- **Muted Sage Green (`#3D6647`):** Represents organic plant dyes and sustainability.
- **Cormorant Garamond & Plus Jakarta Sans:** Pairing a classic editorial serif for headings with a clean geometric sans-serif for UI readability.

---

### Q29. How does ShilpSetu handle error responses consistently?
**Answer:**
All API errors pass through a centralized error handler middleware (`server/src/middleware/errorHandler.js`). It intercepts Mongoose `CastError` (invalid ID), code 11000 (duplicate email), validation errors, and expired JWTs, formatting them into a standard JSON structure `{ success: false, message: '...' }` with appropriate HTTP status codes.

---

### Q30. What future enhancements can be added to ShilpSetu?
**Answer:**
1. Multi-lingual voice search in regional Indian languages (Hindi, Bengali, Tamil, etc.).
2. Integrated Escrow payment milestone release (50% on raw material procurement, 50% on dispatch).
3. AI-powered craft authenticity scanning using Computer Vision to detect machine-printed vs genuine hand-painted strokes.
4. India Post API integration for automated parcel dispatch from rural artisan clusters.
