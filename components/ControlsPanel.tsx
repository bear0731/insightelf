
import React from 'react';
import type { AnalysisType } from '../types';
import { MicIcon, StopIcon, SparklesIcon } from './icons';

interface ControlsPanelProps {
    isRecording: boolean;
    startRecording: () => void;
    stopRecording: () => void;
    interviewGoal: string;
    setInterviewGoal: (goal: string) => void;
    onAnalyze: (type: AnalysisType) => void;
}

const ControlButton: React.FC<{ onClick: () => void; disabled?: boolean; children: React.ReactNode; className?: string; }> = ({ onClick, disabled, children, className = '' }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-md font-semibold transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-bg-light focus:ring-brand-primary disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
        {children}
    </button>
);

const AnalysisButton: React.FC<{ onClick: () => void; children: React.ReactNode; }> = ({ onClick, children }) => (
    <button
        onClick={onClick}
        className="w-full text-left flex items-center gap-3 px-3 py-2 text-sm text-brand-text-secondary hover:bg-brand-bg-lighter hover:text-brand-text-primary rounded-md transition-colors"
    >
        <SparklesIcon className="w-4 h-4 text-brand-primary" />
        <span>{children}</span>
    </button>
);


export const ControlsPanel: React.FC<ControlsPanelProps> = ({ isRecording, startRecording, stopRecording, interviewGoal, setInterviewGoal, onAnalyze }) => {
    return (
        <div className="p-4 bg-brand-bg-light rounded-lg shadow-lg flex flex-col gap-6">
            <div>
                <h2 className="text-lg font-semibold mb-3 text-brand-text-primary">錄音控制</h2>
                {isRecording ? (
                    <ControlButton onClick={stopRecording} className="bg-red-600 hover:bg-red-700 text-white">
                        <StopIcon className="w-5 h-5" />
                        停止錄音
                    </ControlButton>
                ) : (
                    <ControlButton onClick={startRecording} className="bg-brand-primary hover:bg-blue-600 text-white">
                        <MicIcon className="w-5 h-5" />
                        開始錄音
                    </ControlButton>
                )}
            </div>

            <div>
                <label htmlFor="interview-goal" className="block text-lg font-semibold mb-3 text-brand-text-primary">
                    訪談目標
                </label>
                <textarea
                    id="interview-goal"
                    value={interviewGoal}
                    onChange={(e) => setInterviewGoal(e.target.value)}
                    placeholder="請輸入本次訪談或討論的目標，這將幫助 AI 提供更精準的問題建議..."
                    className="w-full h-24 p-2 bg-brand-bg-dark border border-brand-bg-lighter rounded-md focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition-colors text-sm"
                />
            </div>
            
            <div>
                <h2 className="text-lg font-semibold mb-3 text-brand-text-primary">智慧分析</h2>
                <div className="space-y-2">
                    <h3 className="text-sm font-medium text-brand-text-secondary px-3 pt-2">摘要與洞察</h3>
                    <AnalysisButton onClick={() => onAnalyze('SUMMARY' as AnalysisType.SUMMARY)}>重點摘要</AnalysisButton>
                    <AnalysisButton onClick={() => onAnalyze('EMOTION' as AnalysisType.EMOTION)}>情感分析</AnalysisButton>
                    <AnalysisButton onClick={() => onAnalyze('CAUSE_EFFECT' as AnalysisType.CAUSE_EFFECT)}>因果關係</AnalysisButton>
                    <AnalysisButton onClick={() => onAnalyze('DATA_POINTS' as AnalysisType.DATA_POINTS)}>數據提取</AnalysisButton>
                    <AnalysisButton onClick={() => onAnalyze('CONTRADICTIONS' as AnalysisType.CONTRADICTIONS)}>矛盾點分析</AnalysisButton>
                    
                    <h3 className="text-sm font-medium text-brand-text-secondary px-3 pt-4">延伸思考</h3>
                    <AnalysisButton onClick={() => onAnalyze('RESEARCH_TOPICS' as AnalysisType.RESEARCH_TOPICS)}>研究方向建議</AnalysisButton>
                    <AnalysisButton onClick={() => onAnalyze('FOLLOW_UP_QUESTIONS' as AnalysisType.FOLLOW_UP_QUESTIONS)}>即時追問建議</AnalysisButton>
                    
                    <h3 className="text-sm font-medium text-brand-text-secondary px-3 pt-4">結構化輸出</h3>
                    <AnalysisButton onClick={() => onAnalyze('PAIN_POINT_MAP' as AnalysisType.PAIN_POINT_MAP)}>痛點地圖</AnalysisButton>
                    <AnalysisButton onClick={() => onAnalyze('MIND_MAP' as AnalysisType.MIND_MAP)}>思維導圖</AnalysisButton>
                </div>
            </div>
        </div>
    );
};
