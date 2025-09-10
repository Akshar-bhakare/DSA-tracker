'use client';
import { useEffect, useState } from 'react';

const CodeBlock = ({ code, language = 'python' }) => {
  const [highlightedCode, setHighlightedCode] = useState('');

  useEffect(() => {
    const loadPrism = async () => {
      if (typeof window !== 'undefined') {
        const Prism = (await import('prismjs')).default;
        await import('prismjs/components/prism-python');
        
        const highlighted = Prism.highlight(code, Prism.languages[language] || Prism.languages.python, language);
        setHighlightedCode(highlighted);
      }
    };

    loadPrism();
  }, [code, language]);

  const codeLines = code.split('\n');

  return (
    <div className="bg-[#0d1117] rounded-lg border border-[#30363d] overflow-hidden font-mono text-sm">
      <style jsx global>{`
        .token.keyword { color: #c678dd; }
        .token.builtin { color: #56b6c2; }
        .token.string { color: #98c379; }
        .token.number { color: #d19a66; }
        .token.comment { color: #5c6370; font-style: italic; }
        .token.function { color: #61afef; }
        .token.operator { color: #abb2bf; }
        .token.punctuation { color: #abb2bf; }
        .token.boolean { color: #d19a66; }
        .token.class-name { color: #56b6c2; }
        .token.decorator { color: #61afef; }
        .token.namespace { color: #c678dd; }
        .token.module { color: #56b6c2; }
      `}</style>
      
      <div className="overflow-x-auto">
        <pre className="p-4 text-[#e6edf3] m-0 whitespace-pre">
          <code 
            dangerouslySetInnerHTML={{ 
              __html: highlightedCode || code
            }}
          />
        </pre>
      </div>
    </div>
  );
};

export default CodeBlock;