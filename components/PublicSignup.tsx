
import React, { useState } from 'react';
import { useApp } from '../services/appContext';
import Input from './Input';
import Button from './Button';
import { Gift, CheckCircle, ArrowLeft } from 'lucide-react';

interface PublicSignupProps {
  onBack: () => void;
}

const PublicSignup: React.FC<PublicSignupProps> = ({ onBack }) => {
  const { registerNewReferral } = useApp();
  const [formData, setFormData] = useState({ name: '', email: '', code: '' });
  const [status, setStatus] = useState<{ success: boolean; message: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = registerNewReferral(formData.code, formData.name, formData.email);
    setStatus(result);
    if (result.success) {
      setFormData({ name: '', email: '', code: '' });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-600 to-black flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center mb-6">
             <div className="bg-white p-3 rounded-full shadow-lg">
                <Gift className="w-10 h-10 text-red-600" />
             </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-white">
          Fui Indicado!
        </h2>
        <p className="mt-2 text-center text-sm text-red-100">
          Use o código de um amigo para ganhar benefícios exclusivos.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 relative">
          <button 
             onClick={onBack}
             className="absolute top-4 left-4 text-gray-400 hover:text-gray-600"
          >
              <ArrowLeft className="w-5 h-5" />
          </button>

          {status && status.success ? (
            <div className="text-center py-8 animate-fade-in">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">Sucesso!</h3>
              <p className="text-gray-600">{status.message}</p>
              <Button onClick={() => setStatus(null)} className="mt-6" variant="outline">
                Registrar Outro
              </Button>
            </div>
          ) : (
            <form className="space-y-6" onSubmit={handleSubmit}>
              {status && !status.success && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-2 rounded-md text-sm">
                  {status.message}
                </div>
              )}
              
              <Input
                label="Seu Nome Completo"
                placeholder="Ex: Ana Souza"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />

              <Input
                type="email"
                label="Seu E-mail"
                placeholder="Ex: ana@exemplo.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />

              <div className="relative">
                 <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="w-full border-t border-gray-300"></div>
                 </div>
                 <div className="relative flex justify-center">
                    <span className="px-2 bg-white text-sm text-gray-500">Código de Indicação</span>
                 </div>
              </div>

              <Input
                placeholder="Ex: JOAO2025"
                className="text-center font-mono text-lg uppercase tracking-widest"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                required
              />

              <Button type="submit" fullWidth>
                Confirmar Indicação
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default PublicSignup;
