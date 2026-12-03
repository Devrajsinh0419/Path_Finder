import hashlib

from rest_framework.throttling import AnonRateThrottle, SimpleRateThrottle


class LoginRateThrottle(SimpleRateThrottle):
    """Limit password attempts per target account.

    Keyed on the submitted email rather than the client IP, so brute force against
    one account is slowed down no matter how many IPs (or spoofed X-Forwarded-For
    headers) the attacker uses, and users behind the same proxy don't share a bucket.
    """

    scope = "login"

    def get_cache_key(self, request, view):
        data = request.data if hasattr(request.data, "get") else {}
        email = str(data.get("email", "")).strip().lower()
        ident = email or self.get_ident(request)
        digest = hashlib.sha256(ident.encode("utf-8")).hexdigest()
        return self.cache_format % {"scope": self.scope, "ident": digest}


class RegisterRateThrottle(AnonRateThrottle):
    scope = "register"


class GoogleAuthRateThrottle(AnonRateThrottle):
    scope = "google_auth"
