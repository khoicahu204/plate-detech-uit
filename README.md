# Smart Parking Simulation Project

Ứng dụng mô phỏng hệ thống kiểm soát bãi đỗ xe thông minh, bao gồm hai thành phần chính: Frontend (ReactJS) và Backend (FastAPI).

Tài liệu này cung cấp hướng dẫn kỹ thuật để tích hợp module nhận diện biển số (Computer Vision) vào hệ thống.

## 📂 Cấu trúc Dự án

```
FINAL_APP/
├── backend/
│   ├── ai_module.py       <-- Điểm tích hợp thuật toán AI
│   ├── main.py            <-- API Server
│   ├── requirements.txt   <-- Quản lý thư viện phụ thuộc
│   └── ...
├── frontend/              <-- Giao diện người dùng
├── run_project.sh         <-- Script khởi chạy hệ thống
└── ...
```

## ⚙️ Cơ chế Hoạt động

Hệ thống hoạt động theo quy trình xử lý ảnh tĩnh từ nguồn video mô phỏng:

1.  **Frontend Simulation**: Người dùng tải lên và phát video giám sát trên giao diện web.
2.  **Trigger Event**: Khi sự kiện "Bắt biển số" được kích hoạt, hệ thống Frontend sẽ trích xuất **khung hình hiện tại (Frame)** dưới dạng hình ảnh.
3.  **Backend Processing**: Hình ảnh được gửi tới Backend thông qua API. Tại đây, module AI sẽ tiếp nhận và xử lý để trích xuất thông tin biển số.

*Cơ chế này cho phép việc phát triển thuật toán tập trung hoàn toàn vào xử lý ảnh tĩnh (Image Processing), loại bỏ sự phức tạp của việc xử lý luồng video thời gian thực (streaming).*

## 🚀 Hướng dẫn Tích hợp

Việc tích hợp thuật toán nhận diện biển số được thực hiện chủ yếu tại file `backend/ai_module.py`.

### 1. Hàm Mục tiêu

Cần triển khai logic xử lý trong hàm `get_license_plate`:

**File:** `backend/ai_module.py`

```python
def get_license_plate(image_array: np.ndarray) -> str:
```

**Đặc tả Input:**
*   `image_array` (numpy.ndarray): Hình ảnh đầu vào được decode bởi OpenCV (`cv2.imdecode`).
*   Định dạng màu mặc định: **BGR**.
*   Kiểu dữ liệu: `uint8`.

**Đặc tả Output:**
*   Trả về `str`: Chuỗi ký tự biển số xe sau khi nhận diện và hậu xử lý (Ví dụ: "59P1-12345").
*   Trường hợp không nhận diện được: Trả về chuỗi rỗng `""`.

### 2. Quản lý Thư viện

Các thư viện hỗ trợ cho thuật toán (như PyTorch, TensorFlow, EasyOCR, Ultralytics, v.v.) cần được khai báo trong file cấu hình môi trường.

**File:** `backend/requirements.txt`

Ví dụ:
```text
fastapi
uvicorn
python-multipart
opencv-python-headless
numpy
# Các thư viện bổ sung:
ultralytics
easyocr
```

## 🛠 Quy trình Kiểm thử (Testing)

Để đảm bảo thuật toán hoạt động chính xác trong môi trường hệ thống, quy trình kiểm thử sau đây được khuyến nghị:

1.  **Cài đặt môi trường:**
    ```bash
    cd backend
    pip install -r requirements.txt
    cd ..
    ```

2.  **Khởi chạy hệ thống:**
    Sử dụng script tự động để bật cả Backend và Frontend:
    ```bash
    ./run_project.sh
    ```

3.  **Thực hiện Test Case:**
    *   Truy cập giao diện tại: [http://localhost:5173](http://localhost:5173).
    *   Tải lên video mẫu chứa phương tiện ra/vào.
    *   Thao tác chức năng **"BẮT BIỂN SỐ"**.
    *   Đối chiếu kết quả hiển thị trên giao diện với kết quả mong đợi của thuật toán.
    *   Theo dõi logs tại terminal để debug nếu có lỗi phát sinh trong quá trình thực thi (`Runtime Error`).

## ⚠️ Lưu ý Kỹ thuật
*   **Color Space**: Input image mặc định là BGR (chuẩn OpenCV). Nếu model yêu cầu RGB, cần thực hiện chuyển đổi màu: `cv2.cvtColor(image, cv2.COLOR_BGR2RGB)`.
*   **Performance**: Hàm `get_license_plate` được gọi synchronous trong API request. Cần tối ưu thời gian xử lý (inference time) để tránh timeout hoặc trải nghiệm người dùng kém (UI loading quá lâu).
