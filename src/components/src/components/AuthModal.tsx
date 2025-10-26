import React, { useState } from 'react';
import { X, Mail, Lock, User as UserIcon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let success = false;

      if (isLogin) {
        success = await login(email, password);
        if (!success) {
          setError('Invalid email or password');
        }
      } else {
        if (!name.trim()) {
          setError('Name is required');
          setLoading(false);
          return;
        }
        success = await register(name, email, password);
        if (!success) {
          setError('Email already exists');
        }
      }

      if (success) {
        onClose();
        setName('');
        setEmail('');
        setPassword('');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError('');
    setName('');
    setEmail('');
    setPassword('');
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />
      <div 
        className="relative bg-white border-4 border-black p-8 w-full max-w-md"
        style={{ boxShadow: '12px 12px 0 black' }}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 hover:bg-gray-100 p-2 border-2 border-black"
        >
          <X size={20} />
        </button>

        <h2 className="text-2xl font-bold uppercase mb-6 border-b-4 border-black pb-3">
          {isLogin ? '🔐 Login' : '🚀 Create Account'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block font-bold text-sm uppercase mb-2">
                <UserIcon size={16} className="inline mr-2" />
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#00F0FF]"
                placeholder="Your Name"
                required={!isLogin}
              />
            </div>
          )}

          <div>
            <label className="block font-bold text-sm uppercase mb-2">
              <Mail size={16} className="inline mr-2" />
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#00F0FF]"
              placeholder="your@email.com"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-sm uppercase mb-2">
              <Lock size={16} className="inline mr-2" />
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#00F0FF]"
              placeholder="••••••••"
              required
              minLength={6}
            />
          </div>

          {error && (
            <div 
              className="bg-[#FF005C] text-white px-4 py-3 border-4 border-black font-bold text-sm"
              style={{ boxShadow: '4px 4px 0 black' }}
            >
              ⚠️ {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#00F0FF] border-4 border-black px-6 py-3 font-bold uppercase hover:bg-[#00D0DF] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ boxShadow: '6px 6px 0 black' }}
          >
            {loading ? '...' : isLogin ? 'Login' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 text-center border-t-4 border-black pt-6">
          <p className="text-sm mb-2">
            {isLogin ? "Don't have an account?" : 'Already have an account?'}
          </p>
          <button
            onClick={toggleMode}
            className="text-[#FF005C] font-bold hover:underline uppercase text-sm"
          >
            {isLogin ? 'Create Account' : 'Login'}
          </button>
        </div>
      </div>
    </div>
  );
};
