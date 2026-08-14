import json

transcript_path = r"C:\Users\shado\.gemini\antigravity\brain\c1117b3d-7c8a-4993-8d71-49f833135ff9\.system_generated\logs\transcript.jsonl"

try:
    with open(transcript_path, 'r', encoding='utf-8') as f:
        lines = f.readlines()
    print(f"Total steps: {len(lines)}")
    user_inputs = []
    for line in lines:
        try:
            step = json.loads(line)
            if step.get('type') == 'USER_INPUT':
                user_inputs.append(step)
        except:
            pass
    print(f"Total User Inputs: {len(user_inputs)}")
    for step in user_inputs[-15:]:
        print(f"Step {step.get('step_index')} | Content: {step.get('content')}")
except Exception as e:
    print(e)
