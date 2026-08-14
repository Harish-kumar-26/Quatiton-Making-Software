import json

transcript_path = r"C:\Users\shado\.gemini\antigravity\brain\c1117b3d-7c8a-4993-8d71-49f833135ff9\.system_generated\logs\transcript.jsonl"

try:
    with open(transcript_path, 'r', encoding='utf-8') as f:
        lines = f.readlines()
    print(f"Total steps in transcript: {len(lines)}")
    # print the last 20 user/model messages or tool results
    for idx, line in enumerate(lines[-20:]):
        try:
            step = json.loads(line)
            step_idx = step.get('step_index')
            source = step.get('source')
            stype = step.get('type')
            content = step.get('content', '')
            # Truncate content for display
            disp_content = content[:200] if content else ''
            print(f"Step {step_idx} | Source: {source} | Type: {stype} | Content: {disp_content}")
            if 'tool_calls' in step:
                for tc in step['tool_calls']:
                    print(f"  Tool Call: {tc.get('name')} -> {str(tc.get('arguments'))[:200]}")
        except Exception as e:
            print("Error parsing line:", e)
except Exception as e:
    print("Error reading transcript:", e)
