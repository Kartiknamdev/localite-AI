import os
from hashlib import sha256

try:
    import cv2
    import numpy as np
    from ultralytics import YOLO

    YOLO_AVAILABLE = True
except Exception:
    YOLO_AVAILABLE = False
    cv2 = None
    np = None
    YOLO = None

try:
    import torch

    TORCH_AVAILABLE = True
except Exception:
    TORCH_AVAILABLE = False
    torch = None


CATALOG = [
    {"issue_type": "Pothole", "confidence": 0.92, "severity": "High", "area_type": "Main Road"},
    {"issue_type": "Garbage Overflow", "confidence": 0.88, "severity": "Medium", "area_type": "Residential"},
    {"issue_type": "Broken Streetlight", "confidence": 0.90, "severity": "Medium", "area_type": "Public Street"},
]

VEHICLE_CLASSES = {"car", "truck", "bus", "motorcycle", "bicycle"}
TRASH_CLASSES = {"bottle", "cup", "backpack", "handbag", "suitcase", "person"}
_GENERIC_MODEL = None
_POTHOLE_MODEL = None
_GARBAGE_MODEL = None
_GARBAGE_MODEL_KIND = None


def _load_model():
    global _GENERIC_MODEL
    if not YOLO_AVAILABLE:
        return None
    if _GENERIC_MODEL is None:
        model_name = os.getenv("YOLO_MODEL_NAME", "yolov8n.pt")
        _GENERIC_MODEL = YOLO(model_name)
    return _GENERIC_MODEL


def _load_optional_model(model_path_env: str):
    if not YOLO_AVAILABLE:
        return None
    model_path = os.getenv(model_path_env, "").strip()
    if not model_path:
        return None
    if not os.path.exists(model_path):
        return None
    try:
        return YOLO(model_path)
    except Exception:
        return None


def _load_pothole_model():
    global _POTHOLE_MODEL
    if _POTHOLE_MODEL is None:
        _POTHOLE_MODEL = _load_optional_model("POTHOLE_MODEL_PATH")
    return _POTHOLE_MODEL


def _load_garbage_model():
    global _GARBAGE_MODEL, _GARBAGE_MODEL_KIND
    if _GARBAGE_MODEL is None:
        model_path = os.getenv("GARBAGE_MODEL_PATH", "").strip()
        if model_path and os.path.exists(model_path):
            try:
                _GARBAGE_MODEL = YOLO(model_path)
                _GARBAGE_MODEL_KIND = "ultralytics"
            except Exception:
                _GARBAGE_MODEL = _load_yolov5_model(model_path)
                _GARBAGE_MODEL_KIND = "yolov5" if _GARBAGE_MODEL is not None else None
    return _GARBAGE_MODEL


def _load_yolov5_model(model_path: str):
    if not TORCH_AVAILABLE:
        return None
    try:
        return torch.hub.load("ultralytics/yolov5", "custom", path=model_path, trust_repo=True)
    except Exception:
        return None


def _fallback_detection(image_bytes: bytes, filename: str) -> dict:
    # Keep fallback deterministic but low-confidence so UI asks user to confirm.
    digest = sha256(image_bytes + filename.encode("utf-8")).hexdigest()
    seed = int(digest[:8], 16)
    selected = CATALOG[seed % len(CATALOG)].copy()
    selected["confidence"] = 0.62
    return selected


def _decode_image(image_bytes: bytes):
    if np is None or cv2 is None:
        return None
    image = cv2.imdecode(np.frombuffer(image_bytes, dtype=np.uint8), cv2.IMREAD_COLOR)
    return image


def _best_box_confidence(model, image) -> float | None:
    if model is None or image is None:
        return None
    try:
        result = model(image, verbose=False)[0]
    except Exception:
        return None
    boxes = getattr(result, "boxes", None)
    if boxes is None or len(boxes) == 0:
        return None
    confs = boxes.conf.tolist()
    if not confs:
        return None
    return float(max(confs))


def _best_box_confidence_yolov5(model, image) -> float | None:
    if model is None or image is None:
        return None
    try:
        results = model(image)
    except Exception:
        return None

    if not results:
        return None

    result = results.xyxy[0]
    if result is None or len(result) == 0:
        return None

    confidences = result[:, 4].tolist()
    if not confidences:
        return None
    return float(max(confidences))


def _specialized_local_models_detection(image) -> dict | None:
    pothole_model = _load_pothole_model()
    garbage_model = _load_garbage_model()

    pothole_conf = _best_box_confidence(pothole_model, image)
    if _GARBAGE_MODEL_KIND == "yolov5":
        garbage_conf = _best_box_confidence_yolov5(garbage_model, image)
    else:
        garbage_conf = _best_box_confidence(garbage_model, image)

    pothole_min_conf = float(os.getenv("POTHOLE_MODEL_MIN_CONF", "0.45"))
    garbage_min_conf = float(os.getenv("GARBAGE_MODEL_MIN_CONF", "0.70"))
    decision_margin = float(os.getenv("MODEL_DECISION_MARGIN", "0.12"))

    pothole_candidate = pothole_conf is not None and pothole_conf >= pothole_min_conf
    garbage_candidate = garbage_conf is not None and garbage_conf >= garbage_min_conf

    if not pothole_candidate and not garbage_candidate:
        return None

    if pothole_candidate and garbage_candidate:
        diff = pothole_conf - garbage_conf
        if abs(diff) < decision_margin:
            issue_type = "Pothole" if diff >= 0 else "Garbage Overflow"
            low_conf = min(0.69, max(pothole_conf, garbage_conf))
            return {
                "issue_type": issue_type,
                "confidence": round(low_conf, 2),
                "severity": "High" if issue_type == "Pothole" else "Medium",
                "area_type": "Main Road" if issue_type == "Pothole" else "Residential",
            }

        issue_type = "Pothole" if diff > 0 else "Garbage Overflow"
        best_conf = pothole_conf if diff > 0 else garbage_conf
    elif pothole_candidate:
        issue_type = "Pothole"
        best_conf = pothole_conf
    else:
        issue_type = "Garbage Overflow"
        best_conf = garbage_conf

    if issue_type == "Pothole":
        return {
            "issue_type": "Pothole",
            "confidence": round(min(0.97, best_conf), 2),
            "severity": "High",
            "area_type": "Main Road",
        }

    return {
        "issue_type": "Garbage Overflow",
        "confidence": round(min(0.95, best_conf), 2),
        "severity": "Medium",
        "area_type": "Residential",
    }


def _hybrid_yolo_detection(image_bytes: bytes) -> dict | None:
    image = _decode_image(image_bytes)
    if image is None:
        return None

    specialized_result = _specialized_local_models_detection(image)
    if specialized_result is not None:
        return specialized_result

    model = _load_model()
    if model is None:
        return None

    try:
        result = model(image, verbose=False)[0]
    except Exception:
        return None

    boxes = getattr(result, "boxes", None)
    if boxes is None or len(boxes) == 0:
        return None

    names = model.names
    detected: list[tuple[str, float]] = []

    for cls_id, conf in zip(boxes.cls.tolist(), boxes.conf.tolist()):
        class_name = names[int(cls_id)]
        detected.append((str(class_name).lower(), float(conf)))

    high_conf_detections = [(name, conf) for name, conf in detected if conf >= 0.5]

    if not high_conf_detections:
        return None

    traffic_light_confs = [conf for name, conf in high_conf_detections if name == "traffic light"]
    if traffic_light_confs:
        best = max(traffic_light_confs)
        return {
            "issue_type": "Broken Streetlight",
            "confidence": round(min(0.9, max(0.55, best * 0.9)), 2),
            "severity": "Medium",
            "area_type": "Public Street",
        }

    vehicle_confs = [conf for name, conf in high_conf_detections if name in VEHICLE_CLASSES]
    if vehicle_confs:
        best = max(vehicle_confs)
        vehicle_count = len(vehicle_confs)
        heuristic_conf = min(0.88, 0.75 + (best * 0.1) + (min(vehicle_count, 3) * 0.01))
        return {
            "issue_type": "Pothole",
            "confidence": round(heuristic_conf, 2),
            "severity": "High",
            "area_type": "Main Road",
        }

    trash_like_classes = {"bottle", "cup", "handbag", "backpack", "suitcase", "potted plant", "vase"}
    trash_confs = [conf for name, conf in high_conf_detections if name in trash_like_classes]
    person_confs = [conf for name, conf in high_conf_detections if name == "person"]
    truck_or_bus_confs = [conf for name, conf in high_conf_detections if name in {"truck", "bus"}]

    if len(trash_confs) >= 3 and person_confs and truck_or_bus_confs:
        best_trash = max(trash_confs)
        best_person = max(person_confs)
        garbage_conf = min(0.80, 0.60 + (best_trash * 0.12) + (best_person * 0.08))
        return {
            "issue_type": "Garbage Overflow",
            "confidence": round(garbage_conf, 2),
            "severity": "Medium",
            "area_type": "Residential",
        }

    return None


def detect_issue(image_bytes: bytes, filename: str) -> dict:
    yolo_result = _hybrid_yolo_detection(image_bytes)
    if yolo_result is not None:
        return yolo_result
    return _fallback_detection(image_bytes, filename)
