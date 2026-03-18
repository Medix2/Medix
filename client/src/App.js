import './App.css';
import { ConfigProvider } from 'antd';
import { themeConfig } from './Styles/ThemeConfig';
import ForgotPassword from './Auth/ForgotPassword';
import Login from './Auth/Login';
import Register from './Auth/Register';
import AdminRoute from './Components/Routes/AdminRoute';
import AdminDashboard from './Pages/Admin/AdminDashboard';
import AdminProfileSetting from './Pages/Admin/AdminProfileSetting';
import CreateCategory from './Pages/Admin/CreateCategory';
import AddMcqs from './Pages/Admin/AddMcqs';
import Chapters from './Pages/Admin/Chapters';
import Subject from './Pages/Admin/Subject';
import PageNotFound from './Pages/PageNotFound';
import StudentDashboard from './Pages/Student/StudentDashboard';
import { Routes, Route } from "react-router-dom";
import Topics from './Pages/Admin/Topics';
import ManageMcqs from './Pages/Admin/ManageMcqs';
import StudyMaterial from './Pages/Admin/StudyMaterial';
import ManageStudents from './Pages/Admin/ManageStudents'
import { AuthState } from './Context/AuthContext';
import PrivateRoute from './Components/Routes/PrivateRoute';
import Subscription from './Pages/Admin/Subscription';
import ManageSubscriptions from './Pages/Admin/ManageSubscriptions';
import SubscriptionPlans from './Pages/Student/SubscriptionPlans';
import MySubscriptions from './Pages/Student/MySubscription';
import CategoryPage from './Pages/Student/CategoryPage';
import TopicMCQs from './Pages/Student/TopicMCQs';
import TopicStudyMaterial from './Pages/Student/TopicStudyMaterial';
import StudentProfileSettings from './Pages/Student/StudentProfileSettings';
import BannerUpload from './Pages/Admin/BannerUpload';
import BulkImport from './Pages/Admin/BulkImport';
import TopicMCQsResult from './Pages/Student/TopicMCQsResult';
import TopicMCQsAnswers from './Pages/Student/TopicMCQsAnswers';
import TestSession from './Pages/Admin/TestSession';
import CreateTest from './Pages/Admin/CreateTest';
import TestSessionsPage from './Pages/Student/TestSessionPage';
import TopicTests from './Pages/Student/TopicTests'
import TestMCQsResult from './Pages/Student/TestMCQsResult';
import TestMCQsAnswers from './Pages/Student/TestMCQsAnswers';
import QuizBuilder from './Pages/Student/QuizBuilder';
import AllQuiz from './Pages/Student/AllQuiz';
import AttemptQuiz from './Pages/Student/AttemptQuiz';
import QuizMCQsResult from './Pages/Student/QuizMCQsResult';
import QuizMCQsAnswers from './Pages/Student/QuizMCQsAnswers';
import StudentStata from './Pages/Student/StudentStats';
import StudentStats from './Pages/Student/StudentStats'
import Notifications from './Pages/Student/Notifications';
import Spinner from './Components/Spinner';
import CreateNotification from './Pages/Admin/CreateNotification';
import TestResults from './Pages/Admin/TestResults';
import Lectures from './Pages/Admin/Lectures';
import Leaderboard from './Pages/Student/Leaderboard';
import Flashcards from './Pages/Student/Flashcards';
import SavedQuestions from './Pages/Student/SavedQuestions';
import ManageFlashcards from './Pages/Admin/ManageFlashcards';
import ReportedQuestions from './Pages/Admin/ReportedQuestions';
import Muqabla from './Pages/Student/Muqabla';
import MuqablaBattle from './Pages/Student/MuqablaBattle';
import MuqablaResult from './Pages/Student/MuqablaResult';
import MuqablaLeaderboard from './Pages/Student/MuqablaLeaderboard';
import { MuqablaSocketProvider } from './Context/MuqablaSocketContext';
import BrandingSettings from './Pages/Admin/BrandingSettings';
import TargetGoalSettings from './Pages/Admin/TargetGoalSettings';
import { BrandingProvider } from './Context/BrandingContext';
import { ThemeProvider } from './Context/ThemeContext';
import ResetPassword from './Auth/ResetPassword';
import TalkToMedix from './Pages/Student/TalkToMedix';
import ManageMessages from './Pages/Admin/ManageMessages';
import Updates from './Pages/Student/Updates';
import LiveClass from './Pages/Student/LiveClass';
import ManageUpdates from './Pages/Admin/ManageUpdates';
import PromoCode from './Pages/Admin/PromoCode';
import MaintenanceMode from './Pages/Admin/MaintenanceMode';
import PromotionalMail from './Pages/Admin/PromotionalMail';
import SocialLinks from './Pages/Admin/SocialLinks';
import { GuestProvider } from './Context/GuestContext';

function App() {

  return (
    <ThemeProvider>
      <ConfigProvider theme={themeConfig}>
        <AuthState>
          <BrandingProvider>

          <GuestProvider>
            <Routes>
              <Route path="/admin" element={<AdminRoute />}>
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="notifications" element={<CreateNotification />} />
                <Route path="categories" element={<CreateCategory />} />
                <Route path="subject" element={<Subject />} />
                <Route path="test-sessions" element={<TestSession />} />
                <Route path="test" element={<CreateTest />} />
                <Route path="chapters" element={<Chapters />} />
                <Route path="topics" element={<Topics />} />
                <Route path="add-mcqs" element={<AddMcqs />} />
                <Route path="manage-mcqs" element={<ManageMcqs />} />
                <Route path="study-material" element={<StudyMaterial />} />
                <Route path="lectures" element={<Lectures />} />
                <Route path="subscription" element={<Subscription />} />
                <Route path="manage-subscription" element={<ManageSubscriptions />} />
                <Route path="profile-settings" element={<AdminProfileSetting />} />
                <Route path="manage-students" element={<ManageStudents />} />
                <Route path="test-results" element={<TestResults />} />
                <Route path="banner-upload" element={<BannerUpload />} />
                <Route path="bulk-import" element={<BulkImport />} />
                <Route path="branding" element={<BrandingSettings />} />
                <Route path="target-goal" element={<TargetGoalSettings />} />
                <Route path="flashcards" element={<ManageFlashcards />} />
                <Route path="reported-questions" element={<ReportedQuestions />} />
                <Route path="messages" element={<ManageMessages />} />
                <Route path="updates" element={<ManageUpdates />} />
                <Route path="promo-codes" element={<PromoCode />} />
                <Route path="maintenance" element={<MaintenanceMode />} />
                <Route path="promotional-mail" element={<PromotionalMail />} />
                <Route path="social-links" element={<SocialLinks />} />
              </Route>

              <Route path="/student" element={<PrivateRoute />}>
                <Route path="dashboard" element={<StudentDashboard />} />
                <Route path="subscription-plans" element={<SubscriptionPlans />} />
                <Route path="my-subscription" element={<MySubscriptions />} />
                <Route path="q-bank/:slug" element={<CategoryPage />} />
                <Route path="topic/mcqs/:slug" element={<TopicMCQs />} />
                <Route path="test-session/:slug" element={<TestSessionsPage />} />
                <Route path="test/:slug" element={<TopicTests />} />
                <Route path="topic-mcqs-result/:slug" element={<TopicMCQsResult />} />
                <Route path="topic-mcqs-answers/:slug" element={<TopicMCQsAnswers />} />
                <Route path="test-mcqs-result/:slug" element={<TestMCQsResult />} />
                <Route path="test-mcqs-answers/:slug" element={<TestMCQsAnswers />} />
                <Route path="topic/study-material/:slug" element={<TopicStudyMaterial />} />
                <Route path="quiz-builder" element={<QuizBuilder />} />
                <Route path="quiz" element={<QuizBuilder />} />
                <Route path="attempt-quiz/:quizId" element={<AttemptQuiz />} />
                <Route path="quiz-mcqs-result/:quizId" element={<QuizMCQsResult />} />
                <Route path="quiz-mcqs-answers/:quizId" element={<QuizMCQsAnswers />} />
                <Route path="stats" element={<StudentStats />} />
                <Route path="notifications" element={<Notifications />} />
                <Route path="leaderboard" element={<Leaderboard />} />
                <Route path="flashcards" element={<Flashcards />} />
                <Route path="flashcards/:categorySlug" element={<Flashcards />} />
                <Route path="saved-questions" element={<SavedQuestions />} />
                <Route path="muqabla" element={<MuqablaSocketProvider><Muqabla /></MuqablaSocketProvider>} />
                <Route path="muqabla/battle/:battleId" element={<MuqablaSocketProvider><MuqablaBattle /></MuqablaSocketProvider>} />
                <Route path="muqabla/result/:battleId" element={<MuqablaSocketProvider><MuqablaResult /></MuqablaSocketProvider>} />
                <Route path="muqabla/leaderboard" element={<MuqablaLeaderboard />} />
                <Route path="profile-settings" element={<StudentProfileSettings />} />
                <Route path="talk-to-medix" element={<TalkToMedix />} />
                <Route path="live-class" element={<LiveClass />} />
                <Route path="updates" element={<Updates />} />
              </Route>

              <Route path="*" element={<PageNotFound />} />
              <Route path="/register" element={<Register />} />
              <Route path="/" element={<Login />} />
              {/* <Route path="/" element={<Spinner />} /> */}
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password/:token" element={<ResetPassword />} />
            </Routes>
          </GuestProvider>

          </BrandingProvider>
        </AuthState>
      </ConfigProvider>
    </ThemeProvider>

  );
}

export default App;
