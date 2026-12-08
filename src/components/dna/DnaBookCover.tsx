import React, { useState } from 'react';
import { ArchivalBookCover } from './ArchivalBookCover';

interface DnaBookCoverProps {
    src: string | null;
    title: string;
    author?: string | null;
    year: string;
    seed: number;
    width: number;
    height: number;
    isAudiobookSquare: boolean;
    eager?: boolean;
    priority?: 'high' | 'low' | 'auto';
}

export const DnaBookCover: React.FC<DnaBookCoverProps> = ({
    src,
    title,
    author,
    year,
    seed,
    width,
    height,
    isAudiobookSquare,
    eager = false,
    priority = 'auto'
}) => {
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const showImage = Boolean(src) && failedSrc !== src;
    const altText = author
        ? `${title} by ${author} (${year}) book cover`
        : `${title} (${year}) book cover`;

    return (
        <div
            className={`dna-cover-object${isAudiobookSquare ? ' is-square' : ' is-portrait'}`}
            style={{ aspectRatio: isAudiobookSquare ? '1 / 1' : '2 / 3' }}
        >
            {showImage && src ? (
                <img
                    src={src}
                    alt={altText}
                    width={width}
                    height={height}
                    loading={eager ? 'eager' : 'lazy'}
                    decoding="async"
                    fetchPriority={priority}
                    className="dna-cover-img"
                    draggable={false}
                    onError={() => setFailedSrc(src)}
                />
            ) : (
                <ArchivalBookCover title={title} author={author} year={year} seed={seed} />
            )}

            {/* Tactile left-edge spine crease & subtle light sheen */}
            <div className="dna-cover-spine" aria-hidden="true" />
        </div>
    );
};
