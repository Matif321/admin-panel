# E-Commerce Admin Dashboard - Mentorship Guide & API Docs

Welcome to your comprehensive E-Commerce API Documentation. As a senior engineer, I've designed these APIs to be production-ready. Let me walk you through **why** we do what we do so you can understand the advanced patterns being used.

---

## Global Setup & Architecture

### Standardized Response Pattern
In all controllers, notice how we always return:
```json
{
  "success": true,
  "message": "Dynamic message",
  "data": { ... }
}
```
**Why?** Consistency. It prevents frontend engineers from guessing the shape of the payload and avoids unpredictable `undefined` errors.

### Security First (Middlewares)
Check `middlewares/authMiddleware.js`.
1. **protect:** Validates the JSON Web Token (JWT). If valid, decodes the User ID and attaches the full user object to `req.user`.
2. **admin:** A tiny piece of logic `if (req.user && req.user.role === 'admin')`. If false, immediately throws a `403 Forbidden`. You stick this in front of any critical route.

---

## API Module Breakdown

### 1. Authentication APIs
Located in: `controllers/authController.js`

*   **POST /api/auth/register**
    *   **Logic:** Validates input. Checks if user already exists (`User.findOne`). Creates the user. Generates a stateless JWT.
    *   **Why JWT?** It offloads session memory from the server.
    *   **Sample Body:** `{ "name": "Admin", "email": "admin@example.com", "password": "pass", "role": "admin" }`

*   **POST /api/auth/login**
    *   **Logic:** Looks up the email. Uses `bcrypt.compare` via the model's `matchPassword` method. Checks if user status is 'Inactive'. Returns the token.

### 2. Product APIs (The Most Complex)
Located in: `controllers/productController.js`

*   **GET /api/products**
    *   **Logic (Pagination & Search):** We build the `filters` object dynamically. If `req.query.keyword` exists, we attach a Regex search to `filters`. If `req.query.category` is provided (e.g., 'Skincare'), it filters strictly. We also support price filtering (`minPrice`, `maxPrice`) and sorting (`sort=-createdAt`). Finally, `.skip()` and `.limit()` are used for Pagination!
    *   **Why?** If you have 100,000 products, running `Product.find()` crashes your server out of memory. Pagination is strictly required.

*   **POST /api/products**
    *   **Logic:** Uses Multer `uploadMiddleware` to accept `multipart/form-data`. The image file is saved locally to `/uploads/products`, and the URL is saved to `productImage`. The rest of the form data maps directly to the Product schema.
    *   **Sample Form-Data Payload:** 
        - `name`: "Glow Serum"
        - `category`: "Skincare" (Enum: Eyes Products, Lip Products, Face Products, Skincare, Herbal Wellness)
        - `price`: 1500
        - `originalPrice`: 2000
        - `stockQuantity`: 50
        - `description`: "Best serum for glowing skin"
        - `productImage`: [File]
    *   **Note:** The schema has a `pre('save')` hook. If `stockQuantity <= 0`, it magically switches `status` to `Out of Stock`.

### 3. Category APIs
Located in: `controllers/categoryController.js`

*   **POST /api/categories**
    *   **Logic:** Accepts Name and Description. Notice the `pre('save')` hook in `models/Category.js` that takes the name (e.g. "Smart TVs & Home!") and dynamically regexes it into a URL-friendly slug (`smart-tvs-home`).

### 4. Customers APIs
Located in: `controllers/userController.js`

*   **GET /api/users**
    *   **Logic:** Simply queries `User.find({ role: 'user' })`. Since we use `.select('-password')`, we ensure password hashes are never leaked to the admin dashboard frontend.

*   **PUT /api/users/:id**
    *   **Logic:** Updates `status` from 'Active' to 'Inactive' effectively banning the user. The login controller checks for this status and halts entry.

### 5. Order APIs
Located in: `controllers/orderController.js`

*   **POST /api/orders**
    *   **Logic:** Pulls `orderItems` (the shopping cart) from the body and associates it with `req.user._id` (the buyer).
    *   **Why?** In production, you don't send `userId` in the body. That's a security vulnerability (I could pass someone else's ID). We extract the identity safely from the JWT token via `req.user`.

*   **PUT /api/orders/:id/status** (Mapped to PUT `/api/orders/:id` via route file)
    *   **Logic:** Updates `Pending -> Processing -> Delivered`. Sets `deliveredAt` automatically.

### 6. Payment APIs
Located in: `controllers/paymentController.js`

*   **POST /api/payments**
    *   **Logic:** Simulates a payment gateway hook. It records the payload and automatically flips `isPaid: true` and `paidAt` on the associated Order.

### 7. Dashboard Analytics APIs
Located in: `controllers/dashboardController.js`

*   **GET /api/dashboard/stats**
    *   **Logic:** This is the crown jewel of scaling. I used `Promise.all` to query `Orders`, `Products`, and `Customers` simultaneously instead of waiting line-by-line. 
    *   **Mongoose Aggregation:** `{ $group: { _id: null, totalRevenue: { $sum: '$totalPrice' } } }`. This executes SUM math deep inside the MongoDB C++ engine, which is millions of times faster than fetching all arrays to NodeJS and running a `forEach` loop.

### 8. Profile & Settings
Located in: `controllers/profileController.js`

*   **PUT /api/settings/security**
    *   **Logic:** Cross-checks `oldPassword` with bcrypt before allowing an update.

---
**Run the API:**
```bash
node server.js
```
*I have also pushed all the implementation details to `task.md` for our internal tracking.*
