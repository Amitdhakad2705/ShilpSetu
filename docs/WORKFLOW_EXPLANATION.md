# ShilpSetu — End-to-End Functional Workflow Explanation

This document details the complete 17-step lifecycle of ShilpSetu, illustrating how the client presentation layer, server middleware, and MongoDB document storage interact.

---

## The 17-Step Master Lifecycle

### Phase A: Customer Discovery & Registration
1. **Open the Public Homepage (`/`):**
   - The React client loads `HeroSection`, `CategoryScroll`, `FeaturedProducts`, and `ValuePillars`.
   - On desktop, the full sticky header with search bar is visible.
   - On mobile, the compact header and the fixed 5-tab bottom navigation (`Home`, `Explore`, `Wishlist`, `Enquiries`, `Account`) are active.
   - Unauthenticated visitors can freely browse without login barriers.

2. **Register Customer Account (`/register`):**
   - User selects the *"I am a Customer"* tab.
   - Submits `name`, `email`, `phone`, and `password`.
   - Frontend calls `POST /api/v1/auth/register`.
   - Backend checks duplicate email, hashes the password using `bcrypt.hash(password, 10)`, and saves the user document with `role: 'customer'`.

3. **Login as Customer (`/login`):**
   - User enters email and password (or clicks the *"Demo Customer"* one-click button).
   - Backend compares password via `bcrypt.compare()`.
   - Generates a signed JWT token containing `{ id, role: 'customer', email }` valid for 7 days.
   - Client stores token and transitions auth state in `AuthContext`.

4. **Browse Approved Products (`/explore`):**
   - Customer opens the catalogue.
   - Client requests `GET /api/v1/products`.
   - Backend strictly enforces `moderationStatus: 'approved'`, preventing draft or rejected items from leaking into the public catalogue.

5. **Search and Filter Products:**
   - Customer filters by Category (`Blue Pottery`), Region (`Rajasthan`), or adjusts the price range slider.
   - On mobile, filters slide open from the bottom in a native-feeling sheet (`.mobile-bottom-sheet`).
   - On desktop, sticky sidebar filters allow instant dynamic filtering.

6. **Submit a Craft Enquiry:**
   - Customer opens a product details page (`/products/:id`).
   - Clicks *"Submit Enquiry"* or *"WhatsApp Artisan"*.
   - Fills in quantity, desired custom touches (e.g., custom monogram), and target budget.
   - Backend saves document in `enquiries` collection with `status: 'new'`.

7. **Logout:**
   - Customer clicks Logout in the profile menu; client clears token and resets session.

---

### Phase B: Artisan Workshop Onboarding & Craft Submission
8. **Artisan Registration / Login (`/login` or `/register?role=artisan`):**
   - Master craftsman registers or clicks the *"Demo Artisan"* one-click button (`ramprasad.artisan@shilpsetu.in`).
   - Backend initializes both a `User` account (`role: 'artisan'`) and an `ArtisanProfile` record with `verificationStatus: 'pending'`.

9. **Open Artisan Dashboard (`/artisan/dashboard`):**
   - Artisan is routed to the dedicated workshop management layout.
   - Displays real-time studio statistics: Total Creations, Live Approved, Pending Review, and Received Enquiries.
   - On mobile, a dedicated artisan bottom bar provides instant access to *"Add Craft"*.

10. **Add a Product (`/artisan/add-product`):**
    - Artisan enters title, craft category, price in INR, origin region, materials used, lead time, and selects/uploads an authentic craft photo.
    - Clicks *"Submit for Admin Moderation"*.

11. **Save Product in MongoDB:**
    - Server verifies artisan authorization via `protect` and `authorize('artisan')` middleware.
    - Product document is persisted in MongoDB with `moderationStatus: 'pending'`.

12. **Display Pending Moderation Status:**
    - The product appears on the artisan's *"My Products"* table (`/artisan/products`) with a distinct amber badge (`PENDING REVIEW`).
    - The product is not yet accessible to public visitors on `/explore`.

---

### Phase C: Administrator Quality Governance & Verification
13. **Login as Administrator (`/login`):**
    - Admin enters credentials (or clicks *"Demo Admin"* button).
    - Client verifies role `admin` and redirects to `/admin/dashboard`.
    - Public visitors cannot register as admin (endpoint forbids `role: 'admin'`).

14. **Approve the Product (`/admin/moderation`):**
    - Admin opens the Product Moderation queue.
    - Inspects the craft details, natural materials disclosure, and craft image.
    - Clicks *"Approve & Publish to Marketplace"*.
    - Backend updates MongoDB document: `moderationStatus = 'approved'`.

---

### Phase D: Public Discovery & Transaction Closure
15. **Confirm Product in Public Catalogue:**
    - The freshly approved craft immediately appears on the public `/explore` catalogue and homepage.

16. **Customer Submits Enquiry on the Approved Product:**
    - Customer logs in, navigates to the newly approved craft, and submits an enquiry.

17. **Artisan Views & Updates Enquiry (`/artisan/enquiries`):**
    - The artisan receives the enquiry in their workshop inbox.
    - Artisan updates status (`in_discussion` -> `quote_provided` -> `accepted`).
    - Both customer and artisan can transition to direct WhatsApp chat or track progress on the platform.
