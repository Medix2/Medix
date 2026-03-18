import React, { useState, useEffect } from 'react';
import Layout from '../../Components/Layout';
import '../../Styles/PageStyles/CreateCategory.css';
import axios from 'axios';
import { toast } from 'react-hot-toast';
const API_URL = process.env.REACT_APP_API_URL;

const MaintenanceMode = () => {
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [maintenanceMessage, setMaintenanceMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/v1/site-settings/get`);
      if (data.success) {
        setMaintenanceMode(data.settings.maintenanceMode);
        setMaintenanceMessage(data.settings.maintenanceMessage || '');
      }
    } catch (err) {
      console.error('Error fetching settings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await axios.put(`${API_URL}/api/v1/site-settings/update`, {
        maintenanceMode,
        maintenanceMessage
      });
      if (data.success) {
        toast.success(maintenanceMode ? 'Maintenance mode enabled!' : 'Maintenance mode disabled!');
      }
    } catch (err) {
      console.error('Error updating settings:', err);
      toast.error('Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Layout title="Maintenance Mode"><div className="container"><p>Loading...</p></div></Layout>;

  return (
    <Layout title="Maintenance Mode">
      <div className="container">
        <h3 className='bwFormHeadings'>🔧 Maintenance Mode</h3><br />
        <div className='CustomerDetailsFormContainer'>
          <div style={{
            padding: '2rem',
            borderRadius: '16px',
            background: maintenanceMode ? 'rgba(239, 68, 68, 0.06)' : 'rgba(16, 185, 129, 0.06)',
            border: `1px solid ${maintenanceMode ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)'}`,
            marginBottom: '2rem',
            transition: 'all 0.3s ease'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <div>
                <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
                  Student Portal Status
                </h4>
                <p style={{ margin: '4px 0 0', fontSize: '0.85rem', opacity: 0.7 }}>
                  {maintenanceMode
                    ? 'The student portal is currently disabled. Students will see a maintenance message.'
                    : 'The student portal is live and accessible to all students.'}
                </p>
              </div>
              <div
                onClick={() => setMaintenanceMode(!maintenanceMode)}
                style={{
                  width: '60px',
                  height: '32px',
                  borderRadius: '16px',
                  background: maintenanceMode ? '#ef4444' : '#10b981',
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'background 0.3s ease',
                  flexShrink: 0
                }}
              >
                <div style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '50%',
                  background: '#fff',
                  position: 'absolute',
                  top: '3px',
                  left: maintenanceMode ? '31px' : '3px',
                  transition: 'left 0.3s ease',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.15)'
                }} />
              </div>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 16px',
              borderRadius: '10px',
              background: maintenanceMode ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
              fontSize: '0.9rem',
              fontWeight: 600
            }}>
              <span style={{ fontSize: '1.2rem' }}>{maintenanceMode ? '🔴' : '🟢'}</span>
              <span>{maintenanceMode ? 'Maintenance Mode ON' : 'Portal is LIVE'}</span>
            </div>
          </div>

          <div className='sameCustomerDetailsFormContainer'>
            <div className='FormFieldContainer2'>
              <label className="form-label">
                Maintenance Message (shown to students):
              </label>
              <textarea
                className="form-control"
                rows="4"
                value={maintenanceMessage}
                onChange={(e) => setMaintenanceMessage(e.target.value)}
                placeholder="e.g. We are currently under maintenance. Please check back later."
              />
            </div>
          </div>

          <button
            className="btn blue-btn"
            onClick={handleSave}
            disabled={saving}
            style={{ marginTop: '1rem' }}
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>
    </Layout>
  );
};

export default MaintenanceMode;
