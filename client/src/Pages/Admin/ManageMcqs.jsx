// import React, { useEffect, useState } from 'react';
// import Layout from '../../Components/Layout';
// import { FaRegEdit } from 'react-icons/fa';
// import { FaRegTrashCan } from 'react-icons/fa6';
// import axios from 'axios';
// import { Modal, message, Input, Select, Button } from 'antd';
// import { Checkbox } from 'antd';
// const { Search } = Input;
// const API_URL = process.env.REACT_APP_API_URL;

// const ManageMcqs = () => {
//   const [mcqs, setMcqs] = useState([]);
//   const [allMcqs, setAllMcqs] = useState([]); // State to hold all MCQs
//   const [subjects, setSubjects] = useState([]);
//   const [chapters, setChapters] = useState([]);
//   const [topics, setTopics] = useState([]);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [entriesPerPage, setEntriesPerPage] = useState(10);
//   const [open, setOpen] = useState(false);
//   const [editingMcq, setEditingMcq] = useState(null);
//   const [filteredChapters, setFilteredChapters] = useState([]);
//   const [filteredTopics, setFilteredTopics] = useState([]);
//   const [updatedData, setUpdatedData] = useState({
//     questionText: '',
//     subject: '',
//     chapter: '',
//     topic: '',
//     options: ['', '', '', '', ''],
//     answer: "",
//     explanation: "",
//   });
//   const [searchQuery, setSearchQuery] = useState('');
//   const [selectedSubjectFilter, setSelectedSubjectFilter] = useState('');
//   const [selectedMcqIds, setSelectedMcqIds] = useState([]);
//   const [selectAll, setSelectAll] = useState(false);
//   const [loadingDeleteMultiple, setLoadingDeleteMultiple] = useState(false);

//   const handleUpdateSubjectChange = (e) => {
//     const selectedSubject = e.target.value;
//     setUpdatedData({ ...updatedData, subject: selectedSubject, chapter: '', topic: '' });

//     // Filter chapters related to the selected subject
//     const filteredChapters = chapters.filter(chapter => chapter.subject?._id === selectedSubject);
//     setFilteredChapters(filteredChapters);
//     setFilteredTopics([]);
//   };

//   const handleUpdateChapterChange = (e) => {
//     const selectedChapter = e.target.value;
//     setUpdatedData({ ...updatedData, chapter: selectedChapter, topic: '' });

//     // Filter topics related to the selected chapter
//     const filteredTopics = topics.filter(topic => topic.chapter?._id === selectedChapter);
//     setFilteredTopics(filteredTopics);
//   };

//   useEffect(() => {
//     fetchMcqs();
//     fetchSubjects();
//     fetchChapters();
//     fetchTopics();
//   }, []);

//   const fetchMcqs = async () => {
//     try {
//       const { data } = await axios.get(`${API_URL}/api/v1/mcqs/get-mcqs`);
//       setMcqs(data);
//       setAllMcqs(data); // Store all MCQs
//       // Reset selection when MCQs are fetched again
//       setSelectedMcqIds([]);
//       setSelectAll(false);
//     } catch (error) {
//       console.error('Error fetching MCQs:', error);
//     }
//   };

//   const fetchSubjects = async () => {
//     try {
//       const { data } = await axios.get(`${API_URL}/api/v1/subject/get-subject`);
//       setSubjects(data.subject);
//     } catch (error) {
//       console.error('Error fetching subjects:', error);
//     }
//   };

//   const fetchChapters = async () => {
//     try {
//       const { data } = await axios.get(`${API_URL}/api/v1/chapter/get-chapters`);
//       setChapters(data.chapters);
//     } catch (error) {
//       console.error('Error fetching chapters:', error);
//     }
//   };

//   const fetchTopics = async () => {
//     try {
//       const { data } = await axios.get(`${API_URL}/api/v1/topic/get-topics`);
//       setTopics(data.topics);
//     } catch (error) {
//       console.error('Error fetching topics:', error);
//     }
//   };

//   const handleDelete = async (id) => {
//     try {
//       await axios.delete(`${API_URL}/api/v1/mcqs/delete-mcq/${id}`);
//       message.success('MCQ deleted successfully');
//       fetchMcqs();
//     } catch (error) {
//       message.error('Failed to delete MCQ');
//     }
//   };

//   const Edit = (mcq) => {
//     setEditingMcq(mcq);
//     setUpdatedData({
//       questionText: mcq.questionText,
//       subject: mcq.subject?._id || '',
//       chapter: mcq.chapter?._id || '',
//       topic: mcq.topic?._id || '',
//       options: mcq.options?.length > 0
//         ? [...mcq.options, '', '', '', '', ''].slice(0, 5)
//         : ['', '', '', '', ''],
//       answer: mcq.answer,
//       explanation: mcq.explanation,
//     });
//     setOpen(true);
//   };

//   const handleUpdate = async (e) => {
//     e.preventDefault();
//     try {
//       await axios.put(`${API_URL}/api/v1/mcqs/update-mcq/${editingMcq._id}`, updatedData);
//       message.success('MCQ updated successfully');
//       setOpen(false);
//       fetchMcqs();
//     } catch (error) {
//       message.error('Failed to update MCQ');
//     }
//   };

//   const handleSearch = (value) => {
//     setSearchQuery(value);
//     setCurrentPage(1); // Reset to the first page after searching
//   };

//   useEffect(() => {
//     // Filter MCQs based on search query
//     if (searchQuery) {
//       const searchedMcqs = allMcqs.filter(mcq =>
//         mcq.questionText.toLowerCase().includes(searchQuery.toLowerCase())
//       );
//       setMcqs(searchedMcqs);
//       setCurrentPage(1);
//     } else {
//       // If search query is empty, display all MCQs
//       setMcqs(allMcqs);
//       setCurrentPage(1);
//     }
//   }, [searchQuery, allMcqs]);

//   const handleSubjectFilterChange = (value) => {
//     setSelectedSubjectFilter(value);
//     setCurrentPage(1); // Reset to the first page after filtering
//   };

//   const filteredMcqsBySubject = selectedSubjectFilter
//     ? mcqs.filter(mcq => mcq.subject?._id === selectedSubjectFilter)
//     : mcqs;

//   const indexOfLastMcq = currentPage * entriesPerPage;
//   const indexOfFirstMcq = indexOfLastMcq - entriesPerPage;
//   const currentMcqs = filteredMcqsBySubject.slice(indexOfFirstMcq, indexOfLastMcq);
//   const totalPages = Math.ceil(filteredMcqsBySubject.length / entriesPerPage);

//   const handlePageChange = (pageNumber) => {
//     setCurrentPage(pageNumber);
//   };

//   const handleEntriesChange = (e) => {
//     setEntriesPerPage(Number(e.target.value));
//     setCurrentPage(1);
//   };

//   const handleCheckboxChange = (id) => {
//     const alreadySelected = selectedMcqIds.includes(id);
//     if (alreadySelected) {
//       setSelectedMcqIds(selectedMcqIds.filter(mcqId => mcqId !== id));
//     } else {
//       setSelectedMcqIds([...selectedMcqIds, id]);
//     }
//     setSelectAll(false); // Uncheck "Select All" if any individual checkbox is unchecked/checked
//   };

//   const handleSelectAllChange = (e) => {
//     setSelectAll(e.target.checked);
//     if (e.target.checked) {
//       setSelectedMcqIds(currentMcqs.map(mcq => mcq._id));
//     } else {
//       setSelectedMcqIds([]);
//     }
//   };

//   const handleDeleteMultiple = async () => {
//     if (selectedMcqIds.length === 0) {
//       message.warning('Please select MCQs to delete.');
//       return;
//     }

//     setLoadingDeleteMultiple(true);
//     try {
//       await axios.delete(`${API_URL}/api/v1/mcqs/delete-multiple-mcqs`, { data: { ids: selectedMcqIds } });
//       message.success('Selected MCQs deleted successfully');
//       fetchMcqs();
//       setSelectedMcqIds([]);
//       setSelectAll(false);
//     } catch (error) {
//       message.error('Failed to delete selected MCQs');
//       console.error('Error deleting multiple MCQs:', error);
//     } finally {
//       setLoadingDeleteMultiple(false);
//     }
//   };

//   return (
//     <Layout title="Manage MCQ's">
//       <div className="mb-3 d-flex justify-content-between align-items-center">
//         <Search
//           placeholder="Search by Question Text"
//           onSearch={handleSearch}
//           onChange={(e) => {
//             if (!e.target.value) {
//               setSearchQuery(''); // Clear search query when input is cleared
//             } else {
//               handleSearch(e.target.value);
//             }
//           }}
//           style={{ width: 300 }}
//         />
//         <Select
//           placeholder="Filter by Subject"
//           onChange={handleSubjectFilterChange}
//           value={selectedSubjectFilter}
//           style={{ width: 200 }}
//         >
//           <Select.Option value="">All Subjects</Select.Option>
//           {subjects.map((subject) => (
//             <Select.Option key={subject._id} value={subject._id}>
//               {subject.name}
//             </Select.Option>
//           ))}
//         </Select>
//         {selectedMcqIds.length > 0 && (
//           <Button
//             danger
//             onClick={handleDeleteMultiple}
//             loading={loadingDeleteMultiple}
//           >
//             Delete Selected ({selectedMcqIds.length})
//           </Button>
//         )}
//       </div>

//       <table className='UserTable mt-2'>
//         <thead>
//           <tr>
//             <th>
//               <Checkbox
//                 onChange={handleSelectAllChange}
//                 checked={selectAll}
//               />
//             </th>
//             <th>Question</th>
//             <th>Subject</th>
//             <th>Chapter</th>
//             <th>Topic</th>
//             <th>Actions</th>
//           </tr>
//         </thead>
//         <tbody>
//           {currentMcqs.map((mcq) => (
//             <tr key={mcq._id}>
//               <td>
//                 <Checkbox
//                   value={mcq._id}
//                   checked={selectedMcqIds.includes(mcq._id)}
//                   onChange={() => handleCheckboxChange(mcq._id)}
//                 />
//               </td>
//               <td>{mcq.questionText}</td>
//               <td>{mcq.subject?.name || "No Subject"}</td>
//               <td>{mcq.chapter?.name || "No Chapter"}</td>
//               <td>{mcq.topic?.name || "No Topic"}</td>
//               <td className="actions">
//                 <div onClick={() => Edit(mcq)} className='actionBtn'>
//                   <FaRegEdit />
//                 </div>
//                 <div onClick={() => handleDelete(mcq._id)} className='actionTrashBtn'>
//                   <FaRegTrashCan />
//                 </div>
//               </td>
//             </tr>
//           ))}
//         </tbody>
//       </table>

//       {/* Pagination */}
//       <div className='tfootcontainer'>
//         <div className='tablePagination'>
//           <button
//             className='btn'
//             onClick={() => handlePageChange(currentPage - 1)}
//             disabled={currentPage === 1}
//           >
//             Previous
//           </button>
//           <span> {currentPage} </span>
//           <button
//             className='btn'
//             onClick={() => handlePageChange(currentPage + 1)}
//             disabled={currentPage === totalPages}
//           >
//             Next
//           </button>
//         </div>
//         <div className='entriesPagination'>
//           Showing {indexOfFirstMcq + 1} to {Math.min(indexOfLastMcq, filteredMcqsBySubject.length)} of {filteredMcqsBySubject.length} entries, displaying &nbsp;
//           <select onChange={handleEntriesChange} value={entriesPerPage}>
//             <option value={10}>10</option>
//             <option value={25}>25</option>
//             <option value={50}>50</option>
//             <option value={100}>100</option>
//           </select>
//           Entries
//         </div>
//       </div>

//       {/* Update MCQ Modal */}
//       <Modal
//         title="Update MCQ"
//         open={open}
//         onCancel={() => setOpen(false)}
//         footer={null}
//       >
//         <form onSubmit={handleUpdate}>
//           <label>Question Text:</label>
//           <input
//             type="text"
//             className="form-control"
//             value={updatedData.questionText}
//             onChange={(e) => setUpdatedData({ ...updatedData, questionText: e.target.value })}
//           /><br />

//           <label>Options:</label>
//           {updatedData.options.map((opt, index) => (
//             <input
//               key={index}
//               type="text"
//               className="form-control mb-2"
//               placeholder={`Option ${index + 1}`}
//               value={opt}
//               onChange={(e) => {
//                 const newOptions = [...updatedData.options];
//                 newOptions[index] = e.target.value;
//                 setUpdatedData({ ...updatedData, options: newOptions });
//               }}
//             />
//           ))} <br />

//           <label>Answer:</label>
//           <input
//             type="text"
//             className="form-control"
//             value={updatedData.answer}
//             onChange={(e) => setUpdatedData({ ...updatedData, answer: e.target.value })}
//           /><br />

//           <label>Explanation:</label>
//           <input
//             type="text"
//             className="form-control"
//             value={updatedData.explanation}
//             onChange={(e) => setUpdatedData({ ...updatedData, explanation: e.target.value })}
//           /><br />

//           <label>Subject:</label>
//           <select
//             className="form-control"
//             value={updatedData.subject}
//             onChange={handleUpdateSubjectChange}
//           >
//             <option value="">Select Subject</option>
//             {subjects.map((subject) => (
//               <option key={subject._id} value={subject._id}>
//                 {subject.name}
//               </option>
//             ))}
//           </select><br />

//           <label>Chapter:</label>
//           <select
//             className="form-control"
//             value={updatedData.chapter}
//             onChange={handleUpdateChapterChange}
//             disabled={!updatedData.subject}
//           >
//             <option value="">Select Chapter</option>
//             {filteredChapters.map((chapter) => (
//               <option key={chapter._id} value={chapter._id}>
//                 {chapter.name}
//               </option>
//             ))}
//           </select><br />

//           <label>Topic:</label>
//           <select
//             className="form-control"
//             value={updatedData.topic}
//             onChange={(e) => setUpdatedData({ ...updatedData, topic: e.target.value })}
//             disabled={!updatedData.chapter} // Disable if no chapter is selected
//           >
//             <option value="">Select Topic</option>
//             {filteredTopics.map((topic) => (
//               <option key={topic._id} value={topic._id}>
//                 {topic.name}
//               </option>
//             ))}
//           </select><br />

//           <button type="submit" className="btn blue-btn">Update MCQ</button>
//         </form>
//       </Modal>
//     </Layout>
//   );
// };

// export default ManageMcqs;




import React, { useEffect, useState } from 'react';
import Layout from '../../Components/Layout';
import '../../Styles/PageStyles/CreateCategory.css';
import { FaRegEdit } from 'react-icons/fa';
import { FaRegTrashCan } from 'react-icons/fa6';
import axios from 'axios';
import { Modal, message, Input, Select, Button, Spin } from 'antd';
import { Checkbox } from 'antd';
import { loadMCQsForAdmin } from '../../utils/mcqBatchLoader';
const { Search } = Input;
const API_URL = process.env.REACT_APP_API_URL;

const ManageMcqs = () => {
    const [mcqs, setMcqs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [subjects, setSubjects] = useState([]);
    const [chapters, setChapters] = useState([]);
    const [topics, setTopics] = useState([]);
    
    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [entriesPerPage, setEntriesPerPage] = useState(10);
    const [totalPages, setTotalPages] = useState(0);
    const [totalCount, setTotalCount] = useState(0);
    const [open, setOpen] = useState(false);
    const [editingMcq, setEditingMcq] = useState(null);
    const [filteredChapters, setFilteredChapters] = useState([]);
    const [filteredTopics, setFilteredTopics] = useState([]);
    const [updatedData, setUpdatedData] = useState({
        questionText: '',
        questionImage: '', // Add questionImage to updatedData
        subject: '',
        chapter: '',
        topic: '',
        options: ['', '', '', '', ''],
        answer: "",
        explanation: "",
        explanationImage: '', // Add explanationImage to updatedData
    });
    
    // Filter and search state
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedSubjectFilter, setSelectedSubjectFilter] = useState('');
    const [selectedChapterFilter, setSelectedChapterFilter] = useState('');
    const [selectedTopicFilter, setSelectedTopicFilter] = useState('');
    
    // Bulk operations state
    const [selectedMcqIds, setSelectedMcqIds] = useState([]);
    const [selectAll, setSelectAll] = useState(false);
    const [loadingDeleteMultiple, setLoadingDeleteMultiple] = useState(false);

    const handleUpdateSubjectChange = (e) => {
        const selectedSubject = e.target.value;
        setUpdatedData({ ...updatedData, subject: selectedSubject, chapter: '', topic: '' });

        // Filter chapters related to the selected subject
        const filteredChapters = chapters.filter(chapter => chapter.subject?._id === selectedSubject);
        setFilteredChapters(filteredChapters);
        setFilteredTopics([]);
    };

    const handleUpdateChapterChange = (e) => {
        const selectedChapter = e.target.value;
        setUpdatedData({ ...updatedData, chapter: selectedChapter, topic: '' });

        // Filter topics related to the selected chapter
        const filteredTopics = topics.filter(topic => topic.chapter?._id === selectedChapter);
        setFilteredTopics(filteredTopics);
    };

    useEffect(() => {
        fetchSubjects();
        fetchChapters();
        fetchTopics();
    }, []);

    useEffect(() => {
        fetchMcqs();
    }, [currentPage, entriesPerPage, searchQuery, selectedSubjectFilter, selectedChapterFilter, selectedTopicFilter]);

    const fetchMcqs = async () => {
        setLoading(true);
        try {
            const params = {
                page: currentPage,
                limit: entriesPerPage,
                search: searchQuery,
                subject: selectedSubjectFilter,
                chapter: selectedChapterFilter,
                topic: selectedTopicFilter
            };

            const result = await loadMCQsForAdmin(params);
            
            setMcqs(result.mcqs);
            setTotalPages(result.pagination.totalPages);
            setTotalCount(result.pagination.total);
            
            // Reset selection when MCQs are fetched again
            setSelectedMcqIds([]);
            setSelectAll(false);
        } catch (error) {
            console.error('Error fetching MCQs:', error);
            message.error('Failed to fetch MCQs');
        } finally {
            setLoading(false);
        }
    };

    const fetchSubjects = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/subject/get-subject`);
            setSubjects(data.subject);
        } catch (error) {
            console.error('Error fetching subjects:', error);
        }
    };

    const fetchChapters = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/chapter/get-chapters`);
            setChapters(data.chapters);
        } catch (error) {
            console.error('Error fetching chapters:', error);
        }
    };

    const fetchTopics = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/topic/get-topics`);
            setTopics(data.topics);
        } catch (error) {
            console.error('Error fetching topics:', error);
        }
    };

    const handleDelete = async (id) => {
        try {
            await axios.delete(`${API_URL}/api/v1/mcqs/delete-mcq/${id}`);
            message.success('MCQ deleted successfully');
            fetchMcqs();
        } catch (error) {
            message.error('Failed to delete MCQ');
        }
    };

    // const Edit = (mcq) => {
    //     setEditingMcq(mcq);
    //     setUpdatedData({
    //         questionText: mcq.questionText || '',
    //         questionImage: mcq.questionImage || '', // Populate questionImage
    //         subject: mcq.subject?._id || '',
    //         chapter: mcq.chapter?._id || '',
    //         topic: mcq.topic?._id || '',
    //         options: mcq.options?.length > 0
    //             ? [...mcq.options, '', '', '', '', ''].slice(0, 5)
    //             : ['', '', '', '', ''],
    //         answer: mcq.answer,
    //         explanation: mcq.explanation || '',
    //         explanationImage: mcq.explanationImage || '', // Populate explanationImage
    //     });
    //     setOpen(true);
    // };

    // const handleUpdate = async (e) => {
    //     e.preventDefault();
    //     try {
    //         await axios.put(`${API_URL}/api/v1/mcqs/update-mcq/${editingMcq._id}`, updatedData);
    //         message.success('MCQ updated successfully');
    //         setOpen(false);
    //         fetchMcqs();
    //     } catch (error) {
    //         message.error('Failed to update MCQ');
    //     }
    // };

      const Edit = (mcq) => {
    setEditingMcq(mcq);
    setUpdatedData({
      questionText: mcq.questionText,
      questionImage: mcq.questionImage || '',
      subject: mcq.subject?._id || '',
      chapter: mcq.chapter?._id || '',
      topic: mcq.topic?._id || '',
      options: mcq.options?.length > 0
        ? [...mcq.options, '', '', '', '', ''].slice(0, 5)
        : ['', '', '', '', ''],
      answer: mcq.answer,
      explanation: mcq.explanation,
      explanationImage: mcq.explanationImage || '',
    });
    setOpen(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_URL}/api/v1/mcqs/update-mcq/${editingMcq._id}`, updatedData);
      message.success('MCQ updated successfully');
      setOpen(false);
      fetchMcqs();
    } catch (error) {
      message.error('Failed to update MCQ');
    }
  };

    const handleSearch = (value) => {
        setSearchQuery(value);
        setCurrentPage(1); // Reset to the first page after searching
    };

    const handleSubjectFilterChange = (value) => {
        setSelectedSubjectFilter(value);
        setSelectedChapterFilter(''); // Reset dependent filters
        setSelectedTopicFilter('');
        setCurrentPage(1);
    };

    const handleChapterFilterChange = (value) => {
        setSelectedChapterFilter(value);
        setSelectedTopicFilter(''); // Reset dependent filter
        setCurrentPage(1);
    };

    const handleTopicFilterChange = (value) => {
        setSelectedTopicFilter(value);
        setCurrentPage(1);
    };

    // No need for client-side filtering anymore - server handles it
    const currentMcqs = mcqs;

    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
    };

    const handleEntriesChange = (e) => {
        setEntriesPerPage(Number(e.target.value));
        setCurrentPage(1);
    };

    const handleCheckboxChange = (id) => {
        const alreadySelected = selectedMcqIds.includes(id);
        if (alreadySelected) {
            setSelectedMcqIds(selectedMcqIds.filter(mcqId => mcqId !== id));
        } else {
            setSelectedMcqIds([...selectedMcqIds, id]);
        }
        setSelectAll(false); // Uncheck "Select All" if any individual checkbox is unchecked/checked
    };

    const handleSelectAllChange = (e) => {
        setSelectAll(e.target.checked);
        if (e.target.checked) {
            setSelectedMcqIds(currentMcqs.map(mcq => mcq._id));
        } else {
            setSelectedMcqIds([]);
        }
    };

    const handleDeleteMultiple = async () => {
        if (selectedMcqIds.length === 0) {
            message.warning('Please select MCQs to delete.');
            return;
        }

        setLoadingDeleteMultiple(true);
        try {
            await axios.delete(`${API_URL}/api/v1/mcqs/delete-multiple-mcqs`, { data: { ids: selectedMcqIds } });
            message.success('Selected MCQs deleted successfully');
            fetchMcqs();
            setSelectedMcqIds([]);
            setSelectAll(false);
        } catch (error) {
            message.error('Failed to delete selected MCQs');
            console.error('Error deleting multiple MCQs:', error);
        } finally {
            setLoadingDeleteMultiple(false);
        }
    };

    const renderQuestion = (mcq) => {
        if (mcq.questionImage) {
            return <img src={mcq.questionImage} alt="Question" style={{ maxWidth: '200px', maxHeight: '100px' }} />;
        }
        return mcq.questionText;
    };

    const renderExplanation = (mcq) => {
        if (mcq.explanationImage) {
            return <img src={mcq.explanationImage} alt="Explanation" style={{ maxWidth: '200px', maxHeight: '100px' }} />;
        }
        return mcq.explanation;
    };

    return (
        <Layout title="Manage MCQ's">
            {/* Search and Filter Section */}
            <div className="mb-3">
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <div className="d-flex gap-3 align-items-center flex-wrap">
                        <Search
                            placeholder="Search MCQs..."
                            allowClear
                            onSearch={handleSearch}
                            style={{ width: 300 }}
                            loading={loading}
                        />
                        
                        <Select
                            placeholder="Filter by Subject"
                            allowClear
                            style={{ width: 180 }}
                            onChange={handleSubjectFilterChange}
                            value={selectedSubjectFilter || undefined}
                        >
                            {subjects.map(subject => (
                                <Select.Option key={subject._id} value={subject._id}>
                                    {subject.name}
                                </Select.Option>
                            ))}
                        </Select>
                    </div>
                    
                    <div className="d-flex gap-2 align-items-center">
                        {selectedMcqIds.length > 0 && (
                            <Button
                                danger
                                onClick={handleDeleteMultiple}
                                loading={loadingDeleteMultiple}
                            >
                                Delete Selected ({selectedMcqIds.length})
                            </Button>
                        )}
                        
                        <span>Show:</span>
                        <select value={entriesPerPage} onChange={handleEntriesChange}>
                            <option value={5}>5</option>
                            <option value={10}>10</option>
                            <option value={25}>25</option>
                            <option value={50}>50</option>
                        </select>
                        <span>entries</span>
                    </div>
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="text-center p-4">
                        <Spin size="large" />
                        <p className="mt-2">Loading MCQs...</p>
                    </div>
                )}

                {/* Results Summary */}
                {!loading && (
                    <div className="mb-2">
                        <small className="text-muted">
                            Showing {currentMcqs.length} of {totalCount} MCQs 
                            {searchQuery && ` (filtered by "${searchQuery}")`}
                        </small>
                    </div>
                )}
            </div>

            {!loading && currentMcqs.length > 0 && (
                <table className='UserTable mt-2'>
                <thead>
                    <tr>
                        <th>
                            <Checkbox
                                onChange={handleSelectAllChange}
                                checked={selectAll}
                            />
                        </th>
                        <th>Question</th>
                        <th>Subject</th>
                        <th>Chapter</th>
                        <th>Topic</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {currentMcqs.map((mcq) => (
                        <tr key={mcq._id}>
                            <td>
                                <Checkbox
                                    value={mcq._id}
                                    checked={selectedMcqIds.includes(mcq._id)}
                                    onChange={() => handleCheckboxChange(mcq._id)}
                                />
                            </td>
                            <td>{renderQuestion(mcq)}</td>
                            <td>{mcq.subject?.name || "No Subject"}</td>
                            <td>{mcq.chapter?.name || "No Chapter"}</td>
                            <td>{mcq.topic?.name || "No Topic"}</td>
                            <td className="actions">
                                <div onClick={() => Edit(mcq)} className='actionBtn'>
                                    <FaRegEdit />
                                </div>
                                <div onClick={() => handleDelete(mcq._id)} className='actionTrashBtn'>
                                    <FaRegTrashCan />
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
                </table>
            )}

            {/* Pagination */}
            {!loading && totalPages > 1 && (
                <div className='tfootcontainer'>
                    <div className='tablePagination'>
                        <button
                            className='btn'
                            onClick={() => handlePageChange(1)}
                            disabled={currentPage === 1}
                        >
                            First
                        </button>
                        <button
                            className='btn'
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                        >
                            Previous
                        </button>
                        <span> Page {currentPage} of {totalPages} </span>
                        <button
                            className='btn'
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                        >
                            Next
                        </button>
                        <button
                            className='btn'
                            onClick={() => handlePageChange(totalPages)}
                            disabled={currentPage === totalPages}
                        >
                            Last
                        </button>
                    </div>
                    <div className='entriesPagination'>
                        Showing page {currentPage} of {totalPages} ({totalCount} total entries)
                    </div>
                </div>
            )}

            {/* No Data State */}
            {!loading && currentMcqs.length === 0 && (
                <div className="text-center p-4">
                    <p>No MCQs found</p>
                    {(searchQuery || selectedSubjectFilter) && (
                        <p className="text-muted">Try adjusting your search or filters</p>
                    )}
                </div>
            )}

            {/* Update MCQ Modal */}
            <Modal
                title="Update MCQ"
                open={open}
                onCancel={() => setOpen(false)}
                footer={null}
            >
                <form onSubmit={handleUpdate}>
                    <label>Question Text/Image:</label>
                    <Input
                        type="text"
                        className="form-control"
                        value={updatedData.questionText}
                        onChange={(e) => setUpdatedData({ ...updatedData, questionText: e.target.value, questionImage: '' })}
                        placeholder="Enter question text"
                    />
                    <Input
                        type="text"
                        className="form-control mt-2"
                        value={updatedData.questionImage}
                        onChange={(e) => setUpdatedData({ ...updatedData, questionImage: e.target.value, questionText: '' })}
                        placeholder="Enter question image link"
                    />
                    {updatedData.questionImage && (
                        <img src={updatedData.questionImage} alt="Question Preview" style={{ maxWidth: '200px', maxHeight: '100px', marginTop: '10px' }} />
                    )}
                    <br />

                    <label>Options:</label>
                    {updatedData.options.map((opt, index) => (
                        <Input
                            key={index}
                            type="text"
                            className="form-control mb-2"
                            placeholder={`Option ${index + 1}`}
                            value={opt}
                            onChange={(e) => {
                                const newOptions = [...updatedData.options];
                                newOptions[index] = e.target.value;
                                setUpdatedData({ ...updatedData, options: newOptions });
                            }}
                        />
                    ))} <br />

                    <label>Answer:</label>
                    <Input
                        type="text"
                        className="form-control"
                        value={updatedData.answer}
                        onChange={(e) => setUpdatedData({ ...updatedData, answer: e.target.value })}
                    /><br />

                    <label>Explanation/Image:</label>
                    <Input.TextArea
                        rows={2}
                        className="form-control"
                        value={updatedData.explanation}
                        onChange={(e) => setUpdatedData({ ...updatedData, explanation: e.target.value, explanationImage: '' })}
                        placeholder="Enter explanation text"
                    />
                    <Input
                        type="text"
                        className="form-control mt-2"
                        value={updatedData.explanationImage}
                        onChange={(e) => setUpdatedData({ ...updatedData, explanationImage: e.target.value, explanation: '' })}
                        placeholder="Enter explanation image link"
                    />
                    {updatedData.explanationImage && (
                        <img src={updatedData.explanationImage} alt="Explanation Preview" style={{ maxWidth: '200px', maxHeight: '100px', marginTop: '10px' }} />
                    )}
                    <br />

                    <label>Subject:</label>
                    <Select
                        className="form-control"
                        value={updatedData.subject}
                        onChange={handleUpdateSubjectChange}
                    >
                        <Select.Option value="">Select Subject</Select.Option>
                        {subjects.map((subject) => (
                            <Select.Option key={subject._id} value={subject._id}>
                                {subject.name}
                            </Select.Option>
                        ))}
                    </Select><br />

                    <label>Chapter:</label>
           <select
            className="form-control"
            value={updatedData.chapter}
            onChange={handleUpdateChapterChange}
            disabled={!updatedData.subject}
          >
            <option value="">Select Chapter</option>
            {filteredChapters.map((chapter) => (
              <option key={chapter._id} value={chapter._id}>
                {chapter.name}
              </option>
            ))}
          </select><br />

          <label>Topic:</label>
          <select
            className="form-control"
            value={updatedData.topic}
            onChange={(e) => setUpdatedData({ ...updatedData, topic: e.target.value })}
            disabled={!updatedData.chapter} 
          >
            <option value="">Select Topic</option>
            {filteredTopics.map((topic) => (
              <option key={topic._id} value={topic._id}>
                {topic.name}
              </option>
            ))}
          </select><br />

          <button type="submit" className="btn blue-btn">Update MCQ</button>
                </form>

            </Modal>
        </Layout>
    );
};

export default ManageMcqs;