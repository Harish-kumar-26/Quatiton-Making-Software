import os
import sys
import uuid
import sqlite3
from datetime import datetime, timezone

# Database path
backend_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'backend'))
db_path = os.path.join(backend_path, 'quotepro.db')

def generate_key():
    print()
    print("  =========================================")
    print("    VEDAVAKYA - Super Admin Key Generator")
    print("  =========================================")
    print()
    print("  This tool generates a Super Admin")
    print("  activation key for first-time setup.")
    print()
    print("  -----------------------------------------")
    print("  Select User Access Validity (Starts when account is created):")
    print()
    print("    [1]  1 Minute   (for testing)")
    print("    [2]  1 Hour")
    print("    [3]  24 Hours")
    print("    [4]  7 Days")
    print("    [5]  1 Year")
    print()
    print("  -----------------------------------------")
    
    choice = input("  Enter 1-5: ").strip()
    
    expiry_map = {
        '1': 1,
        '2': 60,
        '3': 24 * 60,
        '4': 7 * 24 * 60,
        '5': 365 * 24 * 60,
    }
    
    label_map = {
        '1': '1 Minute',
        '2': '1 Hour',
        '3': '24 Hours',
        '4': '7 Days',
        '5': '1 Year',
    }
    
    if choice not in expiry_map:
        print("  Invalid choice. Exiting.")
        return
    
    validity_minutes = expiry_map[choice]
    
    # Generate key
    raw = uuid.uuid4().hex.upper()
    key = f"VEDA-{raw[:4]}-{raw[4:8]}"
    
    # Check DB exists
    if not os.path.exists(db_path):
        print(f"  Error: Database not found at {db_path}")
        print("  Run the application at least once first.")
        return
    
    try:
        conn = sqlite3.connect(db_path, timeout=10) # Added timeout to handle DB locks
        
        # Ensure validity_minutes column exists (migration)
        try:
            conn.execute("ALTER TABLE invitation ADD COLUMN validity_minutes INTEGER")
        except:
            pass  # Column already exists
            
        # Use -1 for created_by since the column might have a NOT NULL constraint from earlier
        conn.execute(
            "INSERT INTO invitation (activation_key, role, created_by, is_used, created_at, validity_minutes) VALUES (?, ?, ?, ?, ?, ?)",
            (key, 'SUPER_USER', -1, 0, datetime.now(timezone.utc).isoformat(), validity_minutes)
        )
        conn.commit()
        conn.close()
        
        print()
        print("  =========================================")
        print("  SUCCESS! Super Admin Key Generated")
        print("  =========================================")
        print()
        print(f"  Activation Key : {key}")
        print(f"  Role           : SUPER ADMIN")
        print(f"  Valid For      : {label_map[choice]} (countdown starts upon registration)")
        print()
        print("  -----------------------------------------")
        print("  Use this key on the Login page to")
        print("  register the first Super Admin account.")
        print("  =========================================")
        print()
    except Exception as e:
        print(f"\n  Failed: {e}")

if __name__ == "__main__":
    generate_key()
    input("  Press Enter to exit...")
