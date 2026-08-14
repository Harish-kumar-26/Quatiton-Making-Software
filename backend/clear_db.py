import sqlite3
import os

db_path = os.path.join(os.path.dirname(__file__), 'quotepro.db')
conn = sqlite3.connect(db_path)
conn.execute('DELETE FROM user')
conn.execute('DELETE FROM invitation')
conn.commit()
conn.close()
print("Database cleared of users and invitations successfully.")
