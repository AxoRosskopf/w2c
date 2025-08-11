
import requests
import os
import json

from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI
from fastapi.responses import StreamingResponse
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from pydantic import BaseModel
from urllib.parse import quote
from ollama import chat
from models import StreamAssembler


load_dotenv()
val_key = os.getenv("TMDB_BEARER_TOKEN")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class TextDesc(BaseModel):
    text: str

class Movie(BaseModel):
    title: str
    year: int | None

system_prompt = """
You are a format-strict assistant. Follow these rules EXACTLY:
- Output ONLY the required tags and values, nothing else.
- Use the exact tags shown and do NOT add, rename, or remove tags.
- Wrap every value in double quotes.
- Provide exactly 10 movies and one collection title (max 4 words).
- Each movie year must be 4 digits.
- No extra text, no blank lines, no commentary.
- End output with \end_movies.
Structure to produce:
\start_title "<collection_title_max_4_words>" \end_title
\start_movies
\start_movie_title_1 "<movie_title>" \end_movie_title_1
\start_movie_year_1 "<4_digit_year>" \end_movie_year_1
\start_movie_title_2 "<movie_title>" \end_movie_title_2
\start_movie_year_2 "<4_digit_year>" \end_movie_year_2
...
\start_movie_title_10 "<movie_title>" \end_movie_title_10
\start_movie_year_10 "<4_digit_year>" \end_movie_year_10
\end_movies
"""

def top_movies(user_prompt):
    stream = chat(
            model='llama3',
            messages=[
                {"role":"system","content": system_prompt},
                {"role":"user","content": user_prompt}
            ],
            stream=True
        )
    assembler = StreamAssembler()
    i = 0
    actual_movie = None
    print("[Streaming] Started generating movies...")
    for chunk in stream:
        content_chunk = chunk.get('message', {}).get('content')
        if not content_chunk:
            continue
        assembled = assembler.feed(content_chunk)
        if assembled and i == 0:
            yield json.dumps({"collection_title": assembled}) + "\n"
            i += 1
        elif assembled and i % 2 == 1:
            actual_movie = Movie(title=assembled, year=None)
            i += 1
        elif assembled and i % 2 == 0:
            actual_movie.year = assembled
            print(f"[@] api call for: {actual_movie}")
            tmdb_data = collect_movies_from_tmdb(actual_movie.title, actual_movie.year)
            yield json.dumps(tmdb_data)+ "\n"
            print(f"\033[92m[>] streaming: {actual_movie}\033[0m")
            actual_movie = None
            i += 1


def collect_movies_from_tmdb(movie, year):
    query = quote(movie)
    url = f'https://api.themoviedb.org/3/search/movie?query={query}&include_adult=false&language=en-US&page=1&year={year}'
    headers = {
        "accept": "application/json",
        "Authorization": f"Bearer {val_key}"
    }
    response = requests.get(url, headers=headers)
    if response.status_code == 200:
        data = response.json()
        results = data.get("results", [])
        if results:
            print(f"[&] get TMDB data for: {movie} ({year})")
            return results[0]

    return None


@app.post('/search')
async def process_text(body: TextDesc):
    return StreamingResponse(
        top_movies(body.text),
        media_type="application/json",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        }
    )

@app.websocket("/ws/search")
async def websocket_search(websocket: WebSocket):
    await websocket.accept()
    try:
        data = await websocket.receive_text()
        for chunk in top_movies(data):
            await websocket.send_text(chunk)
    except WebSocketDisconnect:
        print("WebSocket disconnected")