import React, { useState, useContext, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from "axios";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { AuthContext } from "../Context/AuthContext";
import { useGuest } from "../Context/GuestContext";
import { LuUser } from 'react-icons/lu';
import '../Styles/PageStyles/Leaderboard.css';
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const Login = () => {

    const [auth, setAuth] = useContext(AuthContext);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [quranAyah, setQuranAyah] = useState({ arabic: "", english: "", urdu: "", reference: "" });
    const [leaderboard, setLeaderboard] = useState([]);
    const [showQuranPopup, setShowQuranPopup] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [loadingProgress, setLoadingProgress] = useState(0);
    const { enterGuestMode } = useGuest();
    const navigate = useNavigate();

    // Enable body scrolling on login page & force light theme
    useEffect(() => {
        document.body.classList.add('login-page-body');
        // Force light theme on auth pages regardless of user preference
        const prevTheme = document.documentElement.getAttribute('data-theme');
        document.documentElement.setAttribute('data-theme', 'light');
        return () => {
            document.body.classList.remove('login-page-body');
            if (prevTheme) document.documentElement.setAttribute('data-theme', prevTheme);
        };
    }, []);

    // Daily Quran verses fallback pool (rotates daily)
    const dailyVerses = [
        { arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", urdu: "شروع اللہ کے نام سے جو بڑا مہربان نہایت رحم والا ہے", english: "In the name of Allah, the Most Gracious, the Most Merciful", reference: "Surah Al-Fatiha (1:1)" },
        { arabic: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ", urdu: "سب تعریف اللہ کے لیے ہے جو تمام جہانوں کا پالنے والا ہے", english: "All praise is due to Allah, Lord of the worlds", reference: "Surah Al-Fatiha (1:2)" },
        { arabic: "إِنَّ مَعَ الْعُسْرِ يُسْرًا", urdu: "بے شک مشکل کے ساتھ آسانی ہے", english: "Indeed, with hardship comes ease", reference: "Surah Ash-Sharh (94:6)" },
        { arabic: "وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ", urdu: "اور جو اللہ پر بھروسہ کرے تو وہ اسے کافی ہے", english: "And whoever relies upon Allah – then He is sufficient for him", reference: "Surah At-Talaq (65:3)" },
        { arabic: "فَاذْكُرُونِي أَذْكُرْكُمْ", urdu: "پس تم مجھے یاد کرو میں تمہیں یاد کروں گا", english: "So remember Me; I will remember you", reference: "Surah Al-Baqarah (2:152)" },
        { arabic: "وَقُل رَّبِّ زِدْنِي عِلْمًا", urdu: "اور کہو اے میرے رب! مجھے علم میں اضافہ فرما", english: "And say, My Lord, increase me in knowledge", reference: "Surah Ta-Ha (20:114)" },
        { arabic: "إِنَّ اللَّهَ مَعَ الصَّابِرِينَ", urdu: "بے شک اللہ صبر کرنے والوں کے ساتھ ہے", english: "Indeed, Allah is with the patient", reference: "Surah Al-Baqarah (2:153)" },
        { arabic: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ", urdu: "اے ہمارے رب! ہمیں دنیا میں بھلائی دے اور آخرت میں بھی بھلائی دے اور ہمیں آگ کے عذاب سے بچا", english: "Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire", reference: "Surah Al-Baqarah (2:201)" },
        { arabic: "لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا", urdu: "اللہ کسی جان پر اس کی طاقت سے زیادہ بوجھ نہیں ڈالتا", english: "Allah does not burden a soul beyond that it can bear", reference: "Surah Al-Baqarah (2:286)" },
        { arabic: "وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰ", urdu: "اور عنقریب تیرا رب تجھے اتنا دے گا کہ تو راضی ہو جائے گا", english: "And your Lord is going to give you, and you will be satisfied", reference: "Surah Ad-Duha (93:5)" },
        { arabic: "وَهُوَ مَعَكُمْ أَيْنَ مَا كُنتُمْ", urdu: "اور وہ تمہارے ساتھ ہے جہاں بھی تم ہو", english: "And He is with you wherever you are", reference: "Surah Al-Hadid (57:4)" },
        { arabic: "ادْعُونِي أَسْتَجِبْ لَكُمْ", urdu: "مجھ سے دعا کرو میں تمہاری دعا قبول کروں گا", english: "Call upon Me; I will respond to you", reference: "Surah Ghafir (40:60)" },
        { arabic: "وَمَا تَوْفِيقِي إِلَّا بِاللَّهِ", urdu: "اور میری توفیق صرف اللہ کی طرف سے ہے", english: "And my success is not but through Allah", reference: "Surah Hud (11:88)" },
        { arabic: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا", urdu: "بے شک تکلیف کے ساتھ آسانی ہے", english: "For indeed, with hardship will be ease", reference: "Surah Ash-Sharh (94:5)" },
        { arabic: "قُلْ هُوَ اللَّهُ أَحَدٌ", urdu: "کہو وہ اللہ ایک ہے", english: "Say, He is Allah, the One", reference: "Surah Al-Ikhlas (112:1)" },
        { arabic: "وَنُنَزِّلُ مِنَ الْقُرْآنِ مَا هُوَ شِفَاءٌ وَرَحْمَةٌ لِّلْمُؤْمِنِينَ", urdu: "اور ہم قرآن میں وہ چیز نازل کرتے ہیں جو مومنوں کے لیے شفا اور رحمت ہے", english: "And We send down of the Quran that which is healing and mercy for the believers", reference: "Surah Al-Isra (17:82)" },
        { arabic: "رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي", urdu: "اے میرے رب! میرا سینہ کھول دے اور میرے کام آسان کر دے", english: "My Lord, expand for me my chest and ease for me my task", reference: "Surah Ta-Ha (20:25-26)" },
        { arabic: "وَاصْبِرْ فَإِنَّ اللَّهَ لَا يُضِيعُ أَجْرَ الْمُحْسِنِينَ", urdu: "اور صبر کرو بے شک اللہ نیکو کاروں کا اجر ضائع نہیں کرتا", english: "And be patient, for indeed Allah does not allow to be lost the reward of those who do good", reference: "Surah Hud (11:115)" },
        { arabic: "إِنَّا فَتَحْنَا لَكَ فَتْحًا مُّبِينًا", urdu: "بے شک ہم نے تمہارے لیے ایک کھلی فتح کا فیصلہ کر دیا", english: "Indeed, We have given you a clear conquest", reference: "Surah Al-Fath (48:1)" },
        { arabic: "يَا أَيُّهَا الَّذِينَ آمَنُوا اسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ", urdu: "اے ایمان والو! صبر اور نماز سے مدد لو", english: "O you who believe, seek help through patience and prayer", reference: "Surah Al-Baqarah (2:153)" },
        { arabic: "وَكَانَ اللَّهُ بِكُلِّ شَيْءٍ عَلِيمًا", urdu: "اور اللہ ہر چیز کو جاننے والا ہے", english: "And Allah is ever, of all things, Knowing", reference: "Surah Al-Ahzab (33:40)" },
        { arabic: "وَلَا تَيْأَسُوا مِن رَّوْحِ اللَّهِ", urdu: "اور اللہ کی رحمت سے ناامید نہ ہو", english: "And do not despair of relief from Allah", reference: "Surah Yusuf (12:87)" },
        { arabic: "حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ", urdu: "اللہ ہمارے لیے کافی ہے اور وہ بہترین کارساز ہے", english: "Sufficient for us is Allah, and He is the best Disposer of affairs", reference: "Surah Aal-e-Imran (3:173)" },
        { arabic: "يَرْفَعِ اللَّهُ الَّذِينَ آمَنُوا مِنكُمْ وَالَّذِينَ أُوتُوا الْعِلْمَ دَرَجَاتٍ", urdu: "اللہ تم میں سے ایمان والوں اور علم والوں کے درجات بلند کرے گا", english: "Allah will raise those who have believed among you and those who were given knowledge, by degrees", reference: "Surah Al-Mujadila (58:11)" },
        { arabic: "وَإِلَىٰ رَبِّكَ فَارْغَبْ", urdu: "اور اپنے رب کی طرف رغبت کر", english: "And to your Lord direct your longing", reference: "Surah Ash-Sharh (94:8)" },
        { arabic: "رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا", urdu: "اے ہمارے رب! ہمارے دلوں کو ٹیڑھا نہ کر جب تو نے ہمیں ہدایت دی", english: "Our Lord, let not our hearts deviate after You have guided us", reference: "Surah Aal-e-Imran (3:8)" },
        { arabic: "إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ", urdu: "بے شک اعمال کا دارومدار نیتوں پر ہے", english: "Actions are but by intentions", reference: "Hadith - Sahih Al-Bukhari" },
        { arabic: "وَمَا خَلَقْتُ الْجِنَّ وَالْإِنسَ إِلَّا لِيَعْبُدُونِ", urdu: "اور میں نے جن اور انسان کو صرف اپنی عبادت کے لیے پیدا کیا", english: "And I did not create jinn and mankind except to worship Me", reference: "Surah Adh-Dhariyat (51:56)" },
        { arabic: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ", urdu: "جان لو کہ اللہ کی یاد سے دل سکون پاتے ہیں", english: "Verily, in the remembrance of Allah do hearts find rest", reference: "Surah Ar-Ra'd (13:28)" },
        { arabic: "وَاللَّهُ خَيْرُ الرَّازِقِينَ", urdu: "اور اللہ بہترین رزق دینے والا ہے", english: "And Allah is the best of providers", reference: "Surah Al-Jumu'ah (62:11)" },
    ];

    // Fetch dynamic data
    useEffect(() => {
        // Fetch Daily Quran Ayah
        const fetchDailyAyah = async () => {
            const today = new Date();
            const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / 1000 / 60 / 60 / 24);

            try {
                const ayahNumber = (dayOfYear % 6236) + 1;
                const { data } = await axios.get(`https://api.alquran.cloud/v1/ayah/${ayahNumber}/editions/quran-uthmani,en.asad,ur.maududi`);

                if (data?.data) {
                    setQuranAyah({
                        arabic: data.data[0].text,
                        english: data.data[1].text,
                        urdu: data.data[2].text,
                        reference: `Surah ${data.data[0].surah.englishName} (${data.data[0].surah.number}:${data.data[0].numberInSurah})`
                    });
                } else {
                    setQuranAyah(dailyVerses[dayOfYear % dailyVerses.length]);
                }
            } catch (error) {
                console.error("Error fetching Quran ayah", error);
                setQuranAyah(dailyVerses[dayOfYear % dailyVerses.length]);
            }
        };

        // Fetch Leaderboard
        const fetchLeaderboard = async () => {
            try {
                const { data } = await axios.get(`${API_URL}/api/v1/leaderboard/rankings`, {
                    params: { period: 'all' }
                });
                if (data?.success && data?.leaderboard) {
                    setLeaderboard(data.leaderboard.slice(0, 5));
                } else {
                    setLeaderboard([]);
                }
            } catch (error) {
                console.error("Error fetching leaderboard", error);
                setLeaderboard([]);
            }
        };

        fetchDailyAyah();
        fetchLeaderboard();
    }, []);

    // form function
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setLoadingProgress(0);

        // Simulate progress while waiting for API
        let progress = 0;
        const progressInterval = setInterval(() => {
            progress += Math.random() * 15 + 5;
            if (progress > 85) progress = 85;
            setLoadingProgress(Math.round(progress));
        }, 300);

        try {
            const res = await axios.post(`${API_URL}/api/v1/auth/login`, {
                email,
                password,
            });

            clearInterval(progressInterval);

            if (res && res.data.success) {
                // Animate to 100%
                setLoadingProgress(100);
                toast.success(res.data && res.data.message);
                setAuth({
                    ...auth,
                    user: res.data.user,
                    token: res.data.token,
                });
                localStorage.setItem("auth", JSON.stringify(res.data));

                // Short delay to show 100% before navigating
                setTimeout(() => {
                    setIsLoading(false);
                    if (res.data.user.role === 1) {
                        navigate("/admin/dashboard");
                    } else if (res.data.user.role === 0) {
                        navigate("/student/dashboard");
                    } else {
                        navigate("/");
                    }
                }, 600);
            } else {
                setIsLoading(false);
                setLoadingProgress(0);
                toast.error(res.data.message);
            }
        } catch (error) {
            clearInterval(progressInterval);
            setIsLoading(false);
            setLoadingProgress(0);
            console.error(error);
            toast.error("Something went wrong");
        }
    };

    return (
        <div>
            <Toaster />

            {/* Login Loading Overlay */}
            {isLoading && (
                <div style={{
                    position: 'fixed',
                    top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(255, 255, 255, 0.92)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 9999,
                    gap: '1.5rem'
                }}>
                    {/* Circular Progress */}
                    <div style={{ position: 'relative', width: '120px', height: '120px' }}>
                        <svg width="120" height="120" viewBox="0 0 120 120" style={{ transform: 'rotate(-90deg)' }}>
                            <circle cx="60" cy="60" r="52" fill="none" stroke="#e2e8f0" strokeWidth="8" />
                            <circle
                                cx="60" cy="60" r="52" fill="none"
                                stroke="url(#loginGradient)" strokeWidth="8"
                                strokeLinecap="round"
                                strokeDasharray={`${2 * Math.PI * 52}`}
                                strokeDashoffset={`${2 * Math.PI * 52 * (1 - loadingProgress / 100)}`}
                                style={{ transition: 'stroke-dashoffset 0.3s ease' }}
                            />
                            <defs>
                                <linearGradient id="loginGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="#8b5cf6" />
                                    <stop offset="100%" stopColor="#f43f5e" />
                                </linearGradient>
                            </defs>
                        </svg>
                        <div style={{
                            position: 'absolute',
                            top: '50%', left: '50%',
                            transform: 'translate(-50%, -50%)',
                            fontSize: '1.5rem',
                            fontWeight: 800,
                            color: '#1e293b'
                        }}>
                            {loadingProgress}%
                        </div>
                    </div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 600, color: '#334155' }}>
                        {loadingProgress < 50 ? 'Verifying credentials...' : 
                         loadingProgress < 100 ? 'Setting up your portal...' : 
                         'Welcome! Redirecting...'}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Please wait</div>
                </div>
            )}

            {/* Daily Quran Ayah Popup */}
            {showQuranPopup && (
                <div className="glass-premium animate-slide-up" style={{
                    position: 'fixed',
                    top: '20px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 1000,
                    maxWidth: '800px',
                    width: '90%',
                    padding: '20px 30px',
                    borderRadius: '24px',
                    textAlign: 'center',
                    border: '1px solid rgba(244, 63, 94, 0.2)',
                }}>
                    <div style={{ position: 'relative' }}>
                        {/* Close Button */}
                        <button
                            onClick={() => setShowQuranPopup(false)}
                            className="btn-premium-3d"
                            style={{
                                position: 'absolute',
                                top: '-10px',
                                right: '-15px',
                                width: '32px',
                                height: '32px',
                                padding: '0',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                borderRadius: '50%',
                                fontSize: '18px'
                            }}
                        >
                            ×
                        </button>

                        <div style={{
                            fontSize: '0.75rem',
                            color: 'var(--color-primary)',
                            fontWeight: '800',
                            letterSpacing: '2px',
                            marginBottom: '12px',
                            textTransform: 'uppercase'
                        }}>
                            📖 Daily Quran Verse
                        </div>

                        {/* Arabic Text */}
                        <div style={{
                            fontSize: '1.75rem',
                            fontFamily: "'Amiri', 'Traditional Arabic', serif",
                            color: '#1e293b',
                            marginBottom: '12px',
                            lineHeight: '2.2',
                            direction: 'rtl',
                            padding: '10px 0',
                            borderBottom: '1px solid rgba(244, 63, 94, 0.15)'
                        }}>
                            {quranAyah.arabic}
                        </div>

                        {/* Urdu Translation */}
                        <div style={{
                            fontSize: '1.1rem',
                            fontFamily: 'Noto Nastaliq Urdu, serif',
                            color: '#475569',
                            marginBottom: '6px',
                            lineHeight: '1.9',
                            direction: 'rtl'
                        }}>
                            {quranAyah.urdu}
                        </div>

                        {/* English Translation */}
                        <div style={{
                            fontSize: '0.95rem',
                            color: '#64748b',
                            fontStyle: 'italic',
                            marginBottom: '10px',
                            lineHeight: '1.6'
                        }}>
                            {quranAyah.english}
                        </div>

                        {/* Reference */}
                        <div style={{
                            fontSize: '0.8rem',
                            color: 'var(--color-primary)',
                            fontWeight: '700',
                            marginTop: '10px'
                        }}>
                            {quranAyah.reference}
                        </div>
                    </div>
                </div>
            )}

            <div className='PageContentCenter login-animated-bg' style={{ padding: '2rem 0' }}>
                {/* Background Objects */}
                <div className="bg-animated-object bg-blur-circle" style={{ width: '400px', height: '400px', background: 'rgba(244, 63, 94, 0.08)', top: '-100px', left: '-100px' }}></div>
                <div className="bg-animated-object bg-blur-circle" style={{ width: '300px', height: '300px', background: 'rgba(139, 92, 246, 0.06)', bottom: '50px', right: '10%', animationDelay: '-5s' }}></div>

                {/* Animated Icons */}
                <div className="bg-animated-object" style={{ top: '15%', left: '10%' }}>
                    <span className="bg-icon-object dna">🧬</span>
                </div>
                <div className="bg-animated-object" style={{ bottom: '20%', left: '5%' }}>
                    <span className="bg-icon-object globe">🌍</span>
                </div>
                <div className="bg-animated-object" style={{ top: '10%', right: '15%' }}>
                    <span className="bg-icon-object sparkle">✨</span>
                </div>
                <div className="bg-animated-object" style={{ bottom: '15%', right: '5%' }}>
                    <span className="bg-icon-object dna" style={{ animationDelay: '-8s' }}>🧬</span>
                </div>
                <div className="bg-animated-object" style={{ top: '40%', left: '50%', transform: 'translateX(-50%)' }}>
                    <span className="bg-icon-object sparkle" style={{ animationDelay: '-2s' }}>✨</span>
                </div>
                <div className="bg-animated-object" style={{ bottom: '40%', right: '25%' }}>
                    <span className="bg-icon-object globe" style={{ animationDelay: '-12s' }}>🧪</span>
                </div>


                <div className="container" style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'center',
                    minHeight: '100vh',
                    maxWidth: '1200px',
                    flexDirection: 'column',
                    margin: '0 auto',
                    background: 'transparent',
                    border: 'none',
                    boxShadow: 'none',
                    backdropFilter: 'none',
                    WebkitBackdropFilter: 'none',
                    height: 'auto',
                    overflow: 'visible'
                }}>

                    {/* Centered Branding - Clean Text Only */}
                    <div style={{
                        textAlign: 'center',
                        marginBottom: '3rem',
                        width: '100%',
                        animation: 'fadeInUp 0.8s ease-out',
                    }}>
                        <img
                            src="https://media3.giphy.com/media/v1.Y2lkPTZjMDliOTUyeW5hNWx6NDE1N3Ixenh5aG1vd3A2ODhwdnN0NjF0eWg0aGFuajFhaSZlcD12MV9zdGlja2Vyc19zZWFyY2gmY3Q9cw/QTmXYi2NqjduMDcndP/giphy.gif"
                            alt="Decorative Sticker"
                            className="animate-jump"
                            style={{
                                width: '180px',
                                height: 'auto',
                                marginBottom: '0.5rem',
                                filter: 'drop-shadow(0 0 10px rgba(244, 63, 94, 0.2))'
                            }}
                        />
                        <h1 className="gradient-text-animated" style={{
                            fontSize: '6rem',
                            marginBottom: '0.5rem',
                            lineHeight: 1.1,
                            fontFamily: "'Outfit', sans-serif",
                            fontWeight: '800',
                        }}>
                            Medix Prep Point
                        </h1>
                        <p style={{
                            fontSize: '1rem',
                            color: '#64748b',
                            maxWidth: '700px',
                            margin: '0 auto',
                            lineHeight: '1.6'
                        }}>
                            Your Pathway to Success in <span style={{ color: '#f43f5e', fontWeight: 600 }}>MDCAT</span>, <span style={{ color: '#f43f5e', fontWeight: 600 }}>NUMS</span>, <span style={{ color: '#f43f5e', fontWeight: 600 }}>AFNS</span>, <span style={{ color: '#f43f5e', fontWeight: 600 }}>AMC</span>, <span style={{ color: '#f43f5e', fontWeight: 600 }}>PMA</span>, <span style={{ color: '#f43f5e', fontWeight: 600 }}>PAF</span>, <span style={{ color: '#f43f5e', fontWeight: 600 }}>NCAT</span>, <span style={{ color: '#f43f5e', fontWeight: 600 }}>MBBS</span> & Other Entrance Exams.
                        </p>
                    </div>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '2rem',
                        width: '100%',
                        alignItems: 'start'
                    }}>
                        {/* Left Side - Login Form */}
                        <div className="leftSide animate-slide-up stagger-1">
                            <form className="formContainer card-premium-3d" onSubmit={handleSubmit} style={{
                                padding: '2.5rem',
                                border: '1px solid rgba(0, 0, 0, 0.08)',
                                background: 'rgba(255, 255, 255, 0.85)',
                                backdropFilter: 'blur(20px)',
                                WebkitBackdropFilter: 'blur(20px)',
                                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)'
                            }}>
                                <div style={{ marginBottom: '1.8rem' }}>
                                    <h4 style={{ fontSize: '1.8rem', marginBottom: '0.4rem', fontWeight: 800, color: '#1e293b', letterSpacing: '-0.03em' }}>Welcome Back</h4>
                                    <span style={{ fontSize: '0.95rem', color: '#64748b', fontWeight: 500 }}>Enter your credentials to access your personalized portal.</span>
                                </div>

                                <div className="InputFieldContainer" style={{ marginBottom: '1.25rem' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 600, color: '#334155' }}>Email Address</label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        id="email"
                                        required
                                        className="InputField"
                                        placeholder="name@example.com"
                                        name="email"
                                    />
                                </div>
                                <div className="InputFieldContainer" style={{ marginBottom: '1.5rem' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 600, color: '#334155' }}>Password</label>
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        id="password"
                                        required
                                        className="InputField"
                                        placeholder="••••••••"
                                        name="password"
                                    />
                                </div>

                                <button type="submit" className="btn-premium-3d" disabled={isLoading} style={{
                                    width: '100%',
                                    height: '56px',
                                    fontSize: '1.1rem',
                                    marginTop: '1rem',
                                    opacity: isLoading ? 0.7 : 1,
                                    cursor: isLoading ? 'not-allowed' : 'pointer'
                                }}>
                                    {isLoading ? 'Signing in...' : 'Sign In to Portal'}
                                </button>

                                <button type="button" onClick={() => {
                                    enterGuestMode();
                                    navigate('/student/dashboard');
                                }} style={{
                                    width: '100%',
                                    height: '48px',
                                    fontSize: '0.95rem',
                                    marginTop: '0.75rem',
                                    border: '2px solid rgba(0, 0, 0, 0.1)',
                                    background: 'transparent',
                                    borderRadius: '14px',
                                    color: '#64748b',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '0.5rem'
                                }}
                                onMouseEnter={(e) => { e.target.style.borderColor = '#f43f5e'; e.target.style.color = '#f43f5e'; }}
                                onMouseLeave={(e) => { e.target.style.borderColor = 'rgba(0,0,0,0.1)'; e.target.style.color = '#64748b'; }}
                                >
                                    👀 Visit as Guest
                                </button>

                                <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                                    <Link to="/register" style={{ color: '#f43f5e', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                        <span>🎓</span> Create Account
                                    </Link>
                                    <Link to="/forgot-password" style={{ color: '#64748b', fontWeight: 500 }}>
                                        Forgot Password?
                                    </Link>
                                </div>

                                <div style={{ textAlign: 'center', marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                                    <Link to="https://youtube.com/playlist?list=PL1SjBm_IpzGMHY6QSRiJPvXHw5XGCLEgO&si=dAQ_nVZtelNa5_yW" style={{ fontSize: '0.875rem', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                                        <span>ℹ️</span> Need help? Watch Tutorials
                                    </Link>
                                </div>
                            </form>
                        </div>

                        {/* Right Side - Top Performers (Podium Style from Student Panel) */}
                        <div className="animate-slide-up stagger-2">
                            <div className="card-premium-3d" data-theme="light" style={{
                                padding: '2rem',
                                border: '1px solid rgba(0, 0, 0, 0.08)',
                                background: 'rgba(255, 255, 255, 0.85)',
                                backdropFilter: 'blur(20px)',
                                WebkitBackdropFilter: 'blur(20px)',
                                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)'
                            }}>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    marginBottom: '0.5rem'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <div style={{
                                            width: '42px',
                                            height: '42px',
                                            background: 'rgba(244, 63, 94, 0.08)',
                                            borderRadius: '12px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '1.2rem'
                                        }}>🏆</div>
                                        <div>
                                            <h4 style={{
                                                fontSize: '1.2rem',
                                                color: '#1e293b',
                                                fontWeight: 700,
                                                margin: 0
                                            }}>
                                                Top Performers
                                            </h4>
                                            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>All Time Ranking</div>
                                        </div>
                                    </div>
                                    <span style={{
                                        background: 'rgba(6, 214, 160, 0.12)',
                                        color: '#059669',
                                        padding: '0.4rem 0.8rem',
                                        borderRadius: '20px',
                                        fontSize: '0.75rem',
                                        fontWeight: 700,
                                        letterSpacing: '0.5px'
                                    }}>LIVE</span>
                                </div>

                                {leaderboard.length > 0 ? (
                                    <div className="lb-list" style={{ marginTop: '0.5rem' }}>
                                        {leaderboard.map((entry, idx) => {
                                            const rankEmojis = { 1: '👑', 2: '🔥', 3: '⚡', 4: '💎', 5: '🌟' };
                                            return (
                                                <div key={entry.userId || idx} className="lb-row">
                                                    <span className="lb-row-rank">{entry.rank}</span>
                                                    <div className="lb-row-user">
                                                        {rankEmojis[entry.rank] ? (
                                                            <span className="lb-row-emoji">{rankEmojis[entry.rank]}</span>
                                                        ) : (
                                                            <div className="lb-row-avatar">
                                                                {entry.photo ? <img src={entry.photo} alt={entry.name} /> : <LuUser />}
                                                            </div>
                                                        )}
                                                        <div className="lb-row-user-info">
                                                            <span className="lb-row-name">{entry.name}</span>
                                                            <span className="lb-row-streak">🔥 {entry.streak || 0} day streak</span>
                                                        </div>
                                                    </div>
                                                    <span className="lb-row-val">{entry.correctMcqs?.toLocaleString()}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div style={{ textAlign: 'center', padding: '30px 10px', color: '#64748b', fontSize: '0.9rem' }}>
                                        No top performers yet. Be the first!
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Login
