import json
import os

log_path = r"C:\Users\shado\.gemini\antigravity\brain\555171d3-3398-4e66-9690-7d2da80b7c35\.system_generated\logs\transcript.jsonl"
if os.path.exists(log_path):
    print("Found transcript file")
    with open(log_path, "r", encoding="utf-8") as f:
        for i, line in enumerate(f):
            try:
                obj = json.loads(line)
                if obj.get("source") == "USER_EXPLICIT":
                    print(f"\n--- User Step {obj.get('step_index')} ---")
                    print(obj.get("content"))
            except Exception as e:
                pass
else:
    print("Transcript file not found")
