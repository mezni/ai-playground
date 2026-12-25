import os
API_KEY = os.environ.get("API_KEY")

def get_users() -> list[str]:
    return ["Alice"]
