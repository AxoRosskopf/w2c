"use client"
import React, { createContext, useContext, useState, useEffect, useRef } from "react";

interface MovieSearchContextType {
  query: string;
  setQuery: (q: string) => void;
  movies: any[];
  title: string;
  status: "idle" | "connecting" | "streaming" | "done" | "error";
}

const MovieSearchContext = createContext<MovieSearchContextType | undefined>(undefined);

const WS_URL = typeof window !== 'undefined' && window.location.protocol === 'https:'
  ? 'wss://localhost:8000/ws/search'
  : 'ws://localhost:8000/ws/search';

  export const MovieSearchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [query, setQuery] = useState<string>('');
    const [movies, setMovies] = useState<any[]>([]);
    const [title, setTitle] = useState<string>('');
    const [status, setStatus] = useState<"idle" | "connecting" | "streaming" | "done" | "error">("idle");
    const wsRef = useRef<WebSocket | null>(null);
    useEffect(() => {
        if (!query) {
        setMovies([]);
        setTitle('');
        setStatus('idle');
        return;
        }

        if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
        }

        setMovies([]);
        setTitle('');
        setStatus('connecting');

        const ws = new WebSocket(WS_URL);
        wsRef.current = ws;

        ws.onopen = () => {
        setStatus('streaming');
        ws.send(query);
        };

        ws.onmessage = (event) => {
        try {
            const json = JSON.parse(event.data);
            if (json && json.collection_title && typeof json.collection_title === 'string') {
            setTitle(json.collection_title);
            } else {
            setMovies(prev => json ? [...prev, json] : prev);
            }
        } catch (err) {
            console.error('Error parsing WS message:', err, event.data);
        }
        };

        ws.onerror = (err) => {
        console.error('WebSocket error', err);
        setStatus('error');
        };

        ws.onclose = () => {
        if (status !== 'error') setStatus('done');
        };

        return () => {
        ws.close();
        wsRef.current = null;
        };
    }, [query]);

    return(
    <MovieSearchContext.Provider value={{ query, setQuery, movies, title, status }}>
      {children}
    </MovieSearchContext.Provider>
    )
    
  }

export const useMovieSearch = () => {
  const context = useContext(MovieSearchContext);
  if (!context) throw new Error("useMovieSearch must be used within a MovieSearchProvider");
  return context;
};