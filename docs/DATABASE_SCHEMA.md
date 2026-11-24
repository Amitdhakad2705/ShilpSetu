# ShilpSetu — Database Schema Documentation

## 1. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USER ||--o| ARTISAN_PROFILE : "has one (if artisan)"
    USER ||--o{ PRODUCT : "crafts (artisanId)"
    USER ||--o{ ENQUIRY : "submits (customerId)"
    USER ||--o{ ENQUIRY : "receives (artisanId)"
    USER ||--o| WISHLIST : "owns"
    PRODUCT ||--o{ ENQUIRY : "referenced in"
    CATEGORY ||--o{ PRODUCT : "categorizes"

    USER {
        ObjectId _id PK
        string name
        string email UK
        string phone
        string passwordHash
        string role "customer | artisan | admin"
        string accountStatus "active | suspended | pending"
        date lastLoginAt
        date createdAt
    }

    ARTISAN_PROFILE {
        ObjectId _id PK
        ObjectId userId FK
        string displayName
        string bio
        array craftTypes
        object location
        number experienceYears
        string whatsappNumber
        string verificationStatus "pending | approved | rejected"
        string rejectionReason
    }

    PRODUCT {
        ObjectId _id PK
        ObjectId artisanId FK
        string title
        string description
        string category
        number price
        array images
        array materials
        string region
        boolean customisable
        string availability "in_stock | made_to_order | out_of_stock"
        number leadTimeDays
        string moderationStatus "pending | approved | rejected"
        string moderationFeedback
        number viewsCount
    }

    ENQUIRY {
        ObjectId _id PK
        ObjectId customerId FK
        ObjectId artisanId FK
        ObjectId productId FK
        string type "product_enquiry | custom_order"
        string message
        number budget
        number quantity
        string contactPreference "whatsapp | phone | email"
        string customerPhone
        string status "new | in_discussion | quote_provided | accepted | completed"
        string artisanNotes
        array statusHistory
    }

    WISHLIST {
        ObjectId _id PK
        ObjectId customerId FK
        array productIds
        date updatedAt
    }

    CATEGORY {
        ObjectId _id PK
        string name UK
        string slug UK
        string description
        string image
        string originState
        boolean giTagProtected
        boolean isActive
    }
```

---

## 2. Key Indexes & Optimization Strategies

1. **Product Text Search Index:**
   `Product.index({ title: 'text', description: 'text', category: 'text', region: 'text' })`
   Enables lightning-fast regex and text search for craft titles and origins.

2. **Catalog Moderation Compound Index:**
   `Product.index({ moderationStatus: 1, category: 1, price: 1 })`
   Ensures that public catalogue queries (`moderationStatus = 'approved'`) execute via indexed scans rather than full collection scans.

3. **User Email Unique Index:**
   `User.index({ email: 1 }, { unique: true })`
   Enforces uniqueness at the database engine level, preventing race-condition duplicate account creation.

4. **Enquiry Routing Indexes:**
   `Enquiry.index({ customerId: 1, createdAt: -1 })`
   `Enquiry.index({ artisanId: 1, createdAt: -1 })`
   Optimizes dashboard query speeds when fetching customer enquiry histories and artisan inbox queues.
