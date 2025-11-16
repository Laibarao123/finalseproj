
// import React, { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import { motion } from "framer-motion";
// import { Loader2, CheckCircle2, XCircle } from "lucide-react";

// const JoinQuiz = () => {
//   const navigate = useNavigate();
//   const [roomCode, setRoomCode] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState(false);

//   // ✅ Fetch userId from localStorage or fallback (for testing)
//   const user = JSON.parse(localStorage.getItem("user"));
//   const userId = user?._id || "6721f97ce16b6c404b913a14"; // fallback for testing

//   // ✅ Auto-fill from URL if "?code=" present
//   useEffect(() => {
//     const params = new URLSearchParams(window.location.search);
//     const code = params.get("code");
//     if (code) setRoomCode(code.toUpperCase());
//   }, []);

//   // ✅ Handle Join Quiz
//   const handleJoinQuiz = async () => {
//     if (!roomCode || roomCode.length < 4) {
//       setError("Please enter a valid quiz code!");
//       return;
//     }

//     setError("");
//     setLoading(true);
//     setSuccess(false);

//     try {
//       const response = await fetch(
//         `http://localhost:4000/api/rooms/join/${roomCode}`,
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({ userId }), // ✅ send real MongoDB ObjectId
//         }
//       );

//       const data = await response.json();

//       if (response.ok && data.success) {
//         setSuccess(true);
//         setLoading(false);

//         // ✅ Redirect after small delay
//         setTimeout(() => {
//           navigate(`/QuizRoomPlayerView/${data.room.quiz._id}`, {
//             state: { room: data.room },
//           });
//         }, 1000);
//       } else {
//         setError(data.message || "Unable to join this quiz room.");
//         setLoading(false);
//       }
//     } catch (err) {
//       console.error("Join quiz error:", err);
//       setError("Unable to connect to the server. Please try again later.");
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen relative flex items-center justify-center bg-gradient-to-br from-purple-50 to-purple-200 overflow-hidden">
//       <div className="absolute -left-32 -top-28 w-96 h-96 rounded-full bg-purple-300 opacity-30 filter blur-3xl transform rotate-45" />
//       <div className="absolute -right-28 -bottom-24 w-80 h-80 rounded-full bg-pink-300 opacity-25 filter blur-2xl" />
//       <div className="absolute inset-0 bg-white/30 backdrop-blur-md" />

//       <motion.div
//         initial={{ opacity: 0, y: 8 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ duration: 0.45 }}
//         className="relative w-full max-w-3xl p-10 md:p-14 rounded-2xl bg-white/90 shadow-2xl border border-purple-100"
//       >
//         <div className="flex flex-col md:flex-row gap-8 items-stretch">
//           <div className="flex-1 flex items-center justify-center">
//             <div className="w-full max-w-lg">
//               <label className="block text-sm font-medium text-gray-600 mb-3">
//                 Quiz Code
//               </label>
//               <input
//                 type="text"
//                 placeholder="e.g. ABC123"
//                 value={roomCode}
//                 onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
//                 className="w-full rounded-xl border border-purple-200 bg-white/80 px-6 py-5 text-2xl tracking-widest text-center outline-none focus:ring-4 focus:ring-purple-200 transition placeholder:uppercase placeholder:tracking-widest"
//                 autoComplete="off"
//               />

//               <div className="mt-4 min-h-[1.25rem]">
//                 {error && (
//                   <div className="flex items-center gap-2 text-red-600 text-sm">
//                     <XCircle className="w-4 h-4" /> <span>{error}</span>
//                   </div>
//                 )}
//                 {success && (
//                   <div className="flex items-center gap-2 text-green-700 text-sm">
//                     <CheckCircle2 className="w-4 h-4" />{" "}
//                     <span>Joined successfully! Redirecting...</span>
//                   </div>
//                 )}
//               </div>

//               <button
//                 onClick={handleJoinQuiz}
//                 disabled={loading}
//                 className={`mt-6 w-full rounded-xl py-4 flex items-center justify-center gap-3 text-lg font-semibold text-white transition ${
//                   loading
//                     ? "bg-purple-400 cursor-not-allowed opacity-80"
//                     : "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700"
//                 } shadow-lg`}
//               >
//                 {loading ? (
//                   <>
//                     <Loader2 className="w-5 h-5 animate-spin" />{" "}
//                     <span>Joining...</span>
//                   </>
//                 ) : (
//                   "Join Quiz"
//                 )}
//               </button>

//               <div className="mt-5 text-xs text-gray-500 text-center">
//                 Share this code with friends — they can join from any device.
//               </div>
//             </div>
//           </div>
//         </div>
//       </motion.div>
//     </div>
//   );
// };

// export default JoinQuiz;

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2, CheckCircle2, XCircle, KeyRound, Users } from "lucide-react";

const JoinQuiz = () => {
  const navigate = useNavigate();
  const [roomCode, setRoomCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const user = JSON.parse(localStorage.getItem("user"));
  const userId = user?._id || "6721f97ce16b6c404b913a14";

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    if (code) setRoomCode(code.toUpperCase());
  }, []);

  const handleJoinQuiz = async () => {
    if (!roomCode || roomCode.length < 4) {
      setError("Please enter a valid quiz code!");
      return;
    }

    setError("");
    setLoading(true);
    setSuccess(false);

    try {
      const response = await fetch(
        `http://localhost:4000/api/rooms/join/${roomCode}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId }),
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccess(true);
        setLoading(false);

        setTimeout(() => {
          navigate(`/QuizRoomPlayerView/${data.room.quiz._id}`, {
            state: { room: data.room },
          });
        }, 1000);
      } else {
        setError(data.message || "Unable to join this quiz room.");
        setLoading(false);
      }
    } catch (err) {
      console.error("Join quiz error:", err);
      setError("Unable to connect to the server. Please try again later.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-100 via-pink-100 to-indigo-100 relative overflow-hidden">
      {/* ✨ Animated background shapes */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-pulse"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-pulse delay-300"></div>
      <div className="absolute inset-0 bg-white/30 backdrop-blur-lg"></div>

      {/* ✨ Main Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-3xl bg-white/60 backdrop-blur-xl shadow-2xl border border-purple-200 rounded-3xl p-10 md:p-14 text-center"
      >
        {/* Header */}
        <motion.h1
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl font-extrabold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent"
        >
          Join a Quiz Room
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-gray-600 mt-3 mb-8"
        >
          Enter your secret room code below to join the fun!
        </motion.p>

        {/* Input Field */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="flex items-center w-full md:w-3/4 lg:w-2/3 bg-white/80 border border-purple-200 rounded-2xl px-6 py-4 shadow-inner">
            <KeyRound className="text-purple-500 w-5 h-5 mr-3" />
            <input
              type="text"
              placeholder="e.g. ABC123"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              className="w-full text-center text-2xl font-semibold tracking-widest bg-transparent outline-none placeholder:uppercase placeholder:tracking-widest text-gray-700"
              autoComplete="off"
            />
          </div>

          {/* Feedback */}
          <div className="min-h-[1.5rem] mt-1">
            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-center gap-2 text-red-600 text-sm"
              >
                <XCircle className="w-4 h-4" /> {error}
              </motion.div>
            )}
            {success && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-center gap-2 text-green-700 text-sm"
              >
                <CheckCircle2 className="w-4 h-4" /> Joined successfully! Redirecting...
              </motion.div>
            )}
          </div>

          {/* Button */}
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleJoinQuiz}
            disabled={loading}
            className={`mt-3 w-full md:w-3/4 lg:w-2/3 py-4 rounded-2xl text-lg font-semibold text-white shadow-lg transition-all duration-300 ${
              loading
                ? "bg-purple-400 cursor-not-allowed"
                : "bg-gradient-to-r from-purple-600 via-pink-500 to-indigo-600 hover:shadow-xl"
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin inline mr-2" />
                Joining...
              </>
            ) : (
              "Join Quiz"
            )}
          </motion.button>
        </motion.div>

        {/* Bottom Info */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-xs text-gray-500 flex items-center justify-center gap-2"
        >
          <Users className="w-4 h-4 text-purple-500" />
          Share your quiz code with friends — they can join from anywhere 💜
        </motion.div>
      </motion.div>
    </div>
  );
};

export default JoinQuiz;
