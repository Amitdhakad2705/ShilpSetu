# ShilpSetu — Project Overview & Academic Documentation

## 1. Project Identification

- **Project Title:** ShilpSetu (शिल्पसेतु)
- **Tagline:** *"Connecting Hands of Tradition to Hearts of the World."*
- **Domain:** Cultural E-Commerce, Handicrafts Preservation, Digital Marketplace.
- **Academic Degree:** Bachelor of Technology (B.Tech).
- **Branch:** Computer Science and Engineering (CSE).
- **Institution:** Truba Institute of Engineering and Information Technology, Bhopal.
- **University:** Rajiv Gandhi Proudyogiki Vishwavidyalaya (RGPV), Bhopal, Madhya Pradesh.
- **Academic Session:** 2026–2027.

---

## 2. Abstract & Core Objective

India possesses thousands of years of living artisanal heritage, ranging from GI-tagged Jaipur Blue Pottery to Mithila Madhubani folk painting and Saharanpur woodcraft. Despite this cultural richness, rural master craftsmen face structural challenges:
1. Exploitative multi-tier brokerages and retail middlemen.
2. Inability to communicate directly with buyers for custom dimensional requirements.
3. Rigid e-commerce platforms that force handmade crafts into impersonal mass-production retail templates.

**ShilpSetu** is engineered as an **enquiry-based digital marketplace** connecting certified traditional Indian artisans directly with global patrons. The platform eliminates intermediaries, allowing patrons to browse approved handicrafts, submit custom commission requests, communicate via WhatsApp, and track enquiry progress directly with the master craftsman.

---

## 3. Technology Stack Summary

| Layer | Technologies Selected | Justification |
| :--- | :--- | :--- |
| **Frontend Framework** | React.js (v18), Vite, React Router DOM (v6) | Ultra-fast single-page application (SPA) rendering, component reusability, and client-side routing. |
| **Styling & Design System** | Pure CSS3 (Custom Variables, Flexbox, CSS Grid) | Zero heavy UI library bloat; fine-grained responsive control for mobile safe areas and desktop editorial aesthetics. |
| **Icons & Visuals** | Lucide-React, Curated AVIF Heritage Archive | Lightweight SVG icons and authentic Indian craft imagery. |
| **Backend Runtime** | Node.js (v24 LTS), Express.js (v4) | Event-driven, asynchronous I/O optimized for scalable RESTful APIs. |
| **Database & ODM** | MongoDB, Mongoose ODM | Flexible JSON document schema ideal for polymorphic handcrafted goods, materials arrays, and status timelines. |
| **Authentication & Security** | JWT (JSON Web Tokens), bcryptjs, Helmet, Rate Limiter | Stateless token authentication, 10-round salt password hashing, and brute-force IP rate limiting. |
| **Asset Storage** | Multer local storage with Cloudinary cloud fallback | Zero external dependency failure during offline college viva demonstrations. |

---

## 4. Key Target User Roles

1. **Public Visitor / Customer:**
   - Browse curated, admin-approved handicrafts.
   - Search, filter by price, region, category, and customizability.
   - Maintain a persistent wishlist.
   - Submit structured product enquiries and custom orders.
   - Contact artisans directly on WhatsApp.

2. **Artisan (Craftsman):**
   - Register a dedicated workshop profile.
   - Manage craft listings (Add, Edit, Delete).
   - Upload high-resolution craft process imagery.
   - Monitor admin moderation status (`pending`, `approved`, `rejected`).
   - Receive, quote, and advance customer enquiries.

3. **Administrator:**
   - Secure private dashboard.
   - Moderate submitted crafts (Approve or Reject with feedback).
   - Verify artisan workshop registrations.
   - Govern registered users (Activate or Suspend accounts).
   - Audit platform-wide enquiry traffic.
