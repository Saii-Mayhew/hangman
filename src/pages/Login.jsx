import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [name, setName] = useState('');
  const { login } = useAuth();
  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim()) login(name);
  };
  return (
    <form onSubmit={handleSubmit} style={{ width: 300, margin: '60px auto',
      padding: 20, background: 'white', color: 'black',
      border: '2px solid black', borderRadius: 4, textAlign: 'center' }}>
      <label>Username <input value={name} onChange={(e) => setName(e.target.value)} /></label>
      <br /><br />
      <button type="submit">Login</button>
    </form>
  );
}