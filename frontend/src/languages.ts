export interface Language {
    id: string;
    label: string;
    /** Monaco ships built-in workers with real diagnostics for these. */
    hasValidation: boolean;
}

export const LANGUAGES: Language[] = [
    { id: 'javascript', label: 'JavaScript',  hasValidation: true  },
    { id: 'typescript', label: 'TypeScript',  hasValidation: true  },
    { id: 'json',       label: 'JSON',        hasValidation: true  },
    { id: 'css',        label: 'CSS',         hasValidation: true  },
    { id: 'html',       label: 'HTML',        hasValidation: true  },
    { id: 'python',     label: 'Python',      hasValidation: false },
    { id: 'java',       label: 'Java',        hasValidation: false },
    { id: 'cpp',        label: 'C++',         hasValidation: false },
    { id: 'csharp',     label: 'C#',          hasValidation: false },
    { id: 'go',         label: 'Go',          hasValidation: false },
    { id: 'rust',       label: 'Rust',        hasValidation: false },
    { id: 'sql',        label: 'SQL',         hasValidation: false },
    { id: 'markdown',   label: 'Markdown',    hasValidation: false },
    { id: 'xml',        label: 'XML',         hasValidation: false },
    { id: 'yaml',       label: 'YAML',        hasValidation: false },
    { id: 'shell',      label: 'Shell',       hasValidation: false },
];

export const DEFAULT_LANGUAGE = 'javascript';

export function findLanguage(id: string): Language {
    return LANGUAGES.find((l) => l.id === id) ?? LANGUAGES[0];
}
