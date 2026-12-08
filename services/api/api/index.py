import sys
from pathlib import Path

API_DIR = str(Path(__file__).resolve().parent.parent)
if API_DIR not in sys.path:
    sys.path.insert(0, API_DIR)

from main import app  # noqa: E402, F401
