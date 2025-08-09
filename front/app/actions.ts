'use server'

function sortByPopularity(movies: any[]) {
    return movies.sort((a, b) => b.popularity - a.popularity);
}


export async function publicText(formData: FormData) {
    const text = formData.get('text') as string;

    const response = await fetch('http://localhost:8000/search', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text })
    });

    const result = await response.json();

    const sortedMovies = Array.isArray(result.movies)
        ? sortByPopularity(result.movies)
        : [];

    const finalResult = {
        title: result.title || 'Untitled Collection',
        movies: sortedMovies
    };

    console.log(finalResult);
    return finalResult;
}