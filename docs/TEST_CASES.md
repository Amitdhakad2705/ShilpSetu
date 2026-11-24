# ShilpSetu — QA Test Cases & Validation Matrix

## 1. Authentication & Security Test Suite

| Test ID | Test Scenario | Steps Executed | Expected Output | Status |
| :--- | :--- | :--- | :--- | :--- |
| **AUTH-01** | Valid Customer Registration | Submit valid name, unique email, phone, and password on `/register` | User document created in MongoDB; JWT issued; 201 response. | **PASS** |
| **AUTH-02** | Duplicate Email Prevention | Attempt to register with an already existing email address | 409 Conflict returned; clear error message displayed. | **PASS** |
| **AUTH-03** | Incorrect Password Handling | Enter registered email with an invalid password | 401 Unauthorized; generic error prevents user enumeration. | **PASS** |
| **AUTH-04** | Role Escalation Prevention | Public POST to `/api/v1/auth/register` with `role: 'admin'` | 403 Forbidden; backend rejects unauthorized admin role creation. | **PASS** |
| **AUTH-05** | Protected Route Guard | Access `/customer/dashboard` without Bearer JWT token | Client redirects to `/login`; server returns 401 Unauthorized. | **PASS** |

---

## 2. Role-Based Authorization & Ownership

| Test ID | Test Scenario | Steps Executed | Expected Output | Status |
| :--- | :--- | :--- | :--- | :--- |
| **RBAC-01** | Customer Cannot Create Product | Customer account sends `POST /api/v1/products` | 403 Forbidden: User role 'customer' is not authorized. | **PASS** |
| **RBAC-02** | Artisan Ownership Enforcement | Artisan B attempts to PATCH or DELETE product created by Artisan A | 403 Forbidden: You can only edit your own products. | **PASS** |
| **RBAC-03** | Admin Moderation Privilege | Admin modifies product status to 'approved' or 'rejected' | 200 OK: Admin moderation status successfully applied. | **PASS** |

---

## 3. Product Catalogue & Moderation Lifecycle

| Test ID | Test Scenario | Steps Executed | Expected Output | Status |
| :--- | :--- | :--- | :--- | :--- |
| **CAT-01** | Pending Craft Hidden Publicly | Artisan adds new product; visitor checks `/explore` | Pending product is NOT listed in the public catalogue. | **PASS** |
| **CAT-02** | Admin Approval Publishing | Admin approves pending product; visitor checks `/explore` | Product immediately appears in search and category views. | **PASS** |
| **CAT-03** | Dynamic Filtering | User filters by Category = 'Blue Pottery' & Price <= ₹2,500 | Only matching approved blue pottery items render. | **PASS** |

---

## 4. Enquiry & Direct Artisan Interaction

| Test ID | Test Scenario | Steps Executed | Expected Output | Status |
| :--- | :--- | :--- | :--- | :--- |
| **ENQ-01** | Submit Product Enquiry | Customer submits enquiry modal on product details page | Enquiry saved in MongoDB with status `new`; artisan notified. | **PASS** |
| **ENQ-02** | Customer Privacy Isolation | Customer A accesses `/enquiries/mine` | Customer A only sees their own submitted enquiries. | **PASS** |
| **ENQ-03** | Artisan Inbox Isolation | Artisan B accesses `/enquiries/received` | Artisan B only receives enquiries addressed to their workshop. | **PASS** |
| **ENQ-04** | Status Update & Quote | Artisan updates status to `quote_provided` with notes | Customer dashboard reflects the new status and notes. | **PASS** |

---

## 5. Responsive UI & Viewport Validation

| Viewport | Target Device | Verification Criteria | Status |
| :--- | :--- | :--- | :--- |
| **360px – 430px** | Mobile Devices (Android & iOS) | Fixed bottom nav visible with safe padding; 2-column touch product cards; no horizontal overflow. | **PASS** |
| **768px – 1023px** | Tablets & iPads | 3-column grid; balanced header; collapsible filters. | **PASS** |
| **1024px+** | Laptops & Desktops | Mobile bottom navigation completely hidden; sticky 280px filter sidebar active; full desktop navbar. | **PASS** |
