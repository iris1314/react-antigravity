import { useState, useEffect } from 'react';
import './index.css';

// In Create React App, process.env.REACT_APP_* variables are replaced at build time.
// Webpack 5 does not polyfill the `process` object, so checking `typeof process` will fail in the browser.
// We must access the full string exactly so Webpack DefinePlugin can string-replace it.
const getEnv = (key) => {
  if (key === 'GOOGLE_APP_SCRIPT_URL') {
    return process.env.REACT_APP_GOOGLE_APP_SCRIPT_URL || '';
  }
  if (key === 'QUESTION_COUNT') {
    return process.env.REACT_APP_QUESTION_COUNT || '';
  }
  if (key === 'PASS_THRESHOLD') {
    return process.env.REACT_APP_PASS_THRESHOLD || '';
  }
  return '';
};

const GAS_URL = getEnv('GOOGLE_APP_SCRIPT_URL') || '';
const QUESTION_COUNT = Number(getEnv('QUESTION_COUNT')) || 5;
const PASS_THRESHOLD = Number(getEnv('PASS_THRESHOLD')) || 3;

// 預載 100 張 DiceBear Pixel Art 關主圖片
const BOSS_IMAGES = Array.from({ length: 100 }, (_, i) => `https://api.dicebear.com/7.x/pixel-art/svg?seed=Boss_${i}`);

export default function App() {
  const [step, setStep] = useState('home'); // home, loading, playing, result
  const [userId, setUserId] = useState('');
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);

  // 靜默預載圖片資源
  useEffect(() => {
    BOSS_IMAGES.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  const startGame = async () => {
    if (!userId.trim()) return alert('請輸入 ID !');
    setStep('loading');
    
    if (!GAS_URL) {
      alert('未設定 GAS URL，進入測試模式。');
      setTimeout(() => {
        setQuestions([
          {"題號":"Q1", "題目":"1+1=?", "A":"1", "B":"2", "C":"3", "D":"4"},
          {"題號":"Q2", "題目":"2+2=?", "A":"2", "B":"3", "C":"4", "D":"5"},
          {"題號":"Q3", "題目":"3+3=?", "A":"3", "B":"4", "C":"5", "D":"6"},
        ]);
        setCurrentIndex(0);
        setAnswers([]);
        setStep('playing');
      }, 500);
      return;
    }

    try {
      const res = await fetch(`${GAS_URL}?action=getQuestions&count=${QUESTION_COUNT}`);
      const data = await res.json();
      if (data.success) {
        setQuestions(data.data);
        setCurrentIndex(0);
        setAnswers([]);
        setStep('playing');
      }
    } catch (e) {
      alert('無法取得題目（可能 GAS URL 未設定或 CORS 錯誤）。這裡會自動進入測試模式。');
      setQuestions([
        {"題號":"Q1", "題目":"1+1=?", "A":"1", "B":"2", "C":"3", "D":"4"},
        {"題號":"Q2", "題目":"2+2=?", "A":"2", "B":"3", "C":"4", "D":"5"},
        {"題號":"Q3", "題目":"3+3=?", "A":"3", "B":"4", "C":"5", "D":"6"},
      ]);
      setCurrentIndex(0);
      setAnswers([]);
      setStep('playing');
    }
  };

  const handleAnswer = async (selectedOption) => {
    const currentQ = questions[currentIndex];
    const newAnswers = [...answers, { qId: currentQ['題號'], selected: selectedOption }];
    setAnswers(newAnswers);

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(curr => curr + 1);
    } else {
      // 結算並送出至 GAS
      setStep('loading');
      if (!GAS_URL) {
        setTimeout(() => {
          setResult({ passed: true, correctCount: 3, score: 30 });
          setStep('result');
        }, 500);
        return;
      }
      try {
        const res = await fetch(GAS_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            id: userId,
            answers: newAnswers,
            threshold: PASS_THRESHOLD,
          }),
        });
        const data = await res.json();
        setResult(data);
        setStep('result');
      } catch (e) {
        alert('成績結算發生錯誤！進入測試結算。');
        setResult({ passed: true, correctCount: 3, score: 30 });
        setStep('result');
      }
    }
  };

  return (
    <div className="game-container">
      {step === 'home' && (
        <div className="panel center-content">
          <h1 className="title-pixel">⚔️ QUIZ QUEST ⚔️</h1>
          <p>輸入你的 ID 開始挑戰</p>
          <input 
            className="pixel-input"
            value={userId} 
            onChange={e => setUserId(e.target.value)} 
            placeholder="PLAYER ID" 
          />
          <button className="pixel-btn primary" onClick={startGame}>INSERT COIN</button>
        </div>
      )}

      {step === 'loading' && (
        <div className="panel center-content">
          <p className="blink">LOADING...</p>
        </div>
      )}

      {step === 'playing' && questions.length > 0 && (
        <div className="panel">
          <div className="status-bar">
            <span>PLAYER: {userId}</span>
            <span>STAGE: {currentIndex + 1} / {questions.length}</span>
          </div>
          
          <div className="boss-area">
            <img src={BOSS_IMAGES[currentIndex % 100]} alt="Boss" className="boss-sprite bounce" />
          </div>

          <div className="question-box">
            <p>{questions[currentIndex]['題目']}</p>
          </div>

          <div className="options-grid">
            {['A', 'B', 'C', 'D'].map(opt => (
              <button 
                key={opt} 
                className="pixel-btn" 
                onClick={() => handleAnswer(opt)}
              >
                {opt}. {questions[currentIndex][opt]}
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 'result' && result && (
        <div className="panel center-content">
          <h1 className="title-pixel">{result.passed ? 'STAGE CLEAR!' : 'GAME OVER'}</h1>
          <p>答對題數 : {result.correctCount} / {questions.length}</p>
          <p>獲得分數 : {result.score}</p>
          <img 
            src={result.passed ? BOSS_IMAGES[99] : BOSS_IMAGES[98]} 
            alt="Result Boss" 
            className="boss-sprite"
          />
          <button className="pixel-btn" onClick={() => setStep('home')}>RESTART</button>
        </div>
      )}
    </div>
  );
}
