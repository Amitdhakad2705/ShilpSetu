# ShilpSetu — REST API Documentation

Base URL: `http://localhost:5000/api/v1`

---

## 1. Authentication Endpoints

### 1.1 Register Account
- **Endpoint:** `POST /auth/register`
- **Access:** Public
- **Body:**
  ```json
  {
    "name": "Ananya Verma",
    "email": "ananya.verma@gmail.com",
    "password": "Password123",
    "phone": "+91 9988776655",
    "role": "customer" // or "artisan"
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "Registration successful! Welcome to ShilpSetu.",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "6724...",
      "name": "Ananya Verma",
      "email": "ananya.verma@gmail.com",
      "role": "customer"
    }
  }
  ```

### 1.2 User Login
- **Endpoint:** `POST /auth/login`
- **Access:** Public
- **Body:**
  ```json
  {
    "email": "ananya.verma@gmail.com",
    "password": "Password123"
  }
  ```
- **Response (200 OK):** Returns JWT token and authenticated user metadata.

### 1.3 User Logout
- **Endpoint:** `POST /auth/logout`
- **Access:** Public
- **Response (200 OK):** Clears authentication cookie.

### 1.4 Get Current User Profile
- **Endpoint:** `GET /auth/me`
- **Access:** Private (`Bearer <token>` required)
- **Response (200 OK):** Returns current user and attached `artisanProfile` if user is an artisan.

---

## 2. Product Endpoints

### 2.1 Get Products Catalogue
- **Endpoint:** `GET /products`
- **Access:** Public (Shows only `moderationStatus: 'approved'` unless artisan owner)
- **Query Parameters:**
  - `category` (e.g. `Blue Pottery`)
  - `region` (e.g. `Jaipur`)
  - `minPrice`, `maxPrice`
  - `customisable` (`true` | `false`)
  - `q` (Keyword search)
  - `sort` (`newest` | `price-asc` | `price-desc` | `popular`)
  - `page`, `limit`

### 2.2 Get Product Details
- **Endpoint:** `GET /products/:id`
- **Access:** Public (if approved) / Private (Artisan Owner or Admin if pending)

### 2.3 Create Product
- **Endpoint:** `POST /products`
- **Access:** Private (`Artisan` or `Admin`)
- **Body:**
  ```json
  {
    "title": "Jaipur Hand-Painted Cobalt Blue Pottery Plate",
    "description": "Handmade wall plate...",
    "category": "Blue Pottery",
    "price": 1850,
    "region": "Jaipur, Rajasthan",
    "materials": ["Quartz Powder", "Cobalt Oxide"],
    "customisable": true,
    "images": [{ "url": "/images/crafts/photo-1651388318722-adde69b08475.avif" }]
  }
  ```
- **Response (201 Created):** Sets `moderationStatus: 'pending'`.

### 2.4 Update Product
- **Endpoint:** `PATCH /products/:id`
- **Access:** Private (`Artisan Owner` or `Admin`)

### 2.5 Delete Product
- **Endpoint:** `DELETE /products/:id`
- **Access:** Private (`Artisan Owner` or `Admin`)

---

## 3. Enquiry Endpoints

### 3.1 Submit Enquiry
- **Endpoint:** `POST /enquiries`
- **Access:** Private (`Customer` or any authenticated user)
- **Body:**
  ```json
  {
    "artisanId": "6724...",
    "productId": "6725...",
    "type": "product_enquiry", // or "custom_order"
    "message": "Can we order 6 plates with custom monogram?",
    "quantity": 6,
    "budget": 12000,
    "contactPreference": "whatsapp",
    "customerPhone": "+91 9988776655"
  }
  ```

### 3.2 Get My Enquiries (Customer View)
- **Endpoint:** `GET /enquiries/mine`
- **Access:** Private (`Customer`)

### 3.3 Get Received Enquiries (Artisan View)
- **Endpoint:** `GET /enquiries/received`
- **Access:** Private (`Artisan`)

### 3.4 Update Enquiry Status
- **Endpoint:** `PATCH /enquiries/:id/status`
- **Access:** Private (`Artisan Owner` or `Admin`)
- **Body:**
  ```json
  {
    "status": "quote_provided",
    "artisanNotes": "Quoted ₹12,000 for 6 plates. Lead time 14 days."
  }
  ```

---

## 4. Admin Governance Endpoints

### 4.1 Dashboard Analytics
- **Endpoint:** `GET /admin/dashboard`
- **Access:** Private (`Admin` only)

### 4.2 Pending Products Queue
- **Endpoint:** `GET /admin/products/pending`
- **Access:** Private (`Admin` only)

### 4.3 Moderate Product
- **Endpoint:** `PATCH /admin/products/:id/moderate`
- **Access:** Private (`Admin` only)
- **Body:**
  ```json
  {
    "status": "approved", // or "rejected"
    "feedback": "Approved for public marketplace display."
  }
  ```

### 4.4 Moderate Artisan Verification
- **Endpoint:** `PATCH /admin/artisans/:id/verify`
- **Access:** Private (`Admin` only)
- **Body:**
  ```json
  {
    "status": "approved"
  }
  ```

### 4.5 Manage Users
- **Endpoint:** `GET /admin/users`
- **Endpoint:** `PATCH /admin/users/:id/status`
- **Access:** Private (`Admin` only)
