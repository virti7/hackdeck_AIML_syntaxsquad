import React, { useState } from 'react';
import { Brain, ChevronDown, ChevronUp } from 'lucide-react';

interface AIInsightCardProps {
  title: string;
  insight: string;
  confidence: number;
  factors: string[];
  action: string;
}

const AIInsightCard: React.FC<AIInsightCardProps> = ({
  title,
  insight,
  confidence,
  factors,
  action
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getConfidenceStyle = (confidence: number) => {
    if (confidence >= 80) return { bg: 'bg-green-100', text: 'text-green-800', bar: 'bg-green-500' };
    if (confidence >= 60) return { bg: 'bg-yellow-100', text: 'text-yellow-800', bar: 'bg-yellow-500' };
    return { bg: 'bg-red-100', text: 'text-red-800', bar: 'bg-red-500' };
  };

  const style = getConfidenceStyle(confidence);

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-300">
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-50 rounded-lg">
              <Brain className="h-5 w-5 text-indigo-600" />
            </div>
            <h3 className="text-base font-semibold text-gray-900">{title}</h3>
          </div>
          <div className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center space-x-1 ${style.bg} ${style.text}`}>
            <span>{confidence}% Confidence</span>
          </div>
        </div>

        <p className="text-gray-600 text-sm leading-relaxed mb-4">{insight}</p>

        <div className="flex items-center justify-between border-t border-gray-50 pt-3 mt-2">
          <div className="text-xs text-gray-400 font-medium uppercase tracking-wider">
            AI Reasoning Engine
          </div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center space-x-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
          >
            <span>{isExpanded ? 'Hide Details' : 'View Analysis'}</span>
            {isExpanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
        </div>

        {isExpanded && (
          <div className="mt-4 pt-4 border-t border-gray-100 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Key Factors</h4>
                <ul className="space-y-2">
                  {factors.map((factor, index) => (
                    <li key={index} className="text-sm text-gray-700 flex items-start">
                      <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full mt-1.5 mr-2.5 flex-shrink-0"></div>
                      {factor}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-indigo-50 rounded-lg p-3">
                <h4 className="text-xs font-semibold text-indigo-900 uppercase tracking-wide mb-1">Recommended Action</h4>
                <p className="text-sm text-indigo-800 font-medium">{action}</p>
              </div>
            </div>
          </div>
        )}
      </div>
      {/* Decorative bottom bar based on confidence */}
      <div className={`h-1 w-full ${style.bar} opacity-20`}></div>
    </div>
  );
};

export default AIInsightCard;