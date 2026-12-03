import { useEffect, useState } from 'react';
import { questionnaireApi } from './api/questionnaire.api';
import type { Questionnaire } from './types/questionnaire';

export default function App() {
  const [items, setItems] = useState<Questionnaire[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    questionnaireApi
      .getAll()
      .then(({ value }) => setItems(value))
      .catch(() => setError('Cannot load questionnaires'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error}</p>;

  return (
    <main>
      <h1>Question Bank</h1>

      {items.length === 0 && <p>No questionnaires found.</p>}

      {items.map((item) => (
        <article key={item.ID}>
          <h2>{item.name || 'Unnamed questionnaire'}</h2>
          {item.description && <p>{item.description}</p>}
          <p>Type: {item.type ?? '—'}</p>
          <p>Status: {item.status ?? '—'}</p>
        </article>
      ))}
    </main>
  );
}
