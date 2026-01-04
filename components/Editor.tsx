import React, { useRef, useEffect } from 'react';
import Editor, { OnMount } from "@monaco-editor/react";
import { FileNode } from '../types';

interface CodeEditorProps {
  activeFile: FileNode | null;
  onChange: (value: string) => void;
  onContextMenuAction: (action: string, selectedText: string) => void;
}

const CodeEditor: React.FC<CodeEditorProps> = ({ activeFile, onChange, onContextMenuAction }) => {
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<any>(null);

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    // Define custom actions
    editor.addAction({
      id: 'ai-explain',
      label: 'AI: Explain Code',
      contextMenuGroupId: 'ai_1',
      run: (ed: any) => {
        const model = ed.getModel();
        const selection = ed.getSelection();
        const text = model.getValueInRange(selection);
        if (text) onContextMenuAction('explain', text);
      }
    });

    editor.addAction({
      id: 'ai-refactor',
      label: 'AI: Refactor / Clean',
      contextMenuGroupId: 'ai_1',
      run: (ed: any) => {
        const model = ed.getModel();
        const selection = ed.getSelection();
        const text = model.getValueInRange(selection);
        if (text) onContextMenuAction('refactor', text);
      }
    });

    editor.addAction({
      id: 'ai-fix',
      label: 'AI: Fix Bug',
      contextMenuGroupId: 'ai_1',
      run: (ed: any) => {
        const model = ed.getModel();
        const selection = ed.getSelection();
        const text = model.getValueInRange(selection);
        if (text) onContextMenuAction('fix', text);
      }
    });
  };

  if (!activeFile) {
    return (
      <div className="flex items-center justify-center h-full text-[#555]">
        <div className="text-center">
          <div className="text-6xl mb-4">🚀</div>
          <h2 className="text-xl">Nebula Code</h2>
          <p className="mt-2">Select a file to start editing</p>
          <p className="text-sm mt-4">Cmd+Shift+P to open Command Palette</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full">
      <Editor
        height="100%"
        theme="vs-dark"
        path={activeFile.id}
        defaultLanguage={activeFile.language}
        value={activeFile.content}
        onChange={(val) => onChange(val || "")}
        onMount={handleEditorDidMount}
        options={{
          minimap: { enabled: true },
          fontSize: 14,
          wordWrap: 'on',
          automaticLayout: true,
          scrollBeyondLastLine: false,
        }}
      />
    </div>
  );
};

export default CodeEditor;