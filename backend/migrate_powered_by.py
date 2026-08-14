"""One-time migration: add powered_by_* columns to quotetemplate."""
import sqlite3

db = sqlite3.connect('quotepro.db')
cur = db.cursor()

cols = [row[1] for row in cur.execute('PRAGMA table_info(quotetemplate)').fetchall()]
print('Existing cols:', cols)

to_add = [
    ('powered_by_text',  'TEXT',    'Powered by Vedavakya'),
    ('powered_by_font',  'TEXT',    'Helvetica-Bold'),
    ('powered_by_size',  'REAL',    '18.0'),
    ('powered_by_color', 'TEXT',    '#94a3b8'),
    ('powered_by_align', 'TEXT',    'right'),
]

for col, coltype, default in to_add:
    if col not in cols:
        cur.execute(f"ALTER TABLE quotetemplate ADD COLUMN {col} {coltype} DEFAULT '{default}'")
        print(f'Added column: {col}')
    else:
        print(f'Column already exists: {col}')

db.commit()
db.close()
print('Migration complete.')
