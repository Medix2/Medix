import React, { useState, useEffect } from 'react';
import Layout from '../../Components/Layout';
import '../../Styles/PageStyles/CreateCategory.css';
import { FaRegEdit } from "react-icons/fa";
import { FaRegTrashCan } from "react-icons/fa6";
import axios from 'axios';
import { toast } from "react-hot-toast";
import { Modal } from "antd";
const API_URL = process.env.REACT_APP_API_URL;

const TestSession = () => {
  const [name, setName] = useState("");
  const [testSession, settestSession] = useState([]);
  const [updatedName, setUpdatedName] = useState("");
  const [visible, setVisible] = useState(false);
  const [selected, setSelected] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage, setEntriesPerPage] = useState(10);

  // Pagination logic
  const indexOfLasttestSession = currentPage * entriesPerPage;
  const indexOfFirsttestSession = indexOfLasttestSession - entriesPerPage;
  const currenttestSession = testSession.slice(indexOfFirsttestSession, indexOfLasttestSession);
  const totalPages = Math.ceil(testSession.length / entriesPerPage);

  const handlePageChange = (pageNumber) => setCurrentPage(pageNumber);
  const handleEntriesChange = (e) => {
    setEntriesPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  // Create testSession
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post(`${API_URL}/api/v1/test-session/create-testSession`, {
        name,
      });
      if (data?.success) {
        toast.success(`${name} is successfully added`);
        setName("");
        await getAlltestSession();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong in input form");
    }
  };

  // Get all testSession
  const getAlltestSession = async (req, res) => {
    try {
      const { data } = await axios.get(`${API_URL}/api/v1/test-session/get-testSession`);
      if (data?.success) {
        settestSession(data.testSession);
      }
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong in getting testSession");
    }
  };

  useEffect(() => {
    getAlltestSession();
  }, []);

  // Update testSession
  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!selected) return toast.error("No testSession selected");
    try {
      const { data } = await axios.put(
        `${API_URL}/api/v1/test-session/update-testSession/${selected._id}`,
        { name: updatedName }
      );
      if (data?.success) {
        toast.success(`${updatedName} is updated`);
        setSelected(null);
        setUpdatedName("");
        setVisible(false);
        await getAlltestSession();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong");
    }
  };

  // Delete testSession
  const handleDelete = async (id) => {
    try {
      const { data } = await axios.delete(
        `${API_URL}/api/v1/test-session/delete-testSession/${id}`
      );
      if (data.success) {
        toast.success(`testSession is deleted`);
        await getAlltestSession();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error("Something went wrong");
    }
  };

  // Toggle timer choice
  const handleToggleTimerChoice = async (session) => {
    try {
      const { data } = await axios.put(
        `${API_URL}/api/v1/test-session/update-testSession/${session._id}`,
        { name: session.name, allowTimerChoice: !session.allowTimerChoice }
      );
      if (data?.success) {
        toast.success(`Timer choice ${!session.allowTimerChoice ? 'enabled' : 'disabled'}`);
        await getAlltestSession();
      }
    } catch (error) {
      toast.error("Failed to toggle timer choice");
    }
  };

  return (
    <Layout title={"testSession"}>
      <div className='contentArea'>
        <h3 className='bwFormHeadings'>Add testSession</h3><br />

        <div className='CustomerDetailsFormContainer'>
          <form onSubmit={handleSubmit}>
            <div className='sameCustomerDetailsFormContainer'>
              <div className='FormFieldContainer2'>
                <label>Name: </label>
                <input type='text' value={name} onChange={(e) => setName(e.target.value)} />
              </div>
            </div>
            <button type='submit' className='btn'>Add testSession</button>
          </form>
        </div>
      </div>

      <h3 className='bwFormHeadings mt-5'>Manage testSession</h3><br />
      <table className='UserTable'>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Timer Choice</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {currenttestSession.map((testSession) => (
            <tr key={testSession._id}>
              <td>{testSession._id}</td>
              <td>{testSession.name}</td>
              <td>
                <div
                  onClick={() => handleToggleTimerChoice(testSession)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    cursor: 'pointer',
                    padding: '0.3rem 0.8rem',
                    borderRadius: '20px',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    background: testSession.allowTimerChoice ? '#dcfce7' : '#fee2e2',
                    color: testSession.allowTimerChoice ? '#16a34a' : '#dc2626',
                    transition: 'all 0.2s',
                  }}
                >
                  {testSession.allowTimerChoice ? '✅ ON' : '❌ OFF'}
                </div>
              </td>
              <td className="actions">
                <div onClick={() => {
                  setVisible(true);
                  setUpdatedName(testSession.name);
                  setSelected(testSession);
                }} className='actionBtn'>
                  <FaRegEdit />
                </div>
                <div onClick={() => handleDelete(testSession._id)} className='actionTrashBtn'>
                  <FaRegTrashCan />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination and Entries */}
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
          Showing {indexOfFirsttestSession + 1} to {Math.min(indexOfLasttestSession, testSession.length)} of {testSession.length} entries, displaying &nbsp;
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
        onCancel={() => setVisible(false)}
        footer={null}
        visible={visible}
      >
        <form onSubmit={handleUpdate}>
          <div className="mb-3 mt-2">
            <h4 className="mb-4 text-center">Update testSession</h4>
            <input
              type="text"
              className="form-control"
              placeholder="Enter new category"
              value={updatedName}
              onChange={(e) => setUpdatedName(e.target.value)}
            />
          </div>
          <div className="mb-3 ">
            <button type="submit" className="btn blue-btn ">
              Update testSession
            </button>
          </div>
        </form>

      </Modal>

    </Layout>
  );
};

export default TestSession;
