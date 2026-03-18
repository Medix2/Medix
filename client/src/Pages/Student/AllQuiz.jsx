import React, { useState, useEffect, useContext } from 'react';
import StudentLayout from '../../Components/StudentLayout';
import axios from 'axios';
import { AuthContext } from '../../Context/AuthContext';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {Spin} from 'antd';
const API_URL = process.env.REACT_APP_API_URL;

const AllQuiz = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [auth] = useContext(AuthContext);
  const userId = auth?.user?._id;

  useEffect(() => {
    if (userId) {
      fetchStudentQuizzes();
    }
  }, [userId]);

  const fetchStudentQuizzes = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/v1/quiz/quizzes/${userId}`, {
        headers: {
          Authorization: `Bearer ${auth?.token}`,
        },
      });
      setQuizzes(response.data);
    } catch (error) {
      console.error('Error fetching quizzes:', error);
      toast.error('Failed to fetch quizzes.');
    }
  };

  return (
    <StudentLayout title="My Quizzes">
<h3 className='heading-text text-center'>My Created Quizzes</h3>
      <div>
        {quizzes.length > 0 ? (
          <ul>
            {quizzes.map((quiz) => (
              <li className='contentArea' key={quiz._id}>
                <Link to={`/student/attempt-quiz/${quiz._id}`} className='NavLink indexNum'>
                ❓ {quiz.quizName} - Duration: {quiz.duration} minutes - {quiz.numberOfMcqs} MCQs
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="d-flex justify-content-center">
                        <Spin size="large" />
                    </div>
        )}
      </div>
    </StudentLayout>
  );
};

export default AllQuiz;