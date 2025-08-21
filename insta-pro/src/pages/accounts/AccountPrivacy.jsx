import React, { useState, useEffect } from 'react';
import { Shield, Lock, Globe, Users, Eye, EyeOff } from 'lucide-react';
import AccountLayout from '../../components/layouts/AccountLayout';
import axiosInstance from '../../utils/axioInstance';
import { API_PATHS } from '../../utils/apiPaths';
import { toast } from 'react-toastify';

const AccountPrivacy = () => {
  const [privacySettings, setPrivacySettings] = useState({
    isPrivate: false,
    showActivityStatus: true,
    allowStoryMentions: true,
    allowComments: true,
    allowTags: true
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchPrivacySettings();
  }, []);

  const fetchPrivacySettings = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get(API_PATHS.AUTH.GET_USER_INFO);
      const userData = response.data;
      
      setPrivacySettings({
        isPrivate: userData.isPrivate || false,
        showActivityStatus: userData.showActivityStatus !== false,
        allowStoryMentions: userData.allowStoryMentions !== false,
        allowComments: userData.allowComments !== false,
        allowTags: userData.allowTags !== false
      });
    } catch (error) {
      console.error('Error fetching privacy settings:', error);
      toast.error('Failed to load privacy settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSettingChange = async (settingKey, value) => {
    const newSettings = { ...privacySettings, [settingKey]: value };
    setPrivacySettings(newSettings);
    
    setSaving(true);
    try {
      const response = await axiosInstance.put(API_PATHS.AUTH.UPDATE_PROFILE, {
        [settingKey]: value
      });

      if (response.status === 200) {
        toast.success('Privacy settings updated successfully');
      }
    } catch (error) {
      console.error('Error updating privacy settings:', error);
      toast.error('Failed to update privacy settings');
      
      // Revert the change on error
      setPrivacySettings(prev => ({ ...prev, [settingKey]: !value }));
    } finally {
      setSaving(false);
    }
  };

  const PrivacyToggle = ({ icon: Icon, title, description, value, onChange, disabled }) => (
    <div className="flex items-start justify-between py-4 border-b border-gray-700 last:border-b-0">
      <div className="flex items-start space-x-3">
        <div className="p-2 bg-gray-800 rounded-lg">
          <Icon className="w-5 h-5 text-blue-400" />
        </div>
        <div>
          <h4 className="font-medium text-white">{title}</h4>
          <p className="text-sm text-gray-400 mt-1">{description}</p>
        </div>
      </div>
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          checked={value}
          onChange={(e) => onChange(e.target.checked)}
          disabled={disabled}
          className="sr-only peer"
        />
        <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
      </label>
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
          <h1 className="text-3xl font-bold text-white mb-2">Privacy Settings</h1>
          <p className="text-gray-400">Manage your account privacy and visibility preferences</p>
        </div>

        {/* Account Privacy Section */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 mb-6">
          <div className="p-6 border-b border-gray-700">
            <div className="flex items-center space-x-3">
              <Shield className="w-6 h-6 text-blue-400" />
              <h2 className="text-xl font-semibold text-white">Account Privacy</h2>
            </div>
          </div>
          
          <div className="p-6">
            <PrivacyToggle
              icon={privacySettings.isPrivate ? Lock : Globe}
              title="Private Account"
              description="When your account is private, only people you approve can see your posts and stories."
              value={privacySettings.isPrivate}
              onChange={(value) => handleSettingChange('isPrivate', value)}
              disabled={saving}
            />
            
            {privacySettings.isPrivate && (
              <div className="mt-4 p-4 bg-blue-900/20 rounded-lg border border-blue-800/30">
                <div className="flex items-center space-x-2">
                  <Lock className="w-4 h-4 text-blue-400" />
                  <span className="text-sm text-blue-300">Your account is currently private</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Interactions Section */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 mb-6">
          <div className="p-6 border-b border-gray-700">
            <div className="flex items-center space-x-3">
              <Users className="w-6 h-6 text-blue-400" />
              <h2 className="text-xl font-semibold text-white">Interactions</h2>
            </div>
          </div>
          
          <div className="p-6">
            <PrivacyToggle
              icon={privacySettings.showActivityStatus ? Eye : EyeOff}
              title="Show Activity Status"
              description="Allow others to see when you're active on Instagram."
              value={privacySettings.showActivityStatus}
              onChange={(value) => handleSettingChange('showActivityStatus', value)}
              disabled={saving}
            />
            
            <PrivacyToggle
              icon={Users}
              title="Allow Story Mentions"
              description="Allow others to mention you in their stories."
              value={privacySettings.allowStoryMentions}
              onChange={(value) => handleSettingChange('allowStoryMentions', value)}
              disabled={saving}
            />
            
            <PrivacyToggle
              icon={Users}
              title="Allow Comments"
              description="Allow others to comment on your posts."
              value={privacySettings.allowComments}
              onChange={(value) => handleSettingChange('allowComments', value)}
              disabled={saving}
            />
            
            <PrivacyToggle
              icon={Users}
              title="Allow Tags"
              description="Allow others to tag you in their posts."
              value={privacySettings.allowTags}
              onChange={(value) => handleSettingChange('allowTags', value)}
              disabled={saving}
            />
          </div>
        </div>

        {/* Additional Privacy Options */}
        <div className="bg-gray-800 rounded-lg border border-gray-700">
          <div className="p-6 border-b border-gray-700">
            <h2 className="text-xl font-semibold text-white">Additional Options</h2>
          </div>
          
          <div className="p-6">
            <div className="space-y-4">
              <a 
                href="/accounts/blocked" 
                className="flex items-center justify-between p-4 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
              >
                <div>
                  <h4 className="font-medium text-white">Blocked Accounts</h4>
                  <p className="text-sm text-gray-400">Manage accounts you've blocked</p>
                </div>
                <Users className="w-5 h-5 text-gray-400" />
              </a>
              
              <a 
                href="/accounts/close-friends" 
                className="flex items-center justify-between p-4 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
              >
                <div>
                  <h4 className="font-medium text-white">Close Friends</h4>
                  <p className="text-sm text-gray-400">Manage your close friends list</p>
                </div>
                <Users className="w-5 h-5 text-gray-400" />
              </a>
            </div>
          </div>
        </div>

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

export default AccountPrivacy;
