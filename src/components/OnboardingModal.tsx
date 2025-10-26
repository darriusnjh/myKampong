import React, { useState } from 'react';
import { X, Sparkles, ArrowRight } from 'lucide-react';
import { INTEREST_CATEGORIES } from '../types';

interface OnboardingModalProps {
  isOpen: boolean;
  onComplete: (interests: string[]) => void;
  userName: string;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ 
  isOpen, 
  onComplete,
  userName 
}) => {
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [step, setStep] = useState<'welcome' | 'interests'>('welcome');

  if (!isOpen) return null;

  const toggleInterest = (interestId: string) => {
    setSelectedInterests(prev => 
      prev.includes(interestId)
        ? prev.filter(id => id !== interestId)
        : [...prev, interestId]
    );
  };

  const handleComplete = () => {
    onComplete(selectedInterests);
  };

  const handleNext = () => {
    setStep('interests');
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black bg-opacity-50">
      <div 
        className="relative bg-white border-4 border-black w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        style={{ boxShadow: '12px 12px 0 black' }}
      >
        {step === 'welcome' ? (
          <div className="p-8">
            <div className="text-center mb-8">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-3xl font-bold uppercase mb-3">
                Welcome, {userName}!
              </h2>
              <p className="text-lg mb-2">
                Thanks for joining our community!
              </p>
              <p className="text-sm text-gray-600">
                Let's personalize your experience in just a few seconds
              </p>
            </div>

            <div 
              className="bg-[#00F0FF] border-4 border-black p-6 mb-6"
              style={{ boxShadow: '6px 6px 0 black' }}
            >
              <h3 className="font-bold text-lg uppercase mb-3 flex items-center gap-2">
                <Sparkles size={20} />
                What You'll Get
              </h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <span className="text-2xl">🎯</span>
                  <div>
                    <p className="font-bold">Personalized Recommendations</p>
                    <p className="text-sm">Events tailored to your interests</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-2xl">🔔</span>
                  <div>
                    <p className="font-bold">Smart Notifications</p>
                    <p className="text-sm">Never miss events you care about</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-2xl">🤝</span>
                  <div>
                    <p className="font-bold">Connect with Like-Minded People</p>
                    <p className="text-sm">Find your community</p>
                  </div>
                </li>
              </ul>
            </div>

            <button
              onClick={handleNext}
              className="w-full bg-[#FF005C] text-white border-4 border-black px-6 py-4 font-bold uppercase text-lg hover:bg-[#DD004A] transition-colors"
              style={{ boxShadow: '6px 6px 0 black' }}
            >
              Let's Get Started
              <ArrowRight size={24} className="inline ml-2" />
            </button>
          </div>
        ) : (
          <div className="p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold uppercase mb-2">
                What Are You Interested In?
              </h2>
              <p className="text-sm text-gray-600">
                Select at least 3 interests to get personalized recommendations
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
              {INTEREST_CATEGORIES.map((category) => {
                const isSelected = selectedInterests.includes(category.id);
                return (
                  <button
                    key={category.id}
                    onClick={() => toggleInterest(category.id)}
                    className={`p-4 border-4 border-black transition-all ${
                      isSelected 
                        ? 'bg-black text-white scale-105' 
                        : 'bg-white hover:bg-gray-50'
                    }`}
                    style={{ 
                      boxShadow: isSelected ? '4px 4px 0 rgba(0, 0, 0, 0.3)' : '3px 3px 0 black',
                      backgroundColor: isSelected ? category.color : 'white'
                    }}
                  >
                    <div className="text-3xl mb-2">{category.icon}</div>
                    <p className={`font-bold text-xs uppercase ${isSelected ? 'text-black' : ''}`}>
                      {category.name}
                    </p>
                  </button>
                );
              })}
            </div>

            {selectedInterests.length > 0 && (
              <div 
                className="bg-[#FFD700] border-4 border-black p-4 mb-6"
                style={{ boxShadow: '4px 4px 0 black' }}
              >
                <p className="font-bold text-sm uppercase mb-2">
                  ✨ Selected: {selectedInterests.length} interest{selectedInterests.length !== 1 ? 's' : ''}
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedInterests.map(id => {
                    const category = INTEREST_CATEGORIES.find(c => c.id === id);
                    return category ? (
                      <span 
                        key={id}
                        className="bg-white border-2 border-black px-3 py-1 text-xs font-bold"
                      >
                        {category.icon} {category.name}
                      </span>
                    ) : null;
                  })}
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => onComplete([])}
                className="flex-1 bg-white border-4 border-black px-6 py-4 font-bold uppercase hover:bg-gray-100 transition-colors"
                style={{ boxShadow: '4px 4px 0 black' }}
              >
                Skip for Now
              </button>
              <button
                onClick={handleComplete}
                disabled={selectedInterests.length < 3}
                className="flex-1 bg-[#06FFA5] border-4 border-black px-6 py-4 font-bold uppercase hover:bg-[#05E094] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ boxShadow: '6px 6px 0 black' }}
              >
                {selectedInterests.length < 3 
                  ? `Select ${3 - selectedInterests.length} More` 
                  : 'Complete Setup'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
