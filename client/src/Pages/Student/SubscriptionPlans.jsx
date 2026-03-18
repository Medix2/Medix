import React, { useState, useEffect, useContext } from 'react';
import StudentLayout from '../../Components/StudentLayout';
import { AuthContext } from '../../Context/AuthContext';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Modal, Spin } from 'antd';
import { LuCrown, LuCheck, LuClock, LuSparkles } from 'react-icons/lu';
import '../../Styles/PageStyles/SubscriptionPlans.css';

const API_URL = process.env.REACT_APP_API_URL;

const SubscriptionPlans = () => {
    const [auth] = useContext(AuthContext);
    const [subscriptions, setSubscriptions] = useState([]);
    const [isModalopen, setIsModalopen] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState('');
    const [activePayment, setActivePayment] = useState('easypaisa');
    const [activeFilter, setActiveFilter] = useState('All');
    const [loading, setLoading] = useState(false);
    const [whatsappNumber, setWhatsappNumber] = useState('923265590305');

    // Fetch WhatsApp number from site settings
    useEffect(() => {
        const fetchSocialLinks = async () => {
            try {
                const { data } = await axios.get(`${API_URL}/api/v1/site-settings/get`);
                if (data.success && data.settings?.whatsappNumber) {
                    setWhatsappNumber(data.settings.whatsappNumber.replace(/[^0-9]/g, ''));
                }
            } catch (err) { /* use default */ }
        };
        fetchSocialLinks();
    }, []);

    const paymentMethods = {
        easypaisa: { label: 'Easypaisa', icon: '💚', number: '03265590305', holder: 'M. Rehman Akbar' },
        jazzcash: { label: 'JazzCash', icon: '❤️', number: '0308-6589850', holder: 'M. Rehman Akbar' },
        mcb: { label: 'MCB Bank', icon: '🏦', number: '1539844471011679', holder: 'Muhammad Rehman Akbar' },
    };

    const getAllSubscriptions = async () => {
        setLoading(true);
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/subscription/get-subscriptions`);
            if (data?.success && Array.isArray(data.subscriptions)) {
                const visibleSubs = data.subscriptions.filter(sub => sub.show === true);
                setSubscriptions(visibleSubs);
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

    useEffect(() => {
        getAllSubscriptions();
    }, []);

    const showModal = (subName) => {
        setSelectedPlan(subName);
        setActivePayment('easypaisa');
        setIsModalopen(true);
    };

    const handleCancel = () => setIsModalopen(false);

    const studentName = auth?.user?.name || 'Student';

    const handleSendScreenshot = () => {
        const message = encodeURIComponent(
            `Assalam o Alaikum!\n\nI'm *${studentName}*.\nI want to purchase the *${selectedPlan}* plan.\nI have made the payment and sending the screenshot.\n\nPlease activate my subscription. JazakAllah!`
        );
        window.open(`https://wa.me/${whatsappNumber}?text=${message}`, '_blank');
    };

    const active = paymentMethods[activePayment];

    return (
        <StudentLayout title={'Subscription Plans'}>
            <div className="sp-page">
                {/* Hero */}
                <div className="sp-hero">
                    <div className="sp-hero-glow" />
                    <span className="sp-hero-badge"><LuSparkles /> Premium Plans</span>
                    <h1 className="sp-hero-title">Choose Your Path to Success</h1>
                    <p className="sp-hero-desc">Unlock premium content, practice MCQs, and ace your exams</p>
                </div>

                {/* Filter Tags */}
                <div className="sp-filters">
                    {['All', 'MDCAT', 'NUMS', 'ARMY', 'OTHERS'].map(tag => (
                        <button
                            key={tag}
                            className={`sp-filter-btn ${activeFilter === tag ? 'sp-filter-btn-active' : ''}`}
                            onClick={() => setActiveFilter(tag)}
                        >
                            {tag}
                        </button>
                    ))}
                </div>

                {/* Plans */}
                {loading ? (
                    <div className="sp-loading"><Spin size="large" /></div>
                ) : (
                    <div className="sp-grid">
                        {subscriptions
                            .filter(sub => activeFilter === 'All' || sub.tags?.includes(activeFilter))
                            .map((sub) => {
                            const hasTag = sub.tag && sub.tag.trim() !== '';
                            return (
                                <div key={sub._id} className={`sp-card ${hasTag ? 'sp-card-featured' : ''}`}>
                                    {/* Slots badge — left side */}
                                    {sub.slotsTotal > 0 && (
                                        <div className="sp-card-slots">
                                            🔥 {sub.subscriberCount || 0}/{sub.slotsTotal} Slots
                                        </div>
                                    )}

                                    {/* Tag ribbon — right side */}
                                    {hasTag && (
                                        <div className="sp-card-ribbon">
                                            <LuCrown /> {sub.tag}
                                        </div>
                                    )}

                                    <div className={`sp-card-img-wrap ${!sub.image ? 'sp-card-img-fallback' : ''}`}>
                                        {sub.image && (
                                            <img
                                                src={`${API_URL}/${sub.image.replace(/\\/g, '/')}`}
                                                alt={sub.name}
                                                className="sp-card-img"
                                                onError={(e) => { e.target.style.display = 'none'; e.target.parentElement.classList.add('sp-card-img-fallback'); }}
                                            />
                                        )}
                                    </div>

                                    <div className="sp-card-body">
                                        <h3 className="sp-card-name">{sub.name}</h3>
                                        {sub.tags?.length > 0 && (
                                            <div className="sp-card-tags">
                                                {sub.tags.map(t => (
                                                    <span key={t} className="sp-card-tag">{t}</span>
                                                ))}
                                            </div>
                                        )}
                                        <div className="sp-card-duration">
                                            <LuClock />
                                            <span>{sub.duration} {sub.durationUnit} Session</span>
                                        </div>
                                        <div className="sp-card-price">
                                            <span className="sp-card-currency">PKR</span>
                                            <span className="sp-card-amount">{sub.price?.toLocaleString()}</span>
                                            {sub.originalPrice > 0 && sub.originalPrice > sub.price && (
                                                <span className="sp-card-original-price">{sub.originalPrice?.toLocaleString()}</span>
                                            )}
                                        </div>
                                        {sub.description && (
                                            <p className="sp-card-desc" style={{ whiteSpace: 'pre-line' }}>{sub.description}</p>
                                        )}
                                        <button
                                            className={`sp-card-btn ${hasTag ? 'sp-card-btn-featured' : ''}`}
                                            onClick={() => showModal(sub.name)}
                                        >
                                            <LuCrown /> Subscribe Now
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Payment Modal */}
            <Modal
                title={null}
                open={isModalopen}
                footer={null}
                onCancel={handleCancel}
                width={480}
                centered
                className="sp-modal"
            >
                <div className="spm-content">
                    <h4 className="spm-title">💳 Confirm Subscription</h4>
                    <p className="spm-subtitle">
                        You are about to subscribe to the <strong>{selectedPlan}</strong> plan.
                    </p>

                    {/* Payment Method Tabs */}
                    <p className="spm-label">Select Payment Method</p>
                    <div className="spm-tabs">
                        {Object.entries(paymentMethods).map(([key, method]) => (
                            <button
                                key={key}
                                className={`spm-tab ${activePayment === key ? 'spm-tab-active' : ''}`}
                                onClick={() => setActivePayment(key)}
                            >
                                <span>{method.icon}</span> {method.label}
                            </button>
                        ))}
                    </div>

                    {/* Active Payment Details */}
                    <div className="spm-details">
                        <div className="spm-details-row">
                            <span className="spm-details-label">Account Number</span>
                            <span className="spm-details-value">{active.number}</span>
                        </div>
                        <div className="spm-details-row">
                            <span className="spm-details-label">Account Holder</span>
                            <span className="spm-details-value">{active.holder}</span>
                        </div>
                    </div>

                    {/* Steps */}
                    <div className="spm-steps">
                        <div className="spm-step"><span className="spm-step-num">1</span> Make payment to above account</div>
                        <div className="spm-step"><span className="spm-step-num">2</span> Take a screenshot of the payment</div>
                        <div className="spm-step"><span className="spm-step-num">3</span> Send screenshot via WhatsApp below</div>
                    </div>

                    {/* WhatsApp Send Screenshot Button */}
                    <button className="spm-wa-btn" onClick={handleSendScreenshot}>
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                        Send Screenshot on WhatsApp
                    </button>

                    <p className="spm-note">✅ Within 24 hours, your access will be activated</p>

                    {/* WhatsApp Support */}
                    <div className="spm-support">
                        <a
                            href={`https://wa.me/${whatsappNumber}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="spm-support-link"
                        >
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                            Need help? Chat on WhatsApp
                        </a>
                        <p className="spm-fallback-number">If the above doesn't work, contact: <strong>0326-5590305</strong></p>
                    </div>
                </div>
            </Modal>
        </StudentLayout>
    );
};

export default SubscriptionPlans;