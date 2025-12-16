import numpy as np
import random
import cv2

def get_license_plate(image_array: np.ndarray) -> str:
    """
    Mock function to simulate license plate detection.
    In a real scenario, this would load a YOLO/CNN model.
    For now, it returns a random plate from a predefined list or a random string
    to simulate detection for the demo.
    """
    
    # Simulate some processing time or check if image is valid
    if image_array is None or image_array.size == 0:
        return ""
    
    # For simulation purposes, we can return one of the plates that exist in our mock DB
    # occasionally, or a random one to simulate failure.
    
    # List of known plates in our mock DB (see main.py)
    known_plates = ["59P1-12345", "29A1-99999", "51F-888.88"]
    
    # 70% chance to detect a known plate if it looks "valid" (mock logic)
    # 30% chance to detect a random/wrong plate
    if random.random() < 0.7:
        return random.choice(known_plates)
    else:
        # Generate a random plate structure
        return f"{random.randint(10, 99)}{random.choice(['A','B','C','D'])}{random.randint(1,9)}-{random.randint(10000, 99999)}"
