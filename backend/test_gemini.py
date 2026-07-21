import os
import traceback
from dotenv import load_dotenv
from google import genai

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

print("API Key Loaded:", "Yes" if api_key else "No")

if api_key:
    print("Key Prefix:", api_key[:8])

try:
    client = genai.Client(api_key=api_key)

    response = client.models.generate_content(
        model="gemini-3.5-flash",
        contents="Say hello in one sentence."
    )

    print("\n✅ Gemini Response:")
    print(response.text)

except Exception:
    print("\n❌ Error:")
    traceback.print_exc()