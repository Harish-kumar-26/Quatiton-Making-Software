# Vedavakya Quotation Management System

A professional, full-stack quotation and invoice management application built with a React frontend and a FastAPI/SQLite backend.

## Features

- **Professional A4 PDF Generation:** Beautiful, mathematically accurate PDF invoices using ReportLab.
- **Smart Formatting:** Unified GST layout, intelligent integer rounding, and automated "Amount in Words" translation for Indian Currency.
- **Bulk Data Imports:** Upload products (Catalog) and customers (CRM) instantly via CSV templates.
- **Robust Security & Multi-Tenancy:** Super-Admin/Tenant isolation to keep client data perfectly isolated and secure.
- **Automated Backups:** Automated database snapshotting on shutdown and a sleek manual 1-click recovery dashboard.

## Getting Started

### Prerequisites

Ensure you have the following installed on your system:
- **Python 3.10+** (Added to your system PATH)
- **Node.js & npm** (Latest LTS version)

### Initial Setup & Updating

We have bundled an automated setup script to make installation effortless.

1. Double-click the **`setup.bat`** file in the root directory.
2. The script will automatically:
   - Check your prerequisites.
   - Create an isolated Python virtual environment (`backend/venv`).
   - Install all backend dependencies securely.
   - Install all frontend React dependencies.
   - Set up the necessary output directories for your PDFs.

*Note: You can run `setup.bat` at any time to act as an Updater. It will intelligently upgrade your dependencies to the latest versions without wiping your data.*

### Running the Application

You have two powerful ways to run the application depending on your needs:

#### 1. Local Mode (This PC Only)
Double-click **`start.bat`**
- Runs the application safely on your local computer.
- Opens your browser to the local frontend interface.

#### 2. Network Mode (PC + Mobile/Tablet)
Double-click **`host.bat`**
- Broadcasts the application over your local Wi-Fi/LAN network.
- Displays the specific IP address you can type into your mobile phone or tablet to access the app wirelessly while walking around the office!

## Project Structure

- `/backend` - FastAPI Python Server, SQLite Database (`quotepro.db`), and PDF Rendering Engine.
- `/frontend` - React/Vite web application and user interface.
- `/output` - Location where generated PDF quotations are safely duplicated and saved for easy access.

## Technologies Used
- **Frontend:** React, Vite, JavaScript, Custom CSS
- **Backend:** FastAPI, Python, SQLModel, SQLite
- **PDF Engine:** ReportLab

---
*Developed for Vedavakya Services.*
