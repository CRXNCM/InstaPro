import React, { useState, useEffect } from 'react';
import { User, Camera, Globe, Heart, Save, X } from 'lucide-react';
import AccountLayout from '../../components/layouts/AccountLayout';
import axiosInstance from '../../utils/axioInstance';
import { API_PATHS } from '../../utils/apiPaths';
import { toast } from 'react-toastify';

const EditProfile = () => {
  const [formData, setFormData] = useState({
    username: '',
    fullname: '',
    bio: '',
    website: '',
    gender: '',
    profileImageUrl: '',
  });
  const [previewImage, setPreviewImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get(API_PATHS.AUTH.GET_USER_INFO);
      const data = response.data;
      console.log('Profile data received:', data);
      
      // Handle both direct data and nested data structures
      const userData = data.user || data;
      
      setFormData({
        username: userData.username || '',
        fullname: userData.fullname || userData.fullName || userData.name || '',
        bio: userData.bio || userData.biography || '',
        website: userData.website || userData.web || '',
        gender: userData.gender || '',
        profileImageUrl: userData.profileImageUrl || '',

      });
      setPreviewImage(userData.profileImageUrl || null);
    } catch (error) {
      console.error('Error fetching profile:', error);
      console.error('Error response:', error.response);
      toast.error('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        profileImageUrl: file
      }));
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const updateFormData = new FormData();
      
      // Add all form fields
      updateFormData.append('fullname', formData.fullname);
      updateFormData.append('username', formData.username);
      updateFormData.append('bio', formData.bio);
      updateFormData.append('website', formData.website);
      updateFormData.append('gender', formData.gender);
      
      // Add profile image if it's a new file
      if (formData.profileImageUrl && typeof formData.profileImageUrl !== 'string') {
        updateFormData.append('profileImage', formData.profileImageUrl);
      } else if (formData.profileImageUrl && typeof formData.profileImageUrl === 'string') {
        // If it's already a URL (existing image), send it as a field
        updateFormData.append('profileImage', formData.profileImageUrl);
      }

      const response = await axiosInstance.put(API_PATHS.AUTH.UPDATE_PROFILE, updateFormData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.status === 200) {
        toast.success('Profile updated successfully!');
        // Update the preview with the new image URL
        const userData = response.data.user || response.data;
        if (userData.profileImage) {
          setPreviewImage(userData.profileImage);
          setFormData(prev => ({
            ...prev,
            profileImageUrl: userData.profileImage
          }));  
        }
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const FormSection = ({ title, children }) => (
    <div className="bg-gray-800 rounded-lg border border-gray-700">
      <div className="p-6 border-b border-gray-700">
        <h2 className="text-xl font-semibold text-white">{title}</h2>
      </div>
      <div className="p-6">
        {children}
      </div>
    </div>
  );

  const FormField = ({ label, name, type = 'text', value, onChange, placeholder, maxLength, isTextarea = false }) => (
    <div className="mb-6">
      <label className="block text-sm font-medium text-gray-300 mb-2">
        {label}
      </label>
      {isTextarea ? (
        <textarea
          name={name}
          value={value}
          onChange={onChange}
          rows={4}
          maxLength={maxLength}
          className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-400"
          placeholder={placeholder}
        />
      ) : (
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-400"
          placeholder={placeholder}
        />
      )}
      {maxLength && (
        <p className="text-xs text-gray-400 mt-1">
          {value?.length || 0}/{maxLength} characters
        </p>
      )}
    </div>
  );

  if (loading) {
    return (
      <AccountLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
        </div>
      </AccountLayout>
    );
  }

  return (
    <AccountLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Edit Profile</h1>
          <p className="text-gray-400">Update your profile information and personal details</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Profile Picture Section */}
          <FormSection title="Profile Picture">
            <div className="flex items-center space-x-6">
              <div className="relative">
                <img
                  src={previewImage || formData.profileImageUrl || '/default-avatar.png'}
                  alt="Profile"
                  className="w-32 h-32 rounded-full object-cover border-4 border-gray-600"
                />
                <label className="absolute bottom-0 right-0 bg-blue-600 text-white rounded-full p-3 cursor-pointer hover:bg-blue-700 transition-colors shadow-lg">
                  <Camera size={20} />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              </div>
              <div>
                <p className="text-sm text-gray-300">Upload a new profile picture</p>
                <p className="text-xs text-gray-400 mt-1">JPG, PNG, GIF. Max 5MB</p>
              </div>
            </div>
          </FormSection>

          {/* Basic Information */}
          <FormSection title="Basic Information">
            <FormField
              label="Full Name"
              name="fullname"
              value={formData.fullname}
              onChange={handleInputChange}
              placeholder="Enter your full name"
            />
            <FormField
              label="Username"
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              placeholder="Enter your username"
            />
            <FormField
              label="Bio"
              name="bio"
              value={formData.bio}
              onChange={handleInputChange}
              placeholder="Tell us about yourself"
              maxLength={150}
              isTextarea
            />
          </FormSection>

          {/* Contact Information */}
          <FormSection title="Contact Information">
            <FormField
              label="Website"
              name="website"
              type="url"
              value={formData.website}
              onChange={handleInputChange}
              placeholder="https://yourwebsite.com"
            />
          </FormSection>

          {/* Personal Details */}
          <FormSection title="Personal Details">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Gender
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white"
              >
                <option value="" className="text-gray-400">Select gender (optional)</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="non-binary">Non-binary</option>
                <option value="prefer-not-to-say">Prefer not to say</option>
                <option value="other">Other</option>
              </select>
            </div>
          </FormSection>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4 pt-6">
            <button
              type="button"
              onClick={() => window.history.back()}
              className="px-6 py-2 text-gray-300 hover:text-white font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium flex items-center space-x-2"
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save size={16} />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Save indicator */}
        {saving && (
          <div className="fixed bottom-4 right-4 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg">
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Saving changes...</span>
            </div>
          </div>
        )}
      </div>
    </AccountLayout>
  );
};

export default EditProfile;
