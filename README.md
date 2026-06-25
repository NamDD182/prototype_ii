# prototype ii

Retro clothing store. Split into two apps:

```
prototype ii/
├── frontend/     React + Vite + Tailwind (UI, chia components/pages)
└── backend/      Node.js + Express + MongoDB (MVC: models/controllers/routes)
```

---

## backend/

Node.js API, cấu trúc MVC. Ảnh sản phẩm lưu trong MongoDB.

```
backend/
├── server.js                 # entry: nạp env → kết nối DB → chạy server
├── .env.example              # copy thành .env
├── package.json
└── src/
    ├── app.js                # khởi tạo Express + gắn routes
    ├── config/
    │   └── db.js             # kết nối MongoDB (Mongoose)
    ├── models/
    │   ├── Image.js          # ảnh (Buffer trong MongoDB)
    │   └── Product.js        # sản phẩm (sẵn cho CRUD)
    ├── controllers/
    │   ├── imageController.js # handler cho ảnh (đã xong)
    │   └── productController.js # CRUD sản phẩm (stub — code sau)
    ├── routes/
    │   ├── imageRoutes.js
    │   └── productRoutes.js  # đã scaffold sẵn GET/POST/PUT/DELETE
    └── seed.js               # nạp ảnh hàng loạt từ ./seed-images
```

**Chạy:**

```bash
cd backend
cp .env.example .env      # sửa MONGODB_URI nếu cần
npm install
npm run dev               # http://localhost:4000  (tự reload khi sửa code)
```

**Thêm route products** (khi code CRUD): mở `src/app.js`, bỏ comment 2 dòng
`productRoutes`. Controller + routes đã có sẵn khung, chỉ cần điền logic trong
`src/controllers/productController.js`.

**API ảnh hiện có:**

| Method | Path                            | Việc                       |
|--------|---------------------------------|----------------------------|
| GET    | `/api/health`                   | Kiểm tra server sống       |
| GET    | `/api/images/:productId`        | Liệt kê index ảnh có sẵn   |
| GET    | `/api/images/:productId/:index` | Trả về ảnh binary          |
| PUT    | `/api/images/:productId/:index` | Upload/thay ảnh (multipart)|
| DELETE | `/api/images/:productId/:index` | Xóa ảnh                    |

**Nạp ảnh:** đặt file tên `<productId>-<index>.<ext>` (vd `carpenter-0.jpg`,
`hero-0.jpg`) vào `backend/seed-images/` rồi `npm run seed`.
Product id: `tee, carpenter, jacket, flannel, crewneck, jeans`, và `hero` cho trang chủ.

---

## frontend/

React (Vite) + Tailwind, chia `components/` và `pages/`.

```
frontend/
├── index.html
├── package.json
├── vite.config.js            # proxy /api → http://localhost:4000
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── main.jsx              # entry — Router + CartProvider
    ├── App.jsx               # routes + layout
    ├── index.css             # Tailwind + style nền (typewriter)
    ├── api/
    │   └── client.js         # gọi API ảnh
    ├── context/
    │   └── CartContext.jsx   # state giỏ hàng
    ├── data/
    │   ├── products.js       # catalogue (tĩnh — sau có thể lấy từ API)
    │   └── sizeCharts.js
    ├── components/
    │   ├── Header.jsx
    │   ├── CartDrawer.jsx
    │   ├── SizeChartModal.jsx
    │   └── ProductImage.jsx  # <img> từ MongoDB + placeholder
    └── pages/
        ├── Home.jsx
        ├── Shop.jsx
        ├── ProductDetail.jsx
        └── About.jsx
```

**Chạy:**

```bash
cd frontend
npm install
npm run dev               # http://localhost:5173
```

Mở 2 cửa sổ Terminal: một chạy `backend`, một chạy `frontend`. Vite tự
chuyển tiếp `/api` sang backend nên ảnh load thẳng từ MongoDB. Ảnh chưa có
sẽ hiện placeholder, app vẫn chạy bình thường.

**Yêu cầu:** Node.js (nodejs.org) và MongoDB (local hoặc MongoDB Atlas).
