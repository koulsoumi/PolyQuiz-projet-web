import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';

export const Home = () => {
  const { setPseudonym } = useUser();
  const [pseudo, setPseudo] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (pseudo.trim() === '') return;
    setPseudonym(pseudo.trim());
    navigate('/quiz');
  };

  return (
    <div className="home-card">
      <h1>🏁 PolyQuiz</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Entrez votre pseudonyme"
          value={pseudo}
          onChange={(e) => setPseudo(e.target.value)}
        />
        <button type="submit">Commencer</button>
      </form>
    </div>
  );
};