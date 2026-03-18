import React, { useState, useEffect } from 'react';
import '../../Styles/PageStyles/CreateCategory.css';
import Layout from '../../Components/Layout';
import { FaRegEdit } from "react-icons/fa";
import { FaRegTrashCan } from "react-icons/fa6";
import axios from 'axios';
import { toast } from "react-hot-toast";
import { Modal } from "antd";
const API_URL = process.env.REACT_APP_API_URL;

const PromoCode = () => {
    const [code, setCode] = useState("");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [promoCodes, setPromoCodes] = useState([]);
    const [updatedCode, setUpdatedCode] = useState("");
    const [updatedName, setUpdatedName] = useState("");
    const [updatedEmail, setUpdatedEmail] = useState("");
    const [updatedActive, setUpdatedActive] = useState(true);
    const [open, setOpen] = useState(false);
    const [selected, setSelected] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [entriesPerPage, setEntriesPerPage] = useState(10);

    // Pagination
    const indexOfLast = currentPage * entriesPerPage;
    const indexOfFirst = indexOfLast - entriesPerPage;
    const currentItems = promoCodes.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(promoCodes.length / entriesPerPage);

    const handlePageChange = (pageNumber) => setCurrentPage(pageNumber);
    const handleEntriesChange = (e) => {
        setEntriesPerPage(Number(e.target.value));
        setCurrentPage(1);
    };

    // Create
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const { data } = await axios.post(`${API_URL}/api/v1/promo-code/create`, {
                code, name, email,
            });
            if (data?.success) {
                toast.success(`Promo code "${code.toUpperCase()}" created`);
                setCode("");
                setName("");
                setEmail("");
                await getAllPromoCodes();
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error("Something went wrong");
        }
    };

    // Get all
    const getAllPromoCodes = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/promo-code/get-all`);
            if (data?.success) {
                setPromoCodes(data.promoCodes);
            }
        } catch (error) {
            toast.error("Something went wrong in getting promo codes");
        }
    };

    useEffect(() => {
        getAllPromoCodes();
    }, []);

    // Update
    const handleUpdate = async (e) => {
        e.preventDefault();
        if (!selected) return toast.error("No promo code selected");
        try {
            const { data } = await axios.put(
                `${API_URL}/api/v1/promo-code/update/${selected._id}`,
                { code: updatedCode, name: updatedName, email: updatedEmail, active: updatedActive }
            );
            if (data?.success) {
                toast.success(`Promo code updated`);
                setSelected(null);
                setOpen(false);
                await getAllPromoCodes();
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error("Something went wrong");
        }
    };

    // Delete
    const handleDelete = async (id) => {
        try {
            const { data } = await axios.delete(`${API_URL}/api/v1/promo-code/delete/${id}`);
            if (data.success) {
                toast.success("Promo code deleted");
                await getAllPromoCodes();
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error("Something went wrong");
        }
    };

    return (
        <Layout title={"Promo Codes"}>
            <div className='contentArea'>
                <h3 className='bwFormHeadings'>Add Promo Code</h3><br />
                <div className='CustomerDetailsFormContainer'>
                    <form onSubmit={handleSubmit}>
                        <div className='sameCustomerDetailsFormContainer'>
                            <div className='FormFieldContainer2'>
                                <label>Code: </label>
                                <input type='text' value={code} onChange={(e) => setCode(e.target.value)} placeholder='e.g. TOPPERX' required style={{ textTransform: 'uppercase' }} />
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Name: </label>
                                <input type='text' value={name} onChange={(e) => setName(e.target.value)} placeholder='e.g. Dr. Ahmad' required />
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Email: </label>
                                <input type='email' value={email} onChange={(e) => setEmail(e.target.value)} placeholder='e.g. dr.ahmad@email.com' required />
                            </div>
                        </div>
                        <button type='submit' className='btn'>Add Promo Code</button>
                    </form>
                </div>
            </div>

            <h3 className='bwFormHeadings mt-5'>Manage Promo Codes</h3><br />
            <table className='UserTable'>
                <thead>
                    <tr>
                        <th>Code</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Status</th>
                        <th>Students Using</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {currentItems.map((pc) => (
                        <tr key={pc._id}>
                            <td style={{ fontWeight: 700, letterSpacing: '0.05em' }}>{pc.code}</td>
                            <td>{pc.name}</td>
                            <td>{pc.email}</td>
                            <td>
                                <span style={{
                                    padding: '4px 12px',
                                    borderRadius: '20px',
                                    fontSize: '0.75rem',
                                    fontWeight: 600,
                                    background: pc.active ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                                    color: pc.active ? '#22c55e' : '#ef4444',
                                    border: `1px solid ${pc.active ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}`,
                                }}>
                                    {pc.active ? '● Active' : '● Inactive'}
                                </span>
                            </td>
                            <td style={{ textAlign: 'center', fontWeight: 600 }}>{pc.usageCount || 0}</td>
                            <td className="actions">
                                <div onClick={() => {
                                    setOpen(true);
                                    setUpdatedCode(pc.code);
                                    setUpdatedName(pc.name);
                                    setUpdatedEmail(pc.email);
                                    setUpdatedActive(pc.active);
                                    setSelected(pc);
                                }} className='actionBtn'>
                                    <FaRegEdit />
                                </div>
                                <div onClick={() => handleDelete(pc._id)} className='actionTrashBtn'>
                                    <FaRegTrashCan />
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className='tfootcontainer'>
                <div className='tablePagination'>
                    <button className='btn' onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1}>Previous</button>
                    <span> {currentPage} </span>
                    <button className='btn' onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages}>Next</button>
                </div>
                <div className='entriesPagination'>
                    Showing {indexOfFirst + 1} to {Math.min(indexOfLast, promoCodes.length)} of {promoCodes.length} entries, displaying &nbsp;
                    <select onChange={handleEntriesChange} value={entriesPerPage}>
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                    </select>
                    Entries
                </div>
            </div>

            {/* Update Modal */}
            <Modal
                onCancel={() => setOpen(false)}
                footer={null}
                open={open}
            >
                <form onSubmit={handleUpdate}>
                    <div className="mb-3 mt-2">
                        <h4 className="mb-4 text-center">Update Promo Code</h4>
                        <label>Code: </label>
                        <input type="text" className="form-control" value={updatedCode} onChange={(e) => setUpdatedCode(e.target.value)} style={{ textTransform: 'uppercase' }} /><br></br>
                        <label>Name: </label>
                        <input type="text" className="form-control" value={updatedName} onChange={(e) => setUpdatedName(e.target.value)} /><br></br>
                        <label>Email: </label>
                        <input type="email" className="form-control" value={updatedEmail} onChange={(e) => setUpdatedEmail(e.target.value)} /><br></br>
                        <label>Active: </label>
                        <div
                            onClick={() => setUpdatedActive(!updatedActive)}
                            style={{
                                display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                                cursor: 'pointer', padding: '0.4rem 1rem', borderRadius: '20px',
                                fontSize: '0.85rem', fontWeight: 600, marginBottom: '10px',
                                background: updatedActive ? '#dcfce7' : '#fee2e2',
                                color: updatedActive ? '#16a34a' : '#dc2626',
                                transition: 'all 0.2s', width: 'fit-content',
                            }}
                        >
                            {updatedActive ? '✅ Active' : '❌ Inactive'}
                        </div>
                    </div>
                    <div className="mb-3">
                        <button type="submit" className="btn blue-btn">
                            Update Promo Code
                        </button>
                    </div>
                </form>
            </Modal>
        </Layout>
    );
};

export default PromoCode;
