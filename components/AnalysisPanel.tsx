
import React from 'react';
import type { AnalysisResult, MindMapNode, PainPoint } from '../types';
import { LoadingSpinner } from './icons';

interface AnalysisPanelProps {
    analysisResults: AnalysisResult[];
    mindMap: { data: MindMapNode | null; isLoading: boolean };
    painPointMap: { data: PainPoint[] | null; isLoading: boolean };
}

const ResultCard: React.FC<{ title: string; children: React.ReactNode; isLoading: boolean }> = ({ title, children, isLoading }) => (
    <div className="bg-brand-bg-lighter/50 p-4 rounded-lg">
        <h3 className="font-semibold text-brand-primary mb-2 flex items-center gap-2">
            {title}
            {isLoading && <LoadingSpinner className="w-4 h-4 text-brand-primary" />}
        </h3>
        <div className="text-sm space-y-2 whitespace-pre-wrap">{children}</div>
    </div>
);

const MindMapDisplay: React.FC<{ node: MindMapNode }> = ({ node }) => (
    <ul className="list-disc list-inside space-y-1">
        <li>
            <span className="font-semibold">{node.topic}</span>
            {node.children && node.children.length > 0 && (
                <div className="pl-6 mt-1">
                    {node.children.map((child, index) => (
                        <MindMapDisplay key={index} node={child} />
                    ))}
                </div>
            )}
        </li>
    </ul>
);

const PainPointMapDisplay: React.FC<{ data: PainPoint[] }> = ({ data }) => (
    <div className="space-y-4">
        {data.map((item, index) => (
            <div key={index} className="border-l-2 border-brand-primary pl-3">
                <p><strong className="text-brand-text-secondary">情境:</strong> {item.context}</p>
                <p><strong className="text-brand-text-secondary">需求:</strong> {item.need}</p>
                <p><strong className="text-brand-primary">痛點:</strong> {item.painPoint}</p>
            </div>
        ))}
    </div>
);

export const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ analysisResults, mindMap, painPointMap }) => {
    return (
        <div className="h-full flex flex-col">
            <div className="p-4 border-b border-brand-bg-lighter">
                <h2 className="text-lg font-semibold text-brand-text-primary">分析結果</h2>
            </div>
            <div className="flex-grow p-4 overflow-y-auto space-y-4">
                {mindMap.isLoading && <ResultCard title="思維導圖" isLoading={true}><p>正在生成...</p></ResultCard>}
                {mindMap.data && (
                    <ResultCard title="思維導圖" isLoading={false}>
                        <MindMapDisplay node={mindMap.data} />
                    </ResultCard>
                )}

                {painPointMap.isLoading && <ResultCard title="痛點地圖" isLoading={true}><p>正在生成...</p></ResultCard>}
                {painPointMap.data && (
                    <ResultCard title="痛點地圖" isLoading={false}>
                        <PainPointMapDisplay data={painPointMap.data} />
                    </ResultCard>
                )}

                {analysisResults.map(result => (
                    <ResultCard key={result.type} title={result.title} isLoading={result.isLoading}>
                        {result.isLoading ? <p>正在生成...</p> : <p>{result.content}</p>}
                    </ResultCard>
                ))}

                {analysisResults.length === 0 && !mindMap.data && !painPointMap.data && !mindMap.isLoading && !painPointMap.isLoading && (
                     <div className="flex items-center justify-center h-full text-brand-text-secondary">
                        <p>分析結果將顯示於此</p>
                    </div>
                )}
            </div>
        </div>
    );
};
