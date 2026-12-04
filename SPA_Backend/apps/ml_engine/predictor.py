import logging
import joblib
from pathlib import Path

logger = logging.getLogger(__name__)

# Get the absolute path to the model file
BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "model.pkl"

# Try to load the model, handle if it doesn't exist
try:
    model = joblib.load(MODEL_PATH)
    logger.info("Model loaded successfully from %s", MODEL_PATH)
except FileNotFoundError:
    logger.warning(
        "Model file not found at %s; using score-based fallback. "
        "Train it with: python apps/ml_engine/train_model.py", MODEL_PATH
    )
    model = None

def predict_domain(feature_dict):
    """
    Predict career domain based on subject scores
    
    Args:
        feature_dict: Dictionary with keys: frontend, backend, ai_ml, cybersecurity, 
                      data_science, mobile, devops, iot, blockchain, game_dev
    
    Returns:
        tuple: (predicted_domain, confidence)
    """
    if model is None:
        # Return a placeholder response when model isn't trained yet
        logger.debug("Model not loaded, using fallback logic")
        
        # Simple fallback: recommend based on highest score
        sorted_scores = sorted(feature_dict.items(), key=lambda x: x[1], reverse=True)
        if sorted_scores and sorted_scores[0][1] > 0:
            return sorted_scores[0][0], 0.0
        return "backend", 0.0
    
    # Ensure all required keys exist with default values
    required_keys = [
        'frontend', 'backend', 'ai_ml', 'cybersecurity', 'data_science',
        'mobile', 'devops', 'iot', 'blockchain', 'game_dev'
    ]
    
    feature_vector = []
    for key in required_keys:
        feature_vector.append(feature_dict.get(key, 0))
    
    logger.debug("Feature vector for prediction: %s", feature_vector)
    
    try:
        prediction = model.predict([feature_vector])[0]
        probs = model.predict_proba([feature_vector])[0]
        confidence = max(probs)
        
        return prediction, round(confidence * 100, 2)
    except Exception as e:
        logger.warning("Prediction error: %s", e)
        # Fallback to highest score
        sorted_scores = sorted(feature_dict.items(), key=lambda x: x[1], reverse=True)
        if sorted_scores and sorted_scores[0][1] > 0:
            return sorted_scores[0][0], 0.0
        return "backend", 0.0