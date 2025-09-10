# Inventory Backend (with uploads, categories, search, pagination)

1. Copy .env.example to .env and set MONGO_URI and JWT_SECRET
2. npm install
3. Create uploads folder: mkdir uploads (server will serve /uploads static files)
4. npm run dev (if you have nodemon) or npm start
5. API endpoints:
   - POST /api/auth/register { name, email, password }
   - POST /api/auth/login { email, password }
   - GET /api/auth/me -> header Authorization: Bearer <token>
   - POST /api/items (create item) { name, description, quantity, category, image }
   - GET /api/items?search=&category=&page=&limit= (returns { items, total, page, limit })
   - GET /api/items/categories (returns list of categories)
   - POST /api/items/upload (multipart form-data: image) -> returns { url }
