import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle, BookOpen } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
    return twMerge(clsx(inputs));
}

const DocumentHighlighter = ({ text, anomalies }) => {
    const chunks = useMemo(() => {
        if (!text) return [];
        if (!anomalies || anomalies.length === 0) return [{ text, anomaly: null }];

        const sortedAnomalies = [...anomalies].sort((a, b) => a.index_start - b.index_start);

        const result = [];
        let currentIndex = 0;

        sortedAnomalies.forEach((anomaly) => {
            if (anomaly.index_start >= currentIndex) {
                if (anomaly.index_start > currentIndex) {
                    result.push({
                        text: text.slice(currentIndex, anomaly.index_start),
                        anomaly: null,
                    });
                }

                result.push({
                    text: text.slice(anomaly.index_start, anomaly.index_end),
                    anomaly: anomaly,
                });

                currentIndex = anomaly.index_end;
            }
        });

        if (currentIndex < text.length) {
            result.push({
                text: text.slice(currentIndex),
                anomaly: null,
            });
        }

        return result;
    }, [text, anomalies]);

    const getHighlightStyles = (type) => {
        switch (type) {
            case 'spelling':
                return 'bg-red-500/20 border-b-2 border-red-500 text-red-100 hover:bg-red-500/30';
            case 'grammar':
                return 'bg-yellow-500/20 border-b-2 border-yellow-500 text-yellow-100 hover:bg-yellow-500/30';
            case 'vocabulary':
                return 'bg-blue-500/20 border-b-2 border-blue-500 text-blue-100 hover:bg-blue-500/30';
            default:
                return 'bg-gray-500/20';
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case 'spelling': return <AlertCircle size={14} className="text-red-400" />;
            case 'grammar': return <CheckCircle size={14} className="text-yellow-400" />;
            case 'vocabulary': return <BookOpen size={14} className="text-blue-400" />;
            default: return null;
        }
    };

    return (
        <div className="font-mono text-sm leading-relaxed whitespace-pre-wrap p-8 bg-slate-900/50 rounded-xl border border-white/5 min-h-[500px] shadow-inner text-slate-300">
            {chunks.map((chunk, index) => {
                if (!chunk.anomaly) {
                    return <span key={index}>{chunk.text}</span>;
                }

                return (
                    <HighlightSpan
                        key={index}
                        chunk={chunk}
                        getHighlightStyles={getHighlightStyles}
                        getIcon={getIcon}
                    />
                );
            })}
        </div>
    );
};

const HighlightSpan = ({ chunk, getHighlightStyles, getIcon }) => {
    const [isHovered, setIsHovered] = useState(false);

    return (
        <span
            className={cn(
                "relative cursor-help transition-colors duration-200 rounded-sm px-0.5 mx-0.5",
                getHighlightStyles(chunk.anomaly.type)
            )}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {chunk.text}

            <AnimatePresence>
                {isHovered && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="absolute z-50 w-72 p-4 bg-slate-900 border border-white/10 rounded-xl shadow-2xl -left-2 top-full mt-2 backdrop-blur-xl"
                        style={{ minWidth: '200px' }}
                    >
                        <div className="flex items-center gap-2 mb-2 pb-2 border-b border-white/5">
                            {getIcon(chunk.anomaly.type)}
                            <span className="font-bold uppercase text-[10px] tracking-widest text-slate-400">
                                {chunk.anomaly.type}
                            </span>
                        </div>

                        <div className="flex flex-col gap-1 mb-3">
                            <div className="flex items-center gap-2 text-sm">
                                <span className="text-red-400 line-through opacity-70">{chunk.anomaly.original_snippet}</span>
                                <span className="text-slate-600">→</span>
                                <span className="text-green-400 font-bold bg-green-400/10 px-1.5 py-0.5 rounded">
                                    {chunk.anomaly.corrected_snippet}
                                </span>
                            </div>
                        </div>

                        <div className="text-xs text-slate-400 italic leading-relaxed bg-white/5 p-2 rounded-lg">
                            "{chunk.anomaly.explanation}"
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </span>
    );
};

export default DocumentHighlighter;
