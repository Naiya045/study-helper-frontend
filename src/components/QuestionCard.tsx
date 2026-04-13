import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Edit2, Trash2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface Question {
  id: number;
  type: string;
  difficulty: string;
  questionText: string;
  answer: string;
  materialId: number;
}

interface QuestionCardProps {
  question: Question;
  index: number;
  onEdit: (question: Question) => void;
  onDelete: (id: number) => void;
}

export default function QuestionCard({ question, index, onEdit, onDelete }: QuestionCardProps) {
  const [revealed, setRevealed] = useState(false);

  const difficultyColors = {
    Easy: 'bg-green-500/20 text-green-400 border-green-500/50',
    Medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50',
    Hard: 'bg-red-500/20 text-red-400 border-red-500/50',
  };

  const typeLabels = {
    MCQ: 'Multiple Choice',
    Short: 'Short Answer',
    Long: 'Long Answer',
    TrueFalse: 'True/False',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.02, boxShadow: '0px 0px 12px #39ff14' }}
      className="card interactive rounded-xl bg-[#1e1e1e] p-6 shadow-lg transition-all"
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${
              difficultyColors[question.difficulty as keyof typeof difficultyColors] || difficultyColors.Medium
            }`}
          >
            {question.difficulty.toUpperCase()}
          </span>
          <span className="rounded-full border border-[#39ff14]/30 bg-[#39ff14]/10 px-3 py-1 text-xs font-semibold text-[#39ff14]">
            {typeLabels[question.type as keyof typeof typeLabels] || question.type}
          </span>
        </div>
        <span className="text-sm font-medium text-gray-400">Q{index + 1}</span>
      </div>

      <div className="mb-4">
        <p className="text-lg font-medium leading-relaxed text-white">{question.questionText}</p>
      </div>

      {question.type === 'MCQ' && question.answer && (
        <div className="mb-4">
          <p className="text-sm text-gray-400">Correct answer: {question.answer}</p>
        </div>
      )}

      <div className="flex space-x-3">
        <motion.button
          onClick={() => setRevealed(!revealed)}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="interactive flex flex-1 items-center justify-center space-x-2 rounded-lg bg-[#39ff14] px-4 py-2 font-medium text-black transition-all hover:bg-[#32dd11]"
        >
          <span>{revealed ? 'Hide Answer' : 'Reveal Answer'}</span>
          <motion.div animate={{ rotate: revealed ? 180 : 0 }}>
            <ChevronDown className="h-4 w-4" />
          </motion.div>
        </motion.button>
        <motion.button
          onClick={() => onEdit(question)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="rounded-lg bg-blue-500/20 p-2 text-blue-400 hover:bg-blue-500/30"
        >
          <Edit2 className="h-5 w-5" />
        </motion.button>
        <motion.button
          onClick={() => onDelete(question.id)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="rounded-lg bg-red-500/20 p-2 text-red-400 hover:bg-red-500/30"
        >
          <Trash2 className="h-5 w-5" />
        </motion.button>
      </div>

      <AnimatePresence>
        {revealed && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 overflow-hidden rounded-lg border border-[#39ff14]/30 bg-[#39ff14]/5 p-4"
          >
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-[#39ff14]">
                Answer
              </p>
              <div className="prose prose-invert prose-sm max-w-none">
                <ReactMarkdown>{question.answer}</ReactMarkdown>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}