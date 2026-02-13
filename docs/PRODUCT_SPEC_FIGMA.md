# Digital Mandi – Product Specification for Figma / Web & Mobile App

**Purpose:** Complete design & build spec for Figma designers and frontend developers.  
**Platforms:** Web (responsive) + Mobile (iOS/Android or React Native/Flutter).

---

## 1. Product Overview

**Digital Mandi** is a business management app for Mandi (wholesale market) shop owners (Artis) and buyers (Users). It handles:

- **Inventory & sales:** Goods movement (loan/cash), party ledger
- **Money flow:** IN (payments received), OUT (deposits, repayments, expenses)
- **Zamendar bills:** Truck bills with bazgars (loaders)
- **Marketplace:** Artis post products; Users browse and contact sellers

---

## 2. User Roles

| Role | Description | Key Actions |
|------|-------------|-------------|
| **ARTI** | Mandi shop owner / business | Full access: Parties, Products, Entries, Calculator, IN/OUT, Zamendar Bill, Ledger, Reports, **Create Mandi Posts** |
| **USER** | Buyer / visitor | Login, browse **Mandi Posts**, view seller contact (call/WhatsApp) |

---

## 3. Screens & Pages (Web + Mobile)

### 3.1 Authentication (Shared)

| Screen | Web | Mobile | Notes |
|--------|-----|--------|-------|
| Login | ✓ | ✓ | Phone, Password, Role (ARTI / USER) |
| Signup ARTI | ✓ | ✓ | Name, Phone, Password, NIC, Business Type, License, Shop Name, Address |
| Signup USER | ✓ | ✓ | Name, Phone, Password, NIC, DOB |
| Forgot Password | ✓ | ✓ | Phone → OTP → New Password |
| Change Password | ✓ | ✓ | Current + New password (after login) |

### 3.2 Arti Dashboard (ARTI only)

| Screen | Web | Mobile | Notes |
|--------|-----|--------|-------|
| Dashboard | ✓ | ✓ | Summary: Total IN, OUT, Balance, recent entries, party balances |
| Sidebar / Bottom Nav | ✓ | ✓ | Parties, Products, Calculator, Entries, IN/OUT, Zamendar Bill, Ledger, Reports, Mandi Post, Profile, Logout |

### 3.3 Parties (ARTI)

| Screen | Web | Mobile | Notes |
|--------|-----|--------|-------|
| Party List | ✓ | ✓ | Filter by type: Zamendar, Exporter, Shop, Bank. Search. Add button |
| Create/Edit Party | ✓ | ✓ | Form: Name, Phone, Type (dropdown), NIC, Address, Shop Name (if SHOP), Bank Name/Account (if BANK), Opening Balance, Notes. For BANK: linked party dropdown (Zamendar/Exporter/Shop) or simple user name |
| Party Detail | ✓ | ✓ | Info + Ledger entries + Balance |

### 3.4 Products (ARTI)

| Screen | Web | Mobile | Notes |
|--------|-----|--------|-------|
| Product List | ✓ | ✓ | Name, Unit. Add, Edit, Delete |
| Create/Edit Product | ✓ | ✓ | Name, Unit (bag, kg, crate) |

### 3.5 Calculator & Entry (ARTI)

| Screen | Web | Mobile | Notes |
|--------|-----|--------|-------|
| Calculator | ✓ | ✓ | Step 1: Select Product, To Party (Exporter/Zamendar/Shop), bags, weights per bag, rate per mun. **Preview** (Compute API). Step 2: Confirm & **Save** (Create Entry). Loan/Cash toggle |
| Entry List | ✓ | ✓ | List entries: Product, From, To, Qty, Amount, Date |
| Entry Detail | ✓ | ✓ | Full entry info + ledger link |

### 3.6 IN / OUT (ARTI)

| Screen | Web | Mobile | Notes |
|--------|-----|--------|-------|
| IN/OUT Summary | ✓ | ✓ | Total IN, Total OUT, Balance |
| IN List | ✓ | ✓ | Filter by party. Add IN: Party Payment / Other (Cash) |
| OUT List | ✓ | ✓ | Filter. Add OUT: Bank Deposit, Party Repay, Expense |
| Add IN Form | ✓ | ✓ | Amount, Source (Party Payment / Other), Party (if payment), Note |
| Add OUT Form | ✓ | ✓ | Amount, Type (Bank Deposit / Party Repay / Expense), Bank/Party, Title/Note |

### 3.7 Zamendar Bill (ARTI)

| Screen | Web | Mobile | Notes |
|--------|-----|--------|-------|
| Zamendar Bill List | ✓ | ✓ | Filter by Zamendar. Add button |
| Create/Edit Zamendar Bill | ✓ | ✓ | Zamendar, Total Bori, Kiraya (truck rent), Mazdori (labour), Bazgars table (Name, Bori Count, Commission) |

### 3.8 Ledger (ARTI)

| Screen | Web | Mobile | Notes |
|--------|-----|--------|-------|
| Ledger by Party | ✓ | ✓ | Select party → list ledger entries (debit/credit/balance) |
| Manual Ledger Entry | ✓ | ✓ | Party, Debit, Credit, Note (for adjustments) |

### 3.9 Zamendar Advance (Public)

| Screen | Web | Mobile | Notes |
|--------|-----|--------|-------|
| **Zamendar Advance List** | ✓ | ✓ | **Public** – zamendars with total advance taken. Filter/search |
| **Zamendar Detail** | ✓ | ✓ | **Public** – breakdown: kis shop se kitna advance liya (Shop A: 60L, Shop B: 10L) |
| **Add Advance** (ARTI) | ✓ | ✓ | OUT → PARTY_REPAY – zamendar ko advance dena. Auto: fromParty = Arti shop |

### 3.10 Reports (ARTI)

| Screen | Web | Mobile | Notes |
|--------|-----|--------|-------|
| Party Balances | ✓ | ✓ | Filter by type (Zamendar/Exporter/Shop/Bank), list parties with balance |

### 3.11 Mandi Post (ARTI + USER)

| Screen | Web | Mobile | Notes |
|--------|-----|--------|-------|
| **Marketplace / Browse Posts** | ✓ | ✓ | **Public or after login.** List posts: Product, Price/mun, Seller name, Expiry. Filter by product. **Contact button** (call/WhatsApp) |
| Post Detail | ✓ | ✓ | Full post + Seller (name, phone, shop, address) + Contact |
| **My Posts** (ARTI) | ✓ | ✓ | List own posts. Add, Edit, Delete |
| **Create/Edit Post** (ARTI) | ✓ | ✓ | Product, Title, Price per mun, Quantity, Unit, Description, Expiry Date, Contact Phone (optional) |

### 3.12 Profile (Shared)

| Screen | Web | Mobile | Notes |
|--------|-----|--------|-------|
| Profile View/Edit | ✓ | ✓ | Name, Phone, Shop Name (ARTI), Address, etc. |
| Change Password | ✓ | ✓ | After login |

---

## 4. Key User Flows

### Flow 1: Arti – Sell goods on loan

1. Login (ARTI)  
2. Go to Calculator  
3. Select Product, To Party (Exporter/Zamendar), bags, weights, rate per mun  
4. Preview (Compute)  
5. Save (Create Entry – loan) → Entry + Ledger + IN record created  

### Flow 2: Arti – Receive payment

1. IN/OUT → Add IN  
2. Type: Party Payment, Party: Exporter, Amount, Note  
3. Save  

### Flow 3: Arti – Post product for sale (Marketplace)

1. Mandi Post → Create  
2. Product, Price/mun, Quantity, Expiry, Description  
3. Save  
4. Others see in Marketplace and contact  

### Flow 4: User – Browse & contact seller

1. Login (USER) or browse (if public)  
2. Mandi Post list → filter by product  
3. Open post → see seller name, phone, shop  
4. Click Contact → Call / WhatsApp  

---

## 5. UI Components (Figma)

### 5.1 Common

- **Button:** Primary, Secondary, Ghost, Danger  
- **Input:** Text, Number, Password, Phone  
- **Select / Dropdown:** Single select  
- **Date picker:** For expiry  
- **Table:** For lists (Party, Entry, Ledger, Zamendar Bill bazgars)  
- **Card:** For Mandi Post list, Dashboard summary  
- **Modal / Bottom Sheet:** For forms  
- **Toast / Snackbar:** Success, Error messages  
- **Navigation:** Sidebar (web), Bottom Tab (mobile)  

### 5.2 Forms

- Party form (with type-based conditional fields)  
- Product form  
- Calculator form (weights array, preview block)  
- IN/OUT form  
- Zamendar Bill form (bazgars add/remove rows)  
- Mandi Post form  

### 5.3 Data display

- Party list with type badge  
- Entry list with product, parties, amount  
- Ledger list (debit/credit/balance)  
- Mandi Post card (product, price, seller, contact CTA)  

---

## 6. API Base URL & Auth

- **Base URL:** `http://localhost:3001/api/v1` (or production URL)  
- **Auth:** `Authorization: Bearer <accessToken>`  
- **Login:** Returns `accessToken`, `refreshToken`. Store and send in header for protected APIs.  

---

## 7. API Endpoints Summary

| Module | Endpoints |
|--------|-----------|
| Auth | `/auth/signup/arti`, `/auth/signup/user`, `/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/me`, `/auth/profile`, `/auth/change-password`, `/auth/reset-password`, `/auth/verify-otp` |
| Party | `POST/GET /party`, `GET /party/for-bank-link`, `GET/PATCH/DELETE /party/:id` |
| Product | `POST/GET /product`, `GET/PATCH/DELETE /product/:id` |
| Entry | `POST/GET /entry`, `GET/PATCH/DELETE /entry/:id` (POST needs auth; from = Arti shop auto) |
| Calculator | `POST /calculator/compute`, `GET /calculator/parties`, `POST /calculator/create-entry` (create needs auth) |
| IN/OUT | `GET /in-out/summary`, `POST/GET/PATCH/DELETE /in-out/in`, `POST/GET/PATCH/DELETE /in-out/out` |
| Zamendar Bill | `POST/GET /zamendar-bill`, `GET/PATCH/DELETE /zamendar-bill/:id` |
| Zamendar Advance (public) | `GET /zamendar-advance`, `GET /zamendar-advance/search?q=`, `GET /zamendar-advance/:id` |
| Ledger | `POST /ledger/manual`, `GET /ledger?partyId=`, `GET/DELETE /ledger/:id` |
| Report | `GET /report/party-balances?type=` |
| Mandi Post | `POST/GET /mandi-post`, `GET /mandi-post/my`, `GET/PATCH/DELETE /mandi-post/:id` |

---

## 8. Responsive Breakpoints (Web)

- Mobile: &lt; 768px  
- Tablet: 768px – 1024px  
- Desktop: &gt; 1024px  

---

## 9. Mobile-Specific Notes

- Bottom navigation for main sections (Parties, Calculator, IN/OUT, Mandi Post, Profile)  
- Swipe actions on lists (edit/delete)  
- Pull-to-refresh on lists  
- Native share / call / WhatsApp for Mandi Post contact  
- Date picker: native or modal  

---

## 10. Color & Typography Suggestions

- **Primary:** Green/teal (mandi/agriculture feel)  
- **Secondary:** Neutral gray  
- **Success:** Green  
- **Error:** Red  
- **Font:** Clean sans-serif (e.g. Inter, Poppins)  
- **RTL:** Optional for Urdu; default LTR  

---

## 11. Data Models (Reference)

- **Arti:** name, phone, shopName, shopAddress, businessType  
- **User:** name, phone  
- **Party:** name, phone, type (ZAMENDAR/EXPORTER/SHOP/BANK), openingBalance, currentBalance, linkedPartyId (for BANK)  
- **Product:** name, unit  
- **Entry:** productId, fromPartyId, toPartyId, quantity, rate, totalAmount, isLoan  
- **MandiPost:** productId, title, pricePerMun, quantity, unit, description, expiryDate, contactPhone, arti (seller info)  
- **ZamendarBill:** zamendarId, totalBori, kiraya, mazdori, bazgars[]  

---

---

## 12. Wireframe / Screen Layout (Figma)

### Auth Screens

- **Login:** Phone input, Password input, Role selector (ARTI/USER), Login button, Signup links (Arti / User), Forgot password link
- **Signup ARTI:** Name, Phone, Password, NIC, Business Type dropdown, License, Shop Name, Address, Submit
- **Signup USER:** Name, Phone, Password, NIC, DOB, Submit

### Dashboard (ARTI)

- Header: Logo, User name, Logout
- Cards: Total IN, Total OUT, Balance
- List: Recent entries (5–10)
- Quick links: Add Entry, Add IN, Add OUT, Add Party

### Mandi Post (Marketplace)

- **List view:** Card per post – Product image/icon, Product name, Price per mun, Seller name, Expiry badge, Contact button (Call/WhatsApp)
- **Detail view:** Title, Product, Price, Quantity, Description, Seller (name, phone, shop, address), Contact CTA
- **Create form (Arti):** Product dropdown, Title, Price per mun, Quantity, Unit, Description, Expiry date picker, Contact phone (optional)

### Calculator

- Product dropdown
- To Party dropdown (Exporter/Zamendar/Shop)
- Bags count
- Weights list (add/remove per bag)
- Rate per mun
- Loan/Cash toggle
- Preview block: Total weight, Total amount, Bags
- Save button

---

**Full API details:** See `API_GUIDE.md` in project root.
