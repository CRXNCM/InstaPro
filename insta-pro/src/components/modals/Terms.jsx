import React from 'react';
import { X, Shield, CheckCircle, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

const Terms = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const sections = [
    {
      title: "Acceptance of Terms",
      content: "By accessing and using InstaPro, you accept and agree to be bound by the terms and provision of this agreement."
    },
    {
      title: "User Content",
      content: "Users retain ownership of content they post on InstaPro. However, by posting content, you grant us a non-exclusive, transferable, sub-licensable, royalty-free, worldwide license."
    },
    {
      title: "Prohibited Activities",
      content: [
        "Posting violent, nude, discriminatory, or unlawful content",
        "Engaging in harassment or threatening behavior",
        "Violating any laws or regulations",
        "Impersonating others or providing inaccurate information"
      ]
    }
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" onClick={onClose}>
          <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <Shield className="w-8 h-8 text-purple-600 mr-3" />
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Terms of Service
                </h3>
              </div>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-500 focus:outline-none"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Content */}
            <div className="max-h-96 overflow-y-auto">
              <div className="space-y-4">
                {sections.map((section, index) => (
                  <div key={index} className="border-b border-gray-200 pb-4 last:border-0">
                    <h4 className="text-md font-semibold text-gray-900 mb-2 flex items-center">
                      {section.title === "Prohibited Activities" ? (
                        <AlertTriangle className="w-4 h-4 text-red-500 mr-2" />
                      ) : (
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                      )}
                      {section.title}
                    </h4>
                    
                    {Array.isArray(section.content) ? (
                      <ul className="space-y-1 text-sm text-gray-600">
                        {section.content.map((item, idx) => (
                          <li key={idx} className="flex items-start">
                            <span className="w-1 h-1 bg-gray-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-gray-600">{section.content}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="mt-6 flex justify-end space-x-3">
              <Link
                to="/terms"
                className="text-sm text-purple-600 hover:text-purple-700"
                onClick={onClose}
              >
                View Full Terms
              </Link>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                I Agree
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Terms;
