# ShilpSetu (शिल्पसेतु) — Digital Marketplace for Traditional Indian Artisans

> **Tagline:** *"Connecting Hands of Tradition to Hearts of the World."*

[![MERN Stack](https://img.shields.io/badge/Stack-MERN-8C3B24.svg)](https://reactjs.org/)
[![Node Version](https://img.shields.io/badge/Node-v24.16.0-green.svg)](https://nodejs.org/)
[![Academic Session](https://img.shields.io/badge/Session-2026--27-gold.svg)](https://rgpv.ac.in/)
[![Project Degree](https://img.shields.io/badge/B.Tech-CSE%20Major%20Project-blue.svg)](https://trubainstitute.ac.in/)

---

## 1. Academic Credentials & Attribution

- **Project Title:** ShilpSetu (शिल्पसेतु)
- **Academic Degree:** Bachelor of Technology (B.Tech)
- **Discipline:** Computer Science and Engineering (CSE)
- **College:** Truba Institute of Engineering and Information Technology, Bhopal
- **Affiliating University:** Rajiv Gandhi Proudyogiki Vishwavidyalaya (RGPV), Bhopal (M.P.)
- **Academic Session:** 2026–2027

---

## 2. Project Highlights

- **Genuine Full-Stack MERN Architecture:** Developed with React 18, Vite, Node.js 24, Express, and MongoDB Mongoose ODM.
- **Dual Responsive Layout Strategy:** 
  - **Mobile:** App-like experience with safe-area fixed bottom navigation, bottom-sheet filter drawers, and 2-column touch cards.
  - **Desktop:** Editorial premium e-commerce marketplace with sticky sidebar filters, search header, and full category exploration.
- **Role-Based Access Control (RBAC):** Three distinct personas (Customer, Verified Artisan, Administrator) with server-side authorization middleware.
- **Enquiry-Driven Cultural Commerce:** Eliminates exploitative middlemen by enabling direct structured enquiries and 1-click WhatsApp dialogue between patrons and master craftsmen.
- **Admin Moderation & Quality Assurance:** Quality gate workflow where all artisan submissions require approval before appearing on the public catalogue.
- **Rich Seed Data & Indian Heritage Imagery:** 18 authentic craft images across Jaipur Blue Pottery, Mithila Madhubani Painting, Saharanpur Woodcraft, Banarasi Handlooms, and Dhokra Brass Art.

---

## 3. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, JavaScript (ESM), React Router DOM v6, Lucide-React, Pure CSS3 |
| **Backend** | Node.js 24 LTS, Express.js 4, Mongoose ODM |
| **Database** | MongoDB / MongoDB Atlas |
| **Security** | JWT (JSON Web Tokens), bcryptjs, Helmet, Express-Rate-Limit, CORS |
| **Storage** | Multer local storage with optional Cloudinary cloud fallback |

---

## 4. Folder Structure

```
SS/ (shilpsetu workspace root)
├── client/
│   ├── public/
│   │   ├── images/crafts/    (18 Authentic Indian craft images)
│   │   └── logo.svg          (Traditional Terracotta & Gold Artisan Emblem)
│   ├── src/
│   │   ├── components/       (Navbar, MobileBottomNav, ProductCard, etc.)
│   │   ├── layouts/          (PublicLayout, ArtisanLayout, AdminLayout)
│   │   ├── pages/            (Home, Explore, ProductDetails, Wishlist, CustomOrder, etc.)
│   │   ├── context/          (AuthContext, WishlistContext, ToastContext)
│   │   ├── services/         (api.js centralized REST client)
│   │   └── styles/           (variables.css, global.css, responsive.css)
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── src/
│   │   ├── config/           (db.js, cloudinary.js)
│   │   ├── models/           (User, ArtisanProfile, Product, Enquiry, Wishlist, Category)
│   │   ├── controllers/      (auth, product, artisan, enquiry, admin)
│   │   ├── middleware/       (auth, upload, errorHandler)
│   │   ├── routes/           (auth, product, artisan, enquiry, admin, upload)
│   │   ├── app.js            (Express app configuration)
│   │   └── server.js         (HTTP server entry point)
│   ├── scripts/
│   │   ├── seedAdmin.js      (Administrator seed script)
│   │   └── seedSampleData.js (Indian craft sample database seed script)
│   ├── test/                 (Backend verification suite)
│   └── package.json
│
├── docs/
│   ├── PROJECT_OVERVIEW.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE_SCHEMA.md
│   ├── API_DOCUMENTATION.md
│   ├── WORKFLOW_EXPLANATION.md
│   ├── TEST_CASES.md
│   └── VIVA_QUESTIONS.md     (30 Comprehensive Viva Q&A)
│
├── package.json              (Root workspace script orchestrator)
├── .gitignore
└── README.md
```

---

## 5. Quick Start & Execution Guide (Windows PowerShell)

### Step 1: Install Dependencies
Run from the root directory:
```powershell
# Install server dependencies
npm install --prefix server

# Install client dependencies
npm install --prefix client
```

### Step 2: Database Setup & Seeding (Optional for Local MongoDB)
```powershell
# Seed administrator account
npm run seed:admin

# Seed sample Indian artisans, crafts, and categories
npm run seed:sample
```

### Step 3: Run Backend & Frontend Concurrently
```powershell
# Start Express API server (Port 5000)
npm run dev:server

# Start Vite React client (Port 5173) in a second terminal
npm run dev:client
```
Visit: **`http://localhost:5173`** in your browser.

---

## 6. One-Click Demo Credentials (For Examiners & Evaluators)

On the Login Page (`/login`), click the one-click demo auto-fill buttons:

| Persona | Demo Email | Password | Role & Dashboard |
| :--- | :--- | :--- | :--- |
| **Customer** | `ananya.verma@gmail.com` | `Artisan@12345` | Customer Portal (`/customer/dashboard`) |
| **Artisan** | `ramprasad.artisan@shilpsetu.in` | `Artisan@12345` | Artisan Workshop Studio (`/artisan/dashboard`) |
| **Administrator** | `admin@shilpsetu.in` | `AdminSecure@ShilpSetu2026` | Admin Governance Console (`/admin/dashboard`) |

---

## 7. Hinglish Project Explanation (Viva & Presentation Prep)

> **Examiner ko explain karne ke liye simple & clear Hinglish guide:**

### Project ka Idea kya hai?
*"Sir/Ma'am, ShilpSetu ek full-stack MERN platform hai jiska maksad Indian traditional artisans (jaise Jaipur ki Blue Pottery, Bihar ki Madhubani Painting, aur Saharanpur ke Woodcarvers) ko direct buyers se jodna hai. Aaj kal middlemen (bicholiye) artisan se bohot saste me samaan lete hain aur city showrooms me 400-500% profit pe bechte hain, jabki karigar ko uska haq nahi milta. ShilpSetu me humne ek **enquiry-based marketplace** banaya hai jahan koi middleman nahi hota aur buyer seedhe artisan se baat karke custom orders de sakta hai."*

### Architecture kaise kaam karta hai?
*"Hamara project 3-tier decoupling architecture follow karta hai:
1. **Frontend (React.js + Vite):** Isme mobile aur desktop ke liye alag se responsive UX banaya gaya hai. Mobile pe safe-area bottom navigation hai aur touch-friendly 2-column cards hain, jabki desktop pe full navigation aur sticky 280px filter sidebar hai.
2. **Backend (Node.js + Express.js):** Versioned RESTful APIs (`/api/v1`) banayi gayi hain. JWT (JSON Web Tokens) se authentication hota hai aur bcryptjs se password hash hota hai.
3. **Database (MongoDB):** Handcrafted items ke complex attributes (materials, custom dimensions, status history) ko store karne ke liye Mongoose schemas ka use kiya gaya hai."*

### 17-Step Core Workflow:
1. Customer website kholta hai aur approved crafts browse karta hai.
2. Filter ya search karke craft details page pe jaata hai.
3. Customer login karta hai aur direct enquiry bhejta hai ya WhatsApp pe baat karta hai.
4. Artisan apne portal me login karta hai aur naya craft add karta hai.
5. Naya craft seedhe database me save hota hai with status `pending`.
6. Public user ko pending craft nahi dikhta (quality security).
7. Admin apne private console me login karta hai aur craft ko inspect karke `Approve` karta hai.
8. Approve hote hi wo craft instant public catalogue pe live ho jata hai!
9. Artisan customer ki enquiry pe quote aur timeline update kar sakta hai.

---

## 8. Verification & Test Suite

The project includes built-in automated test suites verifying security integrity:
```powershell
npm test --prefix server
```
- Health Check operational verification.
- JWT token signing and payload verification.
- Bcrypt 10-round salted password hashing validation.
- Client production bundle build test (`npm run build --prefix client`).
