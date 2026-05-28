import { useReducer, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';

const quizReducer = (state, action) => {
  switch (action.type) {
    case 'START_QUIZ':
      return {
        questions: action.payload,
        currentIndex: 0,
        score: 0,
        status: 'active',
      };
    case 'ANSWER_QUESTION': {
      if (state.status !== 'active') return state;
      const currentQ = state.questions[state.currentIndex];
      const isCorrect = currentQ.bonne_reponse === action.payload;
      const newScore = state.score + (isCorrect ? 1 : 0);
      const newIndex = state.currentIndex + 1;
      const isFinished = newIndex >= state.questions.length;
      return {
        ...state,
        score: newScore,
        currentIndex: newIndex,
        status: isFinished ? 'finished' : state.status,
      };
    }
    case 'FINISH_QUIZ':
      return { ...state, status: 'finished' };
    default:
      return state;
  }
};

const initialState = {
  questions: [],
  currentIndex: 0,
  score: 0,
  status: 'idle',
};

export const QuizEngine = () => {
  const { data: questions, loading, error } = useFetch('/questions.json');
  const [state, dispatch] = useReducer(quizReducer, initialState);
  const navigate = useNavigate();

  const intervalRef = useRef(null);
  const [timeLeft, setTimeLeft] = useState(60);
  const hasRedirected = useRef(false);

  // Démarrage du quiz
  useEffect(() => {
    if (questions && questions.length > 0 && state.status === 'idle') {
      dispatch({ type: 'START_QUIZ', payload: questions });
      // setTimeLeft(60); // SUPPRIMÉ – inutile
      hasRedirected.current = false;
    }
  }, [questions, state.status]);

  // Gestion du timer
  useEffect(() => {
    if (state.status !== 'active') {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    // setTimeLeft(60); // SUPPRIMÉ – inutile
    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
          if (state.status === 'active') {
            dispatch({ type: 'FINISH_QUIZ' });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [state.status]);

  // Redirection dès que le statut devient 'finished'
  useEffect(() => {
    if (state.status === 'finished' && !hasRedirected.current) {
      hasRedirected.current = true;
      if (intervalRef.current) clearInterval(intervalRef.current);
      navigate('/resultats', {
        state: {
          finalScore: state.score,
          totalQuestions: state.questions.length,
        },
        replace: true,
      });
    }
  }, [state.status, state.score, state.questions.length, navigate]);

  const handleAnswer = (answer) => {
    if (state.status !== 'active') return;
    dispatch({ type: 'ANSWER_QUESTION', payload: answer });
  };

  if (loading) return <div className="loading">Chargement des questions...</div>;
  if (error) return <div className="error">Erreur : {error}</div>;
  if (!questions || state.status === 'idle') return <div className="loading">Préparation...</div>;
  if (state.status === 'finished') {
    return <div className="loading">Quiz terminé, redirection...</div>;
  }

  const current = state.questions[state.currentIndex];
  return (
    <div className="quiz-card">
      <div className="quiz-header">
        <span>Score : {state.score}</span>
        <span className="timer">⏱️ {timeLeft}s</span>
        <span>Question {state.currentIndex + 1} / {state.questions.length}</span>
      </div>
      <h2>{current.libellé}</h2>
      <div className="options">
        {current.options.map((opt, idx) => (
          <button key={idx} onClick={() => handleAnswer(opt)} disabled={state.status !== 'active'}>
            {opt}
          </button>
        ))}
      </div>
      <div className="category">Catégorie : {current.catégorie}</div>
    </div>
  );
};