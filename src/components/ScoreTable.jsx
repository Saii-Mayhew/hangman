export default function ScoreTable({ scores }) {
  return (
    <table style={{ width: '100%', textAlign: 'left' }}>
      <thead>
        <tr><th>User</th><th>Word</th><th>Score</th><th>Attempt</th><th>Wrong Guessed</th></tr>
      </thead>
      <tbody>
        {scores.map((s, i) => (
          <tr key={i}>
            <td>{s.username}</td><td>{s.word}</td><td>{s.score}</td>
            <td>{s.attempts}</td><td>{s.wrong}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}