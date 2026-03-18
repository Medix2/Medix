// import React, { useState, useEffect, memo } from 'react';
// import Layout from '../../Components/Layout';
// import { FaRegEdit } from "react-icons/fa";
// import { FaRegTrashCan } from "react-icons/fa6";
// import { toast } from "react-hot-toast";
// import axios from 'axios';
// import { Modal } from "antd";
// const API_URL = process.env.REACT_APP_API_URL;

// const StudyMaterial = () => {
//     const [currentPage, setCurrentPage] = useState(1);
//     const [entriesPerPage, setEntriesPerPage] = useState(10);
//     const [open, setopen] = useState(false);
//     const [subjects, setSubjects] = useState([]);
//     const [allChapters, setAllChapters] = useState([]);
//     const [allTopics, setAllTopics] = useState([]);
//     const [filteredChapters, setFilteredChapters] = useState([]);
//     const [filteredTopics, setFilteredTopics] = useState([]);
//     const [materials, setMaterials] = useState([]);
//     const [selected, setSelected] = useState(null);
//     const [isUploading, setIsUploading] = useState(false); // State for upload status

//     const [formData, setFormData] = useState({
//         subject: "",
//         chapter: "",
//         topic: "",
//         title: "",
//         description: "",
//         file_url: ""
//     });

//     const [updateFormData, setUpdateFormData] = useState({
//         UpdatedSubject: "",
//         UpdatedChapter: "",
//         UpdatedTopic: "",
//         UpdatedTitle: "",
//         UpdatedDescription: ""
//     });

//     const getAllMaterials = async () => {
//         try {
//             const { data } = await axios.get(`${API_URL}/api/v1/material/get-study-material`);
//             if (data?.success) {
//                 setMaterials(data.materials);
//             }
//         } catch (error) {
//             console.error("Error fetching materials", error);
//         }
//     };

//     const updateMaterials = async (e) => {
//         e.preventDefault();
//         if (!selected) return toast.error("No Study Material selected");

//         try {
//             const { data } = await axios.put(
//                 `${API_URL}/api/v1/material/update-material/${selected._id}`,
//                 {
//                     title: updateFormData.UpdatedTitle,
//                     subject: updateFormData.UpdatedSubject,
//                     chapter: updateFormData.UpdatedChapter,
//                     topic: updateFormData.UpdatedTopic,
//                     description: updateFormData.UpdatedDescription,
//                 }
//             );
//             getAllMaterials();
//             if (data?.success) {
//                 toast.success(`${updateFormData.UpdatedTitle} is updated`);
//                 setSelected(null);
//                 setopen(false);
//                 setFormData({
//                     subject: "",
//                     chapter: "",
//                     topic: "",
//                     title: "",
//                     description: "",
//                     file_url: ""
//                 });
//                 resetUpdateFormData();
//                 await getAllMaterials();
//             } else {
//                 toast.error(data.message);
//             }
//         } catch (error) {
//             toast.error("Something went wrong while updating the study material");
//         }
//     };

//     const handleDelete = async (id) => {
//         try {
//             const { data } = await axios.delete(`${API_URL}/api/v1/material/delete-material/${id}`);
//             if (data.success) {
//                 toast.success("Study Material is deleted");
//                 await getAllMaterials();
//             } else {
//                 toast.error(data.message);
//             }
//         } catch (error) {
//             toast.error("Something went wrong");
//         }
//     };

//     useEffect(() => {
//         const fetchData = async () => {
//             try {
//                 const subjectRes = await axios.get(`${API_URL}/api/v1/subject/get-subject`);
//                 const chapterRes = await axios.get(`${API_URL}/api/v1/chapter/get-chapters`);
//                 const topicRes = await axios.get(`${API_URL}/api/v1/topic/get-topics`);
//                 setSubjects(subjectRes.data.subject);
//                 setAllChapters(chapterRes.data.chapters);
//                 setAllTopics(topicRes.data.topics);
//                 getAllMaterials();
//             } catch (error) {
//                 console.error("Error fetching data", error);
//             }
//         };
//         fetchData();
//     }, []);

//     useEffect(() => {
//         if (formData.subject) {
//             const filtered = allChapters.filter(chapters => chapters.subject._id === formData.subject);
//             setFilteredChapters(filtered);
//             setFilteredTopics([]);
//         } else {
//             setFilteredChapters([]);
//             setFilteredTopics([]);
//         }
//         setFormData(prev => ({ ...prev, chapter: "", topic: "" }));
//     }, [formData.subject, allChapters]);

//     useEffect(() => {
//         if (formData.chapter) {
//             const filtered = allTopics.filter(topics => topics.chapter._id === formData.chapter);
//             setFilteredTopics(filtered);
//         } else {
//             setFilteredTopics([]);
//         }
//         setFormData(prev => ({ ...prev, topic: "" }));
//     }, [formData.chapter, allTopics]);

//     const handleChange = (e) => {
//         setFormData({ ...formData, [e.target.name]: e.target.value });
//     };

//     const handleFileChange = (e) => {
//         setFormData({ ...formData, file_url: e.target.files[0] });
//     };

//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         const { title, description, subject, chapter, topic, file_url } = formData;
//         if (!title || !description || !subject || !chapter || !topic || !file_url) {
//             toast.error("All fields are required!");
//             return;
//         }

//         setIsUploading(true); // Set uploading state to true
//         const formDataToSend = new FormData();
//         formDataToSend.append("title", title);
//         formDataToSend.append("description", description);
//         formDataToSend.append("subject", subject);
//         formDataToSend.append("chapter", chapter);
//         formDataToSend.append("topic", topic);
//         formDataToSend.append("file", file_url);

//         try {
//             const response = await axios.post(`${API_URL}/api/v1/material/create-material`, formDataToSend, {
//                 headers: {
//                     "Content-Type": "multipart/form-data"
//                 }
//             });
//             toast.success("Study Material added successfully!");
//             setFormData({
//                 subject: "",
//                 chapter: "",
//                 topic: "",
//                 title: "",
//                 description: "",
//                 file_url: ""
//             });
//             getAllMaterials();
//         } catch (error) {
//             console.error("Error adding study material:", error);
//             toast.error("Failed to add study material!");
//         } finally {
//             setIsUploading(false); // Set uploading state back to false
//         }
//     };

//     const indexOfLastUser = currentPage * entriesPerPage;
//     const indexOfFirstUser = indexOfLastUser - entriesPerPage;
//     const currentUsers = materials.slice(indexOfFirstUser, indexOfLastUser);
//     const totalPages = Math.ceil(materials.length / entriesPerPage);

//     const handlePageChange = (pageNumber) => {
//         setCurrentPage(pageNumber);
//     };

//     const handleEntriesChange = (e) => {
//         setEntriesPerPage(Number(e.target.value));
//         setCurrentPage(1);
//     };

//     const handleUpdateChange = (e) => {
//         setUpdateFormData({ ...updateFormData, [e.target.name]: e.target.value });
//     };

//     const resetUpdateFormData = () => {
//         setUpdateFormData({
//             UpdatedSubject: "",
//             UpdatedChapter: "",
//             UpdatedTopic: "",
//             UpdatedTitle: "",
//             UpdatedDescription: ""
//         });
//     };

//     return (
//         <Layout title={"Study Material"}>
//             <div className='contentArea'>
//                 <h3 className='bwFormHeadings'>Add Study Material</h3><br></br>
//                 <div className='CustomerDetailsFormContainer'>
//                     <form onSubmit={handleSubmit}>
//                         <div className='sameCustomerDetailsFormContainer'>
//                             <div className='FormFieldContainer2'>
//                                 <label>Title: </label>
//                                 <input type="text" name="title" value={formData.title} onChange={handleChange} />
//                             </div>
//                             <div className='FormFieldContainer2'>
//                                 <label>Description: </label>
//                                 <input type="text" name="description" value={formData.description} onChange={handleChange} />
//                             </div>
//                             <div className='FormFieldContainer2'>
//                                 <label>Subject: </label>
//                                 <select name="subject" value={formData.subject} onChange={handleChange}>
//                                     <option value="">Select Subject</option>
//                                     {subjects.map((subject) => (
//                                         <option key={subject._id} value={subject._id}>
//                                             {subject.name}
//                                         </option>
//                                     ))}
//                                 </select>
//                             </div>
//                             <div className='FormFieldContainer2'>
//                                 <label>Chapters: </label>
//                                 <select
//                                     name="chapter"
//                                     value={formData.chapter}
//                                     onChange={handleChange}
//                                     disabled={!formData.subject}
//                                 >
//                                     <option value="">Select Chapter</option>
//                                     {filteredChapters.map((chapter) => (
//                                         <option key={chapter._id} value={chapter._id}>
//                                             {chapter.name}
//                                         </option>
//                                     ))}
//                                 </select>
//                             </div>
//                             <div className='FormFieldContainer2'>
//                                 <label>Topics: </label>
//                                 <select
//                                     name="topic"
//                                     value={formData.topic}
//                                     onChange={handleChange}
//                                     disabled={!formData.chapter}
//                                 >
//                                     <option value="">Select Topic</option>
//                                     {filteredTopics.map((topic) => (
//                                         <option key={topic._id} value={topic._id}>
//                                             {topic.name}
//                                         </option>
//                                     ))}
//                                 </select>
//                             </div>
//                             <div className='FormFieldContainer2'>
//                                 <label>File </label>
//                                 <input type='file' name="file" onChange={handleFileChange} />
//                             </div>
//                         </div>
//                         <button type='submit' className='btn' disabled={isUploading}>
//                             {isUploading ? "Uploading..." : "Add Material"}
//                         </button>
//                     </form>
//                 </div>
//             </div>
//             <h3 className='bwFormHeadings mt-5'>Manage Material</h3><br></br>
//             <table className='UserTable'>
//                 <thead>
//                     <tr>
//                         <th>ID</th>
//                         <th>Title</th>
//                         <th>Subject</th>
//                         <th>Chapter</th>
//                         <th>Topic</th>
//                         <th>Actions</th>
//                     </tr>
//                 </thead>
//                 <tbody>
//                     {currentUsers.map((m) => (
//                         <tr key={m._id}>
//                             <td>{m._id}</td>
//                             <td>{m.title}</td>
//                             <td>{m.subject?.name}</td>
//                             <td>{m.chapter?.name}</td>
//                             <td>{m.topic?.name}</td>
//                             <td className="actions">
//                                 <div onClick={() => {
//                                     setopen(true);
//                                     setUpdateFormData({
//                                         UpdatedSubject: m.subject?._id,
//                                         UpdatedChapter: m.chapter?._id,
//                                         UpdatedTopic: m.topic?._id,
//                                         UpdatedTitle: m.title,
//                                         UpdatedDescription: m.description
//                                     });
//                                     setSelected(m);
//                                 }} className='actionBtn'>
//                                     <FaRegEdit />
//                                 </div>
//                                 <div onClick={() => handleDelete(m._id)} className='actionTrashBtn'>
//                                     <FaRegTrashCan />
//                                 </div>
//                             </td>
//                         </tr>
//                     ))}
//                 </tbody>
//             </table>
//             <div className='tfootcontainer'>
//                 <div className='tablePagination'>
//                     <button
//                         className='btn'
//                         onClick={() => handlePageChange(currentPage - 1)}
//                         disabled={currentPage === 1}
//                     >
//                         Previous
//                     </button>
//                     <span> {currentPage} </span>
//                     <button
//                         className='btn'
//                         onClick={() => handlePageChange(currentPage + 1)}
//                         disabled={currentPage === totalPages}
//                     >
//                         Next
//                     </button>
//                 </div>
//                 <div className='entriesPagination'>
//                     Showing {indexOfFirstUser + 1} to {Math.min(indexOfLastUser, materials.length)} of {materials.length} entries, displaying &nbsp;
//                     <select onChange={handleEntriesChange} value={entriesPerPage}>
//                         <option value={10}>10</option>
//                         <option value={25}>25</option>
//                         <option value={50}>50</option>
//                         <option value={100}>100</option>
//                     </select>
//                     Entries
//                 </div>
//             </div>
//             <Modal
//                 onCancel={() => { setopen(false); resetUpdateFormData(); }}
//                 footer={null}
//                 open={open}
//             >
//                 <div className='mb-3 mt-2'>
//                     <h4 className="mb-4 text-center">Update Material</h4>
//                     <form onSubmit={updateMaterials}>
//                         <div className='sameCustomerDetailsFormContainer'>
//                             <div className='FormFieldContainer2'>
//                                 <label>Title: </label>
//                                 <input type="text" name="UpdatedTitle" value={updateFormData.UpdatedTitle} onChange={handleUpdateChange} />
//                             </div>
//                             <div className='FormFieldContainer2'>
//                                 <label>Description: </label>
//                                 <input type="text" name="UpdatedDescription" value={updateFormData.UpdatedDescription} onChange={handleUpdateChange} />
//                             </div>
//                             <div className='FormFieldContainer2'>
//                                 <label>Subject: </label>
//                                 <select name="UpdatedSubject" value={updateFormData.UpdatedSubject} onChange={handleUpdateChange}>
//                                     <option value="">Select Subject</option>
//                                     {subjects.map((subject) => (
//                                         <option key={subject._id} value={subject._id}>
//                                             {subject.name}
//                                         </option>
//                                     ))}
//                                 </select>
//                             </div>
//                             <div className='FormFieldContainer2'>
//                                 <label>Chapters: </label>
//                                 <select
//                                     name="UpdatedChapter"
//                                     value={updateFormData.UpdatedChapter}
//                                     onChange={handleUpdateChange}
//                                     disabled={!updateFormData.UpdatedSubject}
//                                 >
//                                     <option value="">Select Chapter</option>
//                                     {filteredChapters.map((chapter) => (
//                                         <option key={chapter._id} value={chapter._id}>
//                                             {chapter.name}
//                                         </option>
//                                     ))}
//                                 </select>
//                             </div>
//                             <div className='FormFieldContainer2'>
//                                 <label>Topics: </label>
//                                 <select
//                                     name="UpdatedTopic"
//                                     value={updateFormData.UpdatedTopic}
//                                     onChange={handleUpdateChange}
//                                     disabled={!updateFormData.UpdatedChapter}
//                                 >
//                                     <option value="">Select Topic</option>
//                                     {filteredTopics.map((topic) => (
//                                         <option key={topic._id} value={topic._id}>
//                                             {topic.name}
//                                         </option>
//                                     ))}
//                                 </select>
//                             </div>
//                         </div>
//                         <button type='submit' className='btn'>Update Material</button>
//                     </form>
//                 </div>
//             </Modal>
//         </Layout>
//     );
// };

// export default StudyMaterial;



import React, { useState, useEffect, memo } from 'react';
import Layout from '../../Components/Layout';
import '../../Styles/PageStyles/CreateCategory.css';
import { FaRegEdit } from "react-icons/fa";
import { FaRegTrashCan } from "react-icons/fa6";
import { FaRegEye } from "react-icons/fa";
import { toast } from "react-hot-toast";
import axios from 'axios';
import { Modal } from "antd"; // Assuming Ant Design Modal is used

const API_URL = process.env.REACT_APP_API_URL ; 

const StudyMaterial = () => {
    // Pagination states
    const [currentPage, setCurrentPage] = useState(1);
    const [entriesPerPage, setEntriesPerPage] = useState(10);
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false); 
    const [isPdfViewModalOpen, setIsPdfViewModalOpen] = useState(false); 
    const [currentPdfUrl, setCurrentPdfUrl] = useState(''); 
    const [subjects, setSubjects] = useState([]);
    const [allChapters, setAllChapters] = useState([]);
    const [allTopics, setAllTopics] = useState([]);
    const [filteredChapters, setFilteredChapters] = useState([]);
    const [filteredTopics, setFilteredTopics] = useState([]);
    const [materials, setMaterials] = useState([]);
    const [selectedMaterial, setSelectedMaterial] = useState(null); 

    // Form data for adding new study material
    const [addFormData, setAddFormData] = useState({
        subject: "",
        chapter: "",
        topic: "",
        title: "",
        description: "",
        file: null, 
        pdf_link: "" 
    });

    // Form data for updating existing study material
    const [updateFormData, setUpdateFormData] = useState({
        UpdatedSubject: "",
        UpdatedChapter: "",
        UpdatedTopic: "",
        UpdatedTitle: "",
        UpdatedDescription: "",
        UpdatedFile: null, 
        UpdatedPdfLink: "" 
    });

    const [isUploading, setIsUploading] = useState(false); // State for upload/submission status

    // --- Data Fetching ---
    const getAllMaterials = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/material/get-study-material`);
            if (data?.success) {
                setMaterials(data.materials);
            }
        } catch (error) {
            console.error("Error fetching materials", error);
            toast.error("Failed to fetch study materials.");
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
            console.error("Error fetching dependent data (subjects, chapters, topics)", error);
            toast.error("Failed to load dependency data.");
        }
    };

    useEffect(() => {
        fetchAllDependencies();
        getAllMaterials();
    }, []);

    useEffect(() => {
        if (addFormData.subject) {
            const filtered = allChapters.filter(chapters => chapters.subject?._id === addFormData.subject);
            setFilteredChapters(filtered);
            setFilteredTopics([]); 
        } else {
            setFilteredChapters([]);
            setFilteredTopics([]);
        }
        setAddFormData(prev => ({ ...prev, chapter: "", topic: "" }));
    }, [addFormData.subject, allChapters]);

    useEffect(() => {
        if (addFormData.chapter) {
            const filtered = allTopics.filter(topics => topics.chapter?._id === addFormData.chapter);
            setFilteredTopics(filtered);
        } else {
            setFilteredTopics([]);
        }
        setAddFormData(prev => ({ ...prev, topic: "" }));
    }, [addFormData.chapter, allTopics]);

    useEffect(() => {
        if (updateFormData.UpdatedSubject) {
            const filtered = allChapters.filter(chapters => chapters.subject?._id === updateFormData.UpdatedSubject);
            setFilteredChapters(filtered);
           
        } else {
            setFilteredChapters([]);
        }
    }, [updateFormData.UpdatedSubject, allChapters]);

    useEffect(() => {
        if (updateFormData.UpdatedChapter) {
            const filtered = allTopics.filter(topics => topics.chapter?._id === updateFormData.UpdatedChapter);
            setFilteredTopics(filtered);
        } else {
            setFilteredTopics([]);
        }
    }, [updateFormData.UpdatedChapter, allTopics]);


    // --- Handlers for Add Form ---
    const handleAddChange = (e) => {
        const { name, value } = e.target;
        setAddFormData({ ...addFormData, [name]: value });
    };

    const handleAddFileChange = (e) => {
        // Clear pdf_link if a file is selected
        setAddFormData({ ...addFormData, file: e.target.files[0], pdf_link: "" });
    };

    const handleAddPdfLinkChange = (e) => {
        // Clear file if pdf_link is entered
        setAddFormData({ ...addFormData, pdf_link: e.target.value, file: null });
    };

    const handleAddSubmit = async (e) => {
        e.preventDefault();
        const { title, description, subject, chapter, topic, file, pdf_link } = addFormData;

        if (!title || !description || !subject || !chapter || !topic) {
            toast.error("All fields except file/PDF link are required!");
            return;
        }

        // Ensure at least one of file or pdf_link is provided
        if (!file && !pdf_link) {
            toast.error("Either a PDF file or a Google Drive PDF link is required!");
            return;
        }

        setIsUploading(true); // Set uploading state to true

        const formDataToSend = new FormData();
        formDataToSend.append("title", title);
        formDataToSend.append("description", description);
        formDataToSend.append("subject", subject);
        formDataToSend.append("chapter", chapter);
        formDataToSend.append("topic", topic);

        if (file) {
            formDataToSend.append("file", file);
        } else if (pdf_link) {
            formDataToSend.append("pdf_link", pdf_link);
        }

        try {
            const response = await axios.post(`${API_URL}/api/v1/material/create-material`, formDataToSend, {
                headers: {
                    "Content-Type": "multipart/form-data" // Necessary for FormData
                }
            });
            toast.success("Study Material added successfully!");
            setAddFormData({
                subject: "",
                chapter: "",
                topic: "",
                title: "",
                description: "",
                file: null,
                pdf_link: ""
            });
            getAllMaterials(); // Refresh materials list
        } catch (error) {
            console.error("Error adding study material:", error);
            // Display specific error message from backend if available
            if (error.response && error.response.data && error.response.data.message) {
                toast.error(error.response.data.message);
            } else {
                toast.error("Failed to add study material!");
            }
        } finally {
            setIsUploading(false); // Set uploading state back to false
        }
    };

    // --- Handlers for Update Form ---
    const handleUpdateChange = (e) => {
        setUpdateFormData({ ...updateFormData, [e.target.name]: e.target.value });
    };

    const handleUpdateFileChange = (e) => {
        // If a new file is selected for update, clear the pdf link input
        setUpdateFormData({ ...updateFormData, UpdatedFile: e.target.files[0], UpdatedPdfLink: "" });
    };

    const handleUpdatePdfLinkChange = (e) => {
        // If a new PDF link is entered for update, clear the file input
        setUpdateFormData({ ...updateFormData, UpdatedPdfLink: e.target.value, UpdatedFile: null });
    };

    const resetUpdateFormData = () => {
        setUpdateFormData({
            UpdatedSubject: "",
            UpdatedChapter: "",
            UpdatedTopic: "",
            UpdatedTitle: "",
            UpdatedDescription: "",
            UpdatedFile: null,
            UpdatedPdfLink: ""
        });
    };

    const updateMaterials = async (e) => {
        e.preventDefault();
        if (!selectedMaterial) {
            toast.error("No Study Material selected for update.");
            return;
        }

        const { UpdatedTitle, UpdatedDescription, UpdatedSubject, UpdatedChapter, UpdatedTopic, UpdatedFile, UpdatedPdfLink } = updateFormData;

        // Basic validation for required fields (excluding file/link as they are conditional)
        if (!UpdatedTitle || !UpdatedDescription || !UpdatedSubject || !UpdatedChapter || !UpdatedTopic) {
            toast.error("All fields except file/PDF link are required for update!");
            return;
        }

        // Logic for update: if a file is selected OR a pdf_link is provided OR existing ones are to be kept.
        // If both UpdatedFile and UpdatedPdfLink are null/empty, assume existing link should be maintained unless explicitly cleared.
        // Backend validation will ensure at least one is present.
        const formDataToSend = new FormData();
        formDataToSend.append("title", UpdatedTitle);
        formDataToSend.append("description", UpdatedDescription);
        formDataToSend.append("subject", UpdatedSubject);
        formDataToSend.append("chapter", UpdatedChapter);
        formDataToSend.append("topic", UpdatedTopic);

        // Conditional append for file or pdf_link
        if (UpdatedFile) {
            formDataToSend.append("file", UpdatedFile);
            // Explicitly tell backend to clear pdf_link if a file is uploaded
            formDataToSend.append("pdf_link", "");
        } else if (UpdatedPdfLink !== undefined) { // Check if it was explicitly set/cleared in input
            formDataToSend.append("pdf_link", UpdatedPdfLink);
            // Explicitly tell backend to clear file_url if a pdf_link is used
            formDataToSend.append("file_url", "");
        } else {
             // If neither file nor pdf_link was changed in the form,
             // ensure existing values are sent to avoid accidental clearing by backend (if it expects explicit empty strings).
             // This might be redundant if backend keeps existing values when fields are not sent.
             // Given the previous backend code, it's safer to not send if no change.
             // The backend's default update behavior will likely retain if not sent.
             // However, if the user explicitly clears the text field for pdf_link, we should send an empty string.
             // The original file_url is not accessible from the client, so only send new file or pdf_link.
        }


        try {
            const { data } = await axios.put(
                `${API_URL}/api/v1/material/update-material/${selectedMaterial._id}`,
                formDataToSend, // Always send FormData for consistency with file handling
                {
                    headers: {
                        "Content-Type": "multipart/form-data" // Necessary for FormData
                    }
                }
            );

            if (data?.success) {
                toast.success(`${updateFormData.UpdatedTitle} is updated`);
                setSelectedMaterial(null);
                setIsUpdateModalOpen(false); // Close modal
                resetUpdateFormData();
                await getAllMaterials(); // Refresh materials list
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            console.error("Error updating study material:", error);
            if (error.response && error.response.data && error.response.data.message) {
                toast.error(error.response.data.message);
            } else {
                toast.error("Something went wrong while updating the study material");
            }
        }
    };

    const handleDelete = async (id) => {
        try {
            const { data } = await axios.delete(`${API_URL}/api/v1/material/delete-material/${id}`);
            if (data.success) {
                toast.success("Study Material is deleted");
                await getAllMaterials();
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            console.error("Error deleting study material:", error);
            toast.error("Something went wrong while deleting the study material");
        }
    };

    // --- Pagination Logic ---
    const indexOfLastUser = currentPage * entriesPerPage;
    const indexOfFirstUser = indexOfLastUser - entriesPerPage;
    const currentUsers = materials.slice(indexOfFirstUser, indexOfLastUser);
    const totalPages = Math.ceil(materials.length / entriesPerPage);

    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
    };

    const handleEntriesChange = (e) => {
        setEntriesPerPage(Number(e.target.value));
        setCurrentPage(1);
    };

    // --- PDF Viewer Modal Handlers ---
    const openPdfViewer = (material) => {
        let url = '';
        if (material.file_url) {
            url = material.file_url;
        } else if (material.pdf_link) {
            url = material.pdf_link.replace('/view?usp=sharing', '/preview').replace('/edit?usp=sharing', '/preview');
        }

        if (url) {
            setCurrentPdfUrl(url);
            setIsPdfViewModalOpen(true);
        } else {
            toast.error("No valid PDF URL found for this material.");
        }
    };

    return (
        <Layout title={"Study Material"}>
            <div className='contentArea'>
                <h3 className='bwFormHeadings'>Add Study Material</h3><br></br>
                <div className='CustomerDetailsFormContainer'>
                    <form onSubmit={handleAddSubmit}>
                        <div className='sameCustomerDetailsFormContainer'>
                            <div className='FormFieldContainer2'>
                                <label>Title: </label>
                                <input type="text" name="title" value={addFormData.title} onChange={handleAddChange} />
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Description: </label>
                                <input type="text" name="description" value={addFormData.description} onChange={handleAddChange} />
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Subject: </label>
                                <select name="subject" value={addFormData.subject} onChange={handleAddChange}>
                                    <option value="">Select Subject</option>
                                    {subjects.map((subject) => (
                                        <option key={subject._id} value={subject._id}>
                                            {subject.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Chapters: </label>
                                <select
                                    name="chapter"
                                    value={addFormData.chapter}
                                    onChange={handleAddChange}
                                    disabled={!addFormData.subject}
                                >
                                    <option value="">Select Chapter</option>
                                    {filteredChapters.map((chapter) => (
                                        <option key={chapter._id} value={chapter._id}>
                                            {chapter.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Topics: </label>
                                <select
                                    name="topic"
                                    value={addFormData.topic}
                                    onChange={handleAddChange}
                                    disabled={!addFormData.chapter}
                                >
                                    <option value="">Select Topic</option>
                                    {filteredTopics.map((topic) => (
                                        <option key={topic._id} value={topic._id}>
                                            {topic.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Upload PDF File:</label>
                                <input
                                    type='file'
                                    name="file"
                                    accept=".pdf" // Restrict to PDF files
                                    onChange={handleAddFileChange}
                                    // Disable if PDF link is already provided
                                    disabled={!!addFormData.pdf_link}
                                />
                                {addFormData.file && <p>Selected: {addFormData.file.name}</p>}
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>OR Google Drive PDF Link:</label>
                                <input
                                    type='text'
                                    name="pdf_link"
                                    placeholder="e.g., https://drive.google.com/file/d/FILE_ID/view?usp=sharing"
                                    value={addFormData.pdf_link}
                                    onChange={handleAddPdfLinkChange}
                                    // Disable if a file is already selected
                                    disabled={!!addFormData.file}
                                />
                            </div>
                        </div>
                        <button type='submit' className='btn' disabled={isUploading}>
                            {isUploading ? "Adding Material..." : "Add Material"}
                        </button>
                    </form>
                </div>
            </div>

            <h3 className='bwFormHeadings mt-5'>Manage Material</h3><br></br>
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
                    {currentUsers.map((m) => (
                        <tr key={m._id}>
                            <td>{m._id}</td>
                            <td>{m.title}</td>
                            <td>{m.subject?.name}</td>
                            <td>{m.chapter?.name}</td>
                            <td>{m.topic?.name}</td>
                            <td className="actions">
                                <div
                                    onClick={() => openPdfViewer(m)}
                                    className='actionBtn'
                                    title="View PDF"
                                >
                                   <FaRegEye />
                                </div>
                                <div
                                    onClick={() => {
                                        setIsUpdateModalOpen(true);
                                        // Populate update form with current material data
                                        setUpdateFormData({
                                            UpdatedSubject: m.subject?._id,
                                            UpdatedChapter: m.chapter?._id,
                                            UpdatedTopic: m.topic?._id,
                                            UpdatedTitle: m.title,
                                            UpdatedDescription: m.description,
                                            UpdatedFile: null, // No file selected by default on edit
                                            UpdatedPdfLink: m.pdf_link || "" // Populate with existing pdf_link if any
                                        });
                                        setSelectedMaterial(m);
                                    }}
                                    className='actionBtn'
                                    title="Edit Material"
                                >
                                    <FaRegEdit />
                                </div>
                                <div onClick={() => handleDelete(m._id)} className='actionTrashBtn' title="Delete Material">
                                    <FaRegTrashCan />
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* Pagination Controls */}
            <div className='tfootcontainer'>
                <div className='tablePagination'>
                    <button
                        className='btn'
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                    >
                        Previous
                    </button>
                    <span> {currentPage} </span>
                    <button
                        className='btn'
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                    >
                        Next
                    </button>
                </div>
                <div className='entriesPagination'>
                    Showing {indexOfFirstUser + 1} to {Math.min(indexOfLastUser, materials.length)} of {materials.length} entries, displaying &nbsp;
                    <select onChange={handleEntriesChange} value={entriesPerPage}>
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                    </select>
                    Entries
                </div>
            </div>

            {/* Update Material Modal */}
            <Modal
                onCancel={() => { setIsUpdateModalOpen(false); resetUpdateFormData(); }}
                footer={null}
                open={isUpdateModalOpen}
                title="Update Material" // Added title to modal
            >
                <div className='mb-3 mt-2'>
                    <h4 className="mb-4 text-center">Update Material</h4>
                    <form onSubmit={updateMaterials}>
                        <div className='sameCustomerDetailsFormContainer'>
                            <div className='FormFieldContainer2'>
                                <label>Title: </label>
                                <input type="text" name="UpdatedTitle" value={updateFormData.UpdatedTitle} onChange={handleUpdateChange} />
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Description: </label>
                                <input type="text" name="UpdatedDescription" value={updateFormData.UpdatedDescription} onChange={handleUpdateChange} />
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Subject: </label>
                                <select name="UpdatedSubject" value={updateFormData.UpdatedSubject} onChange={handleUpdateChange}>
                                    <option value="">Select Subject</option>
                                    {subjects.map((subject) => (
                                        <option key={subject._id} value={subject._id}>
                                            {subject.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Chapters: </label>
                                <select
                                    name="UpdatedChapter"
                                    value={updateFormData.UpdatedChapter}
                                    onChange={handleUpdateChange}
                                    disabled={!updateFormData.UpdatedSubject}
                                >
                                    <option value="">Select Chapter</option>
                                    {filteredChapters.map((chapter) => (
                                        <option key={chapter._id} value={chapter._id}>
                                            {chapter.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Topics: </label>
                                <select
                                    name="UpdatedTopic"
                                    value={updateFormData.UpdatedTopic}
                                    onChange={handleUpdateChange}
                                    disabled={!updateFormData.UpdatedChapter}
                                >
                                    <option value="">Select Topic</option>
                                    {filteredTopics.map((topic) => (
                                        <option key={topic._id} value={topic._id}>
                                            {topic.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>Upload New PDF File:</label>
                                <input
                                    type='file'
                                    name="UpdatedFile"
                                    accept=".pdf"
                                    onChange={handleUpdateFileChange}
                                    disabled={!!updateFormData.UpdatedPdfLink} // Disable if PDF link is entered
                                />
                                {updateFormData.UpdatedFile && <p>Selected: {updateFormData.UpdatedFile.name}</p>}
                                {selectedMaterial?.file_url && !updateFormData.UpdatedFile && !updateFormData.UpdatedPdfLink &&
                                    <p>Current File: <a href={selectedMaterial.file_url} target="_blank" rel="noopener noreferrer">View Current File</a></p>
                                }
                            </div>
                            <div className='FormFieldContainer2'>
                                <label>OR Google Drive PDF Link:</label>
                                <input
                                    type='text'
                                    name="UpdatedPdfLink"
                                    placeholder="e.g., https://drive.google.com/file/d/FILE_ID/view?usp=sharing"
                                    value={updateFormData.UpdatedPdfLink}
                                    onChange={handleUpdatePdfLinkChange}
                                    disabled={!!updateFormData.UpdatedFile} // Disable if a file is selected
                                />
                                {selectedMaterial?.pdf_link && !updateFormData.UpdatedFile && !updateFormData.UpdatedPdfLink &&
                                    <p>Current Link: <a href={selectedMaterial.pdf_link} target="_blank" rel="noopener noreferrer">View Current Link</a></p>
                                }
                            </div>
                        </div>
                        <button type='submit' className='btn' disabled={isUploading}>
                            {isUploading ? "Updating Material..." : "Update Material"}
                        </button>
                    </form>
                </div>
            </Modal>

            {/* PDF Viewer Modal */}
            <Modal
                title="PDF Viewer"
                open={isPdfViewModalOpen}
                onCancel={() => { setIsPdfViewModalOpen(false); setCurrentPdfUrl(''); }}
                footer={null}
                width="80%" // Adjust modal width as needed
                bodyStyle={{ height: '70vh' }} // Adjust modal body height
            >
                {currentPdfUrl ? (
                    <iframe
                        src={currentPdfUrl}
                        width="100%"
                        height="100%"
                        style={{ border: 'none' }}
                        title="PDF Viewer"
                        sandbox="allow-scripts allow-same-origin allow-popups allow-forms" // Restrict iframe capabilities
                    >
                        This browser does not support PDFs. Please download the PDF to view it.
                        <a href={currentPdfUrl} target="_blank" rel="noopener noreferrer">Download PDF</a>
                    </iframe>
                ) : (
                    <p>No PDF available to display.</p>
                )}
            </Modal>
        </Layout>
    );
};

export default StudyMaterial;
