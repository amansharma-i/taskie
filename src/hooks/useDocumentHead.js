import { useEffect } from 'react';

export function useDocumentHead(title, description) {
  useEffect(() => {
    if (title) {
      document.title = title.includes('Taskie') ? title : `${title} — Taskie`;
    }
    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'description';
        document.head.appendChild(meta);
      }
      meta.content = description;
    }
  }, [title, description]);
}
