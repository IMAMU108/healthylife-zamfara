const fs = require('fs');
const code = fs.readFileSync('src/App.tsx', 'utf-8');

try {
  // Let's use typescript compiler API if available
  const ts = require('typescript');
  const sourceFile = ts.createSourceFile('App.tsx', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  
  function checkNode(node) {
    if (node.parseDiagnostics && node.parseDiagnostics.length > 0) {
      console.log('Parse diagnostics found:');
      node.parseDiagnostics.forEach(d => {
        const { line, character } = sourceFile.getLineAndCharacterOfPosition(d.start);
        console.log(`  Line ${line + 1}, col ${character + 1}: ${d.messageText}`);
      });
    }
  }

  const diagnostics = sourceFile.parseDiagnostics || [];
  console.log('Total parse diagnostics:', diagnostics.length);
  diagnostics.forEach(d => {
    const { line, character } = sourceFile.getLineAndCharacterOfPosition(d.start);
    const msg = typeof d.messageText === 'string' ? d.messageText : d.messageText.messageText;
    console.log(`Line ${line + 1}, col ${character + 1}: ${msg}`);
  });
} catch (e) {
  console.error(e);
}
