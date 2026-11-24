# ShilpSetu — System Architecture & Design

## 1. High-Level Architectural Diagram

ShilpSetu is architected following the classic MERN 3-tier decoupling model: Client Presentation Layer, RESTful API Application Layer, and Document Persistence Layer.

```mermaid
flowchart TD
    subgraph ClientLayer ["Client Presentation Layer (React.js + Vite)"]
        UI["Responsive Client UI"]
        MobileNav["Mobile Safe-Area Bottom Nav"]
        DesktopNav["Desktop Editorial Header"]
        Contexts["Auth, Wishlist & Toast Contexts"]
        ApiClient["REST ApiClient (Fetch + JWT Interceptor)"]
    end

    subgraph ServerLayer ["Application Logic Layer (Node.js + Express.js)"]
        Middleware["Security Middleware (Helmet, CORS, RateLimiter, Protect, Authorize)"]
        Router["Express Router (/api/v1)"]
        Controllers["Controllers (Auth, Product, Artisan, Enquiry, Admin)"]
        MulterStorage["Multer / Cloudinary Image Pipeline"]
    end

    subgraph DatabaseLayer ["Data Persistence Layer (MongoDB)"]
        Mongo["MongoDB / Atlas Database"]
        Models["Mongoose Schemas (User, ArtisanProfile, Product, Enquiry, Wishlist, Category)"]
    end

    UI --> Contexts
    Contexts --> ApiClient
    ApiClient -->|HTTP REST / JSON with Bearer Token| Middleware
    Middleware --> Router
    Router --> Controllers
    Controllers --> MulterStorage
    Controllers --> Models
    Models --> Mongo
```

---

## 2. Authentication & Authorization Flow

```mermaid
sequenceDiagram
    autonumber
    actor Customer as User / Artisan
    participant Client as React Client (AuthContext)
    participant Server as Express Server (protect / authorize)
    participant DB as MongoDB (User / ArtisanProfile)

    Customer->>Client: Enters Credentials (Email & Password)
    Client->>Server: POST /api/v1/auth/login
    Server->>DB: Query User with (+passwordHash)
    DB-->>Server: User Record
    Server->>Server: bcrypt.compare(candidate, user.passwordHash)
    Server->>Server: Sign JWT { id, role, email }
    Server-->>Client: 200 OK + JWT Token + User Metadata
    Client->>Client: Persist Token in localStorage / memory
    Note over Customer,Client: Authenticated Session Established

    Customer->>Client: Artisan Adds Craft (POST /api/v1/products)
    Client->>Server: POST /api/v1/products with Authorization: Bearer JWT
    Server->>Server: verifyToken(JWT) & authorize('artisan')
    Server->>DB: Save Product with moderationStatus: 'pending'
    Server-->>Client: 201 Created (Pending Moderation Queue)
```

---

## 3. Responsive Breakpoint Strategy

To ensure seamless shopping on smartphones while providing an editorial showcase on laptops, ShilpSetu enforces distinct viewport breakpoints:

1. **Mobile (`< 768px`):**
   - Compact sticky top header (`MobileHeader.jsx`).
   - Fixed thumb-friendly bottom navigation (`MobileBottomNav.jsx`) with 5 tabs (Home, Explore, Wishlist, Enquiries, Account).
   - Safe-area bottom padding (`padding-bottom: calc(var(--height-bottom-nav) + var(--safe-bottom) + 16px)`) preventing UI overlap.
   - Filter controls open in a smooth sliding bottom-sheet drawer (`.mobile-bottom-sheet`).
   - 2-column product grid with touch-optimized aspect ratios.

2. **Tablet (`768px – 1023px`):**
   - 3-column product grid with balanced typography.
   - Dual-column dashboard cards.

3. **Desktop (`1024px+`):**
   - Full professional navigation bar with search bar, categories, and user dropdown.
   - Mobile bottom navigation completely hidden (`display: none !important`).
   - Catalog page features a sticky 280px sidebar filter panel alongside a 3 to 4 column product grid.
   - Dedicated side navigation for Artisan and Admin portals.
