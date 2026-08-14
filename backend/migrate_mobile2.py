import sqlite3
db = sqlite3.connect('quotepro.db')
cur = db.cursor()
cols = [r[1] for r in cur.execute('PRAGMA table_info(company)').fetchall()]
print('Existing:', cols)
if 'mobile2' not in cols:
    cur.execute('ALTER TABLE company ADD COLUMN mobile2 TEXT DEFAULT ""')
    print('Added: mobile2')
else:
    print('Already exists: mobile2')
db.commit()
db.close()
print('Done.')
