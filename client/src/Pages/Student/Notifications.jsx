import React, { useContext, useState, useEffect } from 'react';
import StudentLayout from '../../Components/StudentLayout';
import { AuthContext } from "../../Context/AuthContext";
import axios from 'axios';
import { toast } from 'react-hot-toast';
import moment from 'moment';
const API_URL = process.env.REACT_APP_API_URL;

const Notifications = () => {
  const [auth] = useContext(AuthContext);
  const userId = auth?.user?._id;
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotificationsForStudent = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API_URL}/api/v1/notification/student-notifications`);
        if (res?.data?.success) {
          // Sort notifications by createdAt in descending order (newest first)
          setNotifications(res.data.notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
        } else {
          toast.error(res.data?.message || 'Failed to fetch notifications.');
        }
      } catch (err) {
        toast.error('Something went wrong while fetching notifications.');
      } finally {
        setLoading(false);
      }
    };

    if (auth?.token && userId) {
      fetchNotificationsForStudent();
    }
  }, [auth?.token, userId]);

  return (
    <StudentLayout title={"Notifications"}>
      {loading ? (
        <p>Loading notifications...</p>
      ) : notifications.length === 0 ? (
        <p>No new notifications for you yet.</p>
      ) : (
        <div className="noti-container">
          {notifications.map((notification) => (
            <div key={notification._id} className="notification-item">
              <div className="notification-date-container">
                <small className="notification-date-left">
                  <span className='text-center noti-icon mb-3'> 👉 </span> <br />
                  {moment(notification.createdAt).format('MMMM Do')}
                </small>
              </div>
              <div className="notification-body-redesign">
                {notification.heading && (
                  <h4 style={{ margin: '0 0 6px', fontSize: '1rem', fontWeight: 700, color: '#f43f5e' }}>{notification.heading}</h4>
                )}
                <p className="notification-message-redesign" style={{ whiteSpace: 'pre-line' }}>{notification.message}</p>
                <small className="notification-time-right">
                  {moment(notification.createdAt).format('h:mm a')}
                </small>
              </div>
            </div>
          ))}
        </div>
      )}
    </StudentLayout>
  );
};

export default Notifications;