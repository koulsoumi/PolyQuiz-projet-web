import { useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';

export const Results = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { pseudonym, bestScore, updateBestScore } = useUser();
  const { finalScore, totalQuestions } = location.state || {};

  useEffect(() => {
    if (!finalScore || !totalQuestions) {
      navigate('/', { replace: true });
    }
  }, [finalScore, totalQuestions, navigate]);

  useEffect(() => {
    if (finalScore !== undefined) updateBestScore(finalScore);
  }, [finalScore, updateBestScore]);

  // Calcul lourd protégé par useMemo (Jalon 5)
  const ratio = useMemo(() => {
    if (!finalScore || !totalQuestions) return 0;
    const percentage = (finalScore / totalQuestions) * 100;
    return percentage.toFixed(1);
  }, [finalScore, totalQuestions]);

  if (!finalScore || !totalQuestions) return null;

  return (
    <div className="results-card">
      <h1>Résultats</h1>
      <p>Joueur : {pseudonym}</p>
      <p>Meilleur score : {bestScore} / {totalQuestions}</p>
      <p>Score de la partie : {finalScore} / {totalQuestions}</p>
      <p>Taux de réussite : {ratio}%</p>
      <button onClick={() => navigate('/quiz')}>Rejouer</button>
      <button onClick={() => navigate('/')}>Accueil</button>
    </div>
  );
};