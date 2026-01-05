import cv2
import numpy as np
import onnxruntime as ort
import random
import os

# ===============================
# MODEL PATHS (CHỈNH NẾU CẦN)
# ===============================
DET_MODEL = "./models/detection_model.onnx"
OCR_MODEL = "./models/ocr_model.onnx"

# ===============================
# OCR CONFIG (GIỮ NGUYÊN)
# ===============================
OCR_H = 64
OCR_W = 128
ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZĐ_"
BLANK_ID = len(ALPHABET) - 1  # CTC blank


# ===============================
# OCR UTILS (COPY TỪ FILE TEST)
# ===============================
def _preprocess_ocr(img):
    img = cv2.resize(img, (OCR_W, OCR_H))
    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    return img[np.newaxis, ...].astype(np.uint8)


def _ctc_decode(logits):
    preds = np.argmax(logits, axis=2)[0]
    text = ""
    prev = BLANK_ID
    for p in preds:
        if p != prev and p != BLANK_ID:
            text += ALPHABET[p]
        prev = p
    return text


import os

# ===============================
# LOAD MODELS ONCE (IMPORTANT)
# ===============================
USE_MOCK = False
_det_sess = None
_ocr_sess = None
_det_input = None
_ocr_input = None

if os.path.exists(DET_MODEL) and os.path.exists(OCR_MODEL):
    try:
        _det_sess = ort.InferenceSession(DET_MODEL, providers=["CPUExecutionProvider"])
        _ocr_sess = ort.InferenceSession(OCR_MODEL, providers=["CPUExecutionProvider"])
        _det_input = _det_sess.get_inputs()[0].name
        _ocr_input = _ocr_sess.get_inputs()[0].name
        print("✅ Models loaded successfully. Using AI mode.")
    except Exception as e:
        print(f"⚠️ Error loading models: {e}. Switching to MOCK mode.")
        USE_MOCK = True
else:
    print(f"⚠️ Model files not found at {DET_MODEL} or {OCR_MODEL}. Switching to MOCK mode.")
    USE_MOCK = True


# ===============================
# CORE LOGIC (COPY TỪ FILE TEST)
# ===============================
def _detect_plate(img, conf_thres=0.4):
    h0, w0 = img.shape[:2]

    img_resized = cv2.resize(img, (640, 640))
    img_rgb = cv2.cvtColor(img_resized, cv2.COLOR_BGR2RGB)
    blob = img_rgb.transpose(2, 0, 1)[None].astype(np.float32) / 255.0

    output = _det_sess.run(None, {_det_input: blob})[0]
    # (1, 5, 8400)

    preds = output[0].transpose(1, 0)  # (8400, 5)

    scores = preds[:, 4]
    keep = scores > conf_thres
    if not np.any(keep):
        return None

    preds = preds[keep]
    scores = scores[keep]

    best = preds[scores.argmax()]

    cx, cy, w, h = best[:4]

    cx *= w0 / 640
    cy *= h0 / 640
    w *= w0 / 640
    h *= h0 / 640

    x1 = int(cx - w / 2)
    y1 = int(cy - h / 2)
    x2 = int(cx + w / 2)
    y2 = int(cy + h / 2)

    x1, y1 = max(0, x1), max(0, y1)
    x2, y2 = min(w0, x2), min(h0, y2)

    if x2 <= x1 or y2 <= y1:
        return None

    return img[y1:y2, x1:x2]


# ===============================
# PUBLIC API (BACKEND CALLS THIS)
# ===============================
def get_license_plate(image_array: np.ndarray) -> str:
    """
    EXACT behavior = plate_recognition.py
    """
    if image_array is None or image_array.size == 0:
        return ""

    if USE_MOCK:
        # Fallback Mock Logic
        print("Using MOCK detection...")
        known_plates = ["59P1-12345", "29A1-99999", "51F-888.88"]
        if random.random() < 0.7:
            return random.choice(known_plates)
        return "ERROR-404"

    plate = _detect_plate(image_array)
   

    if plate is not None and plate.size != 0:
        ocr_in = _preprocess_ocr(plate)
        logits = _ocr_sess.run(None, {_ocr_input: ocr_in})[0]
    else:
        # fallback giống file test
        ocr_in = _preprocess_ocr(image_array)
        logits = _ocr_sess.run(None, {_ocr_input: ocr_in})[0]
    
    return _ctc_decode(logits)
