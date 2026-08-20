from urllib.request import Request, urlopen
from urllib.error import HTTPError
from api_key import GROK_API_KEY

url = "https://api.x.ai/v1/models"

request = Request(
    url,
    headers={
        "Authorization": f"Bearer {GROK_API_KEY}"
    }
)

try:
    with urlopen(request, timeout=30) as response:
        print("API KEY IS WORKING")
        print(response.status)

except HTTPError as error:
    print("API KEY ERROR")
    print(error.read().decode("utf-8", errors="ignore"))