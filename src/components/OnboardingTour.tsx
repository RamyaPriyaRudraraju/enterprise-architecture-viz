import React, { useState, useEffect } from 'react';
import { HelpCircle, X, ChevronLeft, ChevronRight, Check } from 'lucide-react';

interface TourStep {
  id: string;
  title: string;
  content: string;
  target: string; // CSS selector for the element to highlight
  position: 'top' | 'bottom' | 'left' | 'right';
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to Enterprise Architecture Visualization',
    content: 'This application helps you visualize and analyze enterprise architecture data. Let\'s take a quick tour to get you started.',
    target: 'body',
    position: 'bottom',
  },
  {
    id: 'upload',
    title: 'Upload Your Data',
    content: 'Start by uploading your Excel file containing enterprise architecture data. The system will automatically parse and validate your data.',
    target: '[data-tour="upload"]',
    position: 'bottom',
  },
  {
    id: 'visualization',
    title: 'Interactive Visualization',
    content: 'Explore your architecture through interactive tree visualizations. Zoom, pan, and filter to focus on specific areas.',
    target: '[data-tour="visualization"]',
    position: 'left',
  },
  {
    id: 'layers',
    title: 'Layer Management',
    content: 'Toggle between Strategic, Tactical, Operational, and Cross-cutting layers to focus on different architectural levels.',
    target: '[data-tour="layers"]',
    position: 'right',
  },
  {
    id: 'filters',
    title: 'Advanced Filtering',
    content: 'Use filters to focus on specific domains, entities, or relationships. This helps manage large datasets effectively.',
    target: '[data-tour="filters"]',
    position: 'left',
  },
  {
    id: 'shortcuts',
    title: 'Keyboard Shortcuts',
    content: 'Use keyboard shortcuts for quick navigation. Press "?" to see all available shortcuts anytime.',
    target: '[data-tour="shortcuts"]',
    position: 'top',
  },
  {
    id: 'complete',
    title: 'You\'re All Set!',
    content: 'You now know the basics. Explore the application and use the help system if you need assistance.',
    target: 'body',
    position: 'bottom',
  },
];

interface OnboardingTourProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
}

export const OnboardingTour: React.FC<OnboardingTourProps> = ({ isOpen, onClose, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      setCurrentStep(0);
    } else {
      setIsVisible(false);
    }
  }, [isOpen]);

  const nextStep = () => {
    if (currentStep < TOUR_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const skipTour = () => {
    onClose();
  };

  if (!isVisible) return null;

  const step = TOUR_STEPS[currentStep];
  const targetElement = document.querySelector(step.target);

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 z-40 bg-black bg-opacity-50" onClick={skipTour} />
      
      {/* Tour Tooltip */}
      <div className="fixed z-50">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 max-w-sm">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
              <HelpCircle className="w-5 h-5 text-blue-500 mr-2" />
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {currentStep + 1} of {TOUR_STEPS.length}
              </span>
            </div>
            <button
              onClick={skipTour}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              aria-label="Skip tour"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          
          {/* Content */}
          <div className="p-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              {step.title}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
              {step.content}
            </p>
            
            {/* Progress */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex space-x-1">
                {TOUR_STEPS.map((_, index) => (
                  <div
                    key={index}
                    className={`w-2 h-2 rounded-full ${
                      index <= currentStep ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
                    }`}
                  />
                ))}
              </div>
            </div>
            
            {/* Navigation */}
            <div className="flex items-center justify-between">
              <button
                onClick={prevStep}
                disabled={currentStep === 0}
                className="btn btn-sm btn-outline disabled:opacity-50"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Previous
              </button>
              
              <button
                onClick={nextStep}
                className="btn btn-sm btn-primary"
              >
                {currentStep === TOUR_STEPS.length - 1 ? (
                  <>
                    <Check className="w-4 h-4 mr-1" />
                    Complete
                  </>
                ) : (
                  <>
                    Next
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default OnboardingTour; 