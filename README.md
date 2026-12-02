# Califnco Water Purifier E-Commerce Platform

An end-to-end E-Commerce Water Purifier application built with **React Native (Expo)** for Android, a **React + Vite** Admin Dashboard deployed on **Vercel**, **Firebase** (Authentication + Cloud Firestore), and an **n8n** AI-powered Instagram automation workflow.

---

## Project Requirements

### Technology Stack
- **Mobile App:** React Native with Expo (Android), JavaScript, Expo Router
- **Backend & Auth:** Firebase Authentication, Cloud Firestore, Firestore Security Rules
- **Admin Dashboard:** React + Vite, deployed on Vercel
- **Automation:** n8n + AI caption/image generation + Meta Instagram Graph API

### Core Features
1. **Customer (Mobile App)**
   - Login and registration (Firebase Auth)
   - Browse 50+ water purifiers, filters, pumps, dispensers, and spare parts
   - Product details and relevant product images
   - Shopping cart & checkout
   - Order history
   - Service booking
   - Profile management
2. **Dealer (Mobile App)**
   - Separate dealer login & registration
   - Admin approval workflow before wholesale access
   - Wholesale pricing & bulk ordering
   - Dealer order history
3. **Admin Dashboard (Web)**
   - View and manage customer & dealer orders
   - Approve/reject dealer accounts
   - Manage service requests
   - Deployed on Vercel
4. **Backend & Security**
   - Role-based access (`customer`, `dealer`, `admin`)
   - Customer orders appear in real time in the Admin Dashboard
   - Strict Firestore security rules
   - No API keys or secrets exposed in frontend code
5. **AI Automation (n8n)**
   - Daily product selection
   - AI-generated product caption and hashtags
   - AI-generated product image
   - Automatic Instagram publishing via Meta Graph API

---

## Directory Structure

```text
WaterPurifierApp/
├── README.md                     # Setup, architecture, decisions & staged plan
├── mobile/                       # React Native + Expo (Android) mobile app (JavaScript)
│   ├── app.json
│   ├── package.json
│   └── src/
│       ├── app/                  # Expo Router screens (file-based navigation)
│       │   ├── _layout.jsx       # Root layout & navigation stack
│       │   ├── (customer)/       # Customer tabs: Catalog, Cart, Orders, Services, Profile
│       │   ├── (auth)/           # Customer & Dealer login/registration (Stage 3/4)
│       │   ├── (dealer)/         # Dealer wholesale tabs (Stage 4)
│       │   └── product/[id].jsx  # Shared Product Details screen
│       ├── components/           # Reusable UI components (ProductCard, CategoryChips, etc.)
│       ├── context/              # React Context providers (CartContext, AuthContext)
│       ├── data/                 # 50+ mock products (structured for Firestore seeding)
│       ├── services/             # Firebase config & Firestore/Auth services (Stage 3)
│       └── utils/                # Formatting, validation, and role helpers
│
├── admin/                        # React + Vite Admin Dashboard (Stage 5)
├── firebase/                     # Firestore security rules & indexes (Stage 6)
└── automation/                   # n8n AI Instagram workflow & docs (Stage 7)
```

---

## System Architecture & Data Flow

1. **No Secrets in Frontend:** Both `mobile/` and `admin/` use Firebase client config (`EXPO_PUBLIC_*` / `VITE_*` environment variables, which are public project identifiers). All access control is enforced server-side by `firestore.rules`. Sensitive third-party keys (AI APIs, Meta Graph API tokens) live exclusively inside **n8n**.
2. **Firestore Data Model:**
   - `users/{uid}`: `{ name, email, phone, address, role: 'customer' | 'dealer' | 'admin', dealerStatus: 'pending' | 'approved' | 'rejected', businessName, createdAt }`
   - `products/{productId}`: `{ name, sku, category, description, retailPrice, wholesalePrice, minBulkQty, stock, imageUrl, specs, isActive }`
   - `orders/{orderId}`: `{ userId, userRole, items, totalAmount, status, shippingAddress, createdAt }`
   - `serviceRequests/{requestId}`: `{ userId, purifierModel, issueType, preferredDate, address, status, notes, createdAt }`
3. **Role-Based Access & Dealer Approval:**
   - Customers register with `role: 'customer'` and can shop immediately.
   - Dealers register with `role: 'dealer'` and `dealerStatus: 'pending'`. Until an Admin approves them in the dashboard, wholesale ordering is blocked in both the UI and Firestore rules.
   - Admin accounts are provisioned directly in Firebase/Firestore.

---

## Staged Implementation Plan

- [x] **Stage 1 — Mobile App Foundation & 50+ Mock Products:** Convert `mobile/` to JavaScript, set up Expo Router tab navigation, create 50+ realistic water purifier/filter/pump/dispenser/spare-part products, catalog browsing with search & category filters, and product detail screen.
- [x] **Stage 2 — Cart, Checkout & Service Booking (Local State):** Shopping cart, checkout, order history, profile management, and service request booking using React Context.
- [x] **Stage 3 — Firebase Auth & Firestore Integration (Mobile):** Connect Firebase Authentication and Cloud Firestore, seed products, and persist customer orders, service requests, and profiles.
- [x] **Stage 4 — Dealer Flow (Mobile):** Separate dealer login/registration, pending-approval gate, wholesale pricing, bulk quantity rules, and dealer order history.
- [x] **Stage 5 — Admin Dashboard (React + Vite) & Vercel Deployment:** Build and deploy the web dashboard for managing orders, dealer approvals, and service requests.
- [x] **Stage 6 — Firestore Security Rules:** Enforce role-based access rules in `firebase/firestore.rules`.
- [ ] **Stage 7 — n8n AI Instagram Automation:** Build and document `automation/workflow.json` for daily product selection, AI caption/image generation, and Meta Graph API publishing.

---

## Running the Mobile App (Stage 1)

```bash
cd mobile
npm install
npx expo start
```

Press `a` to open on an Android emulator, or scan the QR code with **Expo Go** on an Android device.
