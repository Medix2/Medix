import React, { useState, useEffect } from 'react';
import Layout from '../../Components/Layout';
import '../../Styles/PageStyles/CreateCategory.css';
import { FaRegEdit } from "react-icons/fa";
import { FaRegTrashCan } from "react-icons/fa6";
import axios from 'axios';
import { toast } from "react-hot-toast";
import { Modal } from "antd";
const API_URL = process.env.REACT_APP_API_URL;

const CreateNotification = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [selectedSubscriptions, setSelectedSubscriptions] = useState([]);
  const [heading, setHeading] = useState('');
  const [message, setMessage] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [visible, setVisible] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [updatedHeading, setUpdatedHeading] = useState('');
  const [updatedMessage, setUpdatedMessage] = useState('');
  const [updatedSubscription, setUpdatedSubscription] = useState('');

  useEffect(() => {
    const fetchSubscriptions = async () => {
        setLoading(true); 
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/subscription/get-subscriptions`);
            if (data?.success && Array.isArray(data.subscriptions)) {
                setSubscriptions(data.subscriptions);
            } else {
                throw new Error('Invalid subscription data format');
            }
        } catch (error) {
            console.error('Error fetching subscriptions:', error);
            toast.error('Something went wrong in getting subscriptions');
        } finally {
            setLoading(false); 
        }
    };
    fetchSubscriptions();
    fetchAllNotifications(); 
  }, []);

  const fetchAllNotifications = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/api/v1/notification/get-notifications`);
      setNotifications(res.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching notifications:', err);
      setLoading(false);
    }
  };

  const toggleSubscription = (id) => {
    setSelectedSubscriptions(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (selectedSubscriptions.length === subscriptions.length) {
      setSelectedSubscriptions([]);
    } else {
      setSelectedSubscriptions(subscriptions.map(s => s._id));
    }
  };

  const handleCreateNotification = async (e) => {
    e.preventDefault();
    if (selectedSubscriptions.length === 0) {
      return toast.error('Please select at least one subscription.');
    }
    setLoading(true);
    setError('');

    try {
      const res = await axios.post(
        `${API_URL}/api/v1/notification/create-notification`,
        { subscriptions: selectedSubscriptions, heading, message }
      );
      toast.success(res.data.message);
      setHeading('');
      setMessage('');
      setSelectedSubscriptions([]);
      fetchAllNotifications(); 
    } catch (err) {
      console.error('Error creating notification:', err);
      toast.error(err.response?.data?.message || 'Failed to send notification.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!selectedNotification) return toast.error("No notification selected");
    setLoading(true);
    setError('');
    try {
      const res = await axios.put(
        `${API_URL}/api/v1/notification/update-notification/${selectedNotification._id}`,
        { message: updatedMessage, heading: updatedHeading, subscription: updatedSubscription }
      );
      if (res.status >= 200 && res.status < 300) {
        toast.success("Notification updated successfully");
        setVisible(false);
        setSelectedNotification(null);
        setUpdatedHeading('');
        setUpdatedMessage('');
        setUpdatedSubscription('');
        fetchAllNotifications();
      } else {
        toast.error(res.data?.message || 'Failed to update notification');
      }
    } catch (error) {
      console.error("Error updating notification:", error);
      toast.error("Something went wrong while updating");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this notification?")) {
      setLoading(true);
      setError('');
      try {
        const res = await axios.delete(`${API_URL}/api/v1/notification/delete-notification/${id}`);
        if (res.status >= 200 && res.status < 300) {
          toast.success("Notification deleted successfully");
          setNotifications(prev => prev.filter(n => n._id !== id));
        } else {
          toast.error(res.data?.message || 'Failed to delete notification');
        }
      } catch (error) {
        console.error("Error deleting notification:", error);
        toast.error("Something went wrong while deleting");
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <Layout title={"Manage Notifications"}>
      <div className="container">
        <h3 className='bwFormHeadings'>New Notifications</h3><br />
        <div className='CustomerDetailsFormContainer'>
          <form onSubmit={handleCreateNotification}>
            <div className='sameCustomerDetailsFormContainer'>
              <div className='FormFieldContainer2'>
                <label className="form-label">
                  Select Subscriptions:
                </label>
                <div style={{
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '10px',
                  padding: '12px',
                  maxHeight: '180px',
                  overflowY: 'auto'
                }}>
                  <label
                    style={{
                      display: 'flex', alignItems: 'center', gap: '10px',
                      padding: '8px 10px', borderRadius: '8px', cursor: 'pointer',
                      marginBottom: '6px',
                      background: selectedSubscriptions.length === subscriptions.length ? 'rgba(244, 63, 94, 0.1)' : 'transparent',
                      fontWeight: 700, fontSize: '0.85rem'
                    }}
                    onClick={toggleAll}
                  >
                    <input
                      type="checkbox"
                      checked={selectedSubscriptions.length === subscriptions.length && subscriptions.length > 0}
                      readOnly
                      style={{ accentColor: '#f43f5e', width: '16px', height: '16px' }}
                    />
                    Select All ({subscriptions.length})
                  </label>
                  <hr style={{ margin: '4px 0 8px', opacity: 0.15 }} />
                  {subscriptions.map((sub) => (
                    <label
                      key={sub._id}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '10px',
                        padding: '8px 10px', borderRadius: '8px', cursor: 'pointer',
                        marginBottom: '2px',
                        background: selectedSubscriptions.includes(sub._id) ? 'rgba(99, 102, 241, 0.08)' : 'transparent',
                      }}
                      onClick={() => toggleSubscription(sub._id)}
                    >
                      <input
                        type="checkbox"
                        checked={selectedSubscriptions.includes(sub._id)}
                        readOnly
                        style={{ accentColor: '#6366f1', width: '16px', height: '16px' }}
                      />
                      {sub.name}
                    </label>
                  ))}
                </div>
                {selectedSubscriptions.length > 0 && (
                  <div style={{ marginTop: '8px', fontSize: '0.8rem', color: '#6366f1', fontWeight: 600 }}>
                    {selectedSubscriptions.length} subscription(s) selected
                  </div>
                )}
              </div>
              <div className='FormFieldContainer2'>
                <label htmlFor="heading" className="form-label">
                  Heading (Optional):
                </label>
                <input
                  type="text"
                  className="InputField"
                  id="heading"
                  placeholder="e.g. Important Update"
                  value={heading}
                  onChange={(e) => setHeading(e.target.value)}
                />
              </div>
              <div className='FormFieldContainer2'>
                <label htmlFor="message" className="form-label">
                  Notification Message:
                </label>
                <textarea
                  className="form-control"
                  id="message"
                  rows="5"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  placeholder="Type your notification message here... Line breaks will be preserved."
                ></textarea>
              </div>
            </div>
            <button type="submit" className="btn blue-btn" disabled={loading}>
              {loading ? 'Sending...' : 'Send Notification'}
            </button>
            {error && <div className="alert alert-danger mt-3">{error}</div>}
          </form>
        </div>

        <h3 className='bwFormHeadings mt-5'>Manage Existing Notifications</h3><br />
        {loading ? (
          <p>Loading notifications...</p>
        ) : error ? (
          <div className="alert alert-danger">{error}</div>
        ) : notifications.length === 0 ? (
          <p>No notifications created yet.</p>
        ) : (
          <table className='UserTable'>
            <thead>
              <tr>
                <th>Heading</th>
                <th>Subscription</th>
                <th>Message</th>
                <th>Created At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {notifications.map((notification) => (
                <tr key={notification._id}>
                  <td style={{ fontWeight: 700, minWidth: '120px' }}>{notification.heading || '—'}</td>
                  <td>{notification.subscription?.name}</td>
                  <td style={{ whiteSpace: 'pre-line', maxWidth: '300px' }}>{notification.message}</td>
                  <td>{new Date(notification.createdAt).toLocaleString()}</td>
                  <td className="actions">
                    <div
                      onClick={() => {
                        setVisible(true);
                        setSelectedNotification(notification);
                        setUpdatedHeading(notification.heading || '');
                        setUpdatedMessage(notification.message);
                        setUpdatedSubscription(notification.subscription?._id || '');
                      }}
                      className='actionBtn'
                    >
                      <FaRegEdit />
                    </div>
                    <div onClick={() => handleDelete(notification._id)} className='actionTrashBtn'>
                      <FaRegTrashCan />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Update Modal */}
      <Modal
        onCancel={() => setVisible(false)}
        footer={null}
        visible={visible}
      >
        <form onSubmit={handleUpdate}>
          <h4 className="mb-4 text-center">Update Notification</h4>
          <div className="mb-3">
            <label htmlFor="editSubscription" className="form-label">
              Subscription:
            </label>
            <select
              className="form-select"
              id="editSubscription"
              value={updatedSubscription}
              onChange={(e) => setUpdatedSubscription(e.target.value)}
              required
            >
              <option value="">Select a Subscription</option>
              {subscriptions.map((sub) => (
                <option key={sub._id} value={sub._id}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>
          <div className="mb-3">
            <label htmlFor="editHeading" className="form-label">
              Heading:
            </label>
            <input
              type="text"
              className="InputField"
              id="editHeading"
              value={updatedHeading}
              onChange={(e) => setUpdatedHeading(e.target.value)}
              placeholder="Optional heading"
            />
          </div>
          <div className="mb-3">
            <label htmlFor="editMessage" className="form-label">
              Message:
            </label>
            <textarea
              className="form-control"
              id="editMessage"
              rows="5"
              value={updatedMessage}
              onChange={(e) => setUpdatedMessage(e.target.value)}
              required
            ></textarea>
          </div>
          <div className="mb-3 ">
            <button type="submit" className="btn blue-btn " disabled={loading}>
              {loading ? 'Updating...' : 'Update Notification'}
            </button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
};

export default CreateNotification;