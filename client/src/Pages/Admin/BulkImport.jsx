import React, { useState } from 'react';
import axios from 'axios';
import { toast } from "react-hot-toast";
import Layout from '../../Components/Layout';
import '../../Styles/PageStyles/BulkImport.css';
const API_URL = process.env.REACT_APP_API_URL;

const BulkImport = () => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [progress, setProgress] = useState(0);

    const downloadTemplate = () => {
        const headers = ['Subject', 'Chapter', 'Topic', 'Question', 'QuestionImage', 'Option1', 'Option2', 'Option3', 'Option4', 'Option5', 'Answer', 'Explanation', 'ExplanationImage', 'Difficulty'];
        const sampleRow = ['Biology', 'Cell Biology', 'Cell Structure', 'What is the powerhouse of the cell?', '', 'Mitochondria', 'Nucleus', 'Ribosome', 'Golgi Apparatus', 'Lysosome', 'Mitochondria', 'Mitochondria produces ATP through cellular respiration', '', 'medium'];
        const tableHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"/></head><body><table><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr><tr>${sampleRow.map(c => `<td>${c}</td>`).join('')}</tr></table></body></html>`;
        const blob = new Blob([tableHtml], { type: 'application/vnd.ms-excel' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'mcq_import_template.xls';
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleFileChange = (event) => {
        setSelectedFile(event.target.files[0]);
        setProgress(0);
    };

    const handleUpload = async () => {
        if (!selectedFile) {
            toast.error('Please select an Excel file.');
            return;
        }

        const formData = new FormData();
        formData.append('excelFile', selectedFile);

        setIsLoading(true);
        setProgress(0);

        try {
            const response = await axios.post(`${API_URL}/api/v1/bulk-import/import-excel`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                onUploadProgress: (progressEvent) => {
                    const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    setProgress(pct);
                },
            });
            toast.success(response.data.message);
            setSelectedFile(null);
            setProgress(0);
        } catch (error) {
            console.error('Upload Error:', error);
            if (error.response && error.response.data && error.response.data.message) {
                toast.error(error.response.data.message);
            } else {
                toast.error('Failed to upload file. Please try again.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Layout>
            <div className="bi-page">
                <h2 className="bi-title">Bulk Import System</h2>

                <div className="bi-card">
                    <div className="bi-card-top">
                        <div>
                            <h4 className="bi-card-label">Import from Excel</h4>
                            <p className="bi-card-hint">
                                Columns: <code>Subject, Chapter, Topic, Question, QuestionImage, Option1–5, Answer, Explanation, ExplanationImage, Difficulty</code>
                            </p>
                        </div>
                        <button className="bi-template-btn" onClick={downloadTemplate}>
                            📥 Download Template
                        </button>
                    </div>
                    <div className="bi-upload-row">
                        <input
                            type="file"
                            accept=".xlsx, .xls"
                            onChange={handleFileChange}
                            className="bi-file-input"
                        />
                        <button
                            className="bi-upload-btn"
                            onClick={handleUpload}
                            disabled={isLoading}
                        >
                            {isLoading ? `Uploading... ${progress}%` : 'Import Excel'}
                        </button>
                    </div>

                    {isLoading && (
                        <div className="bi-progress-wrap">
                            <div className="bi-progress-bar">
                                <div className="bi-progress-fill" style={{ width: `${progress}%` }} />
                            </div>
                            <span className="bi-progress-text">{progress}%</span>
                        </div>
                    )}

                    {selectedFile && !isLoading && (
                        <div className="bi-file-info">
                            📄 {selectedFile.name} <span className="bi-file-size">({(selectedFile.size / 1024).toFixed(1)} KB)</span>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default BulkImport;