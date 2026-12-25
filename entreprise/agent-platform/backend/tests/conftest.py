import sys
from pathlib import Path

backend_root = Path(__file__).resolve().parents[1]
for path in (backend_root / "src", backend_root):
    path_str = str(path)
    if path_str not in sys.path:
        sys.path.insert(0, path_str)
