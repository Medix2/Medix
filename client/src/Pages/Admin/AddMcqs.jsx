// import React, { useState, useEffect } from "react";
// import Layout from "../../Components/Layout";
// import axios from "axios";
// import { toast } from "react-hot-toast";
// import { NavLink } from "react-router-dom";
// const API_URL = process.env.REACT_APP_API_URL;

// const AddMcqs = () => {
//   const [subjects, setSubjects] = useState([]);
//   const [allChapters, setAllChapters] = useState([]); 
//   const [allTopics, setAllTopics] = useState([]); 
//   const [filteredChapters, setFilteredChapters] = useState([]);
//   const [filteredTopics, setFilteredTopics] = useState([]);

//   const [formData, setFormData] = useState({
//     subject: "",
//     chapter: "",
//     topic: "",
//     questionText: "",
//     options: ["", "", "", "", ""],
//     answer: "",
//     explanation: "",
//   });

//   // Fetch all subjects, chapters, and topics on mount
//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const subjectRes = await axios.get(`${API_URL}/api/v1/subject/get-subject`);
//         const chapterRes = await axios.get(`${API_URL}/api/v1/chapter/get-chapters`);
//         const topicRes = await axios.get(`${API_URL}/api/v1/topic/get-topics`);
//            console.log(topicRes.data.topics);
//         setSubjects(subjectRes.data.subject);
//         setAllChapters(chapterRes.data.chapters);
//         setAllTopics(topicRes.data.topics);
//       } catch (error) {
//         console.error("Error fetching data", error);
//       }
//     };
//     fetchData();
//   }, []);

//   // Filter chapters based on selected subject
//   useEffect(() => {
//     if (formData.subject) {
//       const filtered = allChapters.filter(chapters => chapters.subject._id === formData.subject);
//       setFilteredChapters(filtered);
//       setFilteredTopics([]); // Reset topics when subject changes
//     } else {
//       setFilteredChapters([]);
//       setFilteredTopics([]);
//     }
//     setFormData(prev => ({ ...prev, chapter: "", topic: "" })); // Reset selected values
//   }, [formData.subject, allChapters]);

//   // Filter topics based on selected chapter
//   useEffect(() => {
//     if (formData.chapter) {
//       const filtered = allTopics.filter(topics => topics.chapter._id === formData.chapter);
//       setFilteredTopics(filtered);
//     } else {
//       setFilteredTopics([]);
//     }
//     setFormData(prev => ({ ...prev, topic: "" })); // Reset selected topic
//   }, [formData.chapter, allTopics]);

//   // Handle Input Changes
//   const handleChange = (e) => {
//     setFormData({ ...formData, [e.target.name]: e.target.value });
//   };

//   // Handle Options Change
//   const handleOptionChange = (index, value) => {
//     const newOptions = [...formData.options];
//     newOptions[index] = value;
//     setFormData({ ...formData, options: newOptions });
//   };

//   // Handle Form Submit
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       await axios.post(`${API_URL}/api/v1/mcqs/create-mcq`, formData);
//       toast.success("MCQ added successfully!");
//       setFormData({
//         subject: "",
//         chapter: "",
//         topic: "",
//         questionText: "",
//         options: ["", "", "", "", ""],
//         answer: "",
//         explanation: "",
//       });
//     } catch (error) {
//       console.error("Error adding MCQ", error);
//       toast.error("Something went wrong ");
//     }
//   };

//   return (
//     <Layout title={"Add MCQ's"}>
//       <div className="btnContain">
//         <button className="btn"><NavLink to={"/admin/bulk-import"} className="NavLink">Import MCQ's</NavLink></button>
//         <button className="btn"><NavLink to={"/admin/manage-mcqs"} className="NavLink">Manage MCQ's</NavLink></button>
//       </div>
//       <div className="contentArea">
//         <h3 className="bwFormHeadings">Add MCQ's</h3>
//         <br />

//         <div className="CustomerDetailsFormContainer">
//           <form onSubmit={handleSubmit}>
//             <div className="sameCustomerDetailsFormContainer">
//               {/* Subject Selection */}
//               <div className="FormFieldContainer2">
//                 <label>Subject: </label>
//                 <select name="subject" value={formData.subject} onChange={handleChange}>
//                   <option value="">Select Subject</option>
//                   {subjects.map((subject) => (
//                     <option key={subject._id} value={subject._id}>
//                       {subject.name}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               {/* Chapter Selection */}
//               <div className="FormFieldContainer2">
//                 <label>Chapters: </label>
//                 <select
//                   name="chapter"
//                   value={formData.chapter}
//                   onChange={handleChange}
//                   disabled={!formData.subject}
//                 >
//                   <option value="">Select Chapter</option>
//                   {filteredChapters.map((chapter) => (
//                     <option key={chapter._id} value={chapter._id}>
//                       {chapter.name}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               {/* Topic Selection */}
//               <div className="FormFieldContainer2">
//                 <label>Topics: </label>
//                 <select
//                   name="topic"
//                   value={formData.topic}
//                   onChange={handleChange}
//                   disabled={!formData.chapter}
//                 >
//                   <option value="">Select Topic</option>
//                   {filteredTopics.map((topic) => (
//                     <option key={topic._id} value={topic._id}>
//                       {topic.name}
//                     </option>
//                   ))}
//                 </select>
//               </div>


//             </div>

//             {/* Question Input */}
//             <div className="mcqQuestionFieldsContainer">
//               <div className="FormFieldContainer2">
//                 <label>Question Text: </label>
//                 <input type="text" name="questionText" value={formData.questionText} onChange={handleChange} />
//               </div>

//               {/* Options Inputs */}
//               {formData.options.map((option, index) => (
//                 <div key={index} className="FormFieldContainer2">
//                   <label>{`Option ${index + 1}: `}</label>
//                   <input type="text" value={option} onChange={(e) => handleOptionChange(index, e.target.value)} />
//                 </div>
//               ))}

//               {/* Answer Input */}
//               <div className="FormFieldContainer2">
//                 <label>Answer: </label>
//                 <input type="text" name="answer" value={formData.answer} onChange={handleChange} />
//               </div>

//               {/* Explanation Input */}
//               <div className="FormFieldContainer2">
//                 <label>Explanation: </label>
//                 <textarea rows="2" name="explanation" value={formData.explanation} onChange={handleChange} />
//               </div>
//             </div>

//             {/* Submit Button */}
//             <button type="submit" className="btn">
//               Add MCQ
//             </button>
//           </form>
//         </div>
//       </div>
//     </Layout>
//   );
// };

// export default AddMcqs;






















// import React, { useState, useEffect } from "react";
// import Layout from "../../Components/Layout";
// import axios from "axios";
// import { toast } from "react-hot-toast";
// import { NavLink } from "react-router-dom";
// const API_URL = process.env.REACT_APP_API_URL;

// const AddMcqs = () => {
//     const [subjects, setSubjects] = useState([]);
//     const [allChapters, setAllChapters] = useState([]);
//     const [allTopics, setAllTopics] = useState([]);
//     const [filteredChapters, setFilteredChapters] = useState([]);
//     const [filteredTopics, setFilteredTopics] = useState([]);

//     const [formData, setFormData] = useState({
//         subject: "",
//         chapter: "",
//         topic: "",
//         questionText: "",
//         questionImage: "",
//         options: ["", "", "", "", ""],
//         answer: "",
//         explanation: "",
//         explanationImage: "",
//     });

//     const [questionImagePreview, setQuestionImagePreview] = useState("");
//     const [explanationImagePreview, setExplanationImagePreview] = useState("");

//     // Function to convert Google Drive link to embeddable link
//     const convertDriveLink = (link) => {
//         if (link && link.includes("drive.google.com")) {
//             const parts = link.split("/");
//             const fileId = parts.find(part => part.length > 20); // Assuming file ID is long
//             if (fileId) {
//                 return `https://drive.google.com/uc?id=${fileId}`;
//             }
//         }
//         return link; // Return original link if not a standard Drive link
//     };

//     // Fetch all subjects, chapters, and topics on mount
//     useEffect(() => {
//         const fetchData = async () => {
//             try {
//                 const subjectRes = await axios.get(`${API_URL}/api/v1/subject/get-subject`);
//                 const chapterRes = await axios.get(`${API_URL}/api/v1/chapter/get-chapters`);
//                 const topicRes = await axios.get(`${API_URL}/api/v1/topic/get-topics`);
//                 console.log(topicRes.data.topics);
//                 setSubjects(subjectRes.data.subject);
//                 setAllChapters(chapterRes.data.chapters);
//                 setAllTopics(topicRes.data.topics);
//             } catch (error) {
//                 console.error("Error fetching data", error);
//             }
//         };
//         fetchData();
//     }, []);

//     // Filter chapters based on selected subject
//     useEffect(() => {
//         if (formData.subject) {
//             const filtered = allChapters.filter(chapters => chapters.subject._id === formData.subject);
//             setFilteredChapters(filtered);
//             setFilteredTopics([]); // Reset topics when subject changes
//         } else {
//             setFilteredChapters([]);
//             setFilteredTopics([]);
//         }
//         setFormData(prev => ({ ...prev, chapter: "", topic: "" })); // Reset selected values
//     }, [formData.subject, allChapters]);

//     // Filter topics based on selected chapter
//     useEffect(() => {
//         if (formData.chapter) {
//             const filtered = allTopics.filter(topics => topics.chapter._id === formData.chapter);
//             setFilteredTopics(filtered);
//         } else {
//             setFilteredTopics([]);
//         }
//         setFormData(prev => ({ ...prev, topic: "" })); // Reset selected topic
//     }, [formData.chapter, allTopics]);

//     // Handle Input Changes
//     const handleChange = (e) => {
//         const { name, value } = e.target;
//         setFormData({ ...formData, [name]: value });

//         // Update image previews when the link changes
//         if (name === "questionImage") {
//             setQuestionImagePreview(convertDriveLink(value));
//         } else if (name === "explanationImage") {
//             setExplanationImagePreview(convertDriveLink(value));
//         }
//     };

//     // Handle Options Change
//     const handleOptionChange = (index, value) => {
//         const newOptions = [...formData.options];
//         newOptions[index] = value;
//         setFormData({ ...formData, options: newOptions });
//     };

//     // Handle Form Submit
//     const handleSubmit = async (e) => {
//         e.preventDefault();

//         // Validation for question text and image
//                 if (formData.questionText && formData.questionImage) {
//                       toast.error("Please provide either question text or an image, not both.");
//                       return;
//                   }
//                   if (!formData.questionText && !formData.questionImage) {
//                       toast.error("Please provide either question text or an image.");
//                       return;
//                   }

//                   // Validation for explanation text and image
//                   if (formData.explanation && formData.explanationImage) {
//                       toast.error("Please provide either explanation text or an image, not both.");
//                       return;
//                   }


//         try {
//             const formDataToSend = {
//                 ...formData,
//                 questionImage: convertDriveLink(formData.questionImage),
//                 explanationImage: convertDriveLink(formData.explanationImage),
//             };
//             await axios.post(`${API_URL}/api/v1/mcqs/create-mcq`, formDataToSend);
//             toast.success("MCQ added successfully!");
//             setFormData({
//                 subject: "",
//                 chapter: "",
//                 topic: "",
//                 questionText: "",
//                 questionImage: "",
//                 options: ["", "", "", "", ""],
//                 answer: "",
//                 explanation: "",
//                 explanationImage: "",
//             });
//             setQuestionImagePreview("");
//             setExplanationImagePreview("");
//         } catch (error) {
//             console.error("Error adding MCQ", error);
//             toast.error("Something went wrong ");
//         }
//     };

//     return (
//         <Layout title={"Add MCQ's"}>
//             <div className="btnContain">
//                 <button className="btn"><NavLink to={"/admin/bulk-import"} className="NavLink">Import MCQ's</NavLink></button>
//                 <button className="btn"><NavLink to={"/admin/manage-mcqs"} className="NavLink">Manage MCQ's</NavLink></button>
//             </div>
//             <div className="contentArea">
//                 <h3 className="bwFormHeadings">Add MCQ's</h3>
//                 <br />

//                 <div className="CustomerDetailsFormContainer">
//                     <form onSubmit={handleSubmit}>
//                         <div className="sameCustomerDetailsFormContainer">
//                             {/* Subject Selection */}
//                             <div className="FormFieldContainer2">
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

//                             {/* Chapter Selection */}
//                             <div className="FormFieldContainer2">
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

//                             {/* Topic Selection */}
//                             <div className="FormFieldContainer2">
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
//                         </div>

//                         {/* Question Input with Image Link Option and Preview */}
//                         <div className="mcqQuestionFieldsContainer">
//                             <div className="FormFieldContainer2">
//                                 <label>Question Text: </label>
//                                 <input
//                                     type="text"
//                                     name="questionText"
//                                     value={formData.questionText}
//                                     onChange={handleChange}
//                                     placeholder="Enter question text"
//                                 />
//                             </div>

//                             <div className="FormFieldContainer2">
//                                 <label>Question Image Link (Optional): </label>
//                                 <input
//                                     type="text"
//                                     name="questionImage"
//                                     value={formData.questionImage}
//                                     onChange={handleChange}
//                                     placeholder="Enter Google Drive image link"
//                                 />
//                                 {questionImagePreview && (
//                                     <div className="image-preview">
//                                         <img src={questionImagePreview} alt="Question Preview" style={{ maxWidth: '200px', maxHeight: '150px' }} />
//                                     </div>
//                                 )}
//                             </div>

//                             {/* Options Inputs */}
//                             {formData.options.map((option, index) => (
//                                 <div key={index} className="FormFieldContainer2">
//                                     <label>{`Option ${index + 1}: `}</label>
//                                     <input
//                                         type="text"
//                                         value={option}
//                                         onChange={(e) => handleOptionChange(index, e.target.value)}
//                                     />
//                                 </div>
//                             ))}

//                             {/* Answer Input */}
//                             <div className="FormFieldContainer2">
//                                 <label>Answer: </label>
//                                 <input type="text" name="answer" value={formData.answer} onChange={handleChange} />
//                             </div>

//                             {/* Explanation Input with Image Link Option and Preview */}
//                             <div className="FormFieldContainer2">
//                                 <label>Explanation: </label>
//                                 <textarea
//                                     rows="2"
//                                     name="explanation"
//                                     value={formData.explanation}
//                                     onChange={handleChange}
//                                     placeholder="Enter explanation text"
//                                 />
//                             </div>

//                             <div className="FormFieldContainer2">
//                                 <label>Explanation Image Link (Optional): </label>
//                                 <input
//                                     type="text"
//                                     name="explanationImage"
//                                     value={formData.explanationImage}
//                                     onChange={handleChange}
//                                     placeholder="Enter Google Drive image link for explanation"
//                                 />
//                                 {explanationImagePreview && (
//                                     <div className="image-preview">
//                                         <img src={explanationImagePreview} alt="Explanation Preview" style={{ maxWidth: '200px', maxHeight: '150px' }} />
//                                     </div>
//                                 )}
//                             </div>
//                         </div>

//                         {/* Submit Button */}
//                         <button type="submit" className="btn">
//                             Add MCQ
//                         </button>
//                     </form>
//                 </div>
//             </div>
//         </Layout>
//     );
// };

// export default AddMcqs;




















import React, { useState, useEffect } from "react";
import Layout from "../../Components/Layout";
import '../../Styles/PageStyles/CreateCategory.css';
import axios from "axios";
import { toast } from "react-hot-toast";
import { NavLink } from "react-router-dom";
const API_URL = process.env.REACT_APP_API_URL;

const AddMcqs = () => {
    const [subjects, setSubjects] = useState([]);
    const [allChapters, setAllChapters] = useState([]);
    const [allTopics, setAllTopics] = useState([]);
    const [filteredChapters, setFilteredChapters] = useState([]);
    const [filteredTopics, setFilteredTopics] = useState([]);

    const [formData, setFormData] = useState({
        subject: "",
        chapter: "",
        topic: "",
        questionText: "",
        questionImage: "",
        options: ["", "", "", "", ""],
        answer: "",
        explanation: "",
        explanationImage: "",
        difficulty: "medium",
    });

    const [questionImagePreview, setQuestionImagePreview] = useState("");
    const [explanationImagePreview, setExplanationImagePreview] = useState("");

    // Fetch all subjects, chapters, and topics on mount
    useEffect(() => {
        const fetchData = async () => {
            try {
                const subjectRes = await axios.get(`${API_URL}/api/v1/subject/get-subject`);
                const chapterRes = await axios.get(`${API_URL}/api/v1/chapter/get-chapters`);
                const topicRes = await axios.get(`${API_URL}/api/v1/topic/get-topics`);
                console.log(topicRes.data.topics);
                setSubjects(subjectRes.data.subject);
                setAllChapters(chapterRes.data.chapters);
                setAllTopics(topicRes.data.topics);
            } catch (error) {
                console.error("Error fetching data", error);
            }
        };
        fetchData();
    }, []);

    // Filter chapters based on selected subject
    useEffect(() => {
        if (formData.subject) {
            const filtered = allChapters.filter(chapters => chapters.subject._id === formData.subject);
            setFilteredChapters(filtered);
            setFilteredTopics([]); // Reset topics when subject changes
        } else {
            setFilteredChapters([]);
            setFilteredTopics([]);
        }
        setFormData(prev => ({ ...prev, chapter: "", topic: "" })); // Reset selected values
    }, [formData.subject, allChapters]);

    // Filter topics based on selected chapter
    useEffect(() => {
        if (formData.chapter) {
            const filtered = allTopics.filter(topics => topics.chapter._id === formData.chapter);
            setFilteredTopics(filtered);
        } else {
            setFilteredTopics([]);
        }
        setFormData(prev => ({ ...prev, topic: "" })); // Reset selected topic
    }, [formData.chapter, allTopics]);

    // Handle Input Changes
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });

        // Update image previews when the link changes
        if (name === "questionImage") {
            setQuestionImagePreview(value);
        } else if (name === "explanationImage") {
            setExplanationImagePreview(value);
        }
    };

    // Handle Options Change
    const handleOptionChange = (index, value) => {
        const newOptions = [...formData.options];
        newOptions[index] = value;
        setFormData({ ...formData, options: newOptions });
    };

    // Handle Form Submit
    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation for question text and image
        if (formData.questionText && formData.questionImage) {
            toast.error("Please provide either question text or an image, not both.");
            return;
        }
        if (!formData.questionText && !formData.questionImage) {
            toast.error("Please provide either question text or an image.");
            return;
        }

        // Validation for explanation text and image
        if (formData.explanation && formData.explanationImage) {
            toast.error("Please provide either explanation text or an image, not both.");
            return;
        }


        try {
            await axios.post(`${API_URL}/api/v1/mcqs/create-mcq`, formData);
            toast.success("MCQ added successfully!");
            setFormData({
                subject: "",
                chapter: "",
                topic: "",
                questionText: "",
                questionImage: "",
                options: ["", "", "", "", ""],
                answer: "",
                explanation: "",
                explanationImage: "",
                difficulty: "medium",
            });
            setQuestionImagePreview("");
            setExplanationImagePreview("");
        } catch (error) {
            console.error("Error adding MCQ", error);
            toast.error("Something went wrong ");
        }
    };

    return (
        <Layout title={"Add MCQ's"}>
            <div className="btnContain">
                <button className="btn"><NavLink to={"/admin/bulk-import"} className="NavLink">Import MCQ's</NavLink></button>
                <button className="btn"><NavLink to={"/admin/manage-mcqs"} className="NavLink">Manage MCQ's</NavLink></button>
            </div>
            <div className="contentArea">
                <h3 className="bwFormHeadings">Add MCQ's</h3>
                <br />

                <div className="CustomerDetailsFormContainer">
                    <form onSubmit={handleSubmit}>
                        <div className="sameCustomerDetailsFormContainer">
                            {/* Subject Selection */}
                            <div className="FormFieldContainer2">
                                <label>Subject: </label>
                                <select name="subject" value={formData.subject} onChange={handleChange}>
                                    <option value="">Select Subject</option>
                                    {subjects.map((subject) => (
                                        <option key={subject._id} value={subject._id}>
                                            {subject.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Chapter Selection */}
                            <div className="FormFieldContainer2">
                                <label>Chapters: </label>
                                <select
                                    name="chapter"
                                    value={formData.chapter}
                                    onChange={handleChange}
                                    disabled={!formData.subject}
                                >
                                    <option value="">Select Chapter</option>
                                    {filteredChapters.map((chapter) => (
                                        <option key={chapter._id} value={chapter._id}>
                                            {chapter.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Topic Selection */}
                            <div className="FormFieldContainer2">
                                <label>Topics: </label>
                                <select
                                    name="topic"
                                    value={formData.topic}
                                    onChange={handleChange}
                                    disabled={!formData.chapter}
                                >
                                    <option value="">Select Topic</option>
                                    {filteredTopics.map((topic) => (
                                        <option key={topic._id} value={topic._id}>
                                            {topic.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Difficulty Selection */}
                            <div className="FormFieldContainer2">
                                <label>Difficulty: </label>
                                <select name="difficulty" value={formData.difficulty} onChange={handleChange}>
                                    <option value="easy">Easy</option>
                                    <option value="medium">Medium</option>
                                    <option value="hard">Hard</option>
                                </select>
                            </div>
                        </div>

                        {/* Question Input with Image Link Option and Preview */}
                        <div className="mcqQuestionFieldsContainer">
                            <div className="FormFieldContainer2">
                                <label>Question Text: </label>
                                <input
                                    type="text"
                                    name="questionText"
                                    value={formData.questionText}
                                    onChange={handleChange}
                                    placeholder="Enter question text"
                                />
                            </div>

                            <div className="FormFieldContainer2">
                                <label>Question Image Link (Optional): </label>
                                <input
                                    type="text"
                                    name="questionImage"
                                    value={formData.questionImage}
                                    onChange={handleChange}
                                    placeholder="Enter image link"
                                />
                                {questionImagePreview && (
                                    <div className="image-preview">
                                        <img src={questionImagePreview} alt="Question Preview" style={{ maxWidth: '200px', maxHeight: '150px' }} />
                                    </div>
                                )}
                            </div>

                            {/* Options Inputs */}
                            {formData.options.map((option, index) => (
                                <div key={index} className="FormFieldContainer2">
                                    <label>{`Option ${index + 1}: `}</label>
                                    <input
                                        type="text"
                                        value={option}
                                        onChange={(e) => handleOptionChange(index, e.target.value)}
                                    />
                                </div>
                            ))}

                            {/* Answer Input */}
                            <div className="FormFieldContainer2">
                                <label>Answer: </label>
                                <input type="text" name="answer" value={formData.answer} onChange={handleChange} />
                            </div>

                            {/* Explanation Input with Image Link Option and Preview */}
                            <div className="FormFieldContainer2">
                                <label>Explanation: </label>
                                <textarea
                                    rows="2"
                                    name="explanation"
                                    value={formData.explanation}
                                    onChange={handleChange}
                                    placeholder="Enter explanation text"
                                />
                            </div>

                            <div className="FormFieldContainer2">
                                <label>Explanation Image Link (Optional): </label>
                                <input
                                    type="text"
                                    name="explanationImage"
                                    value={formData.explanationImage}
                                    onChange={handleChange}
                                    placeholder="Enter image link for explanation"
                                />
                                {explanationImagePreview && (
                                    <div className="image-preview">
                                        <img src={explanationImagePreview} alt="Explanation Preview" style={{ maxWidth: '200px', maxHeight: '150px' }} />
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button type="submit" className="btn">
                            Add MCQ
                        </button>
                    </form>
                </div>
            </div>
        </Layout>
    );
};

export default AddMcqs;