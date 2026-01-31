import React, { useState, useEffect, useCallback } from 'react';
import { Copy, RefreshCw, Check, ShieldCheck, ShieldAlert, Shield } from 'lucide-react';

const App = () => {
  const [password, setPassword] = useState('');
  const [length, setLength] = useState(16);
  const [copied, setCopied] = useState(false);
  const [options, setOptions] = useState({
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
  });

  const generatePassword = useCallback(() => {
    const charset = {
      uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      lowercase: 'abcdefghijklmnopqrstuvwxyz',
      numbers: '0123456789',
      symbols: '!@#$%^&*()_+~`|}{[]:;?><,./-=',
    };

    let characters = '';
    let generatedPassword = '';

    Object.keys(options).forEach((key) => {
      if (options[key]) {
        characters += charset[key];
      }
    });

    if (characters === '') {
      setPassword('');
      return;
    }

    for (let i = 0; i < length; i++) {
      generatedPassword += characters.charAt(Math.floor(Math.random() * characters.length));
    }

    setPassword(generatedPassword);
    setCopied(false);
  }, [length, options]);

  useEffect(() => {
    generatePassword();
  }, [generatePassword]);

  const copyToClipboard = () => {
    if (!password) return;
    const textArea = document.createElement("textarea");
    textArea.value = password;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);

    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStrength = () => {
    const activeOptions = Object.values(options).filter(Boolean).length;
    if (length < 8 || activeOptions < 2) return { label: 'Weak', color: 'bg-red-500', accent: '#ef4444', icon: <ShieldAlert className="w-4 h-4" /> };
    if (length < 12 || activeOptions < 3) return { label: 'Medium', color: 'bg-yellow-500', accent: '#f59e0b', icon: <Shield className="w-4 h-4" /> };
    return { label: 'Strong', color: 'bg-emerald-500', accent: '#10b981', icon: <ShieldCheck className="w-4 h-4" /> };
  };

  const strength = getStrength();

  // Calculate percentage for slider fill
  const min = 4;
  const max = 50;
  const percentage = ((length - min) / (max - min)) * 100;

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
        <header className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-slate-800">PassGen</h1>
          <p className="text-slate-500 text-sm">Create secure passwords instantly</p>
        </header>

        {/* Display Box */}
        <div className="relative mb-6 group">
          <div className="w-full bg-slate-900 text-white p-4 pr-12 rounded-xl text-xl font-mono break-all min-h-16 flex items-center justify-center text-center selection:bg-indigo-500">
            {password || <span className="text-slate-600">Select options...</span>}
          </div>
          <button 
            onClick={copyToClipboard}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-slate-400 cursor-pointer hover:text-white transition-colors"
            title="Copy to clipboard"
          >
            {copied ? <Check className="w-5 h-5 text-emerald-400" /> : <Copy className="w-5 h-5" />}
          </button>
        </div>

        {/* Strength Meter */}
        <div className="mb-8 flex items-center gap-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
          <div className={`h-2 flex-1 rounded-full bg-slate-200 overflow-hidden`}>
            <div 
              className={`h-full transition-all duration-500 ${strength.color}`} 
              style={{ width: password ? (strength.label === 'Weak' ? '33%' : strength.label === 'Medium' ? '66%' : '100%') : '0%' }}
            />
          </div>
          <div className="flex items-center gap-1.5 min-w-20">
            <span className="text-slate-400">{strength.icon}</span>
            <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">{strength.label}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="space-y-6">
          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm font-medium text-slate-700">Password Length</label>
              <span className="text-sm font-bold text-indigo-600">{length}</span>
            </div>
            {/* Custom Styled Slider */}
            <input 
              type="range" 
              min={min} 
              max={max} 
              value={length} 
              onChange={(e) => setLength(parseInt(e.target.value))}
              className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              style={{
                background: `linear-gradient(to right, #4f46e5 ${percentage}%, #e2e8f0 ${percentage}%)`
              }}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {Object.keys(options).map((option) => (
              <label 
                key={option} 
                className={`flex items-center justify-between p-3 rounded-xl border-2 cursor-pointer transition-all ${
                  options[option] 
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700' 
                  : 'border-slate-100 bg-white text-slate-500 grayscale'
                }`}
              >
                <span className="text-xs font-bold uppercase tracking-wide">{option}</span>
                <input 
                  type="checkbox" 
                  checked={options[option]} 
                  onChange={() => setOptions(prev => ({ ...prev, [option]: !prev[option] }))}
                  className="hidden"
                />
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${options[option] ? 'border-indigo-600 bg-indigo-600' : 'border-slate-300'}`}>
                  {options[option] && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                </div>
              </label>
            ))}
          </div>

          <button 
            onClick={generatePassword}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center cursor-pointer gap-2 group active:scale-[0.98]"
          >
            <RefreshCw className="w-5 h-5 group-active:rotate-180 transition-transform duration-500" />
            Generate Password
          </button>
        </div>

        <footer className="mt-8 text-center text-xs text-slate-400">
          Secure, client-side generation. No data leaves your device.
        </footer>
      </div>
    </div>
  );
};

export default App;