import React, { useState, useEffect } from 'react';
import StudentLayout from '../../Components/StudentLayout';
import { Navigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Modal } from 'antd'; // Import Modal from antd
import '../../Styles/PageStyles/CategoryPage.css'; // Assuming your existing CSS for layout

const API_URL = process.env.REACT_APP_API_URL;

const TopicStudyMaterials = () => {
    const { slug } = useParams();
    const [topic, setTopic] = useState(null);
    const [studyMaterials, setStudyMaterials] = useState([]);
    const [isPdfViewerOpen, setIsPdfViewerOpen] = useState(false);
    const [currentPdfUrl, setCurrentPdfUrl] = useState('');

    useEffect(() => {
        const fetchTopicAndStudyMaterials = async () => {
            try {
                // Fetch topic details using the slug
                const topicResponse = await axios.get(`${API_URL}/api/v1/topic/single-topic/${slug}`);
                const topicData = topicResponse.data.topic;
                setTopic(topicData);

                if (topicData.studyMaterial && topicData.studyMaterial.length > 0) {
                    // Fetch details for each study material by its ID
                    const studyMaterialPromises = topicData.studyMaterial.map(async (materialId) => {
                        try {
                            const materialResponse = await axios.get(`${API_URL}/api/v1/material/single-material/${materialId}`);
                            return materialResponse.data;
                        } catch (materialError) {
                            console.error(`Error fetching study material with ID ${materialId}:`, materialError);
                            toast.error(`Failed to load material ${materialId}.`);
                            return null;
                        }
                    });

                    // Wait for all material fetches to complete and filter out nulls
                    const fetchedMaterials = (await Promise.all(studyMaterialPromises)).filter(material => material !== null);
                    setStudyMaterials(fetchedMaterials);
                    console.log(fetchedMaterials);
                } else {
                    setStudyMaterials([]);
                }
            } catch (error) {
                toast.error("Failed to fetch topic or study materials.");
                console.error('Error fetching topic or study materials:', error);
            }
        };

        fetchTopicAndStudyMaterials();
    }, [slug]);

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
            setIsPdfViewerOpen(true);
        } else {
            toast.error("No valid PDF URL found for this material.");
        }
    };

    // const openPdfViewer = (material) => {
    //     let url = '';
    //     if (material.file_url) {
    //         url = material.file_url;
    //     } else if (material.pdf_link && material.file_url === null) {
    //          url = material.pdf_link.replace('/view', '/preview');
    //     }

    //     if (url) {
    //         Navigate(url); // ✅ Directly open in new tab
    //     } else {
    //         toast.error("No valid PDF URL found for this material.");
    //     }
    // };



    if (!topic) {
        return <StudentLayout title="Loading...">Loading topic data...</StudentLayout>;
    }

    if (studyMaterials.length === 0) {
        return <StudentLayout title={`${topic.name} Materials`}>No Study Materials Found for this topic.</StudentLayout>;
    }

    return (
        <StudentLayout title={`${topic.name} Study Materials`}>
            <div className="container mt-4">
                <div className="row">
                    {studyMaterials.map((material, index) => (
                        <div key={material._id} className="col-md-3 mb-4">
                            <div className="h-100">
                                <div className="contentArea d-flex flex-column">
                                    <h5 className=""><span className='indexNum'>{index + 1}.</span> {material.title}</h5>
                                    <p className="">{material.description}</p>
                                    <button
                                        onClick={
                                            () => {
                                            openPdfViewer(material);
                                        }
                                    }
                                        className="btn mt-3"
                                    >
                                        Open Material
                                    </button>
                                    <p> {material.file_url || "No file URL"}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <Modal
                title="Study Material Viewer"
                open={isPdfViewerOpen}
                onCancel={() => {
                    setIsPdfViewerOpen(false);
                    setCurrentPdfUrl('');
                }}
                footer={null}
                width="90%"
                style={{ top: 20 }}
                bodyStyle={{ height: '80vh', padding: 0 }}
            >
                {currentPdfUrl ? (
                    <iframe
                        src={currentPdfUrl}
                        width="100%"
                        height="100%"
                        style={{ border: 'none' }}
                        title="Study Material PDF"
                        sandbox="allow-scripts allow-same-origin allow-presentation"
                    />
                ) : (
                    <div style={{ textAlign: 'center', padding: '20px' }}>
                        <p>No PDF content available to display.</p>
                    </div>
                )}
            </Modal>

        </StudentLayout>
    );
};

export default TopicStudyMaterials;
