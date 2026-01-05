from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import cv2
import numpy as np
import ai_module

app = FastAPI()

# Allow CORS for Frontend (port 5173 is standard for Vite, but we allow all for dev)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mock Database
fake_db = {
    "CARD_001": {"owner": "Nguyen Van A", "plate": "59P1-12345", "balance": 100000},
    "CARD_002": {"owner": "Tran Thi B", "plate": "29A1-99999", "balance": 50000},
    "CARD_VIP": {"owner": "Le Van C", "plate": "51F-888.88", "balance": 9999999},
    "CARD_003": {"owner": "Châu Anh Khôi", "plate": "67AB07289", "balance": 1000000000}
}

class VerifyRequest(BaseModel):
    card_id: str
    detected_plate: str

@app.get("/")
def read_root():
    return {"message": "Smart Parking API is running"}

@app.post("/detect")
async def detect_plate(file: UploadFile = File(...)):
    """
    Receives an image file, converts it to OpenCV format,
    and passes it to the AI module to detect the license plate.
    """
    try:
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if img is None:
            raise HTTPException(status_code=400, detail="Invalid image file")

        plate_number = ai_module.get_license_plate(img)
        return {"plate_number": plate_number}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/verify")
def verify_entry(req: VerifyRequest):
    """
    Verifies if the Card ID exists and if the detected plate matches the registered plate.
    """
    card_id = req.card_id.strip()
    detected_plate = req.detected_plate.strip()
    
    if card_id not in fake_db:
        return {
            "allow": False,
            "message": "Thẻ không tồn tại trong hệ thống!",
            "details": None
        }
    
    user_info = fake_db[card_id]
    registered_plate = user_info["plate"]
    
    # Simple string comparison (could be fuzzy matching in real app)
    # Normalize simply by removing spaces and dots for comparison
    def normalize(s): return s.replace(".", "").replace("-", "").replace(" ", "").upper()
    
    if normalize(detected_plate) == normalize(registered_plate):
        return {
            "allow": True,
            "message": f"Mời vào! Xin chào {user_info['owner']}.",
            "details": user_info
        }
    else:
        return {
            "allow": False,
            "message": f"Biển số không khớp! (Quét được: {detected_plate}, Đăng ký: {registered_plate})",
            "details": user_info
        }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
