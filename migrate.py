"""
Database migration — safely adds any missing columns to existing tables.
Run this once whenever models.py is updated but the DB already exists.
"""
import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).parent / "backend" / "quotepro.db"


def add_column_if_missing(cursor, table: str, column: str, col_type: str, default=None):
    cursor.execute(f"PRAGMA table_info({table})")
    existing = [row[1] for row in cursor.fetchall()]
    if column not in existing:
        if default is not None:
            cursor.execute(f"ALTER TABLE {table} ADD COLUMN {column} {col_type} DEFAULT '{default}'")
        else:
            cursor.execute(f"ALTER TABLE {table} ADD COLUMN {column} {col_type}")
        print(f"  + Added '{column}' to '{table}'")
    else:
        print(f"  [OK] '{column}' already in '{table}'")


def run_migration():
    if not DB_PATH.exists():
        print(f"Database not found at {DB_PATH}. It will be created fresh on next server start.")
        return

    conn = sqlite3.connect(str(DB_PATH))
    cursor = conn.cursor()

    print("\n=== Running Database Migration ===\n")

    # ── product table ──────────────────────────────────────────────
    print("[product]")
    add_column_if_missing(cursor, "product", "sku",                  "VARCHAR", "")
    add_column_if_missing(cursor, "product", "scope_of_work",        "VARCHAR", "")
    add_column_if_missing(cursor, "product", "unit",                 "VARCHAR", "Nos")
    add_column_if_missing(cursor, "product", "default_unit_price",   "FLOAT",   0)
    add_column_if_missing(cursor, "product", "tax_category",         "VARCHAR", "18% GST")
    add_column_if_missing(cursor, "product", "default_description",  "VARCHAR", "")

    # ── client table ───────────────────────────────────────────────
    print("\n[client]")
    add_column_if_missing(cursor, "client", "name",    "VARCHAR", "")
    add_column_if_missing(cursor, "client", "company", "VARCHAR", "")
    add_column_if_missing(cursor, "client", "email",   "VARCHAR", "")
    add_column_if_missing(cursor, "client", "phone",   "VARCHAR", "")
    add_column_if_missing(cursor, "client", "address", "VARCHAR", "")
    add_column_if_missing(cursor, "client", "contact_person", "VARCHAR", "")
    add_column_if_missing(cursor, "client", "city",           "VARCHAR", "")
    add_column_if_missing(cursor, "client", "state_name",     "VARCHAR", "")
    add_column_if_missing(cursor, "client", "state_code",     "VARCHAR", "")
    add_column_if_missing(cursor, "client", "gst_no",         "VARCHAR", "")

    # ── company table ──────────────────────────────────────────────
    print("\n[company]")
    add_column_if_missing(cursor, "company", "name",          "VARCHAR", "My Company")
    add_column_if_missing(cursor, "company", "email",         "VARCHAR", "")
    add_column_if_missing(cursor, "company", "mobile",        "VARCHAR", "")
    add_column_if_missing(cursor, "company", "gst_no",        "VARCHAR", "")
    add_column_if_missing(cursor, "company", "address",       "VARCHAR", "")
    add_column_if_missing(cursor, "company", "city",          "VARCHAR", "")
    add_column_if_missing(cursor, "company", "state_name",    "VARCHAR", "")
    add_column_if_missing(cursor, "company", "state_code",    "VARCHAR", "")
    add_column_if_missing(cursor, "company", "pan_no",        "VARCHAR", "")
    add_column_if_missing(cursor, "company", "contact_person",     "VARCHAR", "")
    add_column_if_missing(cursor, "company", "logo_path",          "VARCHAR", "")
    add_column_if_missing(cursor, "company", "default_terms",      "VARCHAR", "")
    add_column_if_missing(cursor, "company", "default_salutation", "VARCHAR", "Dear Sir/Madam")
    add_column_if_missing(cursor, "company", "quote_prefix",       "VARCHAR", "QT")
    add_column_if_missing(cursor, "company", "quote_start_number", "INTEGER", 1)
    add_column_if_missing(cursor, "company", "quote_digit_count",  "INTEGER", 3)
    add_column_if_missing(cursor, "company", "quote_include_year", "BOOLEAN", 1)
    add_column_if_missing(cursor, "company", "quote_numbering_type", "VARCHAR", "Automatic")
    add_column_if_missing(cursor, "company", "quote_renumber_frequency", "VARCHAR", "Never")
    add_column_if_missing(cursor, "company", "quote_embed_year", "VARCHAR", "no")
    add_column_if_missing(cursor, "company", "quote_year_separator", "VARCHAR", "-")
    add_column_if_missing(cursor, "company", "quote_year_position", "VARCHAR", "prefix")
    add_column_if_missing(cursor, "company", "quote_suffix", "VARCHAR", "")
    add_column_if_missing(cursor, "company", "quote_fix_length", "BOOLEAN", 0)
    add_column_if_missing(cursor, "company", "quote_padding_char", "VARCHAR", "0")
    add_column_if_missing(cursor, "company", "subjects_list",      "VARCHAR", "")

    # ── quotation table ────────────────────────────────────────────
    print("\n[quotation]")
    add_column_if_missing(cursor, "quotation", "ref_no",              "VARCHAR", "")
    add_column_if_missing(cursor, "quotation", "quote_date",          "VARCHAR", "")
    add_column_if_missing(cursor, "quotation", "valid_until",         "VARCHAR", "")
    add_column_if_missing(cursor, "quotation", "client_id",           "INTEGER",  None)
    add_column_if_missing(cursor, "quotation", "client_name",         "VARCHAR", "")
    add_column_if_missing(cursor, "quotation", "client_address",      "VARCHAR", "")
    add_column_if_missing(cursor, "quotation", "client_contact_person","VARCHAR", "")
    add_column_if_missing(cursor, "quotation", "client_city",          "VARCHAR", "")
    add_column_if_missing(cursor, "quotation", "client_state_name",    "VARCHAR", "")
    add_column_if_missing(cursor, "quotation", "client_state_code",    "VARCHAR", "")
    add_column_if_missing(cursor, "quotation", "client_gst_no",        "VARCHAR", "")
    add_column_if_missing(cursor, "quotation", "subject",             "VARCHAR", "")
    add_column_if_missing(cursor, "quotation", "salutation",          "VARCHAR", "Dear Sir/Madam")
    add_column_if_missing(cursor, "quotation", "introduction",        "VARCHAR", "")
    add_column_if_missing(cursor, "quotation", "custom_scope_of_work","VARCHAR", "")
    add_column_if_missing(cursor, "quotation", "subtotal",            "FLOAT",    0)
    add_column_if_missing(cursor, "quotation", "gst_rate",            "FLOAT",    18)
    add_column_if_missing(cursor, "quotation", "gst_amount",          "FLOAT",    0)
    add_column_if_missing(cursor, "quotation", "gross_total",         "FLOAT",    0)
    add_column_if_missing(cursor, "quotation", "tax_type",            "VARCHAR", "IGST")
    add_column_if_missing(cursor, "quotation", "cgst_amount",         "FLOAT",    0)
    add_column_if_missing(cursor, "quotation", "sgst_amount",         "FLOAT",    0)
    add_column_if_missing(cursor, "quotation", "igst_amount",         "FLOAT",    0)
    add_column_if_missing(cursor, "quotation", "amount_in_words",     "VARCHAR", "")
    add_column_if_missing(cursor, "quotation", "terms_conditions",    "VARCHAR", "")
    add_column_if_missing(cursor, "quotation", "status",              "VARCHAR", "Draft")
    add_column_if_missing(cursor, "quotation", "created_at",          "VARCHAR", "")
    add_column_if_missing(cursor, "quotation", "updated_at",          "VARCHAR", "")

    # ── quoteitem table ────────────────────────────────────────────
    print("\n[quoteitem]")
    add_column_if_missing(cursor, "quoteitem", "quotation_id", "INTEGER", None)
    add_column_if_missing(cursor, "quoteitem", "s_no",         "INTEGER", 1)
    add_column_if_missing(cursor, "quoteitem", "particulars",  "VARCHAR", "")
    add_column_if_missing(cursor, "quoteitem", "description",  "VARCHAR", "")
    add_column_if_missing(cursor, "quoteitem", "scope_of_work","VARCHAR", "")
    add_column_if_missing(cursor, "quoteitem", "unit",         "VARCHAR", "Nos")
    add_column_if_missing(cursor, "quoteitem", "qty",          "FLOAT",   0)
    add_column_if_missing(cursor, "quoteitem", "unit_price",   "FLOAT",   0)
    add_column_if_missing(cursor, "quoteitem", "total_price",  "FLOAT",   0)

    # ── quotetemplate table ─────────────────────────────────────────
    print("\n[quotetemplate]")
    add_column_if_missing(cursor, "quotetemplate", "primary_color",       "VARCHAR", "#4F46E5")
    add_column_if_missing(cursor, "quotetemplate", "accent_color",        "VARCHAR", "#312E81")
    add_column_if_missing(cursor, "quotetemplate", "theme_name",         "VARCHAR", "professional")
    add_column_if_missing(cursor, "quotetemplate", "show_logo",           "BOOLEAN", 1)
    add_column_if_missing(cursor, "quotetemplate", "show_salutation",     "BOOLEAN", 1)
    add_column_if_missing(cursor, "quotetemplate", "show_introduction",   "BOOLEAN", 1)
    add_column_if_missing(cursor, "quotetemplate", "show_scope_of_work",  "BOOLEAN", 1)
    add_column_if_missing(cursor, "quotetemplate", "show_bank_details",   "BOOLEAN", 0)
    add_column_if_missing(cursor, "quotetemplate", "show_signature_block","BOOLEAN", 1)
    add_column_if_missing(cursor, "quotetemplate", "show_stamp_placeholder", "BOOLEAN", 0)
    add_column_if_missing(cursor, "quotetemplate", "boq_show_sku",        "BOOLEAN", 0)
    add_column_if_missing(cursor, "quotetemplate", "boq_show_scope",      "BOOLEAN", 1)
    add_column_if_missing(cursor, "quotetemplate", "boq_show_tax",        "BOOLEAN", 0)
    add_column_if_missing(cursor, "quotetemplate", "footer_text",         "VARCHAR", "Thank you for your business!")
    add_column_if_missing(cursor, "quotetemplate", "bank_name",           "VARCHAR", "")
    add_column_if_missing(cursor, "quotetemplate", "bank_account_no",     "VARCHAR", "")
    add_column_if_missing(cursor, "quotetemplate", "bank_ifsc",           "VARCHAR", "")
    add_column_if_missing(cursor, "quotetemplate", "bank_branch",         "VARCHAR", "")
    add_column_if_missing(cursor, "quotetemplate", "validity_days",       "INTEGER", 7)
    add_column_if_missing(cursor, "quotetemplate", "date_format",         "VARCHAR", "DD-MM-YYYY")
    add_column_if_missing(cursor, "quotetemplate", "scope_max_items",     "INTEGER", 6)
    add_column_if_missing(cursor, "quotetemplate", "show_top_border",     "BOOLEAN", 0)
    add_column_if_missing(cursor, "quotetemplate", "show_page_border",    "BOOLEAN", 1)
    add_column_if_missing(cursor, "quotetemplate", "company_name_bold",   "BOOLEAN", 1)

    # Advanced styling columns
    add_column_if_missing(cursor, "quotetemplate", "header_style",         "VARCHAR", "classic_left_right")
    add_column_if_missing(cursor, "quotetemplate", "comp_name_color",      "VARCHAR", "#2563eb")
    add_column_if_missing(cursor, "quotetemplate", "comp_name_font",       "VARCHAR", "Helvetica-Bold")
    add_column_if_missing(cursor, "quotetemplate", "comp_name_size",       "FLOAT",   18.0)
    add_column_if_missing(cursor, "quotetemplate", "subject_color",        "VARCHAR", "#0f172a")
    add_column_if_missing(cursor, "quotetemplate", "subject_font",         "VARCHAR", "Helvetica-Bold")
    add_column_if_missing(cursor, "quotetemplate", "subject_size",         "FLOAT",   11.0)
    add_column_if_missing(cursor, "quotetemplate", "scope_heading_color",  "VARCHAR", "#0f172a")
    add_column_if_missing(cursor, "quotetemplate", "scope_heading_font",   "VARCHAR", "Helvetica-Bold")
    add_column_if_missing(cursor, "quotetemplate", "scope_heading_size",   "FLOAT",   10.5)
    add_column_if_missing(cursor, "quotetemplate", "heading_color",        "VARCHAR", "#0f172a")
    add_column_if_missing(cursor, "quotetemplate", "heading_font",         "VARCHAR", "Helvetica-Bold")
    add_column_if_missing(cursor, "quotetemplate", "heading_size",         "FLOAT",   10.5)
    add_column_if_missing(cursor, "quotetemplate", "body_text_size",       "FLOAT",   9.0)
    add_column_if_missing(cursor, "quotetemplate", "table_cell_size",      "FLOAT",   8.5)
    add_column_if_missing(cursor, "quotetemplate", "table_header_size",     "FLOAT",   9.0)

    # ── Add super_user_id to all tables ─────────────────────────────
    print("\n[Adding super_user_id columns]")
    add_column_if_missing(cursor, "user",          "super_user_id", "INTEGER", None)
    add_column_if_missing(cursor, "company",       "super_user_id", "INTEGER", None)
    add_column_if_missing(cursor, "client",        "super_user_id", "INTEGER", None)
    add_column_if_missing(cursor, "product",       "super_user_id", "INTEGER", None)
    add_column_if_missing(cursor, "quotation",     "super_user_id", "INTEGER", None)
    add_column_if_missing(cursor, "quotetemplate",  "super_user_id", "INTEGER", None)

    # ── Backfill super_user_id data ───────────────────────────────
    cursor.execute("SELECT id FROM user WHERE role IN ('super_user', 'SUPER_USER') LIMIT 1")
    first_su = cursor.fetchone()
    if first_su:
        su_id = first_su[0]
        print(f"\nFound existing SUPER_USER with ID: {su_id}. Backfilling data...")
        
        # Update user.super_user_id
        cursor.execute("UPDATE user SET super_user_id = id WHERE role IN ('super_user', 'SUPER_USER') AND super_user_id IS NULL")
        cursor.execute("UPDATE user SET super_user_id = ? WHERE role NOT IN ('super_user', 'SUPER_USER') AND super_user_id IS NULL", (su_id,))
        
        # Update others
        for table in ["company", "client", "product", "quotation", "quotetemplate"]:
            cursor.execute(f"UPDATE {table} SET super_user_id = ? WHERE super_user_id IS NULL", (su_id,))
            print(f"  * Backfilled '{table}' table")
    else:
        print("\nNo existing SUPER_USER found to backfill. Clean database state.")

    conn.commit()
    conn.close()
    print("\n=== Migration complete! ===\n")


if __name__ == "__main__":
    run_migration()
