import firebase_admin
from firebase_admin import credentials
import os
import json
import threading
from django.conf import settings


_init_lock = threading.Lock()


def initialize_firebase():
    """Initialise the default Firebase app once (safe to call on every request)."""
    if firebase_admin._apps:
        return

    with _init_lock:
        if firebase_admin._apps:
            return

        firebase_key = os.environ.get("FIREBASE_SERVICE_ACCOUNT")

        # ✅ Production (Render)
        if firebase_key:
            cred = credentials.Certificate(json.loads(firebase_key))

        # ✅ Local Development
        else:
            cred = credentials.Certificate(
                os.path.join(settings.BASE_DIR, "firebase-service-account.json")
            )

        firebase_admin.initialize_app(cred)
