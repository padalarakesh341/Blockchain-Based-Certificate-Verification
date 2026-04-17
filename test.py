import urllib.request
import json
try:
    req = urllib.request.Request('http://localhost:8080/api/certificates', data=json.dumps({"recipientName":"Test", "courseName": "A", "issuerInfo": "O"}).encode('utf-8'), headers={'Content-Type': 'application/json'})
    r = urllib.request.urlopen(req)
    print(r.read().decode())
except Exception as e:
    print(e.read().decode())
