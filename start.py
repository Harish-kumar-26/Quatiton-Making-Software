import os
import sys
import subprocess
import threading
import time

def run_backend():
    print("[1/2] Starting Backend...")
    backend_dir = os.path.join(os.path.dirname(__file__), "backend")
    
    # Path to the virtual environment's python executable
    if os.name == 'nt':
        python_exe = os.path.join(backend_dir, "venv", "Scripts", "python.exe")
    else:
        python_exe = os.path.join(backend_dir, "venv", "bin", "python")
        
    if not os.path.exists(python_exe):
        print("\nERROR: Backend virtual environment not found!")
        print("Please run setup.bat first to create the environment.")
        sys.exit(1)
        
    # Run uvicorn from the venv
    subprocess.run([python_exe, "-m", "uvicorn", "main:app", "--host", "127.0.0.1", "--port", "8000", "--reload"], cwd=backend_dir)

def run_frontend():
    print("[2/2] Starting Frontend...")
    frontend_dir = os.path.join(os.path.dirname(__file__), "frontend")
    
    # Give the backend a few seconds to start up first
    time.sleep(3)
    
    print("\nApp will open automatically in your browser at: http://localhost:5173")
    print("Press Ctrl+C in this terminal to stop both servers.\n")
    
    # Use npm.cmd on Windows, npm on Mac/Linux
    npm_cmd = "npm.cmd" if os.name == 'nt' else "npm"
    subprocess.run([npm_cmd, "run", "dev", "--", "--open"], cwd=frontend_dir)

if __name__ == "__main__":
    print("\n==========================================")
    print("   VEDAVAKYA - Starting via Python")
    print("==========================================\n")
    
    # Ensure necessary output directories exist
    output_dir = os.path.join(os.path.dirname(__file__), "output")
    backend_output = os.path.join(os.path.dirname(__file__), "backend", "output")
    os.makedirs(output_dir, exist_ok=True)
    os.makedirs(backend_output, exist_ok=True)

    try:
        # Start both processes in parallel using threads
        backend_thread = threading.Thread(target=run_backend)
        frontend_thread = threading.Thread(target=run_frontend)
        
        # Set as daemon threads so they exit when the main program exits
        backend_thread.daemon = True
        frontend_thread.daemon = True
        
        backend_thread.start()
        frontend_thread.start()
        
        # Keep the main thread alive to catch KeyboardInterrupt (Ctrl+C)
        while True:
            time.sleep(1)
            
    except KeyboardInterrupt:
        print("\n\nShutting down Vedavakya servers...")
        sys.exit(0)
