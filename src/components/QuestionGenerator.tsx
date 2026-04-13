import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Loader2 } from 'lucide-react';
import { generateQuestions } from '../services/api';

interface QuestionGeneratorProps {
  materialId: number;
  onGenerationStarted: () => void;
}

export default function QuestionGenerator({ materialId, onGenerationStarted }: QuestionGeneratorProps) {
  const [shortCount, setShortCount] = useState(3);
  const [mcqCount, setMcqCount] = useState(3);
  const [longCount, setLongCount] = useState(1);
  const [trueFalseCount, setTrueFalseCount] = useState(2);
  const [difficulty, setDifficulty] = useState('Mixed');
  const [isGenerating, setIsGenerating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setMessage(null);
    try {
      await generateQuestions(materialId, {
        shortCount,
        mcqCount,
        longCount,
        trueFalseCount,
        difficulty,
      });
      setMessage('Generation started! Questions will appear shortly. Refresh the list in a few seconds.');
      onGenerationStarted();
    } catch (_error) {
      setMessage('Failed to start generation. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-[#2a2a2a] bg-[#1e1e1e] p-6"
    >
      <h3 className="mb-4 text-xl font-semibold text-white">Generate New Questions</h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-400">Short Answer Count</label>
          <input
            type="number"
            min="0"
            max="10"
            value={shortCount}
            onChange={(e) => setShortCount(Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] px-3 py-2 text-white"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-400">MCQ Count</label>
          <input
            type="number"
            min="0"
            max="10"
            value={mcqCount}
            onChange={(e) => setMcqCount(Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] px-3 py-2 text-white"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-400">Long Answer Count</label>
          <input
            type="number"
            min="0"
            max="5"
            value={longCount}
            onChange={(e) => setLongCount(Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] px-3 py-2 text-white"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-400">True/False Count</label>
          <input
            type="number"
            min="0"
            max="10"
            value={trueFalseCount}
            onChange={(e) => setTrueFalseCount(Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] px-3 py-2 text-white"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-400">Difficulty</label>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] px-3 py-2 text-white"
          >
            <option>Mixed</option>
            <option>Easy</option>
            <option>Medium</option>
            <option>Hard</option>
          </select>
        </div>
      </div>
      <motion.button
        onClick={handleGenerate}
        disabled={isGenerating}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="mt-4 flex w-full items-center justify-center space-x-2 rounded-lg bg-[#39ff14] py-2 font-medium text-black transition-all hover:bg-[#32dd11] disabled:opacity-50"
      >
        {isGenerating ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <Sparkles className="h-5 w-5" />
        )}
        <span>Generate Questions</span>
      </motion.button>
      {message && (
        <p className="mt-3 text-center text-sm text-gray-400">{message}</p>
      )}
    </motion.div>
  );
}