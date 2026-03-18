import React, { useState, useEffect } from 'react';
import '../../Styles/PageStyles/CreateCategory.css';
import Layout from '../../Components/Layout';
import { FaRegEdit } from "react-icons/fa";
import { FaRegTrashCan } from "react-icons/fa6";
import { toast } from "react-hot-toast";
import axios from 'axios';
import { Modal } from "antd";
const API_URL = process.env.REACT_APP_API_URL;

const Subscription = () => {
    const [name, setName] = useState("");
    const [duration, setDuration] = useState(0);
    const [durationUnit, setDurationUnit] = useState("days");
    const [categoryValue, setCategoryValue] = useState([]);
    const [categories, setCategories] = useState([]);
    const [price, setPrice] = useState(0);
    const [description, setDescription] = useState("");
    const [updatedDescription, setUpdatedDescription] = useState("");
    const [isDefault, setIsDefault] = useState(false);
    const [show, setShow] = useState(true);
    const [showGuest, setShowGuest] = useState(false);
    const [subscriptions, setSubscriptions] = useState([]);
    const [updatedName, setUpdatedName] = useState("");
    const [updatedDuration, setUpdatedDuration] = useState(0);
    const [updatedDurationUnit, setUpdatedDurationUnit] = useState("days");
    const [updatedCategoryValue, setUpdatedCategoryValue] = useState([]);
    const [updatedPrice, setUpdatedPrice] = useState(0);
    const [updatedIsDefault, setUpdatedIsDefault] = useState(false);
    const [updatedShow, setUpdatedShow] = useState(true);
    const [updatedShowGuest, setUpdatedShowGuest] = useState(false);
    const [open, setOpen] = useState(false);
    const [selected, setSelected] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [entriesPerPage, setEntriesPerPage] = useState(10);
    const [testSessions, setTestSessions] = useState([]);
    const [testSessionValue, setTestSessionValue] = useState([]);
    const [updatedTestSessionValue, setUpdatedTestSessionValue] = useState([]);
    const [flashcardCats, setFlashcardCats] = useState([]);
    const [flashcardCatValue, setFlashcardCatValue] = useState([]);
    const [updatedFlashcardCatValue, setUpdatedFlashcardCatValue] = useState([]);

    // Loading states for async fields
    const [loadingCategories, setLoadingCategories] = useState(true);
    const [loadingTestSessions, setLoadingTestSessions] = useState(true);
    const [loadingFlashcardCats, setLoadingFlashcardCats] = useState(true);
    const [loadingSubscriptions, setLoadingSubscriptions] = useState(true);
    const [image, setImage] = useState(null);
    const [updatedImage, setUpdatedImage] = useState(null);
    const [tag, setTag] = useState('');
    const [slotsUsed, setSlotsUsed] = useState(0);
    const [slotsTotal, setSlotsTotal] = useState(0);
    const [updatedTag, setUpdatedTag] = useState('');
    const [updatedSlotsUsed, setUpdatedSlotsUsed] = useState(0);
    const [updatedSlotsTotal, setUpdatedSlotsTotal] = useState(0);
    const [originalPrice, setOriginalPrice] = useState(0);
    const [updatedOriginalPrice, setUpdatedOriginalPrice] = useState(0);
    const [tags, setTags] = useState([]);
    const [updatedTags, setUpdatedTags] = useState([]);
    const TAG_OPTIONS = ['MDCAT', 'NUMS', 'ARMY', 'OTHERS'];

    const handleTagChange = (tag, checked, setter, current) => {
        if (checked) setter([...current, tag]);
        else setter(current.filter(t => t !== tag));
    };

    // Pagination logic
    const indexOfLastUser = currentPage * entriesPerPage;
    const indexOfFirstUser = indexOfLastUser - entriesPerPage;
    const currentUsers = subscriptions.slice(indexOfFirstUser, indexOfLastUser);
    const totalPages = Math.ceil(subscriptions.length / entriesPerPage);

    const handlePageChange = (pageNumber) => setCurrentPage(pageNumber);

    const handleEntriesChange = (e) => {
        setEntriesPerPage(Number(e.target.value));
        setCurrentPage(1);
    };

    const handleImageChange = (e) => {
        setImage(e.target.files[0]);
    };

    const handleUpdatedImageChange = (e) => {
        setUpdatedImage(e.target.files[0]);
    };

    // Create Subscription
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            formData.append('name', name);
            formData.append('duration', duration);
            formData.append('durationUnit', durationUnit);
            categoryValue.forEach(catId => formData.append('categories', catId));
            formData.append('price', price);
            formData.append('originalPrice', originalPrice);
            formData.append('isDefault', isDefault);
            formData.append('show', show);
            formData.append('description', description);
            formData.append('tag', tag);
            formData.append('slotsUsed', slotsUsed);
            formData.append('slotsTotal', slotsTotal);
            tags.forEach(t => formData.append('tags', t));
            testSessionValue.forEach(tsId => formData.append('testSessions', tsId));
            flashcardCatValue.forEach(fcId => formData.append('flashcardCategories', fcId));
            formData.append('showGuest', showGuest);
            if (image) {
                formData.append('image', image);
            }

            const { data } = await axios.post(`${API_URL}/api/v1/subscription/create-subscription`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            if (data?.success) {
                toast.success(`${name} is successfully created`);
                setName("");
                setDuration(0);
                setDurationUnit("days");
                setCategoryValue([]);
                setPrice(0);
                setOriginalPrice(0);
                setIsDefault(false);
                setShow(true);
                setDescription("");
                setTag('');
                setSlotsUsed(0);
                setSlotsTotal(0);
                setTags([]);
                setTestSessionValue([]);
                setImage(null);
                setShowGuest(false);
                await getAllSubscriptions();
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error("Something went wrong in input form");
        }
    };

    // Get all Categories
    const getAllCategories = async () => {
        setLoadingCategories(true);
        try {
            const [{ data }] = await Promise.all([
                axios.get(`${API_URL}/api/v1/category/get-categories`),
                new Promise(r => setTimeout(r, 600))
            ]);
            if (data?.success) {
                setCategories(data.categories);
            }
        } catch (error) {
            toast.error("Something went wrong in getting categories");
        } finally { setLoadingCategories(false); }
    };

    // Get all Subscriptions
    const getAllSubscriptions = async () => {
        setLoadingSubscriptions(true);
        try {
            const [{ data }] = await Promise.all([
                axios.get(`${API_URL}/api/v1/subscription/get-subscriptions`),
                new Promise(r => setTimeout(r, 600))
            ]);
            if (data?.success) {
                setSubscriptions(data.subscriptions);
            }
        } catch (error) {
            toast.error("Something went wrong in getting subscriptions");
        } finally { setLoadingSubscriptions(false); }
    };

    //get all test sessions
    const getAllTestSessions = async () => {
        setLoadingTestSessions(true);
        try {
            const [{ data }] = await Promise.all([
                axios.get(`${API_URL}/api/v1/test-session/get-testSession`),
                new Promise(r => setTimeout(r, 600))
            ]);
            if (data?.success) {
                setTestSessions(data.testSession);
            }
        } catch (error) {
            toast.error("Something went wrong in getting test sessions");
        } finally { setLoadingTestSessions(false); }
    };

    useEffect(() => {
        getAllCategories();
        getAllSubscriptions();
        getAllTestSessions();
        getAllFlashcardCategories();
    }, []);

    const getAllFlashcardCategories = async () => {
        setLoadingFlashcardCats(true);
        try {
            const [{ data }] = await Promise.all([
                axios.get(`${API_URL}/api/v1/flashcard-category/get-all`),
                new Promise(r => setTimeout(r, 600))
            ]);
            if (data?.success) setFlashcardCats(data.categories || []);
        } catch (error) {
            console.error('Error fetching flashcard categories');
        } finally { setLoadingFlashcardCats(false); }
    };

    // Update Subscription
    const handleUpdate = async (e) => {
        e.preventDefault();
        if (!selected) return toast.error("No subscription selected");
        try {
            const formData = new FormData();
            formData.append('name', updatedName);
            formData.append('duration', updatedDuration);
            formData.append('durationUnit', updatedDurationUnit);
            updatedCategoryValue.forEach(catId => formData.append('categories', catId));
            formData.append('price', updatedPrice);
            formData.append('originalPrice', updatedOriginalPrice);
            formData.append('isDefault', updatedIsDefault);
            formData.append('show', updatedShow);
            formData.append('description', updatedDescription);
            formData.append('tag', updatedTag);
            formData.append('slotsUsed', updatedSlotsUsed);
            formData.append('slotsTotal', updatedSlotsTotal);
            updatedTags.forEach(t => formData.append('tags', t));
            updatedTestSessionValue.forEach(tsId => formData.append('testSessions', tsId));
            updatedFlashcardCatValue.forEach(fcId => formData.append('flashcardCategories', fcId));
            formData.append('showGuest', updatedShowGuest);
            if (updatedImage) {
                formData.append('image', updatedImage);
            }

            const { data } = await axios.put(
                `${API_URL}/api/v1/subscription/update-subscription/${selected._id}`,
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );
            if (data?.success) {
                toast.success(`${updatedName} is updated`);
                setSelected(null);
                setUpdatedName("");
                setUpdatedDuration(0);
                setUpdatedDurationUnit("days");
                setUpdatedCategoryValue([]);
                setUpdatedPrice(0);
                setUpdatedIsDefault(false);
                setUpdatedShow(true);
                setOpen(false);
                setUpdatedTestSessionValue([]);
                setUpdatedImage(null);
                await getAllSubscriptions();
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error("Something went wrong while updating subscription");
        }
    };

    // Delete Subscription
    const handleDelete = async (id) => {
        try {
            const { data } = await axios.delete(`${API_URL}/api/v1/subscription/delete-subscription/${id}`);
            if (data.success) {
                toast.success("Subscription is deleted");
                await getAllSubscriptions();
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error("Something went wrong");
        }
    };

    return (
        <Layout title={"Subscription"}>
            <div className='contentArea'>
                <h3 className='bwFormHeadings'>Add Subscriptions</h3><br />
                <div className='CustomerDetailsFormContainer'>
                    <form onSubmit={handleSubmit}>
                        <div className='sameCustomerDetailsFormContainer'>
                            <div className='FormFieldContainer2'>
                                <label>Name: </label>
                                <input type='text' value={name} onChange={(e) => setName(e.target.value)} required />
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Duration: </label>
                                <input type='number' value={duration} onChange={(e) => setDuration(Number(e.target.value))} required />
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Duration Unit: </label>
                                <select value={durationUnit} onChange={(e) => setDurationUnit(e.target.value)} required>
                                    <option value="days">Days</option>
                                    <option value="months">Months</option>
                                </select>
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Select Categories: {loadingCategories && <span className='field-loader'>⟳</span>}</label>
                                {loadingCategories ? (
                                    <div className='field-skeleton'><span>Loading categories...</span></div>
                                ) : (
                                    <select multiple value={categoryValue} onChange={(e) => setCategoryValue(Array.from(e.target.selectedOptions, option => option.value))} >
                                        {categories.map((cat) => (
                                            <option key={cat._id} value={cat._id}>{cat.name}</option>
                                        ))}
                                    </select>
                                )}
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Price: </label>
                                <input type='number' value={price} onChange={(e) => setPrice(Number(e.target.value))} required />
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Original Price (for strikethrough): </label>
                                <input type='number' value={originalPrice} onChange={(e) => setOriginalPrice(Number(e.target.value))} placeholder='Leave 0 for no discount' />
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Is Default: </label>
                                <input type='checkbox' checked={isDefault} onChange={(e) => setIsDefault(e.target.checked)} />
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Description: </label>
                                <textarea value={description} onChange={(e) => setDescription(e.target.value)}></textarea>
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Select Test Sessions: {loadingTestSessions && <span className='field-loader'>⟳</span>}</label>
                                {loadingTestSessions ? (
                                    <div className='field-skeleton'><span>Loading test sessions...</span></div>
                                ) : (
                                    <select multiple value={testSessionValue} onChange={(e) => setTestSessionValue(Array.from(e.target.selectedOptions, option => option.value))} >
                                        {testSessions.map((ts) => (
                                            <option key={ts._id} value={ts._id}>{ts.name}</option>
                                        ))}
                                    </select>
                                )}
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Select Flashcard Categories: {loadingFlashcardCats && <span className='field-loader'>⟳</span>}</label>
                                {loadingFlashcardCats ? (
                                    <div className='field-skeleton'><span>Loading flashcard categories...</span></div>
                                ) : (
                                    <select multiple value={flashcardCatValue} onChange={(e) => setFlashcardCatValue(Array.from(e.target.selectedOptions, option => option.value))} >
                                        {flashcardCats.map((fc) => (
                                            <option key={fc._id} value={fc._id}>{fc.name}</option>
                                        ))}
                                    </select>
                                )}
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Image: </label>
                                <input type='file' name='image' onChange={handleImageChange} accept="image/*" />
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Tags: </label>
                                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                                    {TAG_OPTIONS.map(t => (
                                        <label key={t} style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                                            <input type='checkbox' checked={tags.includes(t)} onChange={(e) => handleTagChange(t, e.target.checked, setTags, tags)} />
                                            {t}
                                        </label>
                                    ))}
                                </div>
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Tag (e.g. Most Popular): </label>
                                <input type='text' value={tag} onChange={(e) => setTag(e.target.value)} placeholder='e.g. Most Popular, Best Value' />
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Slots Used: </label>
                                <input type='number' value={slotsUsed} onChange={(e) => setSlotsUsed(Number(e.target.value))} />
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Total Slots: </label>
                                <input type='number' value={slotsTotal} onChange={(e) => setSlotsTotal(Number(e.target.value))} />
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Show: </label>
                                <input type='checkbox' checked={show} onChange={(e) => setShow(e.target.checked)} />
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Show to Guest: </label>
                                <div
                                    onClick={() => setShowGuest(!showGuest)}
                                    style={{
                                        display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                                        cursor: 'pointer', padding: '0.4rem 1rem', borderRadius: '20px',
                                        fontSize: '0.85rem', fontWeight: 600,
                                        background: showGuest ? '#dcfce7' : '#fee2e2',
                                        color: showGuest ? '#16a34a' : '#dc2626',
                                        transition: 'all 0.2s', width: 'fit-content',
                                    }}
                                >
                                    {showGuest ? '👀 Visible to Guests' : '🔒 Hidden from Guests'}
                                </div>
                            </div>
                        </div>
                        <button type='submit' className='btn'>Add Subscription</button>
                    </form>
                </div>
            </div>

            <h3 className='bwFormHeadings mt-5'>Manage Subscriptions {loadingSubscriptions && <span className='field-loader'>⟳</span>}</h3><br />
            <table className='UserTable'>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Duration</th>
                        <th>Duration Unit</th>
                        <th>Categories</th>
                        <th>Test Sessions</th>
                        <th>Flashcard Categories</th>
                        <th>Price</th>
                        <th>Is Default</th>
                        <th>Show</th>
                        <th>Guest</th>
                        <th>Image</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {currentUsers.map((sub) => (
                        <tr key={sub._id}>
                            <td>{sub.name}</td>
                            <td>{sub.duration}</td>
                            <td>{sub.durationUnit}</td>
                            <td>{sub.categories?.map(cat => <div key={cat._id}>{cat.name}</div>)}</td>
                            <td>{sub.testSessions?.map(ts => <div key={ts._id}>{ts.name}</div>)}</td>
                            <td>{sub.flashcardCategories?.map(fc => <div key={fc._id}>{fc.name}</div>)}</td>
                            <td>{sub.price}</td>
                            <td>{sub.isDefault ? "Yes" : "No"}</td>
                            <td>{sub.show ? "Yes" : "No"}</td>
                            <td>
                                <span style={{
                                    padding: '0.2rem 0.6rem', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600,
                                    background: sub.showGuest ? '#dcfce7' : '#fee2e2',
                                    color: sub.showGuest ? '#16a34a' : '#dc2626',
                                }}>{sub.showGuest ? '👀 ON' : '🔒 OFF'}</span>
                            </td>
                            <td>{sub.image && <img src={`${API_URL}/${sub.image.replace(/\\/g, '/')}`} alt={sub.name} style={{ width: '50px', height: '50px', objectFit: 'cover' }} />}</td>
                            <td className="actions">
                                <div onClick={() => {
                                    setOpen(true);
                                    setUpdatedName(sub.name);
                                    setUpdatedDuration(sub.duration);
                                    setUpdatedDurationUnit(sub.durationUnit);
                                    setUpdatedCategoryValue(sub.categories?.map(cat => cat._id) || []);
                                    setUpdatedPrice(sub.price);
                                    setUpdatedOriginalPrice(sub.originalPrice || 0);
                                    setUpdatedIsDefault(sub.isDefault);
                                    setUpdatedShow(sub.show);
                                    setUpdatedShowGuest(sub.showGuest || false);
                                    setUpdatedDescription(sub.description);
                                    setUpdatedTag(sub.tag || '');
                                    setUpdatedSlotsUsed(sub.slotsUsed || 0);
                                    setUpdatedSlotsTotal(sub.slotsTotal || 0);
                                    setUpdatedTags(sub.tags || []);
                                    setUpdatedTestSessionValue(sub.testSessions?.map(ts => ts._id) || []);
                                    setUpdatedFlashcardCatValue(sub.flashcardCategories?.map(fc => fc._id) || []);
                                    setSelected(sub);
                                }} className='actionBtn'>
                                    <FaRegEdit />
                                </div>
                                <div onClick={() => handleDelete(sub._id)} className='actionTrashBtn'>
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
                    Showing {indexOfFirstUser + 1} to {Math.min(indexOfLastUser, subscriptions.length)} of {subscriptions.length} entries, displaying &nbsp;
                    <select onChange={handleEntriesChange} value={entriesPerPage}>
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                    </select>
                    Entries
                </div>
            </div>

            {/* Update Model */}
            <Modal
                onCancel={() => setOpen(false)}
                footer={null}
                open={open}
            >
                <form onSubmit={handleUpdate}>
                    <div className="mb-3 mt-2">
                        <h4 className="mb-4 text-center">Update Subscription</h4>
                        <label>Name: </label>
                        <input type="text" className="form-control" value={updatedName} onChange={(e) => setUpdatedName(e.target.value)} /><br></br>
                        <label>Duration: </label>
                        <input type="number" className="form-control" value={updatedDuration} onChange={(e) => setUpdatedDuration(Number(e.target.value))} /><br></br>
                        <label>Duration Unit: </label>
                        <select value={updatedDurationUnit} onChange={(e) => setUpdatedDurationUnit(e.target.value)} className="form-control">
                            <option value="days">Days</option>
                            <option value="months">Months</option>
                        </select><br></br>
                        <label>Select Categories: {loadingCategories && <span className='field-loader'>⟳</span>}</label>
                        {loadingCategories ? (
                            <div className='field-skeleton'><span>Loading categories...</span></div>
                        ) : (
                            <select multiple value={updatedCategoryValue} onChange={(e) => setUpdatedCategoryValue(Array.from(e.target.selectedOptions, option => option.value))} className="form-control">
                                {categories.map((cat) => (
                                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                                ))}
                            </select>
                        )}<br></br>
                        <label>Price: </label>
                        <input type="number" className="form-control" value={updatedPrice} onChange={(e) => setUpdatedPrice(Number(e.target.value))} /><br></br>
                        <label>Original Price (for strikethrough): </label>
                        <input type="number" className="form-control" value={updatedOriginalPrice} onChange={(e) => setUpdatedOriginalPrice(Number(e.target.value))} placeholder='Leave 0 for no discount' /><br></br>
                        <label>Is Default: </label>
                        <input type="checkbox" checked={updatedIsDefault} onChange={(e) => setUpdatedIsDefault(e.target.checked)} /><br></br>
                        <label>Show: </label>
                        <input type="checkbox" checked={updatedShow} onChange={(e) => setUpdatedShow(e.target.checked)} /><br></br>
                        <label>Show to Guest: </label>
                        <div
                            onClick={() => setUpdatedShowGuest(!updatedShowGuest)}
                            style={{
                                display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                                cursor: 'pointer', padding: '0.4rem 1rem', borderRadius: '20px',
                                fontSize: '0.85rem', fontWeight: 600, marginBottom: '10px',
                                background: updatedShowGuest ? '#dcfce7' : '#fee2e2',
                                color: updatedShowGuest ? '#16a34a' : '#dc2626',
                                transition: 'all 0.2s', width: 'fit-content',
                            }}
                        >
                            {updatedShowGuest ? '👀 Visible to Guests' : '🔒 Hidden from Guests'}
                        </div>

                        
                        <label>Description: </label>
                        <textarea className="form-control" value={updatedDescription} onChange={(e) => setUpdatedDescription(e.target.value)} />
                        <label>Select Test Sessions: {loadingTestSessions && <span className='field-loader'>⟳</span>}</label>
                        {loadingTestSessions ? (
                            <div className='field-skeleton'><span>Loading test sessions...</span></div>
                        ) : (
                            <select multiple value={updatedTestSessionValue} onChange={(e) => setUpdatedTestSessionValue(Array.from(e.target.selectedOptions, option => option.value))} className="form-control">
                                {testSessions.map((ts) => (
                                    <option key={ts._id} value={ts._id}>{ts.name}</option>
                                ))}
                            </select>
                        )}<br></br>
                        <label>Select Flashcard Categories: {loadingFlashcardCats && <span className='field-loader'>⟳</span>}</label>
                        {loadingFlashcardCats ? (
                            <div className='field-skeleton'><span>Loading flashcard categories...</span></div>
                        ) : (
                            <select multiple value={updatedFlashcardCatValue} onChange={(e) => setUpdatedFlashcardCatValue(Array.from(e.target.selectedOptions, option => option.value))} className="form-control">
                                {flashcardCats.map((fc) => (
                                    <option key={fc._id} value={fc._id}>{fc.name}</option>
                                ))}
                            </select>
                        )}<br></br>
                        <label>Tag (e.g. Most Popular): </label>
                        <input type='text' className='form-control' value={updatedTag} onChange={(e) => setUpdatedTag(e.target.value)} placeholder='e.g. Most Popular, Best Value' /><br></br>
                        <label>Slots Used: </label>
                        <input type='number' className='form-control' value={updatedSlotsUsed} onChange={(e) => setUpdatedSlotsUsed(Number(e.target.value))} /><br></br>
                        <label>Total Slots: </label>
                        <input type='number' className='form-control' value={updatedSlotsTotal} onChange={(e) => setUpdatedSlotsTotal(Number(e.target.value))} /><br></br>
                        <label>Tags: </label>
                        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '10px' }}>
                            {TAG_OPTIONS.map(t => (
                                <label key={t} style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                                    <input type='checkbox' checked={updatedTags.includes(t)} onChange={(e) => handleTagChange(t, e.target.checked, setUpdatedTags, updatedTags)} />
                                    {t}
                                </label>
                            ))}
                        </div>
                        <label>Update Image: </label>
                        <input type='file' name='image' onChange={handleUpdatedImageChange} accept="image/*" /><br></br>
                        {selected?.image && (
                            <div>
                                <label>Current Image: </label>
                                <img src={`${API_URL}/${selected.image.replace(/\\/g, '/')}`} alt={selected.name} style={{ width: '50px', height: '50px', objectFit: 'cover', marginLeft: '10px' }} />
                            </div>
                        )}
                        {/* {selected?.image && (
                            <div>
                                <label>Current Image: </label>
                                <img
                                    src={`${API_URL}/uploads${selected.image.split('uploads')[1].replace(/\\/g, '/')}`}
                                    alt={selected.name}
                                    style={{ width: '50px', height: '50px', objectFit: 'cover', marginLeft: '10px' }}
                                />
                            </div>
                        )} */}

                    </div>
                    <div className="mb-3 ">
                        <button type="submit" className="btn blue-btn ">
                            Update Subscription
                        </button>
                    </div>
                </form>
            </Modal>
        </Layout>
    );
};

export default Subscription;