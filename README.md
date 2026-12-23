# NOVA — Product Studio

A Hebrew, right-to-left product catalog UI and Express/MongoDB API.

## Run locally

Requirements: Node.js and a running MongoDB instance.

```powershell
npm install
$env:MONGO_URI = "mongodb://127.0.0.1:27017/products_db"
npm start
```

Open [http://localhost:3000](http://localhost:3000).

## API

- `GET /products` — list active products.
- `POST /products` — create a product using `multipart/form-data` fields `name`, `price`, optional `description`, and required image field `image` (image files up to 3 MB).
- `PATCH /products/:id/deactivate` — deactivate a product.

Uploaded images are served from `/uploads/`.
