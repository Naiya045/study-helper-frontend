import { useState } from 'react';
import { motion } from 'framer-motion';
import { LogOut, BookOpen, MessageSquare } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import FileUploader from '../components/FileUploader';
import MaterialList from '../components/MaterialList';
import QuestionList from '../components/QuestionList';
import QuestionGenerator from '../components/QuestionGenerator';

interface Material {
  id: number;
  title: string;
  content: string;
  userId: number;
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [refreshMaterials, setRefreshMaterials] = useState(0);
  const [selectedMaterialId, setSelectedMaterialId] = useState<number | null>(null);
  const [refreshQuestions, setRefreshQuestions] = useState(0);

  const handleUploadComplete = () => {
    setRefreshMaterials((prev) => prev + 1);
  };

  const handleSelectMaterial = (material: Material) => {
    setSelectedMaterialId(material.id);
  };

  const handleGenerationStarted = () => {
    setRefreshQuestions((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <div className="mx-auto max-w-7xl p-6">
        <motion.header
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-8 flex items-center justify-between"
        >
          <div className="flex items-center space-x-3">
            <BookOpen className="h-10 w-10 text-[#39ff14]" />
            <div>
              <h1 className="text-3xl font-bold text-white">Study Helper</h1>
              <p className="text-gray-400">AI-Powered Exam Question Generator</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-gray-300">Welcome, {user?.email}</span>
            <button
              onClick={logout}
              className="flex items-center space-x-2 rounded-lg bg-red-500/20 px-4 py-2 text-red-400 transition-all hover:bg-red-500/30"
            >
              <LogOut className="h-5 w-5" />
              <span>Logout</span>
            </button>
          </div>
        </motion.header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-1">
            <div className="rounded-xl border border-[#2a2a2a] bg-[#1e1e1e] p-6 shadow-xl">
              <h2 className="mb-4 text-xl font-semibold text-white">Upload Material</h2>
              <FileUploader onUploadComplete={handleUploadComplete} />
            </div>
            <div className="rounded-xl border border-[#2a2a2a] bg-[#1e1e1e] p-6 shadow-xl">
              <MaterialList
                refreshTrigger={refreshMaterials}
                onSelectMaterial={handleSelectMaterial}
                selectedMaterialId={selectedMaterialId || undefined}
              />
            </div>
          </div>

          <div className="space-y-6 lg:col-span-2">
            {selectedMaterialId ? (
              <>
                <QuestionGenerator materialId={selectedMaterialId} onGenerationStarted={handleGenerationStarted} />
                <div className="rounded-xl border border-[#2a2a2a] bg-[#1e1e1e] p-6 shadow-xl">
                  <QuestionList materialId={selectedMaterialId} refreshTrigger={refreshQuestions} />
                </div>
              </>
            ) : (
              <div className="flex h-full items-center justify-center rounded-xl border border-[#2a2a2a] bg-[#1e1e1e] p-12 text-center">
                <div>
                  <MessageSquare className="mx-auto mb-4 h-16 w-16 text-gray-600" />
                  <h3 className="text-xl font-semibold text-white">No Material Selected</h3>
                  <p className="mt-2 text-gray-400">Select a material from the left panel to view or generate questions</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}