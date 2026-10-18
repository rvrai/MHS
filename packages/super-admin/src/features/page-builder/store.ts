import { create } from 'zustand';
import { Block, BlockType, createBlock, uid } from './blocks';

/**
 * Page Builder store — holds the current page (name + ordered blocks),
 * selection, preview mode, and undo/redo history (structural changes only).
 */
interface PageBuilderState {
  name: string;
  blocks: Block[];
  selectedId: string | null;
  preview: boolean;
  device: 'desktop' | 'tablet' | 'mobile';
  seoTitle: string;
  seoDescription: string;
  slug: string;
  status: 'draft' | 'published';
  past: Block[][];
  future: Block[][];
  setName: (name: string) => void;
  setBlocks: (blocks: Block[]) => void;
  select: (id: string | null) => void;
  togglePreview: () => void;
  addBlock: (type: BlockType, index?: number) => void;
  updateBlock: (id: string, patch: Record<string, any>) => void;
  removeBlock: (id: string) => void;
  duplicateBlock: (id: string) => void;
  moveBlock: (fromId: string, toIndex: number) => void;
  undo: () => void;
  redo: () => void;
  load: (name: string, blocks: Block[]) => void;
  clear: () => void;
  setDevice: (device: 'desktop' | 'tablet' | 'mobile') => void;
  setSeo: (patch: Partial<{ seoTitle: string; seoDescription: string; slug: string }>) => void;
  setStatus: (status: 'draft' | 'published') => void;
}

export const usePageBuilderStore = create<PageBuilderState>((set, get) => ({
  name: 'Untitled page',
  blocks: [],
  selectedId: null,
  preview: false,
  device: 'desktop',
  seoTitle: '',
  seoDescription: '',
  slug: '',
  status: 'draft',
  past: [],
  future: [],

  setName: (name) => set({ name }),

  setBlocks: (blocks) => set({ blocks }),

  select: (id) => set({ selectedId: id }),

  togglePreview: () => set((s) => ({ preview: !s.preview })),

  addBlock: (type, index) => {
    const block = createBlock(type);
    const blocks = [...get().blocks];
    const at = index === undefined ? blocks.length : index;
    blocks.splice(at, 0, block);
    set((s) => ({
      blocks,
      selectedId: block.id,
      past: [...s.past, s.blocks],
      future: [],
    }));
  },

  updateBlock: (id, patch) => {
    set((s) => ({
      blocks: s.blocks.map((b) =>
        b.id === id ? { ...b, props: { ...b.props, ...patch } } : b
      ),
    }));
  },

  removeBlock: (id) => {
    set((s) => ({
      blocks: s.blocks.filter((b) => b.id !== id),
      selectedId: s.selectedId === id ? null : s.selectedId,
      past: [...s.past, s.blocks],
      future: [],
    }));
  },

  duplicateBlock: (id) => {
    const blocks = [...get().blocks];
    const idx = blocks.findIndex((b) => b.id === id);
    if (idx === -1) return;
    const copy: Block = { id: uid(), type: blocks[idx].type, props: { ...blocks[idx].props } };
    blocks.splice(idx + 1, 0, copy);
    set((s) => ({ blocks, selectedId: copy.id, past: [...s.past, s.blocks], future: [] }));
  },

  moveBlock: (fromId, toIndex) => {
    const blocks = [...get().blocks];
    const from = blocks.findIndex((b) => b.id === fromId);
    if (from === -1) return;
    const [moved] = blocks.splice(from, 1);
    blocks.splice(toIndex, 0, moved);
    set((s) => ({ blocks, past: [...s.past, s.blocks], future: [] }));
  },

  undo: () => {
    const { past, future, blocks } = get();
    if (past.length === 0) return;
    const prev = past[past.length - 1];
    set({ blocks: prev, past: past.slice(0, -1), future: [blocks, ...future] });
  },

  redo: () => {
    const { past, future, blocks } = get();
    if (future.length === 0) return;
    const [next, ...rest] = future;
    set({ blocks: next, past: [...past, blocks], future: rest });
  },

  load: (name, blocks) =>
    set({ name, blocks, selectedId: null, past: [], future: [] }),

  clear: () =>
    set({ name: 'Untitled page', blocks: [], selectedId: null, past: [], future: [], seoTitle: '', seoDescription: '', slug: '', status: 'draft' }),

  setDevice: (device) => set({ device }),

  setSeo: (patch) => set(patch),

  setStatus: (status) => set({ status }),
}));
