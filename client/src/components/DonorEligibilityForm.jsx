import { useState } from 'react';
import { AlertCircle, CheckCircle, XCircle } from 'lucide-react';

const DonorEligibilityForm = () => {
  const [answers, setAnswers] = useState({
    age: null,
    weight: null,
    recentSurgery: null,
    recentInfection: null,
    pregnancy: null,
    chronicDiseases: null,
    currentMedication: null,
  });

  const [eligibilityResult, setEligibilityResult] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const questions = [
    {
      id: 'age',
      label: 'Are you between 18-65 years old?',
      icon: '🎂',
      required: true,
    },
    {
      id: 'weight',
      label: 'Do you weigh at least 50 kg (110 lbs)?',
      icon: '⚖️',
      required: true,
    },
    {
      id: 'recentSurgery',
      label: 'Have you had any major surgery in the last 6 months?',
      icon: '🏥',
      reverse: true,
    },
    {
      id: 'recentInfection',
      label: 'Do you currently have any infections or fever?',
      icon: '🤒',
      reverse: true,
    },
    {
      id: 'pregnancy',
      label: 'Are you pregnant or nursing (if applicable)?',
      icon: '🤰',
      reverse: true,
    },
    {
      id: 'chronicDiseases',
      label: 'Do you have chronic diseases (HIV, Hepatitis, etc.)?',
      icon: '⚠️',
      reverse: true,
    },
    {
      id: 'currentMedication',
      label: 'Are you on blood-thinning medications?',
      icon: '💊',
      reverse: true,
    },
  ];

  const handleAnswer = (id, answer) => {
    setAnswers((prev) => ({ ...prev, [id]: answer }));
  };

  const calculateEligibility = () => {
    const { age, weight } = answers;

    // Check required criteria
    if (age === false || weight === false) {
      return {
        eligible: false,
        reason: 'You do not meet the minimum age or weight requirements.',
        score: 0,
      };
    }

    // Count disqualifying conditions
    const disqualifyingCount = Object.entries(answers).reduce((count, [key, value]) => {
      if (key === 'age' || key === 'weight') return count;
      const question = questions.find((q) => q.id === key);
      if (question?.reverse && value === true) {
        return count + 1;
      }
      return count;
    }, 0);

    if (disqualifyingCount > 2) {
      return {
        eligible: false,
        reason: `You have ${disqualifyingCount} health conditions that temporarily disqualify you. Please consult a doctor.`,
        score: 30,
      };
    }

    const score = Math.max(50, 100 - disqualifyingCount * 10);

    return {
      eligible: disqualifyingCount === 0,
      reason:
        disqualifyingCount === 0
          ? '✅ Congratulations! You are eligible to donate blood.'
          : `You have minor health concerns. Wait ${disqualifyingCount * 2} weeks before donating.`,
      score,
      nextEligibleDate: new Date(Date.now() + disqualifyingCount * 14 * 24 * 60 * 60 * 1000),
    };
  };

  const handleSubmit = () => {
    const allAnswered = questions.every((q) => answers[q.id] !== null);
    if (!allAnswered) {
      alert('Please answer all questions');
      return;
    }

    const result = calculateEligibility();
    setEligibilityResult(result);
    setSubmitted(true);
  };

  const completedAnswers = Object.values(answers).filter((v) => v !== null).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-50 dark:from-gray-900 dark:to-gray-800 py-12 px-4">
      <style>{`
        @keyframes slideInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .question-card {
          animation: slideInUp 0.6s ease-out;
          transition: all 0.3s ease;
        }

        .question-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 30px rgba(220, 0, 0, 0.1);
        }

        .result-badge {
          animation: slideInUp 0.8s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .badge-glow {
          box-shadow: 0 0 30px rgba(34, 197, 94, 0.3);
        }

        .progress-bar {
          transition: width 0.3s ease;
        }
      `}</style>

      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-red-600 mb-4">🩸 Donation Eligibility Quiz</h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Answer a few quick health questions to determine your donation eligibility
          </p>
        </div>

        {!submitted ? (
          <>
            {/* Progress */}
            <div className="mb-8 bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold text-gray-700 dark:text-gray-300">Progress</span>
                <span className="text-sm text-red-600">
                  {completedAnswers} of {questions.length}
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                <div
                  className="progress-bar bg-gradient-to-r from-red-500 to-red-600 h-full"
                  style={{ width: `${(completedAnswers / questions.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Questions */}
            <div className="space-y-4 mb-8">
              {questions.map((question, index) => (
                <div
                  key={question.id}
                  className="question-card bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md border-2 border-transparent hover:border-red-200 dark:hover:border-red-900"
                  style={{
                    animationDelay: `${index * 0.05}s`,
                  }}
                >
                  <div className="flex items-start gap-4">
                    <span className="text-3xl">{question.icon}</span>
                    <div className="flex-1">
                      <p className="text-gray-700 dark:text-gray-300 font-semibold mb-4">
                        {question.label}
                      </p>
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleAnswer(question.id, true)}
                          className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all ${
                            answers[question.id] === true
                              ? 'bg-green-500 text-white shadow-lg scale-105'
                              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-green-100'
                          }`}
                        >
                          Yes
                        </button>
                        <button
                          onClick={() => handleAnswer(question.id, false)}
                          className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all ${
                            answers[question.id] === false
                              ? 'bg-red-500 text-white shadow-lg scale-105'
                              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-red-100'
                          }`}
                        >
                          No
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Submit Button */}
            <button
              onClick={handleSubmit}
              disabled={completedAnswers < questions.length}
              className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-all shadow-lg hover:shadow-xl"
            >
              Check My Eligibility
            </button>
          </>
        ) : (
          <>
            {/* Results */}
            <div
              className={`result-badge rounded-2xl p-8 mb-8 text-center ${
                eligibilityResult.eligible
                  ? 'bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 border-2 border-green-500'
                  : 'bg-gradient-to-br from-orange-100 to-red-100 dark:from-orange-900/30 dark:to-red-900/30 border-2 border-orange-500'
              }`}
            >
              <div className="flex justify-center mb-4">
                {eligibilityResult.eligible ? (
                  <CheckCircle className="w-16 h-16 text-green-600" />
                ) : (
                  <AlertCircle className="w-16 h-16 text-orange-600" />
                )}
              </div>
              <h2 className="text-3xl font-bold mb-3 text-gray-800 dark:text-gray-100">
                {eligibilityResult.eligible ? '✅ Eligible to Donate!' : '⏳ Temporarily Ineligible'}
              </h2>
              <p className="text-lg text-gray-700 dark:text-gray-300 mb-4">
                {eligibilityResult.reason}
              </p>

              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 mb-6">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-semibold text-gray-700 dark:text-gray-300">
                    Eligibility Score
                  </span>
                  <span className="text-2xl font-bold text-red-600">
                    {eligibilityResult.score}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-red-500 to-red-600 h-full transition-all duration-500"
                    style={{ width: `${eligibilityResult.score}%` }}
                  />
                </div>
              </div>

              {eligibilityResult.nextEligibleDate && !eligibilityResult.eligible && (
                <div className="bg-yellow-100 dark:bg-yellow-900/30 border border-yellow-400 rounded-lg p-4 mb-6">
                  <p className="text-sm text-yellow-800 dark:text-yellow-300">
                    📅 Next eligible date: <strong>{eligibilityResult.nextEligibleDate.toLocaleDateString()}</strong>
                  </p>
                </div>
              )}

              <div className="space-y-3">
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setEligibilityResult(null);
                  }}
                  className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 rounded-lg transition-all"
                >
                  Retake Quiz
                </button>
                {eligibilityResult.eligible && (
                  <a
                    href="/register"
                    className="block w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold py-3 rounded-lg transition-all text-center"
                  >
                    Register as Donor
                  </a>
                )}
              </div>
            </div>

            {/* Recommendations */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
              <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4">
                💡 Recommendations
              </h3>
              <ul className="space-y-3 text-gray-700 dark:text-gray-300">
                {eligibilityResult.eligible ? (
                  <>
                    <li>✅ You can donate blood today!</li>
                    <li>✅ Your next donation is possible after 90 days</li>
                    <li>✅ Make sure to hydrate and rest after donation</li>
                    <li>✅ Have a light meal within 2 hours</li>
                  </>
                ) : (
                  <>
                    <li>⏳ Come back after the waiting period</li>
                    <li>📋 Consult a doctor if you have concerns</li>
                    <li>💧 Maintain good hydration</li>
                    <li>😴 Get proper rest and nutrition</li>
                  </>
                )}
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DonorEligibilityForm;
