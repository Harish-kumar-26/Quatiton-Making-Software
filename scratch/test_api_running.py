import urllib.request
import json

try:
    response = urllib.request.urlopen("http://127.0.0.1:8000/")
    data = json.loads(response.read().decode('utf-8'))
    print("Backend check successful:", data)
except Exception as e:
    print("Backend check failed:", e)
