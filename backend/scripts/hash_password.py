"""
Usage: python scripts/hash_password.py <password>
Outputs an Argon2 hash suitable for ADMIN_CONFIG__PASSWORD_HASH in env/backend.env.

Note: $ signs in the hash must be doubled ($$) in env/backend.env because
docker compose interpolates $ as a variable reference in env_file values.
"""
import sys
from argon2 import PasswordHasher

if len(sys.argv) != 2:
    print("Usage: python scripts/hash_password.py <password>")
    sys.exit(1)

print(PasswordHasher().hash(sys.argv[1]))
