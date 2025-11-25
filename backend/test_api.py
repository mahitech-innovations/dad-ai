import requests
import time

BASE_URL = "http://localhost:8000"

def test_api():
    print("Testing API...")

    # 1. Upload Document
    print("\n1. Uploading document...")
    files = {'file': ('test.txt', 'This is a test document with some speling errors.', 'text/plain')}
    try:
        response = requests.post(f"{BASE_URL}/upload", files=files)
        if response.status_code == 200:
            data = response.json()
            session_id = data.get("session_id")
            print(f"✅ Upload successful. Session ID: {session_id}")
            print(f"Anomalies found: {len(data.get('anomalies', []))}")
        else:
            print(f"❌ Upload failed: {response.text}")
            return
    except Exception as e:
        print(f"❌ Connection failed: {e}")
        return

    # 2. Generate Report using Session ID
    print("\n2. Generating report...")
    report_req = {"session_id": session_id}
    try:
        response = requests.post(f"{BASE_URL}/report", json=report_req)
        if response.status_code == 200:
            print("✅ Report generation successful. Received Excel file.")
        else:
            print(f"❌ Report generation failed: {response.text}")
    except Exception as e:
        print(f"❌ Connection failed: {e}")

if __name__ == "__main__":
    # Wait for server to start
    time.sleep(2)
    test_api()
