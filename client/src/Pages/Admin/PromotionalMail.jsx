import React, { useState, useEffect, useMemo } from 'react';
import Layout from '../../Components/Layout';
import '../../Styles/PageStyles/CreateCategory.css';
import axios from 'axios';
import { toast } from 'react-hot-toast';
const API_URL = process.env.REACT_APP_API_URL;

const PromotionalMail = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [selectedSubscriptions, setSelectedSubscriptions] = useState([]);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [filterType, setFilterType] = useState('subscribed');
  const [loading, setLoading] = useState(false);
  const [previewCount, setPreviewCount] = useState(null);
  const [recipients, setRecipients] = useState([]);
  const [selectedEmails, setSelectedEmails] = useState(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const fetchSubscriptions = async () => {
      try {
        const { data } = await axios.get(`${API_URL}/api/v1/subscription/get-subscriptions`);
        if (data?.success && Array.isArray(data.subscriptions)) {
          setSubscriptions(data.subscriptions);
        }
      } catch (error) {
        console.error('Error fetching subscriptions:', error);
        toast.error('Failed to load subscriptions');
      }
    };
    fetchSubscriptions();
  }, []);

  useEffect(() => {
    setPreviewCount(null);
    setRecipients([]);
    setSelectedEmails(new Set());
    setSearchQuery('');
  }, [filterType, selectedSubscriptions]);

  const filteredRecipients = useMemo(() => {
    if (!searchQuery.trim()) return recipients;
    const q = searchQuery.toLowerCase();
    return recipients.filter(r =>
      r.name.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q) ||
      r.subscriptions.some(s => s.toLowerCase().includes(q))
    );
  }, [recipients, searchQuery]);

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

  const toggleRecipient = (email) => {
    setSelectedEmails(prev => {
      const next = new Set(prev);
      if (next.has(email)) next.delete(email);
      else next.add(email);
      return next;
    });
  };

  const toggleAllRecipients = () => {
    if (selectedEmails.size === recipients.length) {
      setSelectedEmails(new Set());
    } else {
      setSelectedEmails(new Set(recipients.map(r => r.email)));
    }
  };

  const selectFilteredOnly = () => {
    setSelectedEmails(new Set(filteredRecipients.map(r => r.email)));
  };

  const handlePreview = async () => {
    if (filterType === 'subscribed' && selectedSubscriptions.length === 0) {
      return toast.error('Please select at least one subscription.');
    }
    setLoading(true);
    try {
      const { data } = await axios.post(`${API_URL}/api/v1/promo-mail/preview`, {
        filterType,
        subscriptionIds: selectedSubscriptions,
      });
      setPreviewCount(data.count);
      setRecipients(data.recipients || []);
      // Select all by default
      setSelectedEmails(new Set((data.recipients || []).map(r => r.email)));
      if (data.count === 0) {
        toast('No users match this filter.', { icon: '⚠️' });
      } else {
        toast.success(`${data.count} user(s) found. All selected by default.`);
      }
    } catch (error) {
      console.error('Preview error:', error);
      toast.error(error.response?.data?.message || 'Preview failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!subject.trim()) return toast.error('Please enter a subject.');
    if (!message.trim()) return toast.error('Please enter a message.');
    if (filterType === 'subscribed' && selectedSubscriptions.length === 0) {
      return toast.error('Please select at least one subscription.');
    }

    // If recipients were previewed, use only selected ones
    const sendToSelected = recipients.length > 0 && selectedEmails.size > 0;
    const count = sendToSelected ? selectedEmails.size : '(all matching)';

    if (sendToSelected && selectedEmails.size === 0) {
      return toast.error('Please select at least one recipient.');
    }

    if (!window.confirm(`Send this email to ${count} user(s)?`)) return;

    setSending(true);
    try {
      const { data } = await axios.post(`${API_URL}/api/v1/promo-mail/send`, {
        subject,
        message,
        imageUrl: imageUrl.trim() || undefined,
        filterType,
        subscriptionIds: selectedSubscriptions,
        // Send selected emails if preview was used
        selectedEmails: sendToSelected ? [...selectedEmails] : undefined,
      });
      toast.success(data.message);
      setSubject('');
      setMessage('');
      setImageUrl('');
      setSelectedSubscriptions([]);
      setPreviewCount(null);
      setRecipients([]);
      setSelectedEmails(new Set());
      setSearchQuery('');
    } catch (error) {
      console.error('Send error:', error);
      toast.error(error.response?.data?.message || 'Failed to send emails.');
    } finally {
      setSending(false);
    }
  };

  const filterOptions = [
    { value: 'subscribed', label: 'Users with selected subscriptions', icon: '👥' },
    { value: 'no-subscription', label: 'Users with no active subscription', icon: '🚫' },
    { value: 'all', label: 'All registered users', icon: '🌐' },
  ];

  return (
    <Layout title={"Promotional Mail"}>
      <div className="container">
        <h3 className='bwFormHeadings'>📧 Compose Promotional Email</h3><br />
        <div className='CustomerDetailsFormContainer'>
          <form onSubmit={handleSend}>
            <div className='sameCustomerDetailsFormContainer'>

              {/* Filter Type */}
              <div className='FormFieldContainer2'>
                <label className="form-label" style={{ fontWeight: 700, marginBottom: '12px', display: 'block' }}>
                  Select Recipients:
                </label>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
                  {filterOptions.map(opt => (
                    <label
                      key={opt.value}
                      onClick={() => setFilterType(opt.value)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '8px',
                        padding: '10px 16px', borderRadius: '10px', cursor: 'pointer',
                        border: filterType === opt.value ? '2px solid #f43f5e' : '1px solid rgba(255,255,255,0.1)',
                        background: filterType === opt.value ? 'rgba(244, 63, 94, 0.08)' : 'transparent',
                        transition: 'all 0.2s ease', fontSize: '0.88rem',
                        fontWeight: filterType === opt.value ? 700 : 400,
                      }}
                    >
                      <input type="radio" name="filterType" value={opt.value}
                        checked={filterType === opt.value}
                        onChange={() => setFilterType(opt.value)}
                        style={{ accentColor: '#f43f5e', width: '16px', height: '16px' }}
                      />
                      <span>{opt.icon} {opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Subscription Multi-Select */}
              {filterType === 'subscribed' && (
                <div className='FormFieldContainer2'>
                  <label className="form-label">Select Subscriptions:</label>
                  <div style={{
                    border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px',
                    padding: '12px', maxHeight: '200px', overflowY: 'auto'
                  }}>
                    <label style={{
                      display: 'flex', alignItems: 'center', gap: '10px',
                      padding: '8px 10px', borderRadius: '8px', cursor: 'pointer', marginBottom: '6px',
                      background: selectedSubscriptions.length === subscriptions.length ? 'rgba(244, 63, 94, 0.1)' : 'transparent',
                      fontWeight: 700, fontSize: '0.85rem'
                    }} onClick={toggleAll}>
                      <input type="checkbox"
                        checked={selectedSubscriptions.length === subscriptions.length && subscriptions.length > 0}
                        readOnly style={{ accentColor: '#f43f5e', width: '16px', height: '16px' }}
                      />
                      Select All ({subscriptions.length})
                    </label>
                    <hr style={{ margin: '4px 0 8px', opacity: 0.15 }} />
                    {subscriptions.map((sub) => (
                      <label key={sub._id} style={{
                        display: 'flex', alignItems: 'center', gap: '10px',
                        padding: '8px 10px', borderRadius: '8px', cursor: 'pointer', marginBottom: '2px',
                        background: selectedSubscriptions.includes(sub._id) ? 'rgba(99, 102, 241, 0.08)' : 'transparent',
                      }} onClick={() => toggleSubscription(sub._id)}>
                        <input type="checkbox" checked={selectedSubscriptions.includes(sub._id)}
                          readOnly style={{ accentColor: '#6366f1', width: '16px', height: '16px' }}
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
              )}

              {/* Subject */}
              <div className='FormFieldContainer2'>
                <label htmlFor="subject" className="form-label">Email Subject:</label>
                <input type="text" className="InputField" id="subject"
                  placeholder="e.g. 🎁 Special Offer — 50% Off Premium Plans!"
                  value={subject} onChange={(e) => setSubject(e.target.value)} required
                />
              </div>

              {/* Message Body */}
              <div className='FormFieldContainer2'>
                <label htmlFor="message" className="form-label">Email Message:</label>
                <textarea className="form-control" id="message" rows="8"
                  value={message} onChange={(e) => setMessage(e.target.value)} required
                  placeholder={"Type your promotional message here...\n\nLine breaks will be preserved in the email."}
                  style={{ minHeight: '160px' }}
                ></textarea>
              </div>

              {/* Image URL */}
              <div className='FormFieldContainer2'>
                <label htmlFor="imageUrl" className="form-label">
                  Image URL <span style={{ color: '#94a3b8', fontWeight: 400, fontSize: '0.8rem' }}>(optional — will be embedded in the email)</span>
                </label>
                <input type="url" className="InputField" id="imageUrl"
                  placeholder="e.g. https://example.com/promo-banner.jpg"
                  value={imageUrl} onChange={(e) => setImageUrl(e.target.value)}
                />
                {imageUrl.trim() && (
                  <div style={{
                    marginTop: '10px', padding: '10px', borderRadius: '10px',
                    background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
                    textAlign: 'center',
                  }}>
                    <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: '0 0 8px' }}>Image Preview:</p>
                    <img src={imageUrl} alt="Preview"
                      style={{
                        maxWidth: '100%', maxHeight: '200px', borderRadius: '8px',
                        objectFit: 'contain',
                      }}
                      onError={(e) => { e.target.style.display = 'none'; }}
                      onLoad={(e) => { e.target.style.display = 'block'; e.target.style.margin = '0 auto'; }}
                    />
                  </div>
                )}
              </div>

            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap', marginTop: '8px' }}>
              <button type="button" onClick={handlePreview} disabled={loading}
                style={{
                  background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8',
                  border: '1px solid rgba(99, 102, 241, 0.3)', borderRadius: '10px',
                  padding: '10px 20px', fontWeight: 700, cursor: 'pointer', fontSize: '0.9rem',
                  transition: 'all 0.2s ease',
                }}
              >
                {loading ? '⏳ Checking...' : '👁️ Preview Recipients'}
              </button>

              <button type="submit" className="btn blue-btn" disabled={sending} style={{ minWidth: '160px' }}>
                {sending ? '📤 Sending...' : `🚀 Send Email${selectedEmails.size > 0 ? ` (${selectedEmails.size})` : ''}`}
              </button>

              {previewCount !== null && (
                <span style={{
                  background: previewCount > 0 ? 'rgba(34, 197, 94, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                  color: previewCount > 0 ? '#22c55e' : '#ef4444',
                  padding: '8px 16px', borderRadius: '8px', fontWeight: 700, fontSize: '0.85rem',
                }}>
                  {previewCount > 0
                    ? `✅ ${selectedEmails.size} of ${previewCount} selected`
                    : '❌ No recipients found'}
                </span>
              )}
            </div>

          </form>
        </div>

        {/* Recipients Preview Table */}
        {recipients.length > 0 && (
          <div style={{ marginTop: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
              <h3 className='bwFormHeadings' style={{ margin: 0 }}>
                📋 Recipients Preview ({selectedEmails.size}/{recipients.length})
              </h3>
              {/* Search */}
              <div style={{ position: 'relative', minWidth: '250px' }}>
                <input
                  type="text"
                  placeholder="🔍 Search by name, email, or subscription..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    width: '100%', padding: '9px 14px', borderRadius: '10px',
                    border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.04)',
                    color: 'inherit', fontSize: '0.85rem', outline: 'none',
                  }}
                />
              </div>
            </div>

            {/* Select controls */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '10px', flexWrap: 'wrap' }}>
              <button type="button" onClick={toggleAllRecipients}
                style={{
                  background: selectedEmails.size === recipients.length ? 'rgba(244, 63, 94, 0.12)' : 'rgba(99, 102, 241, 0.1)',
                  color: selectedEmails.size === recipients.length ? '#f43f5e' : '#818cf8',
                  border: 'none', borderRadius: '8px', padding: '6px 14px',
                  fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer',
                }}
              >
                {selectedEmails.size === recipients.length ? '✖ Deselect All' : '✔ Select All'}
              </button>
              {searchQuery.trim() && (
                <button type="button" onClick={selectFilteredOnly}
                  style={{
                    background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e',
                    border: 'none', borderRadius: '8px', padding: '6px 14px',
                    fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer',
                  }}
                >
                  ✔ Select Filtered ({filteredRecipients.length})
                </button>
              )}
            </div>

            <div style={{
              maxHeight: '400px', overflowY: 'auto', borderRadius: '12px',
              border: '1px solid rgba(255,255,255,0.08)',
            }}>
              <table className='UserTable' style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th style={{ width: '40px' }}>
                      <input type="checkbox"
                        checked={selectedEmails.size === recipients.length && recipients.length > 0}
                        onChange={toggleAllRecipients}
                        style={{ accentColor: '#f43f5e', width: '16px', height: '16px', cursor: 'pointer' }}
                      />
                    </th>
                    <th style={{ width: '40px' }}>#</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Active Subscriptions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecipients.map((r, i) => {
                    const isSelected = selectedEmails.has(r.email);
                    return (
                      <tr key={i}
                        onClick={() => toggleRecipient(r.email)}
                        style={{
                          cursor: 'pointer',
                          background: isSelected ? 'rgba(99, 102, 241, 0.04)' : 'transparent',
                          transition: 'background 0.15s ease',
                        }}
                      >
                        <td>
                          <input type="checkbox" checked={isSelected} readOnly
                            style={{ accentColor: '#6366f1', width: '16px', height: '16px', cursor: 'pointer' }}
                          />
                        </td>
                        <td style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{i + 1}</td>
                        <td style={{ fontWeight: 600 }}>{r.name}</td>
                        <td style={{ color: '#818cf8', fontSize: '0.85rem' }}>{r.email}</td>
                        <td>
                          {r.subscriptions.length > 0 ? (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                              {r.subscriptions.map((sub, j) => (
                                <span key={j} style={{
                                  background: 'rgba(99, 102, 241, 0.1)', color: '#a5b4fc',
                                  padding: '2px 8px', borderRadius: '6px', fontSize: '0.75rem',
                                  fontWeight: 600, whiteSpace: 'nowrap',
                                }}>
                                  {sub}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span style={{ color: '#64748b', fontSize: '0.8rem', fontStyle: 'italic' }}>None</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {filteredRecipients.length === 0 && (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>
                        No recipients match "{searchQuery}"
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Info Box */}
        <div style={{
          marginTop: '2rem', padding: '16px 20px', borderRadius: '12px',
          background: 'rgba(99, 102, 241, 0.06)', border: '1px solid rgba(99, 102, 241, 0.15)',
          fontSize: '0.82rem', color: '#94a3b8', lineHeight: 1.7,
        }}>
          <strong style={{ color: '#818cf8' }}>💡 Tips:</strong>
          <ul style={{ margin: '6px 0 0', paddingLeft: '18px' }}>
            <li>Click <strong>Preview Recipients</strong> to see & select users before sending.</li>
            <li>Use the <strong>search bar</strong> to find specific users by name, email, or subscription.</li>
            <li>Click individual rows or use <strong>Select All / Deselect All</strong> to choose recipients.</li>
            <li>Add an <strong>image URL</strong> to embed a promotional banner in the email.</li>
            <li>Emails are sent from <strong>info@medixprep.com</strong> with Medix branding.</li>
          </ul>
        </div>
      </div>
    </Layout>
  );
};

export default PromotionalMail;
