import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Key, Calculator, Zap, Edit2, SlidersHorizontal } from 'lucide-react';
import toast from 'react-hot-toast';
import { updateUserProfile, changeUserPassword, getDB } from '../../services/mockDb';
import './Profile.css';

export default function Profile() {
  const { user, updateUser } = useAuth();
  
  const [activeTab, setActiveTab] = useState('PROFILE');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Profile State
  const [displayName, setDisplayName] = useState('');
  const [about, setAbout] = useState('');

  // Password State
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    // Load initial display name from mock DB if available
    const db = getDB();
    const currentUser = db.users.find(u => u.id === user.id);
    if (currentUser) {
      setDisplayName(currentUser.displayName || user?.email?.split('@')[0].toUpperCase());
      setAbout(currentUser.about || '');
    }
  }, [user.id]);

  const handleSaveProfile = async () => {
    setIsSubmitting(true);
    try {
      await updateUserProfile(user.id, displayName, about);
      updateUser({ displayName, about });
      toast.success('Profile settings saved successfully!');
    } catch (e) {
      toast.error(e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSavePassword = async () => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      return toast.error('Please fill all password fields.');
    }
    if (newPassword !== confirmPassword) {
      return toast.error('New passwords do not match!');
    }
    // simple length check, zod was used on register but here is quick check
    if (newPassword.length < 8) {
      return toast.error('Password must be at least 8 characters long.');
    }

    setIsSubmitting(true);
    try {
      await changeUserPassword(user.id, oldPassword, newPassword);
      toast.success('Password updated successfully!');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (e) {
      toast.error(e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="breadcrumb-nav">
        <span className="text-primary">Dashboard</span> / Profile
      </div>
      
      <div className="profile-card card">
        <h1 className="profile-title">Profile settings</h1>
        
        <div className="profile-tabs flex">
          <button className={`tab-btn ${activeTab === 'PROFILE' ? 'active' : ''}`} onClick={() => setActiveTab('PROFILE')}>
            <SlidersHorizontal size={16}/> Profile Details
          </button>
          <button className={`tab-btn ${activeTab === 'PASSWORD' ? 'active' : ''}`} onClick={() => setActiveTab('PASSWORD')}>
            <Key size={16}/> Change Password
          </button>
        </div>

        {activeTab === 'PROFILE' && (
          <div className="profile-form mt-6">
            <div className="form-group mb-6">
              <label className="text-muted block mb-1">Registered email</label>
              <div className="flex items-center gap-4">
                <span className="user-email">{user?.email || 'shubham.chaudhari@bridgelabz.com'}</span>
                <button className="edit-link text-primary flex items-center gap-1">
                  <Edit2 size={12} /> change
                </button>
              </div>
            </div>

            <div className="form-group mb-6">
              <label className="form-label mb-2 block text-muted">Display name</label>
              <input 
                type="text" 
                className="form-control" 
                value={displayName} 
                onChange={e => setDisplayName(e.target.value)}
              />
            </div>

            <div className="form-group mb-6">
              <label className="form-label mb-2 block text-muted">About <span className="text-optional">- Optional</span></label>
              <textarea 
                className="form-control" 
                rows="4"
                value={about}
                onChange={e => setAbout(e.target.value)}
              ></textarea>
            </div>

            <button onClick={handleSaveProfile} disabled={isSubmitting} className="btn-primary mt-4 py-2 px-6">
              {isSubmitting ? 'SAVING...' : 'SAVE CHANGES'}
            </button>
          </div>
        )}

        {activeTab === 'PASSWORD' && (
          <div className="profile-form mt-6">
            <div className="form-group mb-4">
              <label className="form-label mb-2 block text-muted">Current Password</label>
              <input 
                type="password" 
                className="form-control" 
                style={{maxWidth: '400px'}}
                value={oldPassword} 
                onChange={e => setOldPassword(e.target.value)}
              />
            </div>

            <div className="form-group mb-4">
              <label className="form-label mb-2 block text-muted">New Password</label>
              <input 
                type="password" 
                className="form-control" 
                style={{maxWidth: '400px'}}
                value={newPassword} 
                onChange={e => setNewPassword(e.target.value)}
              />
            </div>

            <div className="form-group mb-6">
              <label className="form-label mb-2 block text-muted">Confirm New Password</label>
              <input 
                type="password" 
                className="form-control" 
                style={{maxWidth: '400px'}}
                value={confirmPassword} 
                onChange={e => setConfirmPassword(e.target.value)}
              />
            </div>

            <button onClick={handleSavePassword} disabled={isSubmitting} className="btn-primary mt-4 py-2 px-6">
              {isSubmitting ? 'UPDATING VERIFYING...' : 'UPDATE PASSWORD'}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
