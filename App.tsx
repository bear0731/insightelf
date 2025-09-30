
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import type { TranscriptEntry, AnalysisResult } from './types';
import { AnalysisType } from './types';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { generateAnalysis, generateMindMap, generatePainPointMap } from './services/geminiService';
import type { MindMapNode, PainPoint } from './types';
import { SparklesIcon, LoadingSpinner } from './components/icons';
import { ControlsPanel } from './components/ControlsPanel';
import { TranscriptPanel } from './components/TranscriptPanel';
import { AnalysisPanel } from './components/AnalysisPanel';

const Header: React.FC = () => (
    <header className="flex items-center justify-between p-4 border-b border-brand-bg-lighter">
        <h1 className="text-2xl font-bold text-brand-text-primary">
            問題小精靈 <span className="text-brand-primary text-xl">InsightElf</span>
        </h1>
        <div className="text-sm text-brand-text-secondary">Your AI-Powered Interview & Research Assistant</div>
    </header>
);

const App: React.FC = () => {
    const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
    const [interviewGoal, setInterviewGoal] = useState<string>('');
    const [selectedText, setSelectedText] = useState<string>('');
    const [analysisResults, setAnalysisResults] = useState<AnalysisResult[]>([]);
    const [painPointMap, setPainPointMap] = useState<{ data: PainPoint[] | null; isLoading: boolean }>({ data: null, isLoading: false });
    const [mindMap, setMindMap] = useState<{ data: MindMapNode | null; isLoading: boolean }>({ data: null, isLoading: false });
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!process.env.API_KEY) {
            setError("Gemini API key is not configured. Please set the 'API_KEY' environment variable.");
        }
    }, []);

    const handleNewTranscriptEntry = useCallback((entry: TranscriptEntry) => {
        setTranscript(prev => {
            const existingEntryIndex = prev.findIndex(e => e.id === entry.id);
            if (existingEntryIndex !== -1) {
                const updatedTranscript = [...prev];
                updatedTranscript[existingEntryIndex] = entry;
                return updatedTranscript;
            }
            return [...prev, entry];
        });
    }, []);

    const { isRecording, startRecording, stopRecording } = useSpeechRecognition(handleNewTranscriptEntry);

    const fullTranscriptText = useMemo(() => 
        transcript.filter(e => e.isFinal).map(e => e.text).join('\n'), 
    [transcript]);

    const handleAnalysis = useCallback(async (type: AnalysisType) => {
        const textToAnalyze = selectedText || fullTranscriptText;
        if (!textToAnalyze) {
            alert("Please record something or select text to analyze.");
            return;
        }

        const newResult: AnalysisResult = { 
            type, 
            title: type.replace(/_/g, ' '),
            content: '', 
            isLoading: true 
        };
        setAnalysisResults(prev => [newResult, ...prev.filter(r => r.type !== type)]);
        
        try {
            if (type === AnalysisType.PAIN_POINT_MAP) {
                setPainPointMap({ data: null, isLoading: true });
                const data = await generatePainPointMap(textToAnalyze);
                setPainPointMap({ data, isLoading: false });
                setAnalysisResults(prev => prev.filter(r => r.type !== type)); // Remove placeholder
            } else if (type === AnalysisType.MIND_MAP) {
                setMindMap({ data: null, isLoading: true });
                const data = await generateMindMap(textToAnalyze);
                setMindMap({ data, isLoading: false });
                setAnalysisResults(prev => prev.filter(r => r.type !== type)); // Remove placeholder
            } else {
                const resultText = await generateAnalysis(type, textToAnalyze, interviewGoal);
                setAnalysisResults(prev => prev.map(r => r.type === type ? { ...r, content: resultText, isLoading: false } : r));
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
            if (type === AnalysisType.PAIN_POINT_MAP) setPainPointMap({ data: null, isLoading: false });
            if (type === AnalysisType.MIND_MAP) setMindMap({ data: null, isLoading: false });
            setAnalysisResults(prev => prev.map(r => r.type === type ? { ...r, content: `Error: ${errorMessage}`, isLoading: false } : r));
        }
    }, [selectedText, fullTranscriptText, interviewGoal]);

    return (
        <div className="flex flex-col h-screen font-sans bg-brand-bg-dark text-brand-text-primary">
            <Header />
            {error && (
                <div className="bg-red-500/20 text-red-300 p-3 text-center text-sm border-b border-red-500/50">
                    <strong>Configuration Error:</strong> {error}
                </div>
            )}
            <main className="flex-grow grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 overflow-hidden">
                <div className="lg:col-span-3 flex flex-col gap-4 overflow-y-auto">
                    <ControlsPanel 
                        isRecording={isRecording}
                        startRecording={startRecording}
                        stopRecording={stopRecording}
                        interviewGoal={interviewGoal}
                        setInterviewGoal={setInterviewGoal}
                        onAnalyze={handleAnalysis}
                    />
                </div>
                <div className="lg:col-span-5 flex flex-col bg-brand-bg-light rounded-lg shadow-lg overflow-hidden">
                    <TranscriptPanel 
                        transcript={transcript} 
                        setSelectedText={setSelectedText}
                    />
                </div>
                <div className="lg:col-span-4 flex flex-col bg-brand-bg-light rounded-lg shadow-lg overflow-hidden">
                    <AnalysisPanel 
                        analysisResults={analysisResults} 
                        mindMap={mindMap} 
                        painPointMap={painPointMap} 
                    />
                </div>
            </main>
        </div>
    );
};

export default App;
