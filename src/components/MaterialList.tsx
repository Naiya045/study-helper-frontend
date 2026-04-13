import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Trash2, Loader2, ChevronRight } from 'lucide-react';
import { getMaterials, deleteMaterial } from '../services/api';

interface Material {
  id: number;
  title: string;
  content: string;
  userId: number;
}

interface MaterialListProps {
  refreshTrigger: number;
  onSelectMaterial: (material: Material) => void;
  selectedMaterialId?: number;
}

export default function MaterialList({ refreshTrigger, onSelectMaterial, selectedMaterialId }: MaterialListProps) {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMaterials = async () => {
    try {
      const { data } = await getMaterials();
      setMaterials(data.items || []);
    } catch (_error) {
      console.error('Error fetching materials:', _error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, [refreshTrigger]);

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteMaterial(id);
    fetchMaterials();
  };

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-[#39ff14]" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-400">
        My Materials ({materials.length})
      </h3>
      <AnimatePresence>
        {materials.length === 0 ? (
          <p className="text-sm text-gray-500">No materials uploaded yet</p>
        ) : (
          materials.map((material) => (
            <motion.div
              key={material.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              onClick={() => onSelectMaterial(material)}
              className={`card interactive flex cursor-pointer items-center justify-between rounded-lg p-3 transition-all hover:bg-[#252525] ${
                selectedMaterialId === material.id ? 'border border-[#39ff14] bg-[#39ff14]/10' : 'bg-[#1e1e1e]'
              }`}
            >
              <div className="flex items-center space-x-3">
                <FileText className="h-5 w-5 text-[#39ff14]" />
                <div>
                  <p className="text-sm font-medium text-white">{material.title}</p>
                  <p className="text-xs text-gray-400">ID: {material.id}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <ChevronRight className="h-4 w-4 text-gray-400" />
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={(e) => handleDelete(material.id, e)}
                  className="rounded p-1 hover:bg-red-500/20"
                >
                  <Trash2 className="h-4 w-4 text-red-400" />
                </motion.button>
              </div>
            </motion.div>
          ))
        )}
      </AnimatePresence>
    </div>
  );
}