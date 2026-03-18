import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../../Components/Layout';
import '../../Styles/PageStyles/CreateCategory.css';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Spin, Input, Select, Button } from 'antd';
const { Search } = Input;
const { Option } = Select;

const API_URL = process.env.REACT_APP_API_URL;

const TestResults = () => {
    const [testResults, setTestResults] = useState([]);
    const [allTests, setAllTests] = useState([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [entriesPerPage, setEntriesPerPage] = useState(20);
    const [totalCount, setTotalCount] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedTestForDownload, setSelectedTestForDownload] = useState(null);

    const formatTime = (seconds) => {
        if (seconds === null || seconds === undefined) {
            return 'N/A';
        }
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const remainingSeconds = seconds % 60;
        const formattedHours = String(hours).padStart(2, '0');
        const formattedMinutes = String(minutes).padStart(2, '0');
        const formattedSeconds = String(remainingSeconds).padStart(2, '0');
        return `${formattedHours}:${formattedMinutes}:${formattedSeconds}`;
    };

    // Server-side paginated fetch
    const fetchTestResults = useCallback(async (page, limit, search) => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: page.toString(),
                limit: limit.toString(),
            });
            if (search) params.append('search', search);

            const response = await axios.get(
                `${API_URL}/api/v1/attempts/admin/test-attempts/results?${params.toString()}`
            );

            const { results, allTests: tests, pagination } = response.data;

            // Process results — add computed fields
            const processedResults = (results || []).map(result => {
                const start = new Date(result.startTime);
                const end = new Date(result.endTime);
                const timeTakenSeconds = result.timeTaken ?? Math.round((end - start) / 1000);
                return {
                    ...result,
                    timeTaken: timeTakenSeconds,
                    date: start.toLocaleDateString(),
                };
            });

            setTestResults(processedResults);
            setTotalCount(pagination?.totalCount || 0);
            setTotalPages(pagination?.totalPages || 1);

            // Only update allTests if we got them
            if (tests && tests.length > 0) {
                const uniqueTests = [...new Map(tests.map(t => [t.name, t])).values()];
                setAllTests(uniqueTests);
            }
        } catch (error) {
            console.error("Error fetching test results:", error);
            if (error.response?.status !== 404) {
                toast.error('Failed to fetch test results.');
            }
            setTestResults([]);
            setTotalCount(0);
            setTotalPages(1);
        } finally {
            setLoading(false);
        }
    }, []);

    // Fetch on page/limit/search change
    useEffect(() => {
        fetchTestResults(currentPage, entriesPerPage, searchQuery);
    }, [currentPage, entriesPerPage, searchQuery, fetchTestResults]);

    // Debounced search
    const [searchInput, setSearchInput] = useState('');
    useEffect(() => {
        const timer = setTimeout(() => {
            setSearchQuery(searchInput);
            setCurrentPage(1);
        }, 500);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const handlePageChange = (pageNumber) => {
        if (pageNumber >= 1 && pageNumber <= totalPages) {
            setCurrentPage(pageNumber);
        }
    };

    const handleEntriesChange = (e) => {
        setEntriesPerPage(Number(e.target.value));
        setCurrentPage(1);
    };

    const handleTestSelectChange = (value) => {
        setSelectedTestForDownload(value);
    };

    const handleDownloadExcel = async () => {
        if (!selectedTestForDownload) {
            toast.error("Please select a test name to download results.");
            return;
        }
        try {
            const response = await axios.get(
                `${API_URL}/api/v1/attempts/admin/test-attempts/download-results?testName=${encodeURIComponent(selectedTestForDownload)}`,
                { responseType: 'blob' }
            );
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${selectedTestForDownload}_results.xlsx`);
            document.body.appendChild(link);
            link.click();
            toast.success(`Downloading results for "${selectedTestForDownload}"...`);
        } catch (error) {
            console.error("Download failed:", error);
            toast.error("Failed to download results.");
        }
    };

    // Calculate display range
    const indexOfFirst = (currentPage - 1) * entriesPerPage + 1;
    const indexOfLast = Math.min(currentPage * entriesPerPage, totalCount);

    return (
        <Layout title={"Test Results"}>
            <div className="contentArea">
                <h3 className='bwFormHeadings'>Manage Test Results</h3><br />

                {/* Search and Download Controls */}
                <div className="mb-3 d-flex justify-content-between align-items-center flex-wrap">
                    <Search
                        placeholder="Search by Test Name or Student Name"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        onSearch={(value) => {
                            setSearchQuery(value);
                            setCurrentPage(1);
                        }}
                        allowClear
                        style={{ width: 300, marginBottom: '10px' }}
                    />
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '10px' }}>
                        <Select
                            placeholder="Select Test to Download"
                            style={{ width: 250 }}
                            onChange={handleTestSelectChange}
                            value={selectedTestForDownload}
                            allowClear
                        >
                            {allTests.map(test => (
                                <Option key={test._id} value={test.name}>
                                    {test.name}
                                </Option>
                            ))}
                        </Select>
                        <Button
                            type="primary"
                            onClick={handleDownloadExcel}
                            disabled={!selectedTestForDownload}
                        >
                            Download Excel
                        </Button>
                    </div>
                </div>

                {/* Test Results Table */}
                {loading ? (
                    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
                        <Spin size="large" />
                    </div>
                ) : (
                    <table className='UserTable mt-2'>
                        <thead>
                            <tr>
                                <th>Student Name</th>
                                <th>Student Email</th>
                                <th>Test</th>
                                <th>Score</th>
                                <th>Time Taken (HH:MM:SS)</th>
                                <th>Start Time</th>
                                <th>End Time</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {testResults.length > 0 ? (
                                testResults.map((result) => (
                                    <tr key={result.attemptId}>
                                        <td>{result.studentName}</td>
                                        <td>{result.studentEmail}</td>
                                        <td>{result.testName}</td>
                                        <td>{result.score}</td>
                                        <td>{formatTime(result.timeTaken)}</td>
                                        <td>{result.startTime ? new Date(result.startTime).toLocaleString() : 'N/A'}</td>
                                        <td>{result.endTime ? new Date(result.endTime).toLocaleString() : 'N/A'}</td>
                                        <td>{result.date}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={8} style={{ textAlign: 'center' }}>
                                        {searchQuery ? `No results found for "${searchQuery}".` : 'No test results found.'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}

                {/* Pagination */}
                <div className='tfootcontainer'>
                    <div className='tablePagination'>
                        <button
                            className='btn'
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                        >
                            Previous
                        </button>
                        <span> {currentPage} of {totalPages} </span>
                        <button
                            className='btn'
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                        >
                            Next
                        </button>
                    </div>
                    <div className='entriesPagination'>
                        {totalCount > 0
                            ? `Showing ${indexOfFirst} to ${indexOfLast} of ${totalCount} entries`
                            : 'No entries'}, displaying &nbsp;
                        <select onChange={handleEntriesChange} value={entriesPerPage}>
                            <option value={10}>10</option>
                            <option value={20}>20</option>
                            <option value={50}>50</option>
                            <option value={100}>100</option>
                        </select>
                        Entries
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default TestResults;