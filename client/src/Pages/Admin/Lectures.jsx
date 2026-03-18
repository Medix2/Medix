import React, { useState, useEffect } from 'react';
import Layout from '../../Components/Layout';
import '../../Styles/PageStyles/CreateCategory.css';
import { FaRegEdit } from "react-icons/fa";
import { FaRegTrashCan } from "react-icons/fa6";
import { FaRegEye } from "react-icons/fa";
import { toast } from "react-hot-toast";
import axios from 'axios';
import { Modal } from "antd";

const API_URL = process.env.REACT_APP_API_URL;

const Lectures = () => {
    const [currentPage, setCurrentPage] = useState(1);
    const [entriesPerPage, setEntriesPerPage] = useState(10);
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [lectures, setLectures] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [allChapters, setAllChapters] = useState([]);
    const [allTopics, setAllTopics] = useState([]);
    const [filteredChapters, setFilteredChapters] = useState([]);
    const [filteredTopics, setFilteredTopics] = useState([]);
    const [selectedLecture, setSelectedLecture] = useState(null);

    const [addFormData, setAddFormData] = useState({
        title: "",
        description: "",
        subject: "",
        chapter: "",
        topic: "",
        vid_link: ""
    });

    const [updateFormData, setUpdateFormData] = useState({
        UpdatedTitle: "",
        UpdatedDescription: "",
        UpdatedSubject: "",
        UpdatedChapter: "",
        UpdatedTopic: "",
        UpdatedVidLink: ""
    });

    const getAllLectures = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/lecture/get-Lecture`);
            if (data?.success) setLectures(data.Lectures);
        } catch (error) {
            toast.error("Failed to fetch lectures.");
        }
    };

    const fetchAllDependencies = async () => {
        try {
            const subjectRes = await axios.get(`${API_URL}/api/v1/subject/get-subject`);
            const chapterRes = await axios.get(`${API_URL}/api/v1/chapter/get-chapters`);
            const topicRes = await axios.get(`${API_URL}/api/v1/topic/get-topics`);
            setSubjects(subjectRes.data.subject);
            setAllChapters(chapterRes.data.chapters);
            setAllTopics(topicRes.data.topics);
        } catch (error) {
            toast.error("Failed to load dependency data.");
        }
    };

    useEffect(() => {
        fetchAllDependencies();
        getAllLectures();
    }, []);

    useEffect(() => {
        const filtered = allChapters.filter(c => c.subject?._id === addFormData.subject);
        setFilteredChapters(filtered);
        setFilteredTopics([]);
        setAddFormData(prev => ({ ...prev, chapter: "", topic: "" }));
    }, [addFormData.subject]);

    useEffect(() => {
        const filtered = allTopics.filter(t => t.chapter?._id === addFormData.chapter);
        setFilteredTopics(filtered);
        setAddFormData(prev => ({ ...prev, topic: "" }));
    }, [addFormData.chapter]);

    useEffect(() => {
        const filtered = allChapters.filter(c => c.subject?._id === updateFormData.UpdatedSubject);
        setFilteredChapters(filtered);
    }, [updateFormData.UpdatedSubject]);

    useEffect(() => {
        const filtered = allTopics.filter(t => t.chapter?._id === updateFormData.UpdatedChapter);
        setFilteredTopics(filtered);
    }, [updateFormData.UpdatedChapter]);

    const handleAddChange = (e) => {
        setAddFormData({ ...addFormData, [e.target.name]: e.target.value });
    };

    const handleAddSubmit = async (e) => {
        e.preventDefault();
        const { title, description, subject, chapter, topic, vid_link } = addFormData;

        if (!title || !description || !subject || !chapter || !topic || !vid_link) {
            toast.error("All fields are required.");
            return;
        }

        try {
            const { data } = await axios.post(`${API_URL}/api/v1/lecture/create-Lecture`, addFormData);
            toast.success("Lecture added successfully!");
            setAddFormData({ title: "", description: "", subject: "", chapter: "", topic: "", vid_link: "" });
            getAllLectures();
        } catch (error) {
            toast.error(error.response?.data?.message || "Error adding lecture.");
        }
    };

    const handleUpdateChange = (e) => {
        setUpdateFormData({ ...updateFormData, [e.target.name]: e.target.value });
    };

    const updateLecture = async (e) => {
        e.preventDefault();
        const { UpdatedTitle, UpdatedDescription, UpdatedSubject, UpdatedChapter, UpdatedTopic, UpdatedVidLink } = updateFormData;

        if (!UpdatedTitle || !UpdatedDescription || !UpdatedSubject || !UpdatedChapter || !UpdatedTopic || !UpdatedVidLink) {
            toast.error("All fields are required.");
            return;
        }

        try {
            const { data } = await axios.put(`${API_URL}/api/v1/lecture/update-Lecture/${selectedLecture._id}`, {
                title: UpdatedTitle,
                description: UpdatedDescription,
                subject: UpdatedSubject,
                chapter: UpdatedChapter,
                topic: UpdatedTopic,
                vid_link: UpdatedVidLink
            });

            toast.success("Lecture updated successfully!");
            setIsUpdateModalOpen(false);
            setSelectedLecture(null);
            getAllLectures();
        } catch (error) {
            toast.error(error.response?.data?.message || "Update failed.");
        }
    };

    const handleDelete = async (id) => {
        try {
            const { data } = await axios.delete(`${API_URL}/api/v1/lecture/delete-Lecture/${id}`);
            if (data.success) {
                toast.success("Lecture deleted");
                getAllLectures();
            }
        } catch (error) {
            toast.error("Delete failed");
        }
    };

    const indexOfLast = currentPage * entriesPerPage;
    const indexOfFirst = indexOfLast - entriesPerPage;
    const currentLectures = lectures.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(lectures.length / entriesPerPage);

    return (
        <Layout title={"Lectures"}>
            <div className='contentArea'>
                <h3 className='bwFormHeadings'>Add Lecture</h3><br />
                <div className='CustomerDetailsFormContainer'>
                    <form onSubmit={handleAddSubmit}>
                        <div className='sameCustomerDetailsFormContainer'>
                            <div className='FormFieldContainer2'>
                                <label>Title:</label>
                                <input type="text" name="title" value={addFormData.title} onChange={handleAddChange} />
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Description:</label>
                                <input type="text" name="description" value={addFormData.description} onChange={handleAddChange} />
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Subject:</label>
                                <select name="subject" value={addFormData.subject} onChange={handleAddChange}>
                                    <option value="">Select Subject</option>
                                    {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                                </select>
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Chapter:</label>
                                <select name="chapter" value={addFormData.chapter} onChange={handleAddChange}>
                                    <option value="">Select Chapter</option>
                                    {filteredChapters.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Topic:</label>
                                <select name="topic" value={addFormData.topic} onChange={handleAddChange}>
                                    <option value="">Select Topic</option>
                                    {filteredTopics.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                                </select>
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>YouTube Video Link:</label>
                                <input type="text" name="vid_link" value={addFormData.vid_link} onChange={handleAddChange} />
                            </div>
                        </div>
                        <button type='submit' className='btn'>Add Lecture</button>
                    </form>
                </div>
            </div>

            <h3 className='bwFormHeadings mt-5'>Manage Lectures</h3><br />
            <table className='UserTable'>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Title</th>
                        <th>Subject</th>
                        <th>Chapter</th>
                        <th>Topic</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {currentLectures.map(lec => (
                        <tr key={lec._id}>
                            <td>{lec._id}</td>
                            <td>{lec.title}</td>
                            <td>{lec.subject?.name}</td>
                            <td>{lec.chapter?.name}</td>
                            <td>{lec.topic?.name}</td>
                            <td className='actions'>
                                <div onClick={() => window.open(lec.vid_link, '_blank')} className='actionBtn' title="View Video"><FaRegEye /></div>
                                <div onClick={() => {
                                    setIsUpdateModalOpen(true);
                                    setUpdateFormData({
                                        UpdatedTitle: lec.title,
                                        UpdatedDescription: lec.description,
                                        UpdatedSubject: lec.subject?._id,
                                        UpdatedChapter: lec.chapter?._id,
                                        UpdatedTopic: lec.topic?._id,
                                        UpdatedVidLink: lec.vid_link
                                    });
                                    setSelectedLecture(lec);
                                }} className='actionBtn' title="Edit Lecture"><FaRegEdit /></div>
                                <div onClick={() => handleDelete(lec._id)} className='actionTrashBtn' title="Delete Lecture"><FaRegTrashCan /></div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className='tfootcontainer'>
                <div className='tablePagination'>
                    <button className='btn' onClick={() => setCurrentPage(currentPage - 1)} disabled={currentPage === 1}>Previous</button>
                    <span>{currentPage}</span>
                    <button className='btn' onClick={() => setCurrentPage(currentPage + 1)} disabled={currentPage === totalPages}>Next</button>
                </div>
                <div className='entriesPagination'>
                    Showing {indexOfFirst + 1} to {Math.min(indexOfLast, lectures.length)} of {lectures.length} entries,&nbsp;
                    <select onChange={e => { setEntriesPerPage(Number(e.target.value)); setCurrentPage(1); }} value={entriesPerPage}>
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                    </select> Entries
                </div>
            </div>

            <Modal
                open={isUpdateModalOpen}
                onCancel={() => { setIsUpdateModalOpen(false); setSelectedLecture(null); }}
                footer={null}
                title="Update Lecture"
            >
                <form onSubmit={updateLecture}>
                    <div className='FormFieldContainer2'>
                        <label>Title:</label>
                        <input type="text" name="UpdatedTitle" value={updateFormData.UpdatedTitle} onChange={handleUpdateChange} />
                    </div>
                    <div className='FormFieldContainer2'>
                        <label>Description:</label>
                        <input type="text" name="UpdatedDescription" value={updateFormData.UpdatedDescription} onChange={handleUpdateChange} />
                    </div>
                    <div className='FormFieldContainer2'>
                        <label>Subject:</label>
                        <select name="UpdatedSubject" value={updateFormData.UpdatedSubject} onChange={handleUpdateChange}>
                            <option value="">Select Subject</option>
                            {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                        </select>
                    </div>
                    <div className='FormFieldContainer2'>
                        <label>Chapter:</label>
                        <select name="UpdatedChapter" value={updateFormData.UpdatedChapter} onChange={handleUpdateChange}>
                            <option value="">Select Chapter</option>
                            {filteredChapters.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div className='FormFieldContainer2'>
                        <label>Topic:</label>
                        <select name="UpdatedTopic" value={updateFormData.UpdatedTopic} onChange={handleUpdateChange}>
                            <option value="">Select Topic</option>
                            {filteredTopics.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                        </select>
                    </div>
                    <div className='FormFieldContainer2'>
                        <label>YouTube Video Link:</label>
                        <input type="text" name="UpdatedVidLink" value={updateFormData.UpdatedVidLink} onChange={handleUpdateChange} />
                    </div>
                    <button type='submit' className='btn'>Update Lecture</button>
                </form>
            </Modal>
        </Layout>
    );
};

export default Lectures;
