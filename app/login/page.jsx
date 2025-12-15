'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Mail, Lock, ArrowRight } from 'lucide-react';

function Login ({ onLogin }) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Simulate API call
    setTimeout(() => {
      const hardcodedEmail = 'keshavverma@gmail.com';
      const hardcodedPassword = '1234';

      if (formData.email === hardcodedEmail && formData.password === hardcodedPassword) {
        if (onLogin) {
          onLogin({
            id: '1',
            name: 'Keshav Verma',
            email: formData.email,
          });
        }
        router.push('/notes');
      } else {
        setError('Invalid credentials');
      }
      setIsLoading(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen flex bg-white">
      {/* Left Side - Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-4 sm:px-12 md:px-20 lg:px-24 xl:px-32 relative z-10">
        
        <div className="w-full max-w-md mx-auto">
          <div className="mb-10">
            <h1 className="text-4xl font-bold text-gray-900 tracking-tight mb-3">
              Welcome back
            </h1>
            <p className="text-gray-500 text-lg">
              Enter your details to access your notes.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <input
              label="Email address"
              type="email"
              placeholder="alex@example.com"
              icon={<Mail className="h-5 w-5" />}
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-500 text-black placeholder:text-gray-500"
            />
            
            <div>
              <input
                label="Password"
                type="password"
                placeholder="••••••••"
                icon={<Lock className="h-5 w-5" />}
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-500 text-black placeholder:text-gray-500"
              />
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <button 
              type="submit" 
              fullwidth="true"
              className="w-full flex items-center justify-center py-3 text-base shadow-brand-200 hover:shadow-brand-300 bg-black text-white rounded-lg"
              isLoading={isLoading}
            >
              Sign in
              {!isLoading && <ArrowRight className="ml-2 h-5 w-5" />}
            </button>
          </form>
        </div>
        
        <div className="mt-12 lg:hidden text-center">
            <p className="text-xs text-gray-400">© 2024 Notes Sphere Inc.</p>
        </div>
      </div>

      {/* Right Side - Visual / Branding */}
      <div className="hidden lg:flex w-1/2 bg-gray-50 relative overflow-hidden">
        {/* Abstract Background Elements */}
        <div className="absolute inset-0 bg-brand-900">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-brand-800 to-gray-900 opacity-90"></div>
          
          {/* Animated Spheres/Orbs */}
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-brand-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
          <div className="absolute top-1/2 left-1/4 w-72 h-72 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 -left-8 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
        </div>

        <div className="relative z-10 flex flex-col justify-between w-full p-12 text-white">
          <div className="flex items-center gap-3">
             <div className="h-10 w-10 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-xl">N</span>
             </div>
             <span className="text-2xl font-bold tracking-tight">Notes Sphere</span>
          </div>

          <div className="mb-12">
            <h2 className="text-5xl font-bold leading-tight mb-6">
              Capture thoughts,<br/>
              <span className="text-brand-300">shape your world.</span>
            </h2>
            <p className="text-lg text-brand-100 mb-8 max-w-md leading-relaxed">
              Experience the seamless flow of ideas with our intelligent note-taking ecosystem. Secure, beautiful, and effortless.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;