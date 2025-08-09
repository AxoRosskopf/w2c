'use client';
import { useParams } from 'next/navigation';
import { useMemo } from 'react';

export default function Page() {
  const { id } = useParams();

  // Evita recalcular la URL cada render
  const src = useMemo(
    () => `https://vidsrc.cc/v3/embed/movie/${id}?autoPlay=true`,
    [id]
  );

  return (
    <div style={{width: '99.5vw', backgroundColor:'#131314' }}>
    <iframe
        src={src}
        style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        border: 'none'
        }}
        allow="autoplay; fullscreen"
        allowFullScreen
        title="Video player"
    />
    </div>
  );
}
