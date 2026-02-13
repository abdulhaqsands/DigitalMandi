# Digital Mandi – API Guide

**Base URL:** `http://localhost:3001/api/v1`  
(Replace with your port if different. Use `{{base_url}}` in Postman.)

---

## Sequence (recommended order)

1. **Auth** – Signup / Login (ARTI or USER) → get `accessToken`, `refreshToken`
2. **Party** – Create Zamendar, Exporter, Mandi Shop, Bank (dropdowns ke liye)
3. **Product** – Create products (Alu, Piyaz, etc.)
4. **Entry / Calculator** – Maal movement (loan/cash) → auto IN record
5. **IN / OUT** – Manual IN (party payment, cash), OUT (bank, repay, expense)
6. **Zamendar Bill** – Truck bill (zamendar + bazgars: bori, commission, kiraya, mazdori)
7. **Report** – Party balances, summary

**Flow short:** Auth → Party (Zamendar/Exporter/Shop/Bank) → Product → Calculator/Entry (maal) → IN/OUT (paisa) → Zamendar Bill → Report.

---

# 1. AUTH

## 1.1 Signup ARTI (Mandi shop / business)

**POST** `{{base_url}}/auth/signup/arti`

**Headers:** `Content-Type: application/json`

**Body:**
```json
{
  "name": "Abdul Shop",
  "phone": "03001234567",
  "password": "password123",
  "nic": "12345-1234567-1",
  "businessType": "MIXED",
  "licenseNumber": "LIC123",
  "shopName": "Mandi Shop",
  "shopAddress": "Address here"
}
```

---

## 1.2 Signup USER (simple user)

**POST** `{{base_url}}/auth/signup/user`

**Body:**
```json
{
  "name": "User One",
  "phone": "03009876543",
  "password": "password123",
  "nic": "98765-1234567-1",
  "dob": "1990-01-15"
}
```

---

## 1.3 Login

**POST** `{{base_url}}/auth/login`

**Body:**
```json
{
  "phone": "03001234567",
  "password": "password123",
  "role": "ARTI"
}
```
`role`: `"ARTI"` | `"USER"`

**Response:** `accessToken`, `refreshToken`, `expiresIn`, `user`

---

## 1.4 Refresh token

**POST** `{{base_url}}/auth/refresh`

**Body:**
```json
{
  "refreshToken": "YOUR_REFRESH_TOKEN"
}
```

---

## 1.5 Logout

**POST** `{{base_url}}/auth/logout`  
**Headers:** `Authorization: Bearer {{accessToken}}`

**Body:** (empty or `{}`)

---

## 1.6 Me (current profile)

**GET** `{{base_url}}/auth/me`  
**Headers:** `Authorization: Bearer {{accessToken}}`

---

## 1.7 Change password

**PATCH** `{{base_url}}/auth/change-password`  
**Headers:** `Authorization: Bearer {{accessToken}}`

**Body:**
```json
{
  "currentPassword": "password123",
  "newPassword": "newpassword123"
}
```

---

## 1.8 Reset password (request OTP)

**POST** `{{base_url}}/auth/reset-password`

**Body:**
```json
{
  "phone": "03001234567",
  "role": "ARTI"
}
```

---

## 1.9 Verify OTP & set new password

**POST** `{{base_url}}/auth/verify-otp`

**Body:**
```json
{
  "phone": "03001234567",
  "otp": "123456",
  "newPassword": "newpassword123"
}
```

---

## 1.10 Edit profile

**PATCH** `{{base_url}}/auth/profile`  
**Headers:** `Authorization: Bearer {{accessToken}}`

**Body (example – send only fields to update):**
```json
{
  "name": "Updated Name",
  "shopName": "New Shop Name"
}
```

---

# 2. PARTY (Zamendar, Exporter, Mandi Shop, Bank)

## 2.1 Create party

**POST** `{{base_url}}/party`

**Body (Zamendar):**
```json
{
  "name": "Ahmed Zamendar",
  "phone": "03211234567",
  "type": "ZAMENDAR",
  "nic": "11111-1111111-1",
  "address": "Village address",
  "openingBalance": 0,
  "notes": "Advance de sakte he"
}
```

**Body (Exporter):**
```json
{
  "name": "Ali Exporter",
  "phone": "03331234567",
  "type": "EXPORTER",
  "openingBalance": 0
}
```

**Body (Mandi Shop):**
```json
{
  "name": "Abdul Shop",
  "phone": "03001234567",
  "type": "SHOP",
  "shopName": "Mandi Shop",
  "address": "Mandi address",
  "openingBalance": 0
}
```

**Body (Bank) – dropdown se select ya simple user naam:**
```json
{
  "name": "HBL Account",
  "type": "BANK",
  "bankName": "HBL",
  "accountNo": "1234567890",
  "linkedPartyId": 2,
  "openingBalance": 0
}
```
- `linkedPartyId` (optional): Ye bank kis party ka – Zamendar/Exporter/Mandi Shop ka ID. Dropdown se select karo.
- `linkedPartyId` na do to `name` simple user ka naam hoga (ex: "Abdulhaq ka personal account").
- Dropdown options: `GET /party/for-bank-link` se lao.

`type`: `"ZAMENDAR"` | `"EXPORTER"` | `"SHOP"` | `"BANK"`

---

## 2.2 Bank create ke liye dropdown (Zamendar / Exporter / Mandi Shop)

**GET** `{{base_url}}/party/for-bank-link`

**Response:** `{ zamendars: [...], exporters: [...], shops: [...] }` – har item me `id`, `name`, `type`, `phone`.

---

## 2.3 List parties

**GET** `{{base_url}}/party?type=EXPORTER&page=1&limit=20`

`type` optional: `ZAMENDAR` | `EXPORTER` | `SHOP` | `BANK`

---

## 2.4 Get party by ID

**GET** `{{base_url}}/party/1`

Bank pe `linkedParty` bhi aayega (kiska bank hai).

---

## 2.5 Update party

**PATCH** `{{base_url}}/party/1`

**Body (partial):**
```json
{
  "name": "Updated Name",
  "phone": "03219999999"
}
```

Bank pe `linkedPartyId` bhi update kar sakte ho.

---

## 2.6 Delete party

**DELETE** `{{base_url}}/party/1`

---

# 3. PRODUCT

## 3.1 Create product

**POST** `{{base_url}}/product`

**Body:**
```json
{
  "name": "Alu",
  "unit": "bag"
}
```

---

## 3.2 List products

**GET** `{{base_url}}/product`

---

## 3.3 Get product by ID

**GET** `{{base_url}}/product/1`

---

## 3.4 Update product

**PATCH** `{{base_url}}/product/1`

**Body:**
```json
{
  "name": "Piyaz",
  "unit": "kg"
}
```

---

## 3.5 Delete product

**DELETE** `{{base_url}}/product/1`

---

# 4. ENTRY (Maal movement – manual)

## 4.1 Create entry

**POST** `{{base_url}}/entry`

**Headers:** `Authorization: Bearer {{accessToken}}` (required – sirf Arti create kar sakta)

**Body:**
```json
{
  "productId": 1,
  "toPartyId": 2,
  "quantity": 500,
  "rate": 40,
  "isLoan": true,
  "transportCost": 500,
  "commission": 200
}
```
- `fromPartyId` **nahi chahiye** – logged-in Arti ka shop hamesha from (auto)
- `toPartyId`: maal lene wala (Exporter/Zamendar/Shop)
- `isLoan: true` → ledger + auto **IN** record.

---

## 4.2 List entries

**GET** `{{base_url}}/entry?page=1&limit=20`

---

## 4.3 Get entry by ID

**GET** `{{base_url}}/entry/1`

---

## 4.4 Update entry

**PATCH** `{{base_url}}/entry/1`

**Body (partial):**
```json
{
  "quantity": 600,
  "rate": 42,
  "transportCost": 600
}
```

---

## 4.5 Delete entry

**DELETE** `{{base_url}}/entry/1`

---

# 5. CALCULATOR (Bori + weight + rate per mun → entry)

## 5.1 Compute only (no save – sirf preview)

**POST** `{{base_url}}/calculator/compute`

**Body:** (same as create – create ko ye response pass karo to save)
```json
{
  "toPartyId": 2,
  "productId": 1,
  "bags": 6,
  "weights": [100, 101, 104, 105, 89, 90],
  "ratePerMun": 600,
  "isLoan": true
}
```
**Response:** `toPartyId`, `productId`, `bags`, `weights`, `ratePerMun`, `isLoan`, `totalWeight`, `totalAmount`
- **Koi save nahi** – DB me kuch nahi jata. Ye response create-entry ko pass karo to save hoga.

---

## 5.2 Get parties for dropdown

**GET** `{{base_url}}/calculator/parties`

**Response:** `zamendar`, `exporter`, `shop`, `all` arrays.

---

## 5.3 Create entry from calculator (save – Entry + Ledger)

**POST** `{{base_url}}/calculator/create-entry`  
**Headers:** `Authorization: Bearer {{accessToken}}` (required)

**Body:** (compute ke response ko yahan pass karo – from = token se auto)
```json
{
  "toPartyId": 2,
  "productId": 1,
  "bags": 6,
  "weights": [100, 101, 104, 105, 89, 90],
  "ratePerMun": 600,
  "isLoan": true,
  "note": "Optional"
}
```
- **Save hota hai** → Entry create + **Ledger** me dono parties ka hisab:
  - **Exporter / toParty** – credit (unhone maal liya, udhaar)
  - **Arti shop / fromParty** – debit (unhone maal diya)
- `isLoan: true` → Ledger + auto **IN** record bhi banegi.

---

# 6. IN / OUT (Paisa aana / jana)

## 6.1 Summary (totalIn, totalOut, balance)

**GET** `{{base_url}}/in-out/summary`

**Response:** `{ totalIn, totalOut, balance }`

---

## 6.2 IN – Create (manual)

**POST** `{{base_url}}/in-out/in`

**Body (party ne paise diye – exporter/shop/zamendar):**
```json
{
  "amount": 50000,
  "sourceType": "PARTY_PAYMENT",
  "partyId": 2,
  "nameOrNote": "Kal wale maal ka",
  "note": "Optional"
}
```
- `sourceType`: `"ENTRY"` (auto from entry) | `"PARTY_PAYMENT"` | `"OTHER"`  
- `partyId`: dropdown se (exporter/mandi shop/zamendar).  
- Party payment pe party ka ledger update (unka udhaar minus).

**Body (other / name / cash):**
```json
{
  "amount": 10000,
  "sourceType": "OTHER",
  "nameOrNote": "Cash received",
  "note": "Optional"
}
```

**Body (bank se aaya):**
```json
{
  "amount": 20000,
  "sourceType": "OTHER",
  "bankPartyId": 5,
  "nameOrNote": "Bank transfer"
}
```

---

## 6.3 IN – List

**GET** `{{base_url}}/in-out/in?page=1&limit=20&partyId=2`

---

## 6.4 IN – Get by ID

**GET** `{{base_url}}/in-out/in/1`

---

## 6.5 IN – Update

**PATCH** `{{base_url}}/in-out/in/1`

**Body (partial):**
```json
{
  "amount": 55000,
  "note": "Updated note"
}
```

---

## 6.6 IN – Delete

**DELETE** `{{base_url}}/in-out/in/1`

---

## 6.7 OUT – Create

**Body (bank me deposit):**
```json
{
  "amount": 100000,
  "type": "BANK_DEPOSIT",
  "bankPartyId": 5,
  "note": "Deposit"
}
```

**Body (party ko repay – zamendar advance / udhaar wapas):**
```json
{
  "amount": 50000,
  "type": "PARTY_REPAY",
  "partyId": 1,
  "nameOrNote": "Advance to zamendar",
  "note": "Optional"
}
```
- Zamendar ko advance = OUT with `PARTY_REPAY` → unke sheet me minus (humne diya).

**Body (expense – rent, mazdori, etc.):**
```json
{
  "amount": 5000,
  "type": "EXPENSE",
  "title": "rent",
  "nameOrNote": "Shop rent",
  "note": "Monthly"
}
```
`type`: `"BANK_DEPOSIT"` | `"PARTY_REPAY"` | `"EXPENSE"`

---

## 6.8 OUT – List

**GET** `{{base_url}}/in-out/out?page=1&limit=20&partyId=1`

---

## 6.9 OUT – Get by ID

**GET** `{{base_url}}/in-out/out/1`

---

## 6.10 OUT – Update

**PATCH** `{{base_url}}/in-out/out/1`

**Body (partial):**
```json
{
  "amount": 55000,
  "title": "rent"
}
```

---

## 6.11 OUT – Delete

**DELETE** `{{base_url}}/in-out/out/1`

---

# 7. ZAMENDAR BILL (Truck: zamendar + bazgars)

- Ek truck = 1 bill.  
- Main **zamendar** (party).  
- **Bazgars** (1 ya zyada): name, bori count, commission.  
- **Kiraya** (truck rent), **mazdori** (labour).  
- **Total commission** = sum of all bazgar commissions (auto).

## 7.1 Create zamendar bill

**POST** `{{base_url}}/zamendar-bill`

**Body:**
```json
{
  "zamendarId": 1,
  "totalBori": 300,
  "kiraya": 15000,
  "mazdori": 5000,
  "note": "Truck 123",
  "bazgars": [
    { "bazgarName": "Aman", "boriCount": 80, "commissionPerBori": 10, "commissionTotal": 800 },
    { "bazgarName": "Imam", "boriCount": 20, "commissionTotal": 200 },
    { "bazgarName": "Sameer", "boriCount": 60, "commissionPerBori": 5, "commissionTotal": 300 }
  ]
}
```
- `commissionTotal` har bazgar ka total (optional: `commissionPerBori` bhi de sakte ho).  
- Backend `totalCommission` = sum(bazgar.commissionTotal) khud set karega.

---

## 7.2 List zamendar bills

**GET** `{{base_url}}/zamendar-bill?page=1&limit=20&zamendarId=1`

`zamendarId` optional – filter by zamendar.

---

## 7.3 Get zamendar bill by ID

**GET** `{{base_url}}/zamendar-bill/1`

---

## 7.4 Update zamendar bill

**PATCH** `{{base_url}}/zamendar-bill/1`

**Body (partial – bazgars bheje to purani replace ho jayengi):**
```json
{
  "totalBori": 320,
  "kiraya": 16000,
  "mazdori": 5500,
  "bazgars": [
    { "bazgarName": "Aman", "boriCount": 85, "commissionTotal": 850 },
    { "bazgarName": "Imam", "boriCount": 25, "commissionTotal": 250 }
  ]
}
```

---

## 7.5 Delete zamendar bill

**DELETE** `{{base_url}}/zamendar-bill/1`

---

# 8. LEDGER (Party-wise hisaab)

## 8.1 Manual ledger entry (debit/credit)

**POST** `{{base_url}}/ledger/manual`

**Body:**
```json
{
  "partyId": 2,
  "debit": 50000,
  "credit": 0,
  "note": "Payment received"
}
```
- Party ka balance: `newBalance = previousBalance + credit - debit`.

---

## 8.2 List ledger by party

**GET** `{{base_url}}/ledger?partyId=2&page=1&limit=50`

---

## 8.3 Get ledger entry by ID

**GET** `{{base_url}}/ledger/1`

---

## 8.4 Delete ledger entry (sirf manual; entry-linked nahi)

**DELETE** `{{base_url}}/ledger/1`

---

# 9. MANDI POST (Arti post – dusre dek sakte, contact kar sakte)

Arti apna maal post karta hai (product, price per mun, expiry). Dusre users dekh kar contact kar sakte.

## 9.1 Create post (Arti)

**POST** `{{base_url}}/mandi-post`  
**Headers:** `Authorization: Bearer {{accessToken}}` (required – sirf Arti)

**Body:**
```json
{
  "productId": 1,
  "title": "Piyaz available - 500 rs per mun",
  "pricePerMun": 500,
  "quantity": 100,
  "unit": "mun",
  "description": "Fresh piyaz, contact for details",
  "expiryDate": "2026-02-20T23:59:59.000Z",
  "contactPhone": "03001234567"
}
```
- `expiryDate` – kab tak post valid
- `contactPhone` optional – nahi diya to Arti ka phone use hoga
- Response me `arti` (name, phone, shopName, shopAddress) – contact ke liye

---

## 9.2 List posts (public – sab dekh sakte)

**GET** `{{base_url}}/mandi-post?status=ACTIVE&productId=1&page=1&limit=20`

- `status`: `ACTIVE` | `EXPIRED` | `SOLD` | `CLOSED` (optional; default ACTIVE)
- `productId`: filter by product
- Response: `contactPhone` (Arti ka agar override nahi) – contact ke liye

---

## 9.3 My posts (Arti – sirf apni)

**GET** `{{base_url}}/mandi-post/my?page=1&limit=20`  
**Headers:** `Authorization: Bearer {{accessToken}}`

---

## 9.4 Get post by ID

**GET** `{{base_url}}/mandi-post/1`

- Response me `arti` (name, phone, shopName, shopAddress), `contactPhone` – contact ke liye

---

## 9.5 Update post (Arti – sirf apni)

**PATCH** `{{base_url}}/mandi-post/1`  
**Headers:** `Authorization: Bearer {{accessToken}}`

**Body (partial):**
```json
{
  "pricePerMun": 550,
  "expiryDate": "2026-02-25T23:59:59.000Z"
}
```

---

## 9.6 Delete post (Arti – sirf apni)

**DELETE** `{{base_url}}/mandi-post/1`  
**Headers:** `Authorization: Bearer {{accessToken}}`

---

# 10. ZAMENDAR ADVANCE (Public – sab dek sakte)

Zamendar ne kis kis shop se kitna advance liya – **public** summary. Zamendar aake bole "mene kisi se advance nahi liya" to app me verify kar sakte.

## 10.1 List zamendars with total advance (public)

**GET** `{{base_url}}/zamendar-advance`

**Response:** `data`: zamendars jinhone advance liya, har ek me `id`, `name`, `phone`, `totalAdvance` (total rs).  
Sirf zamendars jo advance liye hain (totalAdvance > 0).

---

## 10.2 Zamendar detail – advance breakdown by shop (public)

**GET** `{{base_url}}/zamendar-advance/1`

**Response:** `zamendar` (name, phone, totalAdvance), `breakdown`: `[ { shopName, amount, shopPhone, createdAt } ]` – kis shop se kitna liya.

---

## 10.3 Search zamendars (public)

**GET** `{{base_url}}/zamendar-advance/search?q=Ahmed`

- `q`: name ya phone se search
- Response: zamendars with totalAdvance

---

## 10.4 Add advance (Arti – dedicated API, IN/OUT se alag)

**POST** `{{base_url}}/zamendar-advance`  
**Headers:** `Authorization: Bearer {{accessToken}}` (required – sirf Arti)

**Body:**
```json
{
  "zamendarId": 1,
  "amount": 6000000,
  "note": "2025 advance - 60 lac"
}
```
- `zamendarId` = zamendar ka ID
- `amount` = advance amount (rs)
- `fromPartyId` **auto** – Arti ka shop (token se). Ye breakdown me dikhega.
- **IN/OUT se alag** – ye Zamendar Advance ka dedicated sheet hai.

---

## 10.5 Edit advance (Arti – sirf apni shop ka)

**PATCH** `{{base_url}}/zamendar-advance/record/:id`  
**Headers:** `Authorization: Bearer {{accessToken}}` (required – sirf Arti)

**Body (partial):**
```json
{
  "amount": 5500000,
  "note": "2025 advance - 55 lac (revised)"
}
```
- `:id` = ZamendarAdvance **record** ka ID (breakdown me har entry ka `id` hota hai)
- Sirf woh Arti edit kar sakta jiski shop ne ye advance add kiya (fromPartyId match)

---

## 10.6 Delete advance (Arti – sirf apni shop ka)

**DELETE** `{{base_url}}/zamendar-advance/record/:id`  
**Headers:** `Authorization: Bearer {{accessToken}}` (required – sirf Arti)

- `:id` = ZamendarAdvance **record** ka ID
- Sirf woh Arti delete kar sakta jiski shop ne ye advance add kiya (fromPartyId match)

---

# 11. REPORT

## 11.1 Party balances summary

**GET** `{{base_url}}/report/party-balances?type=EXPORTER`

`type` optional: `ZAMENDAR` | `EXPORTER` | `SHOP` | `BANK`

**Response:** `data` (parties array), `summary` (totalParties, totalPositiveBalance, totalNegativeBalance, byType).

---

# Quick reference – Base URL & headers

- **Base URL:** `http://localhost:3001/api/v1`
- **Auth header (jahan zaroor ho):** `Authorization: Bearer <accessToken>`
- **Content-Type:** `application/json` for POST/PATCH body

---

# Flow in one line

**Auth** → **Party** (Zamendar, Exporter, Shop, Bank) → **Product** → **Calculator/Entry** (maal; auto IN) → **IN/OUT** (paisa; IN = party/bank se aaya, OUT = bank/party/expense) → **Zamendar Bill** (truck + bazgars) → **Report** (balances).  
Zamendar ko advance = **OUT** with `PARTY_REPAY`; jab zamendar paise de = **IN** with `PARTY_PAYMENT`.
