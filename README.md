# Smart Parking Simulation Project

Ứng dụng mô phỏng hệ thống kiểm soát bãi đỗ xe thông minh, tích hợp nhận diện biển số (AI) để tự động xác thực xe ra vào.

## 🚀 Tính Năng Chính
- **Mô phỏng Camera**: Upload và phát video để giả lập camera giám sát.
- **Tự động Bắt Biển Số**: Tự động chụp ảnh từ video và nhận diện biển số khi nhấn nút "Check".
- **Xác thực Thông minh**: Đối chiếu biển số nhận diện được với mã thẻ (Card ID) trong cơ sở dữ liệu.
- **Hiển thị Kết quả**: Thông báo "Mời vào" hoặc "Không cho phép" kèm thông tin chủ xe.

## 🛠 Công Nghệ Sử Dụng
- **Frontend**: ReactJS (Vite), Tailwind CSS.
- **Backend**: FastAPI (Python).
- **AI Module**: YOLOv8 & OCR (ONNX Runtime) để phát hiện và đọc biển số.

## 📂 Cấu trúc Dự án

```
FINAL_APP/
├── backend/
│   ├── models/            <-- Chứa file model .onnx
│   ├── ai_module.py       <-- Module xử lý AI (Detect + OCR)
│   ├── main.py            <-- API Server (FastAPI)
│   └── requirements.txt   <-- Thư viện Python
├── frontend/
│   └── parking-fe/        <-- Source code ReactJS
├── run_project.sh         <-- Script chạy toàn bộ hệ thống
└── PROJECT_WORKFLOW.md    <-- Tài liệu luồng hoạt động (kèm biểu đồ)
```

## ⚙️ Cài đặt & Chạy Chương Trình

### Cách 1: Chạy Tự Động (Khuyến nghị)
Bạn chỉ cần chạy file script `run_project.sh`, hệ thống sẽ tự động bật cả Backend và Frontend.

```bash
# Cấp quyền thực thi (chỉ cần làm 1 lần)
chmod +x run_project.sh

# Chạy chương trình
./run_project.sh
```
Sau đó truy cập trình duyệt tại: **http://localhost:5173**

---

### Cách 2: Chạy Thủ Công
Nếu muốn chạy từng thành phần riêng lẻ:

**1. Khởi chạy Backend (Port 8000)**
```bash
cd backend
pip install -r requirements.txt  # Cài thư viện (lần đầu)
python3 -m uvicorn main:app --reload
```

**2. Khởi chạy Frontend (Port 5173)**
```bash
cd frontend/parking-fe
npm install  # Cài thư viện (lần đầu)
npm run dev
```

## 📝 Dữ Liệu Giả Lập (Mock Data)
Hệ thống sử dụng Database giả lập trong file `backend/main.py`. Bạn có thể sử dụng các Card ID sau để test:

| Card ID | Biển số | Chủ xe | Số dư | Trạng thái |
| :--- | :--- | :--- | :--- | :--- |
| **CARD_001** | 59P1-12345 | Nguyen Van A | 100,000 | ✅ Hợp lệ |
| **CARD_002** | 29A1-99999 | Tran Thi B | 50,000 | ✅ Hợp lệ |
| **CARD_VIP** | 51F-888.88 | Le Van C | 9,999,999 | ✅ Hợp lệ |
| **CARD_003** | 67AB07289 | Châu Anh Khôi | 1 tỷ | ✅ Hợp lệ |

*Lưu ý: Nếu nhập Card ID không có trong danh sách hoặc biển số nhận diện không khớp, hệ thống sẽ báo lỗi.*
