import sqlite3

db_path = r"c:\Users\shado\Documents\GitHub\App\backend\quotepro.db"
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

# Get all triggers
cursor.execute("SELECT name, tbl_name, sql FROM sqlite_master WHERE type='trigger';")
triggers = cursor.fetchall()
print("Triggers in DB:", triggers)

conn.close()
