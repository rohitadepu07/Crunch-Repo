import React, { useEffect, useCallback } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { useNoteStore } from '../../store/useNoteStore';
import { Bold, Italic, List, Code, RotateCcw, Plus } from 'lucide-react';

export default function NotesWidget() {
  const { notes, activeNoteId, addNote, updateNote, setActiveNote } = useNoteStore();
  const activeNote = notes.find((n) => n.id === activeNoteId) ?? notes[0] ?? null;

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: 'Write something…' }),
    ],
    content: activeNote?.content ?? '',
    editorProps: {
      attributes: {
        class: 'ProseMirror focus:outline-none text-xs',
      },
    },
    onUpdate({ editor }) {
      if (activeNote) {
        updateNote(activeNote.id, { content: editor.getText() });
      }
    },
  });

  useEffect(() => {
    if (editor && activeNote) {
      const current = editor.getText();
      if (current !== activeNote.content) {
        editor.commands.setContent(activeNote.content || '');
      }
    }
  }, [activeNote?.id]);

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center gap-0.5 px-2 pt-2 border-b border-white/8 pb-2">
        <button onClick={() => addNote()} className="btn btn-ghost btn-icon" style={{ width: 26, height: 26 }}>
          <Plus size={12} />
        </button>
        <div className="w-px h-4 bg-white/10 mx-1" />
        {notes.slice(0, 4).map((n) => (
          <button
            key={n.id}
            onClick={() => setActiveNote(n.id)}
            className={`px-2 py-0.5 rounded-lg text-xs truncate max-w-[80px] transition-all ${
              n.id === activeNoteId
                ? 'bg-white/15 text-white/90'
                : 'text-white/35 hover:bg-white/8 hover:text-white/60'
            }`}
          >
            {n.title || 'Untitled'}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-0.5">
          {editor && (
            <>
              <button
                onClick={() => editor.chain().focus().toggleBold().run()}
                className={`btn btn-ghost btn-icon ${editor.isActive('bold') ? 'bg-white/15' : ''}`}
                style={{ width: 26, height: 26 }}
              >
                <Bold size={11} />
              </button>
              <button
                onClick={() => editor.chain().focus().toggleItalic().run()}
                className={`btn btn-ghost btn-icon ${editor.isActive('italic') ? 'bg-white/15' : ''}`}
                style={{ width: 26, height: 26 }}
              >
                <Italic size={11} />
              </button>
              <button
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                className={`btn btn-ghost btn-icon ${editor.isActive('bulletList') ? 'bg-white/15' : ''}`}
                style={{ width: 26, height: 26 }}
              >
                <List size={11} />
              </button>
              <button
                onClick={() => editor.chain().focus().toggleCode().run()}
                className={`btn btn-ghost btn-icon ${editor.isActive('code') ? 'bg-white/15' : ''}`}
                style={{ width: 26, height: 26 }}
              >
                <Code size={11} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Title */}
      {activeNote && (
        <input
          type="text"
          value={activeNote.title}
          onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
          placeholder="Note title…"
          className="px-3 pt-2 pb-1 text-sm font-semibold text-white/90 bg-transparent outline-none placeholder:text-white/25"
        />
      )}

      {/* Editor */}
      <div className="flex-1 overflow-y-auto px-3 pb-2">
        {activeNote ? (
          <EditorContent editor={editor} />
        ) : (
          <div className="flex flex-col items-center justify-center h-full gap-2 text-white/25">
            <RotateCcw size={20} />
            <p className="text-xs">Create a note to get started</p>
            <button onClick={() => addNote()} className="btn btn-primary text-xs py-1.5 px-3 mt-1">
              <Plus size={12} /> New Note
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
