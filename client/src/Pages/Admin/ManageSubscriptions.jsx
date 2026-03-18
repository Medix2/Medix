import React, { useState, useEffect, useContext } from "react";
import "../../Styles/PageStyles/CreateCategory.css";
import Layout from "../../Components/Layout";
import axios from "axios";
import { toast } from "react-hot-toast";
import { AuthContext } from "../../Context/AuthContext";
import { FaRegTrashCan } from "react-icons/fa6";
const API_URL = process.env.REACT_APP_API_URL;

const ManageSubscriptions = () => {
    const [auth] = useContext(AuthContext);
    const [students, setStudents] = useState([]);
    const [subscriptions, setSubscriptions] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [entriesPerPage, setEntriesPerPage] = useState(10);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedSubscriptionFilter, setSelectedSubscriptionFilter] = useState("");
    const [selectedPromoFilter, setSelectedPromoFilter] = useState("");
    const [subscriptionCounts, setSubscriptionCounts] = useState({});

    const getAllStudents = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/auth/categorized-users`);
            if (data?.success && Array.isArray(data.data.students)) {
                setStudents(data.data.students);
            } else {
                throw new Error("Invalid data format received for students");
            }
        } catch (error) {
            console.error("Error fetching students:", error);
            toast.error("Something went wrong in getting students");
        }
    };

    const getAllSubscriptions = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/subscription/get-subscriptions`);
            if (data?.success && Array.isArray(data.subscriptions)) {
                setSubscriptions(data.subscriptions);
            } else {
                throw new Error("Invalid subscription data format");
            }
        } catch (error) {
            console.error("Error fetching subscriptions:", error);
            toast.error("Something went wrong in getting subscriptions");
        }
    };

    useEffect(() => {
        getAllStudents();
        getAllSubscriptions();
    }, []);

    useEffect(() => {
        const counts = {};
        subscriptions.forEach((sub) => {
            counts[sub._id] = students.filter((student) =>
                student.subscriptions?.some(s => s.subscriptionId?._id === sub._id)
            ).length;
        });
        counts[""] = students.filter((student) => !student.subscriptions || student.subscriptions.length === 0).length;
        setSubscriptionCounts(counts);
    }, [students, subscriptions]);

    // Get unique promo codes with counts
    const promoCodes = students.reduce((acc, s) => {
        const p = s.promo || 'no promo';
        acc[p] = (acc[p] || 0) + 1;
        return acc;
    }, {});

    const filteredStudents = students.filter((user) => {
        const subNames = user.subscriptions?.map(s => s.subscriptionId?.name?.toLowerCase() || '').join(' ') || '';
        const searchMatch =
            user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
            subNames.includes(searchQuery.toLowerCase());

        const filterMatch =
            selectedSubscriptionFilter === "" ||
            user.subscriptions?.some(s => s.subscriptionId?._id === selectedSubscriptionFilter) ||
            (selectedSubscriptionFilter === "none" && (!user.subscriptions || user.subscriptions.length === 0));

        const promoMatch =
            selectedPromoFilter === "" ||
            (selectedPromoFilter === "no promo" && !user.promo) ||
            (user.promo && user.promo === selectedPromoFilter);

        return searchMatch && filterMatch && promoMatch;
    });

    const indexOfLastUser = currentPage * entriesPerPage;
    const indexOfFirstUser = indexOfLastUser - entriesPerPage;
    const currentUsers = filteredStudents.slice(indexOfFirstUser, indexOfLastUser);
    const totalPages = Math.ceil(filteredStudents.length / entriesPerPage);

    const handlePageChange = (pageNumber) => setCurrentPage(pageNumber);

    const handleEntriesChange = (e) => {
        setEntriesPerPage(Number(e.target.value));
        setCurrentPage(1);
    };

    const handleAddSubscription = async (studentId, subscriptionId) => {
        if (!subscriptionId || subscriptionId === '') return;
        try {
            const { data } = await axios.post(
                `${API_URL}/api/v1/subscription/assign-subscription/${studentId}`,
                { subscriptionId }
            );
            if (data.success) {
                toast.success('Subscription added successfully');
                getAllStudents();
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add subscription');
        }
    };

    const handleRemoveSubscription = async (studentId, subscriptionEntryId) => {
        try {
            const { data } = await axios.delete(
                `${API_URL}/api/v1/subscription/remove-subscription/${studentId}/${subscriptionEntryId}`
            );
            if (data.success) {
                toast.success('Subscription removed');
                getAllStudents();
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error('Failed to remove subscription');
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        const date = new Date(dateString);
        return date.toLocaleString();
    };

    return (
        <Layout title={"Manage Subscriptions"}>
            <h3 className="bwFormHeadings mt-5"> Students</h3>
            <br />

            <div className="row mb-3">
                <div className="col-md-4">
                    <input 
                        type="text"
                        placeholder="Search by Name, Email, City, or Subscription"
                        className="form-control"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="col-md-4">
                    <label htmlFor="subscriptionFilter" className="form-label">
                        Filter by Subscription:
                    </label>
                    <select
                        className="form-select"
                        id="subscriptionFilter"
                        value={selectedSubscriptionFilter}
                        onChange={(e) => {
                            setSelectedSubscriptionFilter(e.target.value);
                            setCurrentPage(1);
                        }}
                    >
                        <option value="">All Subscriptions</option>
                        {subscriptions.map((sub) => (
                            <option key={sub._id} value={sub._id}>
                                {sub.name} ({subscriptionCounts[sub._id] || 0})
                            </option>
                        ))}
                        <option value="none">No Subscription ({subscriptionCounts[""] || 0})</option>
                    </select>
                </div>
                <div className="col-md-3">
                    <label htmlFor="promoFilter" className="form-label">
                        Filter by Promo:
                    </label>
                    <select
                        className="form-select"
                        id="promoFilter"
                        value={selectedPromoFilter}
                        onChange={(e) => {
                            setSelectedPromoFilter(e.target.value);
                            setCurrentPage(1);
                        }}
                    >
                        <option value="">All Promo Codes</option>
                        {Object.entries(promoCodes).sort((a, b) => b[1] - a[1]).map(([code, count]) => (
                            <option key={code} value={code}>
                                {code} ({count})
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <table className="UserTable">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>City</th>
                        <th>Active Subscriptions</th>
                        <th>Promo</th>
                        <th>Add Subscription</th>
                    </tr>
                </thead>
                <tbody>
                    {currentUsers.map((user) => (
                        <tr key={user._id}>
                            <td>{user.name}</td>
                            <td>{user.email}</td>
                            <td>{user.city}</td>
                            <td>
                                {user.subscriptions?.length > 0 ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                        {user.subscriptions.map((s) => (
                                            <div key={s._id} style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '6px',
                                                padding: '3px 8px',
                                                background: s.active ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                                                borderRadius: '6px',
                                                fontSize: '0.78rem',
                                            }}>
                                                <span style={{ fontWeight: 600 }}>
                                                    {s.subscriptionId?.name || 'Unknown'}
                                                </span>
                                                <span style={{ color: '#94a3b8', fontSize: '0.68rem' }}>
                                                    exp: {formatDate(s.expirationDate)}
                                                </span>
                                                <button
                                                    onClick={() => handleRemoveSubscription(user._id, s._id)}
                                                    style={{
                                                        marginLeft: 'auto',
                                                        background: 'none',
                                                        border: 'none',
                                                        color: '#ef4444',
                                                        cursor: 'pointer',
                                                        padding: '2px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                    }}
                                                    title="Remove this subscription"
                                                >
                                                    <FaRegTrashCan size={12} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>No subscriptions</span>
                                )}
                            </td>
                            <td>
                                {user.promo ? user.promo : "no promo"}
                            </td>
                            <td>
                                <select
                                    onChange={(e) => {
                                        handleAddSubscription(user._id, e.target.value);
                                        e.target.value = '';
                                    }}
                                    defaultValue=""
                                >
                                    <option value="">+ Add Subscription</option>
                                    {subscriptions.map((sub) => (
                                        <option key={sub._id} value={sub._id}>
                                            {sub.name}
                                        </option>
                                    ))}
                                </select>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className="tfootcontainer">
                <div className="tablePagination">
                    <button
                        className="btn"
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                    >
                        Previous
                    </button>
                    <span> {currentPage} </span>
                    <button
                        className="btn"
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                    >
                        Next
                    </button>
                </div>
                <div className="entriesPagination">
                    Showing {indexOfFirstUser + 1} to {Math.min(indexOfLastUser, filteredStudents.length)} of{" "}
                    {filteredStudents.length} entries, displaying &nbsp;
                    <select onChange={handleEntriesChange} value={entriesPerPage}>
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                    </select>
                    Entries
                </div>
            </div>
        </Layout>
    );
};

export default ManageSubscriptions;