import { useEffect, useRef, useState } from "react";
import { generate } from "random-words";
import { useAuth } from "../context/AuthContext";
import { calcScore, loadScores, saveScore } from "../utils/score";
import ScoreTable from "./ScoreTable";

export default function Hangman() {
  const { username, logout } = useAuth();
  const canvasRef = useRef();
  const requestId = useRef(0);
  const [status, setStatus] = useState("loading");
  const [word, setWord] = useState("");
  const [hint, setHint] = useState("");
  const [used, setUsed] = useState([]);
  const [attempts, setAttempts] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [result, setResult] = useState(null);
  const [letter, setLetter] = useState("");
  const [wordGuess, setWordGuess] = useState("");
  const [scores, setScores] = useState(loadScores);

  const startRound = async () => {
    const id = ++requestId.current;
    const newWord = generate({ minLength: 5, maxLength: 8 }).toLowerCase();
    setStatus("loading");
    setWord(newWord);
    setUsed([]);
    setAttempts(0);
    setWrong(0);
    setResult(null);
    setLetter("");
    setWordGuess("");
    try {
      const response = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(newWord)}`
      );
      if (!response.ok) throw new Error("No definition");
      const data = await response.json();
      const definition = data[0].meanings[0].definitions[0].definition;
      if (id !== requestId.current) return;
      setHint(definition);
      setStatus("ready");
    } catch {
      if (id === requestId.current) setStatus("error");
    }
  };

  useEffect(() => {
    startRound();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#2c3e50";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";

    const drawLine = (x1, y1, x2, y2) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };

    drawLine(20, 230, 120, 230);
    drawLine(50, 230, 50, 20);
    drawLine(50, 20, 150, 20);
    drawLine(150, 20, 150, 50);
    if (wrong >= 1) {
      ctx.beginPath();
      ctx.arc(150, 70, 20, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (wrong >= 2) drawLine(150, 90, 150, 150);
    if (wrong >= 3) drawLine(150, 110, 120, 135);
    if (wrong >= 4) drawLine(150, 110, 180, 135);
    if (wrong >= 5) drawLine(150, 150, 125, 190);
    if (wrong >= 6) drawLine(150, 150, 175, 190);
  }, [wrong, status]);

  const applyGuess = (nextUsed, isCorrect, won) => {
    const nextAttempts = attempts + 1;
    const nextWrong = wrong + (isCorrect ? 0 : 1);
    setUsed(nextUsed);
    setAttempts(nextAttempts);
    setWrong(nextWrong);
    if (!won && nextWrong < 6) return;

    const found = won ? word.length : [...word].filter((c) => nextUsed.includes(c)).length;
    setResult(won ? "win" : "lose");
    setScores(saveScore({
      username,
      word,
      score: calcScore(won, found, word.length, nextWrong),
      attempts: nextAttempts,
      wrong: nextWrong,
    }));
  };

  const guessLetter = (e) => {
    e.preventDefault();
    const g = letter.trim().toLowerCase();
    if (result || !/^[a-z]$/.test(g) || used.includes(g)) return;
    const nextUsed = [...used, g];
    const won = [...word].every((c) => nextUsed.includes(c));
    applyGuess(nextUsed, word.includes(g), won);
    setLetter("");
  };

  const guessWord = (e) => {
    e.preventDefault();
    const g = wordGuess.trim().toLowerCase();
    if (result || !/^[a-z]+$/.test(g)) return;
    applyGuess(used, g === word, g === word);
    setWordGuess("");
  };

  if (status === "loading") return <h3>Loading...</h3>;

  if (status === "error")
    return (
      <div>
        <h3>Sorry, cannot get dictionary data.</h3>
        <button onClick={startRound}>Try another word</button>{" "}
        <button onClick={() => { setHint("No hint for this word."); setStatus("ready"); }}>
          Play without hint
        </button>
      </div>
    );

  const box = {
    display: "inline-block", width: 32, height: 32, lineHeight: "32px",
    marginRight: 8, textAlign: "center", background: "white", border: "2px solid black",
  };

  return (
    <div>
      <div style={{ display: "flex" }}>
        <canvas width={200} height={200} ref={canvasRef}></canvas>
        <div style={{ marginTop: 50, marginLeft: 100 }}>Hint: {hint}</div>
      </div>
      <hr />
      <p>
        Word{" "}
        {[...word].map((c, i) => (
          <span key={i} style={box}>{result || used.includes(c) ? c : ""}</span>
        ))}
      </p>
      <form onSubmit={guessLetter}>
        <label>Guess Character{" "}
          <input maxLength={1} size={2} value={letter} disabled={!!result}
            onChange={(e) => setLetter(e.target.value)} />
        </label>{" "}
        <button disabled={!!result}>Guess</button>
      </form>
      <form onSubmit={guessWord}>
        <label>Guess Word{" "}
          <input value={wordGuess} disabled={!!result}
            onChange={(e) => setWordGuess(e.target.value)} />
        </label>{" "}
        <button disabled={!!result}>Guess</button>
      </form>
      <p>Used {used.join(", ")}</p>
      <div style={{ textAlign: "right" }}>
        <button onClick={logout}>Logout</button>
      </div>
      <hr />
      {result && (
        <div style={{ textAlign: "center" }}>
          <h1 style={{ color: result === "win" ? "green" : "red" }}>
            {result === "win" ? "You Win" : "You Lose"}
          </h1>
          <button onClick={startRound}>Play Again</button>
          <h4 style={{ textAlign: "left" }}>Score</h4>
          <ScoreTable scores={scores} />
        </div>
      )}
    </div>
  );
}