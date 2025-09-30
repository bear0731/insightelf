
import React, { useEffect, useRef } from 'react';
import type { TranscriptEntry } from '../types';
import { ClipboardIcon } from './icons';

interface TranscriptPanelProps {
    transcript: TranscriptEntry[];
    setSelectedText: (text: string) => void;
}

export const TranscriptPanel: React.FC<TranscriptPanelProps> = ({ transcript, setSelectedText }) => {
    const endOfTranscriptRef = useRef<HTMLDivElement | null>(null);
    const containerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        endOfTranscriptRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [transcript]);

    const handleMouseUp = () => {
        const selection = window.getSelection()?.toString() || '';
        setSelectedText(selection);
    };

    const copyToClipboard = () => {
        const fullText = transcript.filter(e => e.isFinal).map(e => `${e.timestamp}: ${e.text}`).join('\n');
        navigator.clipboard.writeText(fullText).then(() => {
            alert('Transcript copied to clipboard!');
        }, (err) => {
            console.error('Could not copy text: ', err);
            alert('Failed to copy transcript.');
        });
    };

    return (
        <div className="h-full flex flex-col">
            <div className="flex justify-between items-center p-4 border-b border-brand-bg-lighter">
                <h2 className="text-lg font-semibold text-brand-text-primary">逐字稿</h2>
                <button onClick={copyToClipboard} className="flex items-center gap-2 text-sm text-brand-text-secondary hover:text-brand-text-primary transition-colors">
                    <ClipboardIcon className="w-4 h-4" />
                    複製
                </button>
            </div>
            <div 
                ref={containerRef}
                onMouseUp={handleMouseUp} 
                className="flex-grow p-4 overflow-y-auto space-y-3"
            >
                {transcript.map((entry) => (
                    <div key={entry.id} className={`flex items-start gap-3 ${entry.isFinal ? 'text-brand-text-primary' : 'text-brand-text-secondary'}`}>
                        <span className="text-xs font-mono text-brand-text-secondary/70 pt-1">{entry.timestamp}</span>
                        <p className="flex-1">{entry.text}</p>
                    </div>
                ))}
                 {transcript.length === 0 && (
                    <div className="flex items-center justify-center h-full text-brand-text-secondary">
                        <p>點擊 "開始錄音" 以開始...</p>
                    </div>
                 )}
                <div ref={endOfTranscriptRef} />
            </div>
        </div>
    );
};
