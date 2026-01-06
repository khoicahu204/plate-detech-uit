# Luồng Hoạt Động Của Ứng Dụng (Application Workflow)

Tài liệu này cung cấp các biểu đồ mô tả luồng hoạt động của hệ thống để sử dụng cho Slide báo cáo.

## 1. Sơ đồ luồng dữ liệu (Data Flow Diagram)

Biểu đồ này mô tả tổng quan cách dữ liệu di chuyển từ người dùng qua Frontend xuống Backend và Database.

```mermaid
graph TD
    User((Người dùng))
    FE[Giao diện Frontend<br/>(ReactJS)]
    API_Detect[API: /detect<br/>(Xử lý ảnh)]
    API_Verify[API: /verify<br/>(Xác thực)]
    AI_Mod[AI Module<br/>(YOLO + OCR)]
    DB[(Database<br/>Giả lập)]
    
    %% Luồng 1: Input
    User -->|1. Nhập Card ID & Chọn Video| FE
    User -->|2. Nhấn nút Check| FE
    
    %% Luồng 2: Xử lý ảnh
    FE -->|3. Chụp ảnh (Capture)| FE
    FE -->|4. Gửi ảnh (POST)| API_Detect
    API_Detect -->|5. Gọi hàm nhận diện| AI_Mod
    AI_Mod -->|6. Trả về biển số (String)| API_Detect
    API_Detect -->|7. Trả về kết quả| FE
    
    %% Luồng 3: Xác thực
    FE -->|8. Gửi Card ID + Biển số| API_Verify
    API_Verify -->|9. Lấy thông tin chủ thẻ| DB
    DB -->|10. Trả thông tin (Owner/Plate)| API_Verify
    API_Verify -->|11. So sánh biển số| API_Verify
    API_Verify -->|12. Trả kết quả (Allow/Deny)| FE
    
    %% Luồng 4: Output
    FE -->|13. Hiển thị thông tin & Trạng thái| User
    
    style FE fill:#e1f5fe,stroke:#01579b
    style AI_Mod fill:#fff3e0,stroke:#e65100
    style DB fill:#e8f5e9,stroke:#1b5e20
```

## 2. Biểu đồ tuần tự (Sequence Diagram)

Biểu đồ này mô tả chi tiết trình tự thời gian của các tương tác.

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant FE as Frontend (UI)
    participant BE as Backend API
    participant AI as AI Module
    participant DB as Database

    Note over User, FE: BƯỚC 1: NHẬP LIỆU
    User->>FE: Nhập Card ID
    User->>FE: Upload Video mô phỏng
    
    Note over User, FE: BƯỚC 2: KÍCH HOẠT
    User->>FE: Nhấn nút "Mô phỏng/Check"
    activate FE
    FE->>FE: Chụp frame hiện tại (Canvas)
    
    Note over FE, AI: BƯỚC 3: NHẬN DIỆN BIỂN SỐ
    FE->>BE: POST /detect (file ảnh)
    activate BE
    BE->>AI: Detect Plate (YOLO)
    activate AI
    AI->>AI: Cut Plate Image
    AI->>AI: OCR (Reading Text)
    AI-->>BE: Trả về: "59P1-12345"
    deactivate AI
    BE-->>FE: Trả về JSON { plate_number: "..." }
    deactivate BE

    Note over FE, DB: BƯỚC 4: XÁC THỰC
    FE->>BE: POST /verify (card_id, detected_plate)
    activate BE
    BE->>DB: Query User by CardID
    activate DB
    DB-->>BE: Return User Info {Registered Plate}
    deactivate DB
    BE->>BE: Compare (Detected vs Registered)
    BE-->>FE: Return { allow: true/false, info: ... }
    deactivate BE
    
    Note over User, FE: BƯỚC 5: HIỂN THỊ
    FE-->>User: Hiển thị Ảnh + Biển số + Kết quả (Mời vào/Cấm)
    deactivate FE
```
