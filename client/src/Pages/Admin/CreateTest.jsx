// import React, { useState, useEffect } from 'react';
// import '../../Styles/PageStyles/CreateCategory.css';
// import Layout from '../../Components/Layout';
// import { FaRegEdit } from 'react-icons/fa';
// import { FaRegTrashCan } from 'react-icons/fa6';
// import Modal from 'antd/es/modal/Modal';
// import axios from 'axios';
// import { toast } from 'react-hot-toast';
// const API_URL = process.env.REACT_APP_API_URL;

// const CreateTest = () => {
//     const [name, setName] = useState('');
//     const [description, setDescription] = useState('');
//     const [subject, setSubject] = useState([]);
//     const [chapter, setChapter] = useState([]);
//     const [topic, setTopic] = useState([]);
//     const [testDuration, setTestDuration] = useState('');
//     const [testSession, setTestSession] = useState('');
//     const [showAnswers, setShowAnswers] = useState(false); 
//     const [subjects, setSubjects] = useState([]);
//     const [chapters, setChapters] = useState([]);
//     const [topics, setTopics] = useState([]);
//     const [mcqs, setMcqs] = useState([]);
//     const [testSessions, setTestSessions] = useState([]);
//     const [tests, setTests] = useState([]);
//     const [open, setOpen] = useState(false);
//     const [filteredChapters, setFilteredChapters] = useState([]);
//     const [filteredTopics, setFilteredTopics] = useState([]);
//     const [selectedTest, setSelectedTest] = useState(null);
//     const [selectedMcqs, setSelectedMcqs] = useState([]);
//     const [filteredMcqsForCreate, setFilteredMcqsForCreate] = useState([]);

//     const [updateName, setUpdateName] = useState('');
//     const [updateDescription, setUpdateDescription] = useState('');
//     const [updateSubject, setUpdateSubject] = useState([]);
//     const [updateChapter, setUpdateChapter] = useState([]);
//     const [updateTopic, setUpdateTopic] = useState([]);
//     const [updateTestDuration, setUpdateTestDuration] = useState('');
//     const [updateTestSession, setUpdateTestSession] = useState('');
//     const [updateShowAnswers, setUpdateShowAnswers] = useState(false); // New state for updateShowAnswers
//     const [updateSelectedMcqs, setUpdateSelectedMcqs] = useState([]);
//     const [filteredMcqsForUpdate, setFilteredMcqsForUpdate] = useState([]);
//     const [updateFilteredChapters, setUpdateFilteredChapters] = useState([]);
//     const [updateFilteredTopics, setUpdateFilteredTopics] = useState([]);

//     const [currentPage, setCurrentPage] = useState(1);
//     const [entriesPerPage, setEntriesPerPage] = useState(10);

//     const indexOfLastUser = currentPage * entriesPerPage;
//     const indexOfFirstUser = indexOfLastUser - entriesPerPage;
//     const currentUsers = tests.slice(indexOfFirstUser, indexOfLastUser);

//     const totalPages = Math.ceil(tests.length / entriesPerPage);

//     const handlePageChange = (pageNumber) => {
//         setCurrentPage(pageNumber);
//     };

//     const handleEntriesChange = (e) => {
//         setEntriesPerPage(Number(e.target.value));
//         setCurrentPage(1);
//     };

//     useEffect(() => {
//         const fetchSubjects = async () => {
//             try {
//                 const { data } = await axios.get(`${API_URL}/api/v1/subject/get-subject`);
//                 if (data.success) {
//                     setSubjects(data.subject);
//                 }
//             } catch (error) {
//                 console.error('Error fetching subjects:', error);
//             }
//         };

//         const fetchChapters = async () => {
//             try {
//                 const { data } = await axios.get(`${API_URL}/api/v1/chapter/get-chapters`);
//                 if (data.success) {
//                     setChapters(data.chapters);
//                 }
//             } catch (error) {
//                 console.error('Error fetching chapters:', error);
//             }
//         };

//         const fetchTopics = async () => {
//             try {
//                 const { data } = await axios.get(`${API_URL}/api/v1/topic/get-topics`);
//                 if (data.success) {
//                     setTopics(data.topics);
//                 }
//             } catch (error) {
//                 console.error('Error fetching topics:', error);
//             }
//         };

//         const fetchTestSessions = async () => {
//             try {
//                 const { data } = await axios.get(`${API_URL}/api/v1/test-session/get-testSession`);
//                 if (data?.success) {
//                     setTestSessions(data.testSession);
//                 }
//             } catch (error) {
//                 console.error('Error fetching test sessions:', error);
//             }
//         };

//         const fetchMcqs = async () => {
//             try {
//                 const { data } = await axios.get(`${API_URL}/api/v1/mcqs/get-mcqs`);
//                 if (Array.isArray(data)) {
//                     setMcqs(data);
//                 }
//             } catch (error) {
//                 console.error('Error fetching MCQs:', error);
//             }
//         };

//         fetchSubjects();
//         fetchChapters();
//         fetchTopics();
//         fetchTestSessions();
//         fetchMcqs();
//         getAllTests();
//     }, []);

//     useEffect(() => {
//         if (subject && subject.length > 0) {
//             const filtered = chapters.filter((chapter) => subject.includes(chapter.subject._id));
//             setFilteredChapters(filtered);
//             setFilteredTopics([]);
//             setChapter([]);
//             setTopic([]);
//         } else {
//             setFilteredChapters([]);
//             setFilteredTopics([]);
//             setChapter([]);
//             setTopic([]);
//         }
//     }, [subject, chapters]);

//     useEffect(() => {
//         if (chapter && chapter.length > 0) {
//             const filtered = topics.filter((topic) => chapter.includes(topic.chapter._id));
//             setFilteredTopics(filtered);
//             setTopic([]);
//         } else {
//             setFilteredTopics([]);
//             setTopic([]);
//         }
//     }, [chapter, topics]);

//     useEffect(() => {
//         const filtered = mcqs.filter(mcq => topic.includes(mcq.topic?._id));
//         setFilteredMcqsForCreate(filtered);
//     }, [mcqs, topic]);

//     // Effect for filtering chapters in the UPDATE modal
//     useEffect(() => {
//         if (updateSubject && updateSubject.length > 0) {
//             const filtered = chapters.filter((chapter) => updateSubject.includes(chapter.subject._id));
//             setUpdateFilteredChapters(filtered);
//             setUpdateChapter(prevChapters => prevChapters.filter(chapterId => filtered.some(fc => fc._id === chapterId)));
//             setUpdateTopic([]);
//         } else {
//             setUpdateFilteredChapters([]);
//             setUpdateChapter([]);
//             setUpdateTopic([]);
//         }
//     }, [updateSubject, chapters]);


//     // Effect for filtering topics in the UPDATE modal
//     useEffect(() => {
//         if (updateChapter && updateChapter.length > 0) {
//             const filtered = topics.filter((topic) => updateChapter.includes(topic.chapter._id));
//             setUpdateFilteredTopics(filtered);
//             // Ensure we only keep topics that are in the newly filtered list
//             setUpdateTopic(prevTopics => prevTopics.filter(topicId => filtered.some(ft => ft._id === topicId)));
//         } else {
//             setUpdateFilteredTopics([]);
//             setUpdateTopic([]);
//         }
//     }, [updateChapter, topics]);

//     useEffect(() => {
//         const filtered = mcqs.filter(mcq => updateTopic.includes(mcq.topic?._id));
//         setFilteredMcqsForUpdate(filtered);
//     }, [mcqs, updateTopic]);

//     const handleCreateTest = async (e) => {
//         e.preventDefault();
//         try {
//             const { data } = await axios.post(`${API_URL}/api/v1/test/create-test`, {
//                 name,
//                 description,
//                 subject,
//                 chapter,
//                 topic,
//                 testDuration,
//                 testSession,
//                 mcqs: selectedMcqs,
//                 showAnswers, 
//             });

//             if (data?.success) {
//                 toast.success('Test created successfully');
//                 setName('');
//                 setDescription('');
//                 setSubject([]);
//                 setChapter([]);
//                 setTopic([]);
//                 setTestDuration('');
//                 setTestSession('');
//                 setShowAnswers(false);
//                 setSelectedMcqs([]);
//                 getAllTests();
//             } else {
//                 toast.error(data.message);
//             }
//         } catch (error) {
//             console.error('Error creating test:', error);
//             toast.error('Failed to create test');
//         }
//     };

//     const getAllTests = async () => {
//         try {
//             const { data } = await axios.get(`${API_URL}/api/v1/test/get-tests`);
//             if (data?.success) {
//                 setTests(data.tests);
//             }
//         } catch (error) {
//             console.error(error);
//             toast.error('Something went wrong in getting Tests');
//         }
//     };

//     const handleDelete = async (id) => {
//         try {
//             const { data } = await axios.delete(`${API_URL}/api/v1/test/delete-test/${id}`);
//             if (data.success) {
//                 toast.success(`Test is deleted`);
//                 await getAllTests();
//             } else {
//                 toast.error(data.message);
//             }
//         } catch (error) {
//             toast.error('Something went wrong');
//         }
//     };

//     const handleUpdateTest = async (e) => {
//         e.preventDefault();
//         try {
//             const { data } = await axios.put(`${API_URL}/api/v1/test/update-test/${selectedTest._id}`, {
//                 name: updateName,
//                 description: updateDescription,
//                 subject: updateSubject,
//                 chapter: updateChapter,
//                 topic: updateTopic,
//                 testDuration: updateTestDuration,
//                 testSession: updateTestSession,
//                 mcqs: updateSelectedMcqs,
//                 showAnswers: updateShowAnswers
//             });

//             if (data.success) {
//                 toast.success('Test updated successfully');
//                 setOpen(false);
//                 getAllTests();
//             } else {
//                 toast.error(data.message);
//             }
//         } catch (error) {
//             console.error('Error updating test:', error);
//             toast.error('Failed to update test');
//         }
//     };

//     const handleEdit = (test) => {
//         setSelectedTest(test);
//         setUpdateName(test.name);
//         setUpdateDescription(test.description);
//         setUpdateSubject(test.subject.map(s => s._id));
//         setUpdateChapter(test.chapter.map(c => c._id));
//         setUpdateTopic(test.topic.map(t => t._id));

//         const filteredChapters = chapters.filter((chapter) => test.subject.some(s => s._id === chapter.subject._id));
//         setUpdateFilteredChapters(filteredChapters);

//         const filteredTopics = topics.filter((topic) => test.chapter.some(c => c._id === topic.chapter._id));
//         setUpdateFilteredTopics(filteredTopics);

//         setOpen(true);
//     };

//     const handleSelectMcq = (mcqId) => {
//         if (selectedMcqs.includes(mcqId)) {
//             setSelectedMcqs(selectedMcqs.filter(id => id !== mcqId));
//         } else {
//             setSelectedMcqs([...selectedMcqs, mcqId]);
//         }
//     };

//     const handleUpdateSelectMcq = (mcqId) => {
//         if (updateSelectedMcqs.includes(mcqId)) {
//             setUpdateSelectedMcqs(updateSelectedMcqs.filter(id => id !== mcqId));
//         } else {
//             setUpdateSelectedMcqs([...updateSelectedMcqs, mcqId]);
//         }
//     };


//     return (
//         <Layout title={'Create Test'}>
//             <div className="contentArea">
//                 <h3 className="bwFormHeadings">Add Test</h3>
//                 <br />

//                 <div className="CustomerDetailsFormContainer">
//                     <form onSubmit={handleCreateTest}>
//                         <div className="sameCustomerDetailsFormContainer">
//                             <div className="FormFieldContainer2">
//                                 <label>Test Name: </label>
//                                 <input className="" type="text" value={name} onChange={(e) => setName(e.target.value)} />
//                             </div>
//                             <div className="FormFieldContainer2">
//                                 <label>Description: </label>
//                                 <textarea rows={'1'} className="" value={description} onChange={(e) => setDescription(e.target.value)} />
//                             </div>
//                             <div className="FormFieldContainer2">
//                                 <label>Subject: </label>
//                                 <select multiple value={subject} onChange={(e) => setSubject(Array.from(e.target.selectedOptions, (option) => option.value))}>
//                                     <option value="" disabled>Select Subject</option>
//                                     {subjects.map((s) => (
//                                         <option key={s._id} value={s._id}>
//                                             {s.name}
//                                         </option>
//                                     ))}
//                                 </select>

//                             </div>
//                             <div className="FormFieldContainer2">
//                                 <label>Chapter: </label>
//                                 <select multiple value={chapter} onChange={(e) => setChapter(Array.from(e.target.selectedOptions, (option) => option.value))} disabled={!subject || subject.length === 0}>
//                                     <option value="" disabled>Select Chapter</option>
//                                     {filteredChapters.map((c) => (
//                                         <option key={c._id} value={c._id}>
//                                             {c.name}
//                                         </option>
//                                     ))}
//                                 </select>

//                             </div>
//                             <div className="FormFieldContainer2">
//                                 <label>Topic: </label>
//                                 <select multiple value={topic} onChange={(e) => setTopic(Array.from(e.target.selectedOptions, (option) => option.value))} disabled={!chapter || chapter.length === 0}>
//                                     <option value="" disabled>Select Topic</option>
//                                     {filteredTopics.map((t) => (
//                                         <option key={t._id} value={t._id}>
//                                             {t.name}
//                                         </option>
//                                     ))}
//                                 </select>

//                             </div>
//                             <div className="FormFieldContainer2">
//                                 <label>Select MCQs: </label>
//                                 <div className="mcq-checkbox-group container">
//                                     {filteredMcqsForCreate.map((mcq) => (
//                                         <div key={mcq._id} className='mb-3'>
//                                             <input
//                                                 type="checkbox"
//                                                 value={mcq._id}
//                                                 checked={selectedMcqs.includes(mcq._id)}
//                                                 onChange={() => handleSelectMcq(mcq._id)}
//                                             />
//                                             <span>{mcq?.questionText?.substring(0, 100)}...</span>
//                                         </div>
//                                     ))}
//                                     {filteredMcqsForCreate.length === 0 && topic.length > 0 && (
//                                         <span>No MCQs available for the selected topics.</span>
//                                     )}
//                                     {topic.length === 0 && (
//                                         <span>Please select a topic to see relevant MCQs.</span>
//                                     )}
//                                 </div>
//                                 <p className='my-3'>Number Of MCQs Selected: <b className='indexNum'>{selectedMcqs.length}</b></p>
//                             </div>
//                             <div className="FormFieldContainer2">
//                                 <label>Test Duration (minutes): </label>
//                                 <input type="number" value={testDuration} onChange={(e) => setTestDuration(e.target.value)} />
//                             </div>
//                             <div className="FormFieldContainer2">
//                                 <label>Test Session: </label>
//                                 <select value={testSession} onChange={(e) => setTestSession(e.target.value)}>
//                                     <option value="" disabled>Select Test Session</option>
//                                     {testSessions.map((ts) => (
//                                         <option key={ts._id} value={ts._id}>
//                                             {ts.name}
//                                         </option>
//                                     ))}
//                                 </select>
//                             </div>
//                             {/* New Input for Show Answers */}
//                             <div className="FormFieldContainer2">
//                                 <label>Show Answers: </label>
//                                 <input
//                                     type="checkbox"
//                                     checked={showAnswers}
//                                     onChange={(e) => setShowAnswers(e.target.checked)}
//                                 />
//                             </div>
//                         </div>
//                         <button type="submit" className="btn">
//                             Add Test
//                         </button>
//                     </form>
//                 </div>
//             </div>

//             <h3 className='bwFormHeadings mt-5'>Manage Tests</h3><br></br>
//             <table className='UserTable'>
//                 <thead>
//                     <tr>
//                         <th>Test Name</th>
//                         <th>Subject</th>
//                         <th>Chapter</th>
//                         <th>Topic</th>
//                         <th>Duration</th>
//                         <th>Session</th>
//                         <th>Show Answers</th> {/* New Column */}
//                         <th>Actions</th>
//                     </tr>
//                 </thead>
//                 <tbody>
//                     {currentUsers.map((test) => (
//                         <tr key={test._id}>
//                             <td>{test.name}</td>
//                             <td>{test.subject.map(s => s.name).join(', ')}</td>
//                             <td>{test.chapter.map(c => c.name).join(', ')}</td>
//                             <td>{test.topic.map(t => t.name).join(', ')}</td>
//                             <td>{test.testDuration}</td>
//                             <td>{test.testSession.name}</td>
//                             <td>{test.showAnswers ? 'Yes' : 'No'}</td> {/* Display showAnswers status */}
//                             <td className="actions">
//                                 <div className='actionBtn' onClick={() => handleEdit(test)}>
//                                     <FaRegEdit />
//                                 </div>
//                                 <div onClick={() => handleDelete(test._id)} className='actionTrashBtn'>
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
//                     Showing {indexOfFirstUser + 1} to {Math.min(indexOfLastUser, tests.length)} of {tests.length} entries, displaying &nbsp;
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
//                 onCancel={() => setOpen(false)}
//                 footer={null}
//                 open={open}
//             >
//                 {selectedTest && (
//                     <form onSubmit={handleUpdateTest}>
//                         <div className="sameCustomerDetailsFormContainer">
//                             <div className="FormFieldContainer2">
//                                 <label>Test Name: </label>
//                                 <input className="" type="text" value={updateName} onChange={(e) => setUpdateName(e.target.value)} />
//                             </div>
//                             <div className="FormFieldContainer2">
//                                 <label>Description: </label>
//                                 <textarea rows={'1'} className="" value={updateDescription} onChange={(e) => setUpdateDescription(e.target.value)} />
//                             </div>
//                             <div className="FormFieldContainer2">
//                                 <label>Subject: </label>
//                                 <select multiple value={updateSubject} onChange={(e) => setUpdateSubject(Array.from(e.target.selectedOptions, (option) => option.value))}>
//                                     <option value="" disabled>Select Subject</option>{subjects.map((s) => (
//                                         <option key={s._id} value={s._id}>
//                                             {s.name}
//                                         </option>
//                                     ))}
//                                 </select>

//                             </div>
//                             <div className="FormFieldContainer2">
//                                 <label>Chapter: </label>
//                                 <select
//                                     multiple
//                                     value={updateChapter}
//                                     onChange={(e) => setUpdateChapter(Array.from(e.target.selectedOptions, (option) => option.value))}
//                                     disabled={!updateSubject || updateSubject.length === 0}
//                                 >
//                                     <option value="" disabled>Select Chapter</option>
//                                     {updateFilteredChapters.map((c) => (
//                                         <option key={c._id} value={c._id}>
//                                             {c.name}
//                                         </option>
//                                     ))}
//                                 </select>

//                             </div>
//                             <div className="FormFieldContainer2">
//                                 <label>Topic: </label>
//                                 <select
//                                     multiple
//                                     value={updateTopic}
//                                     onChange={(e) => setUpdateTopic(Array.from(e.target.selectedOptions, (option) => option.value))}
//                                     disabled={!updateChapter || updateChapter.length === 0}
//                                 >
//                                     <option value="" disabled>Select Topic</option>
//                                     {updateFilteredTopics.map((t) => (
//                                         <option key={t._id} value={t._id}>
//                                             {t.name}
//                                         </option>
//                                     ))}
//                                 </select>

//                             </div>
//                             <div className="FormFieldContainer2">
//                                 <label>Select MCQs: </label>
//                                 <div className="mcq-checkbox-group">
//                                     {filteredMcqsForUpdate.map((mcq) => (
//                                         <div key={mcq._id}>
//                                             <input
//                                                 type="checkbox"
//                                                 value={mcq._id}
//                                                 checked={updateSelectedMcqs.includes(mcq._id)}
//                                                 onChange={() => handleUpdateSelectMcq(mcq._id)}
//                                             />
//                                             <span>{mcq?.questionText?.substring(0, 50)}...</span>
//                                         </div>
//                                     ))}
//                                     {filteredMcqsForUpdate.length === 0 && updateTopic.length > 0 && (
//                                         <span>No MCQs available for the selected topics.</span>
//                                     )}
//                                     {updateTopic.length === 0 && (
//                                         <span>Please select a topic to see relevant MCQs.</span>
//                                     )}
//                                 </div>
//                             </div>
//                             <div className="FormFieldContainer2">
//                                 <label>Test Duration (minutes): </label>
//                                 <input type="number" value={updateTestDuration} onChange={(e) => setUpdateTestDuration(e.target.value)} />
//                             </div>
//                             <div className="FormFieldContainer2">
//                                 <label>Test Session: </label>
//                                 <select value={updateTestSession} onChange={(e) => setUpdateTestSession(e.target.value)}>
//                                     <option value="" disabled>Select Test Session</option>
//                                     {testSessions.map((ts) => (
//                                         <option key={ts._id} value={ts._id}>
//                                             {ts.name}
//                                         </option>
//                                     ))}
//                                 </select>
//                             </div>
//                             <div className="FormFieldContainer2">
//                                 <label>Show Answers: </label>
//                                 <input
//                                     type="checkbox"
//                                     checked={updateShowAnswers}
//                                     onChange={(e) => setUpdateShowAnswers(e.target.checked)}
//                                 />
//                             </div>
//                         </div>
//                         <button type="submit" className="btn">Update Test</button>
//                     </form>
//                 )}
//             </Modal>


//         </Layout>
//     );
// };

// export default CreateTest;


import React, { useState, useEffect, useRef, useCallback } from 'react';
import '../../Styles/PageStyles/CreateCategory.css';
import Layout from '../../Components/Layout';
import { FaRegEdit } from 'react-icons/fa';
import { FaRegTrashCan } from 'react-icons/fa6';
import { LuDownload } from 'react-icons/lu';
import { generateTestPdf } from '../../utils/generateTestPdf';
import Modal from 'antd/es/modal/Modal';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const API_URL = process.env.REACT_APP_API_URL;

const CreateTest = () => {
    // --- State for Add Test Form ---
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [subject, setSubject] = useState([]);
    const [chapter, setChapter] = useState([]);
    const [topic, setTopic] = useState([]);
    const [testDuration, setTestDuration] = useState('');
    const [testSession, setTestSession] = useState([]);
    const [showAnswers, setShowAnswers] = useState(false);
    const [allowTimerChoice, setAllowTimerChoice] = useState(false);
    const [selectedMcqs, setSelectedMcqs] = useState([]);
    const [selectAllMcqsCreate, setSelectAllMcqsCreate] = useState(false);

    // --- State for Data Fetching & Management ---
    const [subjects, setSubjects] = useState([]);
    const [chapters, setChapters] = useState([]);
    const [topics, setTopics] = useState([]);
    const [mcqs, setMcqs] = useState([]);
    const [testSessions, setTestSessions] = useState([]);
    const [tests, setTests] = useState([]);
    const [filteredChapters, setFilteredChapters] = useState([]);
    const [filteredTopics, setFilteredTopics] = useState([]);
    const [filteredMcqsForCreate, setFilteredMcqsForCreate] = useState([]);

    // --- Loading States ---
    const [isLoadingData, setIsLoadingData] = useState(true);
    const [isLoadingMcqs, setIsLoadingMcqs] = useState(false);
    const [isLoadingTopics, setIsLoadingTopics] = useState(false);
    const [isLoadingUpdateTopics, setIsLoadingUpdateTopics] = useState(false);
    const [isLoadingTests, setIsLoadingTests] = useState(false);
    const [hasLoadedTests, setHasLoadedTests] = useState(false);
    const [dataLoadError, setDataLoadError] = useState(null);

    // --- Search State ---
    const [searchQuery, setSearchQuery] = useState('');
    const [sortOrder, setSortOrder] = useState('desc'); // 'desc' = newest first, 'asc' = oldest first

    // --- Ref for lazy loading Manage Tests ---
    const manageTestsRef = useRef(null);

    // --- State for Update Test Modal ---
    const [open, setOpen] = useState(false);
    const [selectedTest, setSelectedTest] = useState(null);

    const [updateName, setUpdateName] = useState('');
    const [updateDescription, setUpdateDescription] = useState('');
    const [updateSubject, setUpdateSubject] = useState([]);
    const [updateChapter, setUpdateChapter] = useState([]);
    const [updateTopic, setUpdateTopic] = useState([]);
    const [updateTestDuration, setUpdateTestDuration] = useState('');
    const [updateTestSession, setUpdateTestSession] = useState([]);
    const [updateShowAnswers, setUpdateShowAnswers] = useState(false);
    const [updateAllowTimerChoice, setUpdateAllowTimerChoice] = useState(false);
    const [updateSelectedMcqs, setUpdateSelectedMcqs] = useState([]);
    const [selectAllMcqsUpdate, setSelectAllMcqsUpdate] = useState(false);

    const [filteredMcqsForUpdate, setFilteredMcqsForUpdate] = useState([]);
    const [updateFilteredChapters, setUpdateFilteredChapters] = useState([]);
    const [updateFilteredTopics, setUpdateFilteredTopics] = useState([]);

    // --- Pagination States ---
    const [currentPage, setCurrentPage] = useState(1);
    const [entriesPerPage, setEntriesPerPage] = useState(10);

    // --- Filtered and sorted tests ---
    const filteredTests = tests.filter((test) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
            test.name?.toLowerCase().includes(q) ||
            test.subject?.some(s => s.name?.toLowerCase().includes(q)) ||
            test.chapter?.some(c => c.name?.toLowerCase().includes(q)) ||
            test.topic?.some(t => t.name?.toLowerCase().includes(q))
        );
    }).sort((a, b) => {
        const dateA = new Date(a.createdAt || 0);
        const dateB = new Date(b.createdAt || 0);
        return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    });

    const indexOfLastUser = currentPage * entriesPerPage;
    const indexOfFirstUser = indexOfLastUser - entriesPerPage;
    const currentUsers = filteredTests.slice(indexOfFirstUser, indexOfLastUser);
    const totalPages = Math.ceil(filteredTests.length / entriesPerPage);

    // --- Pagination Handlers ---
    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
    };

    const handleEntriesChange = (e) => {
        setEntriesPerPage(Number(e.target.value));
        setCurrentPage(1);
    };

    // --- Data Fetching on Component Mount (subjects, chapters, sessions only) ---
    useEffect(() => {
        const fetchData = async () => {
            setIsLoadingData(true);
            setDataLoadError(null);

            try {
                const [subjectsRes, chaptersRes, testSessionsRes] = await Promise.all([
                    axios.get(`${API_URL}/api/v1/subject/get-subject`),
                    axios.get(`${API_URL}/api/v1/chapter/get-chapters`),
                    axios.get(`${API_URL}/api/v1/test-session/get-testSession`),
                ]);

                if (subjectsRes.data.success) setSubjects(subjectsRes.data.subject);
                if (chaptersRes.data.success) setChapters(chaptersRes.data.chapters);
                if (testSessionsRes.data?.success) setTestSessions(testSessionsRes.data.testSession);

                setMcqs([]);

            } catch (error) {
                console.error('Error fetching initial data:', error);
                setDataLoadError(error.message);
                toast.error('Failed to load initial data.');
            } finally {
                setIsLoadingData(false);
            }
        };
        fetchData();
    }, []);

    // --- Lazy load tests when Manage Tests section comes into view ---
    const getAllTests = useCallback(async () => {
        setIsLoadingTests(true);
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/test/get-tests`);
            if (data?.success) {
                setTests(data.tests);
            }
        } catch (error) {
            console.error(error);
            toast.error('Something went wrong in getting Tests');
        } finally {
            setIsLoadingTests(false);
            setHasLoadedTests(true);
        }
    }, []);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && !hasLoadedTests) {
                    getAllTests();
                }
            },
            { threshold: 0.1 }
        );

        if (manageTestsRef.current) {
            observer.observe(manageTestsRef.current);
        }

        return () => observer.disconnect();
    }, [hasLoadedTests, getAllTests]);

    // --- Filtering Logic for Add Test Form (Subject -> Chapter -> Topic -> MCQs) ---
    useEffect(() => {
        if (subject && subject.length > 0) {
            const filtered = chapters.filter((ch) => subject.includes(ch.subject?._id));
            setFilteredChapters(filtered);
            setChapter([]); // Reset chapter on subject change
            setTopic([]);   // Reset topic on subject change
            setSelectedMcqs([]); // Reset MCQs on subject change
            setSelectAllMcqsCreate(false); // Reset select all
        } else {
            setFilteredChapters([]);
            setChapter([]);
            setFilteredTopics([]);
            setTopic([]);
            setFilteredMcqsForCreate([]);
            setSelectedMcqs([]);
            setSelectAllMcqsCreate(false);
        }
    }, [subject, chapters]);

    useEffect(() => {
        if (chapter && chapter.length > 0) {
            // Fetch topics dynamically for selected chapters
            const fetchTopicsForChapters = async () => {
                setIsLoadingTopics(true);
                try {
                    const { data } = await axios.get(`${API_URL}/api/v1/topic/get-topics`);
                    if (data.success) {
                        const filtered = data.topics.filter((top) => chapter.includes(top.chapter?._id));
                        setFilteredTopics(filtered);
                    }
                } catch (error) {
                    console.error('Error fetching topics:', error);
                } finally {
                    setIsLoadingTopics(false);
                }
            };
            fetchTopicsForChapters();
            setTopic([]); // Reset topic on chapter change
            setSelectedMcqs([]); // Reset MCQs on chapter change
            setSelectAllMcqsCreate(false); // Reset select all
        } else {
            setFilteredTopics([]);
            setTopic([]);
            setFilteredMcqsForCreate([]);
            setSelectedMcqs([]);
            setSelectAllMcqsCreate(false);
        }
    }, [chapter]);

    // --- Dynamic MCQ Loading for Create Test Form ---
    const fetchMcqsForTopics = async (selectedTopics) => {
        if (!selectedTopics || selectedTopics.length === 0) {
            setFilteredMcqsForCreate([]);
            setSelectedMcqs([]);
            setSelectAllMcqsCreate(false);
            return;
        }

        setIsLoadingMcqs(true);
        try {
            console.log('🔄 Loading MCQs for selected topics:', selectedTopics);

            // Fetch MCQs for each topic and combine results
            const mcqPromises = selectedTopics.map(async (topicId) => {
                try {
                    const response = await axios.get(`${API_URL}/api/v1/mcqs/topic/${topicId}`, {
                        params: {
                            page: 1,
                            limit: 10000, // Get all MCQs for this topic
                            sortBy: 'createdAt',
                            sortOrder: 'desc'
                        }
                    });

                    if (response.data?.success && Array.isArray(response.data.data)) {
                        console.log(`✅ Loaded ${response.data.data.length} MCQs for topic ${topicId}`);
                        return response.data.data;
                    } else {
                        console.warn(`⚠️ No MCQs found for topic ${topicId}`);
                        return [];
                    }
                } catch (error) {
                    console.error(`❌ Error loading MCQs for topic ${topicId}:`, error);
                    return [];
                }
            });

            const allMcqsArrays = await Promise.all(mcqPromises);
            const combinedMcqs = allMcqsArrays.flat();

            // Remove duplicates based on _id
            const uniqueMcqs = combinedMcqs.filter((mcq, index, self) =>
                index === self.findIndex(m => m._id === mcq._id)
            );

            console.log(`📊 Total unique MCQs loaded for topics: ${uniqueMcqs.length}`);
            setFilteredMcqsForCreate(uniqueMcqs);
            setSelectedMcqs([]); // Reset MCQs on topic change
            setSelectAllMcqsCreate(false); // Reset select all

        } catch (error) {
            console.error('❌ Error loading MCQs for topics:', error);
            toast.error('Failed to load MCQs for selected topics');
            setFilteredMcqsForCreate([]);
        } finally {
            setIsLoadingMcqs(false);
        }
    };

    useEffect(() => {
        console.log('🔍 Topic selection changed:', {
            topicsSelected: topic,
            topicsLength: topic?.length,
            isLoadingMcqs
        });

        // Debounce the API call to avoid multiple requests
        const timeoutId = setTimeout(() => {
            fetchMcqsForTopics(topic);
        }, 300);

        return () => clearTimeout(timeoutId);
    }, [topic]);


    // --- Filtering Logic for Update Test Modal (Subject -> Chapter -> Topic -> MCQs) ---
    useEffect(() => {
        if (updateSubject && updateSubject.length > 0) {
            const filtered = chapters.filter((ch) => updateSubject.includes(ch.subject?._id));
            setUpdateFilteredChapters(filtered);
            // Keep only chapters that are still valid under new subject selection
            setUpdateChapter(prevChapters => prevChapters.filter(chId => filtered.some(fc => fc._id === chId)));
            // Note: UpdateTopic and UpdateSelectedMcqs will be handled by subsequent effects
        } else {
            setUpdateFilteredChapters([]);
            setUpdateChapter([]);
            setUpdateFilteredTopics([]);
            setUpdateTopic([]);
            setFilteredMcqsForUpdate([]);
            setUpdateSelectedMcqs([]);
            setSelectAllMcqsUpdate(false);
        }
    }, [updateSubject, chapters]);

    useEffect(() => {
        if (updateChapter && updateChapter.length > 0) {
            // Fetch topics dynamically for selected chapters in update modal
            const fetchTopicsForUpdateChapters = async () => {
                setIsLoadingUpdateTopics(true);
                try {
                    const { data } = await axios.get(`${API_URL}/api/v1/topic/get-topics`);
                    if (data.success) {
                        const filtered = data.topics.filter((top) => updateChapter.includes(top.chapter?._id));
                        setUpdateFilteredTopics(filtered);
                        // Keep only topics that are still valid under new chapter selection
                        setUpdateTopic(prevTopics => prevTopics.filter(tId => filtered.some(ft => ft._id === tId)));
                    }
                } catch (error) {
                    console.error('Error fetching topics for update:', error);
                } finally {
                    setIsLoadingUpdateTopics(false);
                }
            };
            fetchTopicsForUpdateChapters();
        } else {
            setUpdateFilteredTopics([]);
            setUpdateTopic([]);
            setFilteredMcqsForUpdate([]);
            setUpdateSelectedMcqs([]);
            setSelectAllMcqsUpdate(false);
        }
    }, [updateChapter]);

    // --- Dynamic MCQ Loading for Update Test Modal ---
    const fetchMcqsForUpdateTopics = async (selectedTopics) => {
        if (!selectedTopics || selectedTopics.length === 0) {
            setFilteredMcqsForUpdate([]);
            setUpdateSelectedMcqs([]);
            setSelectAllMcqsUpdate(false);
            return;
        }

        try {
            console.log('🔄 Loading MCQs for update topics:', selectedTopics);

            // Fetch MCQs for each topic and combine results
            const mcqPromises = selectedTopics.map(async (topicId) => {
                try {
                    const response = await axios.get(`${API_URL}/api/v1/mcqs/topic/${topicId}`, {
                        params: {
                            page: 1,
                            limit: 10000, // Get all MCQs for this topic
                            sortBy: 'createdAt',
                            sortOrder: 'desc'
                        }
                    });

                    if (response.data?.success && Array.isArray(response.data.data)) {
                        console.log(`✅ Loaded ${response.data.data.length} MCQs for update topic ${topicId}`);
                        return response.data.data;
                    } else {
                        console.warn(`⚠️ No MCQs found for update topic ${topicId}`);
                        return [];
                    }
                } catch (error) {
                    console.error(`❌ Error loading MCQs for update topic ${topicId}:`, error);
                    return [];
                }
            });

            const allMcqsArrays = await Promise.all(mcqPromises);
            const combinedMcqs = allMcqsArrays.flat();

            // Remove duplicates based on _id
            const uniqueMcqs = combinedMcqs.filter((mcq, index, self) =>
                index === self.findIndex(m => m._id === mcq._id)
            );

            console.log(`📊 Total unique MCQs loaded for update topics: ${uniqueMcqs.length}`);
            setFilteredMcqsForUpdate(uniqueMcqs);

        } catch (error) {
            console.error('❌ Error loading MCQs for update topics:', error);
            toast.error('Failed to load MCQs for selected topics');
            setFilteredMcqsForUpdate([]);
        }
    };

    useEffect(() => {
        console.log('🔍 Update topic selection changed:', {
            updateTopicsSelected: updateTopic,
            updateTopicsLength: updateTopic?.length
        });

        // Debounce the API call to avoid multiple requests
        const timeoutId = setTimeout(() => {
            fetchMcqsForUpdateTopics(updateTopic);
        }, 300);

        return () => clearTimeout(timeoutId);
    }, [updateTopic]);

    // 
    const sortedMcqs = [...filteredMcqsForCreate].sort((a, b) => {
        const subjectA = a.subject?.name || '';
        const subjectB = b.subject?.name || '';
        const chapterA = a.chapter?.name || '';
        const chapterB = b.chapter?.name || '';
        const topicA = a.topic?.name || '';
        const topicB = b.topic?.name || '';

        if (subjectA !== subjectB) return subjectA.localeCompare(subjectB);
        if (chapterA !== chapterB) return chapterA.localeCompare(chapterB);
        return topicA.localeCompare(topicB);
    });


    // --- Handle Create Test Form Submission ---
    const handleCreateTest = async (e) => {
        e.preventDefault();
        try {
            const { data } = await axios.post(`${API_URL}/api/v1/test/create-test`, {
                name,
                description,
                subject,
                chapter,
                topic,
                testDuration: Number(testDuration), // Ensure number
                testSession, // This is now an array
                mcqs: selectedMcqs,
                showAnswers,
                allowTimerChoice,
            });

            if (data?.success) {
                toast.success('Test created successfully');
                // Reset form fields
                setName('');
                setDescription('');
                setSubject([]);
                setChapter([]);
                setTopic([]);
                setTestDuration('');
                setTestSession([]); // Reset to empty array
                setShowAnswers(false);
                setAllowTimerChoice(false);
                setSelectedMcqs([]);
                setSelectAllMcqsCreate(false);
                getAllTests(); // Refresh the list of tests
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            console.error('Error creating test:', error);
            toast.error('Failed to create test');
        }
    };

    // --- Handle Delete Test ---
    const handleDelete = async (id) => {
        try {
            const { data } = await axios.delete(`${API_URL}/api/v1/test/delete-test/${id}`);
            if (data.success) {
                toast.success(`Test is deleted`);
                await getAllTests(); // Refresh the list
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error('Something went wrong');
        }
    };

    // --- Handle Download PDF ---
    const handleDownloadPdf = async (testId, mode) => {
        try {
            toast.loading(`Generating ${mode} PDF...`, { id: 'pdf-gen' });
            const { data } = await axios.get(`${API_URL}/api/v1/test/get-test-pdf/${testId}`);
            if (data?.success && data.test) {
                generateTestPdf(data.test, mode).then(() => {
                    toast.success('PDF downloaded!', { id: 'pdf-gen' });
                });
            } else {
                toast.error('Failed to fetch test data', { id: 'pdf-gen' });
            }
        } catch (error) {
            console.error('PDF download error:', error);
            toast.error('Failed to generate PDF', { id: 'pdf-gen' });
        }
    };

    // --- Handle Update Test Form Submission ---
    const handleUpdateTest = async (e) => {
        e.preventDefault();
        try {
            const { data } = await axios.put(`${API_URL}/api/v1/test/update-test/${selectedTest._id}`, {
                name: updateName,
                description: updateDescription,
                subject: updateSubject,
                chapter: updateChapter,
                topic: updateTopic,
                testDuration: Number(updateTestDuration), // Ensure number
                testSession: updateTestSession, // This is now an array
                mcqs: updateSelectedMcqs,
                showAnswers: updateShowAnswers,
                allowTimerChoice: updateAllowTimerChoice,
            });

            if (data.success) {
                toast.success('Test updated successfully');
                setOpen(false); // Close modal
                getAllTests(); // Refresh the list
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            console.error('Error updating test:', error);
            toast.error('Failed to update test');
        }
    };

    // --- Handle Edit Button Click (Open Update Modal) ---
    const handleEdit = (test) => {
        setSelectedTest(test);
        setUpdateName(test.name);
        setDescription(test.description); // Ensure description is set for update form too (bug fix)
        setUpdateDescription(test.description); // Set description for update form

        // Set subject, chapter, topic with _id arrays
        setUpdateSubject(test.subject.map(s => s._id));
        setUpdateChapter(test.chapter.map(c => c._id));
        setUpdateTopic(test.topic.map(t => t._id)); // Crucial for filtering update MCQs

        setUpdateTestDuration(test.testDuration);
        // Ensure testSession is set as an array for multi-select
        setUpdateTestSession(Array.isArray(test.testSession) ? test.testSession.map(ts => ts._id) : [test.testSession._id]);
        setUpdateShowAnswers(test.showAnswers);
        setUpdateAllowTimerChoice(test.allowTimerChoice || false);

        // Filter chapters and topics for the update modal based on selected test's properties
        // These will be automatically re-evaluated by the useEffects after updateSubject/Chapter are set
        // The issue was updateFilteredChapters/Topics were not directly set in handleEdit
        // but relied on the useEffects which take some time. The states will eventually sync up.

        // Set initial selected MCQs
        // Ensure that test.mcqs is an array of objects and map their _ids
        setUpdateSelectedMcqs(test.mcqs.map(mcq => mcq._id));
        setSelectAllMcqsUpdate(false); // Reset select all for update modal

        setOpen(true);
    };

    // --- MCQ Selection Handlers ---
    const handleSelectMcq = (mcqId) => {
        setSelectedMcqs(prevSelected => {
            const newSelected = prevSelected.includes(mcqId)
                ? prevSelected.filter(id => id !== mcqId)
                : [...prevSelected, mcqId];
            // Check if all filtered MCQs are selected to update 'selectAllMcqsCreate'
            setSelectAllMcqsCreate(newSelected.length === filteredMcqsForCreate.length && filteredMcqsForCreate.length > 0);
            return newSelected;
        });
    };

    const handleUpdateSelectMcq = (mcqId) => {
        setUpdateSelectedMcqs(prevSelected => {
            const newSelected = prevSelected.includes(mcqId)
                ? prevSelected.filter(id => id !== mcqId)
                : [...prevSelected, mcqId];
            // Check if all filtered MCQs are selected to update 'selectAllMcqsUpdate'
            setSelectAllMcqsUpdate(newSelected.length === filteredMcqsForUpdate.length && filteredMcqsForUpdate.length > 0);
            return newSelected;
        });
    };

    // --- Select All MCQs Handlers ---
    const handleSelectAllMcqsCreate = (e) => {
        const checked = e.target.checked;
        setSelectAllMcqsCreate(checked);
        if (checked) {
            setSelectedMcqs(filteredMcqsForCreate.map(mcq => mcq._id));
        } else {
            setSelectedMcqs([]);
        }
    };

    const handleSelectAllMcqsUpdate = (e) => {
        const checked = e.target.checked;
        setSelectAllMcqsUpdate(checked);
        if (checked) {
            setUpdateSelectedMcqs(filteredMcqsForUpdate.map(mcq => mcq._id));
        } else {
            setUpdateSelectedMcqs([]);
        }
    };


    return (
        <Layout title={'Create Test'}>
            <div className="contentArea">
                <h3 className="bwFormHeadings">Add Test</h3>
                <br />

                <div className="CustomerDetailsFormContainer">
                    <form onSubmit={handleCreateTest}>
                        <div className="sameCustomerDetailsFormContainer">
                            <div className="FormFieldContainer2">
                                <label>Test Name: </label>
                                <input className="" type="text" value={name} onChange={(e) => setName(e.target.value)} />
                            </div>
                            <div className="FormFieldContainer2">
                                <label>Subject: {isLoadingData && <span className="spinner-border spinner-border-sm ms-2" role="status"></span>}</label>
                                {isLoadingData ? (
                                    <div className="text-center py-3" style={{ background: 'rgba(0,0,0,0.02)', borderRadius: '8px' }}>
                                        <div className="spinner-border spinner-border-sm" role="status"></div>
                                        <span className="ms-2">Loading subjects...</span>
                                    </div>
                                ) : (
                                    <select multiple value={subject} onChange={(e) => setSubject(Array.from(e.target.selectedOptions, (option) => option.value))}>
                                        <option value="" disabled>Select Subject</option>
                                        {subjects.map((s) => (
                                            <option key={s._id} value={s._id}>
                                                {s.name}
                                            </option>
                                        ))}
                                    </select>
                                )}
                            </div>
                            <div className="FormFieldContainer2">
                                <label>Chapter: {isLoadingData && <span className="spinner-border spinner-border-sm ms-2" role="status"></span>}</label>
                                {isLoadingData ? (
                                    <div className="text-center py-3" style={{ background: 'rgba(0,0,0,0.02)', borderRadius: '8px' }}>
                                        <div className="spinner-border spinner-border-sm" role="status"></div>
                                        <span className="ms-2">Loading chapters...</span>
                                    </div>
                                ) : (
                                    <select multiple value={chapter} onChange={(e) => setChapter(Array.from(e.target.selectedOptions, (option) => option.value))} disabled={!subject || subject.length === 0}>
                                        <option value="" disabled>Select Chapter</option>
                                        {filteredChapters.map((c) => (
                                            <option key={c._id} value={c._id}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                )}
                            </div>
                            <div className="FormFieldContainer2">
                                <label>Topic: {isLoadingTopics && <span className="spinner-border spinner-border-sm ms-2" role="status"></span>}</label>
                                {isLoadingTopics ? (
                                    <div className="text-center py-3" style={{ background: 'rgba(0,0,0,0.02)', borderRadius: '8px' }}>
                                        <div className="spinner-border spinner-border-sm" role="status"></div>
                                        <span className="ms-2">Loading topics...</span>
                                    </div>
                                ) : (
                                    <select multiple value={topic} onChange={(e) => setTopic(Array.from(e.target.selectedOptions, (option) => option.value))} disabled={!chapter || chapter.length === 0}>
                                        <option value="" disabled>Select Topic</option>
                                        {filteredTopics.map((t) => (
                                            <option key={t._id} value={t._id}>
                                                {t.name}
                                            </option>
                                        ))}
                                    </select>
                                )}
                            </div>
                            <div className="FormFieldContainer2">
                                <div className="d-flex align-items-center gap-2">
                                    <label>Select MCQs: </label>
                                    {filteredMcqsForCreate.length > 0 && (
                                        <input
                                            type="checkbox"
                                            id="selectAllMcqsCreate"
                                            checked={selectAllMcqsCreate}
                                            onChange={handleSelectAllMcqsCreate}
                                        />
                                    )}
                                    {filteredMcqsForCreate.length > 0 && <label htmlFor="selectAllMcqsCreate" className="mb-0">Select All</label>}
                                </div>
                                <div className="mcq-checkbox-group container">
                                    {isLoadingMcqs ? (
                                        <div className="text-center py-3">
                                            <div className="spinner-border spinner-border-sm" role="status"></div>
                                            <span className="ms-2">Loading MCQs for selected topics...</span>
                                        </div>
                                    ) : dataLoadError ? (
                                        <div className="alert alert-danger">
                                            <strong>Error Loading MCQs:</strong><br />
                                            {dataLoadError}
                                            <button
                                                className="btn btn-sm btn-outline-primary ms-2"
                                                onClick={() => window.location.reload()}
                                            >
                                                Retry
                                            </button>
                                        </div>
                                    ) : filteredMcqsForCreate.length > 0 ? (
                                        sortedMcqs.map((mcq) => (
                                            <div key={mcq._id} className='mb-3'>
                                                <input
                                                    type="checkbox"
                                                    value={mcq._id}
                                                    checked={selectedMcqs.includes(mcq._id)}
                                                    onChange={() => handleSelectMcq(mcq._id)}
                                                />
                                                <span>{mcq?.questionText?.substring(0, 100)}...</span>
                                            </div>
                                        ))
                                    ) : topic.length > 0 ? (
                                        <div className="alert alert-warning">
                                            <strong>No MCQs found</strong> for the selected topics.<br />
                                            <small>Topics selected: {topic.length} | MCQs dynamically loaded for each topic</small>
                                        </div>
                                    ) : (
                                        <span>Please select a topic to see relevant MCQs.</span>
                                    )}
                                </div>
                                <p className='my-3'>
                                    Number Of MCQs Selected: <b className='indexNum'>{selectedMcqs.length}</b>
                                    {filteredMcqsForCreate.length > 0 && (
                                        <span className='ms-3 text-muted'>
                                            (Available: {filteredMcqsForCreate.length})
                                        </span>
                                    )}
                                </p>
                            </div>
                            <div className="FormFieldContainer2">
                                <label>Test Duration (minutes): </label>
                                <input type="number" value={testDuration} onChange={(e) => setTestDuration(e.target.value)} />
                            </div>
                            <div className="FormFieldContainer2">
                                <label>Test Session: </label>
                                <select multiple value={testSession} onChange={(e) => setTestSession(Array.from(e.target.selectedOptions, (option) => option.value))}>
                                    <option value="" disabled>Select Test Session</option>
                                    {testSessions.map((ts) => (
                                        <option key={ts._id} value={ts._id}>
                                            {ts.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="FormFieldContainer2">
                                <label>Show Answers: </label>
                                <input
                                    type="checkbox"
                                    checked={showAnswers}
                                    onChange={(e) => setShowAnswers(e.target.checked)}
                                />
                            </div>
                            <div className="FormFieldContainer2">
                                <label>Allow Timer Choice: </label>
                                <input
                                    type="checkbox"
                                    checked={allowTimerChoice}
                                    onChange={(e) => setAllowTimerChoice(e.target.checked)}
                                />
                            </div>
                        </div>
                        <button type="submit" className="btn">
                            Add Test
                        </button>
                    </form>
                </div>
            </div>

            <div ref={manageTestsRef}>
            <h3 className='bwFormHeadings mt-5'>Manage Tests {isLoadingTests && <span className="spinner-border spinner-border-sm ms-2" role="status"></span>}</h3>
            <div className="d-flex align-items-center gap-3 mb-3 mt-2">
                <input
                    type="text"
                    placeholder="Search tests by name, subject, chapter or topic..."
                    value={searchQuery}
                    onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                    style={{ flex: 1, padding: '8px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)', fontSize: '14px', background: '#0c1024', color: '#e2e8f0' }}
                />
                <button
                    className="btn btn-sm"
                    onClick={() => setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
                    style={{ padding: '6px 14px', whiteSpace: 'nowrap', fontSize: '13px' }}
                >
                    Date: {sortOrder === 'desc' ? '↓ Newest' : '↑ Oldest'}
                </button>
                {searchQuery && (
                    <button className="btn btn-sm" onClick={() => { setSearchQuery(''); setCurrentPage(1); }} style={{ padding: '6px 12px' }}>Clear</button>
                )}
            </div>
            {isLoadingTests ? (
                <div className="text-center py-5">
                    <div className="spinner-border" role="status"></div>
                    <p className="mt-2">Loading tests...</p>
                </div>
            ) : (
            <>
            <table className='UserTable'>
                <thead>
                    <tr>
                        <th>Test Name</th>
                        <th>Subject</th>
                        <th>Chapter</th>
                        <th>Topic</th>
                        <th>Duration</th>
                        <th>Session</th>
                        <th>Show Answers</th>
                        <th>Timer Choice</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {currentUsers.map((test) => (
                        <tr key={test._id}>
                            <td>{test.name}</td>
                            <td>{test.subject.map(s => s.name).join(', ')}</td>
                            <td>{test.chapter.map(c => c.name).join(', ')}</td>
                            <td>{test.topic.map(t => t.name).join(', ')}</td>
                            <td>{test.testDuration}</td>
                            <td>
                                {Array.isArray(test.testSession)
                                    ? test.testSession.map(ts => ts.name).join(', ')
                                    : test.testSession?.name || 'N/A'
                                }
                            </td>
                            <td>{test.showAnswers ? 'Yes' : 'No'}</td>
                            <td>{test.allowTimerChoice ? '✅ ON' : '❌ OFF'}</td>
                            <td className="actions">
                                <div className='actionBtn' onClick={() => handleEdit(test)}>
                                    <FaRegEdit />
                                </div>
                                <div onClick={() => handleDelete(test._id)} className='actionTrashBtn'>
                                    <FaRegTrashCan />
                                </div>
                                <div className='actionBtn' onClick={() => handleDownloadPdf(test._id, 'solved')} title='Download Solved PDF' style={{ color: '#22c55e' }}>
                                    <LuDownload />
                                </div>
                                <div className='actionBtn' onClick={() => handleDownloadPdf(test._id, 'unsolved')} title='Download Unsolved PDF' style={{ color: '#3b82f6' }}>
                                    <LuDownload />
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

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
                    Showing {filteredTests.length > 0 ? indexOfFirstUser + 1 : 0} to {Math.min(indexOfLastUser, filteredTests.length)} of {filteredTests.length} entries{searchQuery && ` (filtered from ${tests.length} total)`}, displaying &nbsp;
                    <select onChange={handleEntriesChange} value={entriesPerPage}>
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                    </select>
                    Entries
                </div>
            </div>
            </>
            )}
            </div>

            <Modal
                onCancel={() => setOpen(false)}
                footer={null}
                open={open}
                title="Update Test" // Added title to modal
            >
                {selectedTest && (
                    <form onSubmit={handleUpdateTest}>
                        <div className="sameCustomerDetailsFormContainer">
                            <div className="FormFieldContainer2">
                                <label>Test Name: </label>
                                <input className="" type="text" value={updateName} onChange={(e) => setUpdateName(e.target.value)} />
                            </div>
                            <div className="FormFieldContainer2">
                                <label>Description: </label>
                                <textarea rows={'1'} className="" value={updateDescription} onChange={(e) => setUpdateDescription(e.target.value)} />
                            </div>
                            <div className="FormFieldContainer2">
                                <label>Subject: </label>
                                <select multiple value={updateSubject} onChange={(e) => setUpdateSubject(Array.from(e.target.selectedOptions, (option) => option.value))}>
                                    <option value="" disabled>Select Subject</option>{subjects.map((s) => (
                                        <option key={s._id} value={s._id}>
                                            {s.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="FormFieldContainer2">
                                <label>Chapter: </label>
                                <select
                                    multiple
                                    value={updateChapter}
                                    onChange={(e) => setUpdateChapter(Array.from(e.target.selectedOptions, (option) => option.value))}
                                    disabled={!updateSubject || updateSubject.length === 0}
                                >
                                    <option value="" disabled>Select Chapter</option>
                                    {updateFilteredChapters.map((c) => (
                                        <option key={c._id} value={c._id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="FormFieldContainer2">
                                <label>Topic: {isLoadingUpdateTopics && <span className="spinner-border spinner-border-sm ms-2" role="status"></span>}</label>
                                {isLoadingUpdateTopics ? (
                                    <div className="text-center py-3" style={{ background: 'rgba(0,0,0,0.02)', borderRadius: '8px' }}>
                                        <div className="spinner-border spinner-border-sm" role="status"></div>
                                        <span className="ms-2">Loading topics...</span>
                                    </div>
                                ) : (
                                    <select
                                        multiple
                                        value={updateTopic}
                                        onChange={(e) => setUpdateTopic(Array.from(e.target.selectedOptions, (option) => option.value))}
                                        disabled={!updateChapter || updateChapter.length === 0}
                                    >
                                        <option value="" disabled>Select Topic</option>
                                        {updateFilteredTopics.map((t) => (
                                            <option key={t._id} value={t._id}>
                                                {t.name}
                                            </option>
                                        ))}
                                    </select>
                                )}
                            </div>
                            <div className="FormFieldContainer2">
                                <div className="d-flex align-items-center gap-2">
                                    <label>Select MCQs: </label>
                                    {filteredMcqsForUpdate.length > 0 && (
                                        <input
                                            type="checkbox"
                                            id="selectAllMcqsUpdate"
                                            checked={selectAllMcqsUpdate}
                                            onChange={handleSelectAllMcqsUpdate}
                                        />
                                    )}
                                    {filteredMcqsForUpdate.length > 0 && <label htmlFor="selectAllMcqsUpdate" className="mb-0">Select All</label>}
                                </div>
                                <div className="mcq-checkbox-group">
                                    {filteredMcqsForUpdate.length > 0 ? (
                                        filteredMcqsForUpdate.map((mcq) => (
                                            <div key={mcq._id}>
                                                <input
                                                    type="checkbox"
                                                    value={mcq._id}
                                                    checked={updateSelectedMcqs.includes(mcq._id)}
                                                    onChange={() => handleUpdateSelectMcq(mcq._id)}
                                                />
                                                <span>{mcq?.questionText?.substring(0, 50)}...</span>
                                            </div>
                                        ))
                                    ) : updateTopic.length > 0 ? (
                                        <div className="alert alert-warning">
                                            <strong>No MCQs found</strong> for the selected topics.<br />
                                            <small>Topics selected: {updateTopic.length} | MCQs dynamically loaded for each topic</small>
                                        </div>
                                    ) : (
                                        <span>Please select a topic to see relevant MCQs.</span>
                                    )}
                                </div>
                                <p className='my-3'>Number Of MCQs Selected: <b className='indexNum'>{updateSelectedMcqs.length}</b></p>
                            </div>
                            <div className="FormFieldContainer2">
                                <label>Test Duration (minutes): </label>
                                <input type="number" value={updateTestDuration} onChange={(e) => setUpdateTestDuration(e.target.value)} />
                            </div>
                            <div className="FormFieldContainer2">
                                <label>Test Session: </label>
                                <select multiple value={updateTestSession} onChange={(e) => setUpdateTestSession(Array.from(e.target.selectedOptions, (option) => option.value))}>
                                    <option value="" disabled>Select Test Session</option>
                                    {testSessions.map((ts) => (
                                        <option key={ts._id} value={ts._id}>
                                            {ts.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="FormFieldContainer2">
                                <label>Show Answers: </label>
                                <input
                                    type="checkbox"
                                    checked={updateShowAnswers}
                                    onChange={(e) => setUpdateShowAnswers(e.target.checked)}
                                />
                            </div>
                            <div className="FormFieldContainer2">
                                <label>Allow Timer Choice: </label>
                                <input
                                    type="checkbox"
                                    checked={updateAllowTimerChoice}
                                    onChange={(e) => setUpdateAllowTimerChoice(e.target.checked)}
                                />
                            </div>
                        </div>
                        <button type="submit" className="btn">Update Test</button>
                    </form>
                )}
            </Modal>
        </Layout>
    );
};

export default CreateTest;
