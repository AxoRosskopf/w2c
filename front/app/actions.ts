'use server'

export async function publicText(formData: FormData) {
    const text = formData.get('text') as string;
    console.log('Starting fetch with text:', text);
    const response = await fetch('http://localhost:8000/search', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text })
    });
    const reader = response.body?.getReader();
    console.log(reader);
    const decoder = new TextDecoder();
    let buffer = ''

    localStorage.removeItem('movies_title');
    localStorage.removeItem('movies_list');

    if (reader) {
        while (true) {
            const { done, value } = await reader.read();
            console.log(value);
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            let lines = buffer.split('\n');
            buffer = lines.pop() || '';
            for (const line of lines) {
                if (!line.trim()) continue;
                try{
                    const json = JSON.parse(line);
                    console.log(json);
                    if (json.title) {
                        localStorage.setItem('movies_title', json.collection_title);
                    } else {
                        const currentMovies = JSON.parse(localStorage.getItem('movies_list') || '[]');
                        currentMovies.push(json);
                        localStorage.setItem('movies_list', JSON.stringify(currentMovies));
                    }
                } catch (error) {
                    console.error("Error parsing JSON:", error);
                }
            }
        }
    }
}