import React, { useState } from 'react';
import { 
  Instagram, 
  Camera, 
  Heart, 
  MessageCircle, 
  Users,
  Shield,
  Sparkles
} from 'lucide-react';
import PrivacyModal from '../modals/Privacy';
import Terms from '../modals/Terms';

const AuthLayout = ({ children }) => {
  const [isPrivacyOpen, setPrivacyOpen] = useState(false);
  const [isTermsOpen, setTermsOpen] = useState(false);

  React.useEffect(() => {
    if (isPrivacyOpen || isTermsOpen) {
      document.body.classList.add('modal-open');
    } else {
      document.body.classList.remove('modal-open');
    }
  }, [isPrivacyOpen, isTermsOpen]);

  const features = [
    {
      icon: <Camera className="w-6 h-6" />,
      title: "Share Moments",
      description: "Capture and share your life's best moments with friends"
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Connect Globally",
      description: "Connect with millions of users worldwide"
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Secure & Private",
      description: "Your data is protected with enterprise-grade security"
    }
  ];

  const openPrivacy = () => setPrivacyOpen(true);
  const closePrivacy = () => setPrivacyOpen(false);
  const openTerms = () => setTermsOpen(true);
  const closeTerms = () => setTermsOpen(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-indigo-50">
      {/* Background Pattern */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-purple-300 rounded-full filter blur-3xl animate-pulse"></div>
          <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-pink-300 rounded-full filter blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute bottom-1/4 left-1/2 w-80 h-80 bg-indigo-300 rounded-full filter blur-3xl animate-pulse delay-2000"></div>
        </div>
      </div>

      <div className="relative z-10 flex min-h-screen">
        {/* Left Panel - Features */}
        <div className="hidden lg:flex lg:w-1/2 flex-col justify-center items-center p-12 bg-gradient-to-br from-purple-600 to-pink-600 text-white">
          <div className="max-w-md">
            <div className="flex items-center mb-8">
              <Instagram className="w-12 h-12 mr-3" />
              <h1 className="text-4xl font-bold">InstaPro</h1>
            </div>
            
            <h2 className="text-3xl font-semibold mb-6">
              Join the world's largest creative community
            </h2>
            
            <p className="text-lg opacity-90 mb-12">
              Share your story, connect with friends, and discover amazing content from creators worldwide.
            </p>

            <div className="space-y-6">
              {features.map((feature, index) => (
                <div key={index} className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                    {feature.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{feature.title}</h3>
                    <p className="text-white/80">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-12 flex space-x-4">
              <div className="flex items-center space-x-2">
                <Heart className="w-5 h-5" />
                <span className="text-sm">2M+ Active Users</span>
              </div>
              <div className="flex items-center space-x-2">
                <MessageCircle className="w-5 h-5" />
                <span className="text-sm">50M+ Posts Shared</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel - Auth Forms */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-6 lg:p-8">
          <div className="w-full max-w-md">
            {/* Mobile Logo */}
            <div className="lg:hidden flex items-center justify-center mb-8">
              <Instagram className="w-10 h-10 text-purple-600 mr-2" />
              <h1 className="text-3xl font-bold text-gray-800">InstaPro</h1>
            </div>

            {/* Auth Form Container */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8">
              {children}
            </div>

            {/* Footer Links */}
            <div className="mt-8 text-center">
              <p className="text-sm text-gray-600">
                By continuing, you agree to our{' '}
                <button
                  onClick={openTerms}
                  className="text-purple-600 hover:text-purple-700 font-medium underline"
                  type="button"
                >
                  Terms of Service
                </button>{' '}
                and{' '}
                <button
                  onClick={openPrivacy}
                  className="text-purple-600 hover:text-purple-700 font-medium underline"
                  type="button"
                >
                  Privacy Policy
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Elements */}
      <div className="fixed top-4 right-4 z-20">
        <div className="flex items-center space-x-2 bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg">
          <Sparkles className="w-4 h-4 text-purple-600" />
          <span className="text-sm font-medium text-gray-700">New Features</span>
        </div>
      </div>

      {/* Modals */}
      <PrivacyModal isOpen={isPrivacyOpen} onClose={closePrivacy} />
      <Terms isOpen={isTermsOpen} onClose={closeTerms} />
    </div>
  );
};

export default AuthLayout;
