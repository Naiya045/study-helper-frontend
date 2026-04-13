import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, X } from 'lucide-react';
import { getQuestions, deleteQuestion, updateQuestion, QuestionFilterParams } from '../services/api';
import QuestionCard from './QuestionCard';

interface Question {
  id: number;
  type: string;
  difficulty: string;
  questionText: string;
  answer: string;
  materialId: number;
}

interface QuestionListProps {
  materialId: number;
  refreshTrigger: number;
}

export default function QuestionList({ materialId, refreshTrigger }: QuestionListProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('');
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [editText, setEditText] = useState('');
  const [editAnswer, setEditAnswer] = useState('');

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const params: QuestionFilterParams = {};
      if (filterType) params.type = filterType;
      if (filterDifficulty) params.difficulty = filterDifficulty;
      const { data } = await getQuestions(materialId, params);
      setQuestions(data.items || []);
    } catch (_error) {
      console.error('Error fetching questions:', _error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (materialId) fetchQuestions();
  }, [materialId, filterType, filterDifficulty, refreshTrigger]);

  const handleDelete = async (id: number) => {
    await deleteQuestion(id);
    fetchQuestions();
  };

  const handleEdit = (question: Question) => {
    setEditingQuestion(question);
    setEditText(question.questionText);
    setEditAnswer(question.answer);
  };

  const handleSaveEdit = async () => {
    if (!editingQuestion) return;
    await updateQuestion(editingQuestion.id, {
      ...editingQuestion,
      questionText: editText,
      answer: editAnswer,
    });
    setEditingQuestion(null);
    fetchQuestions();
  };

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-[#39ff14]" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-white">Questions</h3>
        <div className="flex space-x-2">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] px-3 py-1 text-sm text-white"
          >
            <option value="">All Types</option>
            <option>MCQ</option>
            <option>Short</option>
            <option>Long</option>
            <option>TrueFalse</option>
          </select>
          <select
            value={filterDifficulty}
            onChange={(e) => setFilterDifficulty(e.target.value)}
            className="rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] px-3 py-1 text-sm text-white"
          >
            <option value="">All Difficulties</option>
            <option>Easy</option>
            <option>Medium</option>
            <option>Hard</option>
          </select>
        </div>
      </div>

      {questions.length === 0 ? (
        <p className="text-center text-gray-500">No questions yet. Generate some!</p>
      ) : (
        <div className="space-y-4">
          {questions.map((q, idx) => (
            <QuestionCard key={q.id} question={q} index={idx} onEdit={handleEdit} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {editingQuestion && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
          onClick={() => setEditingQuestion(null)}
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="w-full max-w-2xl rounded-xl bg-[#1e1e1e] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-semibold text-white">Edit Question</h3>
              <button onClick={() => setEditingQuestion(null)}>
                <X className="h-5 w-5 text-gray-400" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400">Question Text</label>
                <textarea
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  rows={3}
                  className="mt-1 w-full rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400">Answer</label>
                <textarea
                  value={editAnswer}
                  onChange={(e) => setEditAnswer(e.target.value)}
                  rows={2}
                  className="mt-1 w-full rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] px-3 py-2 text-white"
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setEditingQuestion(null)}
                  className="rounded-lg border border-[#2a2a2a] px-4 py-2 text-white"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveEdit}
                  className="rounded-lg bg-[#39ff14] px-4 py-2 font-medium text-black"
                >
                  Save
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}