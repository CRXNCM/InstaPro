import React, { useContext } from 'react';
import { useProfileSetupModal } from '../hooks/useProfileSetupModal';
import ProfileSetupModal from './modals/ProfileSetupModal';
import { UserContext } from '../context/UserContext';
import axiosInstance from '../utils/axioInstance';
import { API_PATHS } from '../utils/apiPaths';

const ProfileSetupWrapper = ({ children }) => {
  const { user, updateUser } = useContext(UserContext);
  const { isModalOpen, closeModal, completeProfile } = useProfileSetupModal(user);

  const handleProfileComplete = async (profileData) => {
    try {
      const token = localStorage.getItem('token');
      
      // Prepare form data for file upload
      const formData = new FormData();
      
      // Add text fields
      Object.keys(profileData).forEach(key => {
        if (key !== 'profileImage' && profileData[key]) {
          formData.append(key, profileData[key]);
        }
      });

      // Handle profile image
      if (profileData.profileImage && profileData.profileImage.startsWith('data:')) {
        // Convert base64 to blob
        const response = await fetch(profileData.profileImage);
        const blob = await response.blob();
        formData.append('profileImage', blob, 'profile.jpg');
      }

      const response = await axiosInstance.put(API_PATHS.AUTH.UPDATE_PROFILE, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        // Update user context with new profile data
        updateUser(response.data.user);
        
        // Mark as completed
        localStorage.setItem('profileCompleted', 'true');
        localStorage.setItem('profileSetupSeen', 'true');
        
        return response.data;
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  };

  return (
    <>
      {children}
      <ProfileSetupModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onComplete={handleProfileComplete}
      />
    </>
  );
};

export default ProfileSetupWrapper;
