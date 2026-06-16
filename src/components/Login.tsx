import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, User, Lock } from 'lucide-react';

export default function Login({ onLogin }: { onLogin: (username: string) => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'Friiwangyy' && password === 'bapakkau') {
      onLogin(username);
    } else {
      setError('Invalid credentials');
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-50  z-50">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white  p-8 rounded-3xl shadow-2xl w-full max-w-sm"
      >
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-blue-100  rounded-full">
            <ShieldCheck className="w-10 h-10 text-[#007AFF] " />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-center mb-6 ">Admin Login</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-xl   "
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-xl   "
            />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button type="submit" className="w-full bg-[#007AFF] text-white py-2 rounded-xl font-semibold hover:bg-blue-700 transition">
            Login
          </button>
        </form>
      </motion.div>
    </div>
  );
}
