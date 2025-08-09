import json
import ollama
import re
from dotenv import load_dotenv
from fastapi import FastAPI
from pydantic import BaseModel
from urllib.parse import quote
import requests
import os


load_dotenv()
val_key = os.getenv("TMDB_BEARER_TOKEN")

app = FastAPI()

class TextDesc(BaseModel):
    text: str

base_prompt = """List exactly 25 movies that <<USER_TOPIC>>. 
Also create a short, creative collection title (maximum 4 words).
Respond ONLY with valid JSON, using EXACTLY this structure and key names:
{
  "title": "<collection_title_max_4_words>",
  "movies": [
    { "movie": "<movie_title>", "year": <4_digit_year> },
    ...(exactly 25 items total)
  ]
}
STRICT RULES:
1. Always include the key "title" before the title string.
2. Do not place the title as a standalone value — it must be in "title".
3. Use double quotes (") for all strings.
4. Do not add any extra keys, comments, or text outside the JSON.
5. JSON must be syntactically valid.
"""

def extract_first_json(s):
    start = s.find('{')
    end = s.rfind('}')
    if start == -1 or end == -1:
        return None
    return s[start:end+1]


def top_movies(user_prompt):
    final_prompt = base_prompt.replace("<<USER_TOPIC>>", user_prompt)
    results = ollama.generate(model="llama3", prompt=final_prompt)
    raw_response = results['response']

    cleaned_response = re.sub(r"```(?:json)?\n?", "", raw_response)
    cleaned_response = re.sub(r"\n?```", "", cleaned_response).strip()
    json_text = extract_first_json(cleaned_response)

    try:
        json_output = json.loads(json_text)
        return json_output
    except json.JSONDecodeError as e:
        print("❌ Failed to parse JSON. Raw response:")
        print(json_text)
        print(f"Error: {e}")
        return None


def collect_movies_from_tmdb(movies):
    all_movies = []
    for movie_data in movies:
        query = quote(movie_data['movie'])
        url = f'https://api.themoviedb.org/3/search/movie?query={query}&include_adult=false&language=en-US&page=1&year={movie_data["year"]}'
        headers = {
            "accept": "application/json",
            "Authorization": f"Bearer {val_key}"
        }
        response = requests.get(url, headers=headers)
        if response.status_code == 200:
            data = response.json()
            results = data.get("results", [])
            if results:
                all_movies.append(results[0])

    return all_movies


@app.post('/search')
async def process_text(body: TextDesc):
    json_result = top_movies(body.text)
    if not json_result:
        return {"error": "Failed to generate movies"}

    tmdb_movies = collect_movies_from_tmdb(json_result["movies"])
    return {
        "title": json_result["title"],
        "movies": tmdb_movies
    }



