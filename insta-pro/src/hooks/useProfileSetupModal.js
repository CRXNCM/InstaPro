import { useState, useEffect } from 'react';

export const useProfileSetupModal = (user) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFirstTimeUser, setIsFirstTimeUser] = useState(false);

  useEffect(() => {
    if (user) {
      // Check if user has completed profile setup
      const hasSeenModal = localStorage.getItem('profileSetupSeen');
      const hasCompletedProfile = localStorage.getItem('profileCompleted');
      
      // Determine if user is first-time based on profile completion
      const isProfileIncomplete = !user.username || !user.bio || !user.profileImageUrl;
      
      if (!hasSeenModal && isProfileIncomplete) {
        setIsFirstTimeUser(true);
        setIsModalOpen(true);
      }
    }
  }, [user]);

  const openModal = () => {
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    localStorage.setItem('profileSetupSeen', 'true');
  };

  const completeProfile = async (profileData) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/users/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(profileData)
      });

      if (response.ok) {
        localStorage.setItem('profileCompleted', 'true');
        localStorage.setItem('profileSetupSeen', 'true');
        setIsFirstTimeUser(false);
        setIsModalOpen(false);
        
        // Optionally refresh user data
        return response.json();
      }
    } catch (error) {
      console.error('Error completing profile:', error);
      throw error;
    }
  };

  return {
    isModalOpen,
    isFirstTimeUser,
    openModal,
    closeModal,
    completeProfile
  };
};
