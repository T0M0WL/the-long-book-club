import { primaryGenres, secondaryGenres } from '../data/curatedGenres';
import { FaSearch, FaTimes } from 'react-icons/fa';
import { useState, useEffect, useRef } from 'react';
import type { TouchEvent as ReactTouchEvent } from 'react';

interface FilterBarProps {
    selectedGenre: string;
    onGenreChange: (genre: string) => void;
    minLength: number;
    onLengthChange: (length: number) => void;
    sortBy: 'default' | 'length-desc' | 'length-asc';
    onSortChange: (sort: 'default' | 'length-desc' | 'length-asc') => void;
    searchTerm: string;
    onSearchChange: (term: string) => void;
    onClearAll: () => void;
}

export const FilterBar = ({
    selectedGenre,
    onGenreChange,
    minLength,
    onLengthChange,
    sortBy,
    onSortChange,
    searchTerm,
    onSearchChange,
    onClearAll
}: FilterBarProps) => {
    // Local state for smooth sliding & zero-lag typing without constant URL updates
    const [localMinLength, setLocalMinLength] = useState(minLength);
    const [localSearchTerm, setLocalSearchTerm] = useState(searchTerm);
    const lastCommittedSearchRef = useRef(searchTerm);

    // Mobile touch tracking refs
    const touchStartX = useRef<number>(0);
    const touchStartY = useRef<number>(0);

    const handleTouchStart = (e: ReactTouchEvent) => {
        touchStartX.current = e.touches[0].clientX;
        touchStartY.current = e.touches[0].clientY;
    };

    const handleTouchEnd = (e: ReactTouchEvent, action: () => void) => {
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;
        
        // If movement is less than 10 pixels, it's a tap, not a scroll
        if (Math.abs(touchEndX - touchStartX.current) < 10 && Math.abs(touchEndY - touchStartY.current) < 10) {
            e.preventDefault(); // Stop ghost click
            action();
        }
    };

    // State for genre expansion - auto-expand if selected genre is secondary
    const [isExpanded, setIsExpanded] = useState(() => {
        return secondaryGenres.includes(selectedGenre);
    });

    // Effect to expand if external change selects a hidden genre
    useEffect(() => {
        if (secondaryGenres.includes(selectedGenre)) {
            setIsExpanded(true);
        }
    }, [selectedGenre]);

    // Sync local state when prop changes externally (e.g. clear all or browser navigation)
    useEffect(() => {
        setLocalMinLength(minLength);
    }, [minLength]);

    useEffect(() => {
        if (searchTerm !== lastCommittedSearchRef.current) {
            lastCommittedSearchRef.current = searchTerm;
            setLocalSearchTerm(searchTerm);
        }
    }, [searchTerm]);

    // Debounce the parent length update
    useEffect(() => {
        const timer = setTimeout(() => {
            if (localMinLength !== minLength) {
                onLengthChange(localMinLength);
            }
        }, 300); // Wait 300ms after last move before updating URL

        return () => clearTimeout(timer);
    }, [localMinLength, minLength, onLengthChange]);

    // Debounce the parent search update so typing stays instant with zero dropped keystrokes
    useEffect(() => {
        if (localSearchTerm === lastCommittedSearchRef.current) return;

        const delay = localSearchTerm === '' ? 0 : 180;
        const timer = setTimeout(() => {
            lastCommittedSearchRef.current = localSearchTerm;
            onSearchChange(localSearchTerm);
        }, delay);

        return () => clearTimeout(timer);
    }, [localSearchTerm, onSearchChange]);

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '2rem',
            marginBottom: '2rem',
            padding: '1rem',
            width: '100%'
        }}>
            {/* Top Section: Length Slider (Centered) */}
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                marginBottom: '1rem',
                width: '100%'
            }}>
                {/* Length Filter - REDESIGNED: Coral Lozenge */}
                <div style={{
                    display: 'flex',
                    flexDirection: 'column', // Stack vertical
                    justifyContent: 'center', // Center vertically
                    gap: '0.5rem', // Space between labels and line
                    background: 'var(--color-brand-forrest)',
                    padding: '1.5rem clamp(1rem, 5vw, 3rem)', // Reduced side padding on mobile for breathing room
                    borderRadius: '100vw', // Restored perfect pill shape
                    flex: '0 1 auto',
                    minWidth: 'min(350px, 100%)', // Responsive base for smaller iPhones
                    maxWidth: '650px',
                    width: '100%',
                    boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
                    color: 'var(--color-brand-cloud)',
                    position: 'relative',
                    marginTop: '1.5rem', // More space for the bubble
                    height: '100px' // Fixed height for consistent look
                }}>
                    {/* Floating Value Bubble (Fixed Center) */}
                    {/* Floating Value Bubble (Fixed Center) */}
                    <div style={{
                        position: 'absolute',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        top: '-40px', // Adjusted for larger size
                        width: '80px', // Larger bubble
                        height: '80px',
                        borderRadius: '50%',
                        background: 'var(--color-brand-coral)',
                        display: 'flex',
                        flexDirection: 'column', // Stack number and text
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontFamily: 'var(--font-serif-accent)',
                        zIndex: 4,
                        boxShadow: '0 4px 8px rgba(0,0,0,0.2)'
                    }}>
                        <span style={{ fontSize: '1.8rem', lineHeight: 1 }}>
                            {localMinLength >= 70 ? '70+' : localMinLength}
                        </span>
                        <span style={{ fontSize: '0.9rem', lineHeight: 1, opacity: 0.9 }}>
                            hours
                        </span>
                    </div>

                    {/* Labels Row (Above the line) */}
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        width: '100%',
                        padding: '0 7px', // Align with track ends visually
                        marginBottom: '4px'
                    }}>
                        <span style={{
                            fontSize: 'clamp(1.1rem, 2vw, 1.3rem)',
                            fontFamily: 'var(--font-serif-accent)',
                            fontWeight: 400,
                            letterSpacing: '0.02em'
                        }}>Long: 10h</span>
                        <span style={{
                            fontSize: 'clamp(1.1rem, 2vw, 1.3rem)',
                            fontFamily: 'var(--font-serif-accent)',
                            fontWeight: 400,
                            letterSpacing: '0.02em'
                        }}>Epic: 70h +</span>
                    </div>

                    {/* Custom Range Slider (Full Width) */}
                    <div style={{
                        position: 'relative',
                        width: '100%',
                        height: '24px',
                        display: 'flex',
                        alignItems: 'center'
                    }}>
                        {/* Track (Cloud Line) */}
                        <div style={{
                            position: 'absolute',
                            left: '0',
                            right: '0',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            height: '6px',
                            background: 'var(--color-brand-cloud)',
                            borderRadius: '3px',
                            pointerEvents: 'none'
                        }} />

                        {/* Input (Touch Target) */}
                        <input
                            type="range"
                            min="10"
                            max="70"
                            value={localMinLength}
                            className="coral-slider-input"
                            onChange={(e) => setLocalMinLength(Number(e.target.value))}
                            style={{
                                width: 'calc(100% + 20px)', // Extend hit area by thumb width
                                position: 'absolute',
                                top: 0,
                                left: '-10px', // Center input over visual track
                                height: '100%',
                                opacity: 0,
                                cursor: 'pointer',
                                zIndex: 2,
                                margin: 0
                            }}
                        />

                        {/* Thumb (Visual) */}
                        <div style={{
                            position: 'absolute',
                            left: `calc(${((localMinLength - 10) / (70 - 10)) * 100}% - 10px)`,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            width: '20px',
                            height: '20px',
                            borderRadius: '50%',
                            background: 'var(--color-brand-coral)',
                            pointerEvents: 'none',
                            zIndex: 3,
                            boxShadow: '0 1px 3px rgba(0,0,0,0.3)'
                        }} />
                    </div>
                </div>
            </div>



            {/* Genre Filter */}
            <div style={{
                display: 'flex',
                gap: '0.5rem',
                flexWrap: 'wrap',
                justifyContent: 'center',
                marginBottom: '1.5rem' // Space before search
            }}>
                <button
                    onClick={() => onGenreChange('All')}
                    onTouchStart={handleTouchStart}
                    onTouchEnd={(e) => handleTouchEnd(e, () => onGenreChange('All'))}
                    className={`filter-button ${selectedGenre === 'All' ? 'active' : ''}`}
                >
                    All Genres
                </button>

                {/* Primary Genres */}
                {primaryGenres.map(genre => (
                    <button
                        key={genre}
                        onClick={() => onGenreChange(selectedGenre === genre ? 'All' : genre)}
                        onTouchStart={handleTouchStart}
                        onTouchEnd={(e) => handleTouchEnd(e, () => onGenreChange(selectedGenre === genre ? 'All' : genre))}
                        className={`filter-button ${selectedGenre === genre ? 'active' : ''}`}
                    >
                        {genre}
                    </button>
                ))}

                {/* Secondary Genres (Conditional) */}
                {isExpanded && secondaryGenres.map(genre => (
                    <button
                        key={genre}
                        onClick={() => onGenreChange(selectedGenre === genre ? 'All' : genre)}
                        onTouchStart={handleTouchStart}
                        onTouchEnd={(e) => handleTouchEnd(e, () => onGenreChange(selectedGenre === genre ? 'All' : genre))}
                        className={`filter-button fade-in-element ${selectedGenre === genre ? 'active' : ''}`}
                    >
                        {genre}
                    </button>
                ))}

                {/* Show More/Less Toggle */}
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    onTouchStart={handleTouchStart}
                    onTouchEnd={(e) => handleTouchEnd(e, () => setIsExpanded(!isExpanded))}
                    className="toggle-button"
                >
                    {isExpanded ? 'Show Less -' : 'Show More +'}
                </button>
            </div>

            {/* Search & Sort & Clear Row */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '1rem',
                width: '100%',
                maxWidth: '900px', // Increased max-width to allow comfortable side-by-side
                margin: '0 auto 1.5rem auto',
                flexWrap: 'wrap' // Allow wrapping on mobile
            }}>
                {/* Search Input (Grows to fill space) */}
                <div style={{
                    flex: '1 1 300px', // Grow, shrink, base of 300px
                    minWidth: '280px',
                    position: 'relative'
                }}>
                    <input
                        type="search"
                        aria-label="Search by title, author, series, narrator, or genre"
                        value={localSearchTerm}
                        onChange={(e) => setLocalSearchTerm(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && localSearchTerm !== lastCommittedSearchRef.current) {
                                lastCommittedSearchRef.current = localSearchTerm;
                                onSearchChange(localSearchTerm);
                            }
                        }}
                        style={{
                            width: '100%',
                            padding: '1.25rem 2rem',
                            borderRadius: '2rem',
                            border: '1px solid var(--color-border)',
                            fontSize: '1rem',
                            fontFamily: 'var(--font-body)',
                            backgroundColor: 'var(--color-surface)',
                            color: 'var(--color-text)',
                            textAlign: 'center'
                        }}
                    />
                    {!localSearchTerm && (
                        <div style={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            pointerEvents: 'none',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem',
                            color: '#777',
                            fontFamily: 'var(--font-body)',
                            fontSize: 'clamp(0.88rem, 2.4vw, 1rem)',
                            width: '100%',
                            maxWidth: '100%',
                            padding: '0 1.75rem',
                            boxSizing: 'border-box',
                            overflow: 'hidden'
                        }}>
                            <FaSearch style={{ color: 'var(--color-brand-forrest)', flexShrink: 0 }} />
                            <span style={{
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                minWidth: 0
                            }}>
                                Search by title, author, series, narrator, or genre...
                            </span>
                        </div>
                    )}
                </div>

                {/* Controls Group (Sort + Clear) - Keeps them together */}
                <div style={{
                    display: 'flex',
                    gap: '1rem',
                    flex: '0 0 auto',
                    alignItems: 'center'
                }}>
                    {/* Sort Dropdown */}
                    <div style={{ flex: '0 0 auto' }}>
                        <select
                            value={sortBy}
                            onChange={(e) => onSortChange(e.target.value as 'default' | 'length-desc' | 'length-asc')}
                            style={{
                                padding: '1.25rem 3rem 1.25rem 2rem',
                                borderRadius: '2rem',
                                border: '1px solid var(--color-border)',
                                backgroundColor: '#fff',
                                color: 'var(--color-text)',
                                fontSize: '1rem',
                                cursor: 'pointer',
                                appearance: 'none',
                                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23333' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
                                backgroundRepeat: 'no-repeat',
                                backgroundPosition: 'right 1.25rem center',
                                fontWeight: 500
                            }}
                        >
                            <option value="default">Sort by...</option>
                            <option value="length-desc">Longest First</option>
                            <option value="length-asc">Shortest First</option>
                        </select>
                    </div>

                    {/* Clear Filters Button (Conditionally Rendered) */}
                    {(selectedGenre !== 'All' || minLength > 10 || sortBy !== 'default' || localSearchTerm !== '') && (
                        <button
                            onClick={() => {
                                lastCommittedSearchRef.current = '';
                                setLocalSearchTerm('');
                                onClearAll();
                            }}
                            className="clear-button fade-in-element"
                        >
                            <FaTimes size={16} />
                            Clear Filters
                        </button>
                    )}
                </div>
            </div>
        </div >
    );
};
