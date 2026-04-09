import { useState, useEffect } from "react";
import Lottie from "lottie-react";
import { useNavigate, useLocation } from "react-router-dom";
import { Toast } from "../components/Toast";
import "../index.css";
import animationOTP from "../utils/otp.json";
import { resendOtp,checkOtp } from "../services/otp.services";
import { getCollege } from "../services/collegelist.services";

export function LoginOtp() {
  const defaultFilter = {
    loading: false,
    eyeStatus: false,
    error: {
      message: "",
      status: false,
    },
    info: {
      message: "",
      status: false,
    }
  };



  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [collegeData , setCollegeData] = useState(null);
  const [optValue , setOptValue] = useState('');

  const [filter, setFilter] = useState(defaultFilter);

  const [time, setTime] = useState({
    count: Number(localStorage.getItem('ime') || '360'),
    status: true
  });
  const [showbtn, setShowbtn] = useState(false);
  let timer = null;

  useEffect(() => {
    getSingleCollege();

    setFilter({
      ...defaultFilter,
      info: {
        message: `OTP is sent to your registered email`,
        status: true,
      }
    });
  }, []);

  // useEffect(() => {
  //   if (filter.show) {
  //     const timer = setInterval(() => {
  //       setFilter((prev) => ({
  //         ...prev,
  //         show: false,
  //       }));
  //     }, 5000);
  //     return () => clearInterval(timer);
  //   }
  // }, [filter.show]);

  const getSingleCollege = async () => {
    const path = location.pathname.split("/");
    const name = path[path.length-3];
    try {
      const response = await getCollege(name);
      setCollegeData(response.data);
    }catch(e) {
      console.log(e);
    }
  }

  useEffect(() => {
    if(!time.status) {
      return clearTimer;
    }
    if (time.count <= 0) {
      setShowbtn(true);
      return;
    }
    timer = setInterval(() => {
      localStorage.setItem('time' , String(time.count));
      setTime((prev) => ({...prev, count: prev.count - 1}));
    }, 1000);
    return () => clearInterval(timer);
  }, [time]);

  function clearTimer() {
    clearInterval(timer);
  }
 
  function handleOptChanage(e) {
    setOptValue(e.target.value);
  }

  function onClose() {
    setFilter({
      ...filter,
      error: {
        message: "",
        status: false,
      },
      info: {
        message: "",
        status: false,
      },
    });
  }

  function formatTime(seconds) {
    let min = Math.floor(seconds / 60);
    let sec = seconds % 60;
    return `${min}:${sec < 10 ? "0" : ""}${sec}`;
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    setTime({
      count: time.count,
      status: false
    });
    setFilter({
      ...filter,
      loading: true
    });
    try {
      const path = location.pathname.split("/");
      const id = path[path.length-1];
      const type = path[path.length-2];
      const queryparamters = new URLSearchParams(location.search);
      const response = await checkOtp(optValue, id , type , collegeData._id, queryparamters.get('remember'));
      if(response.status) {
        // navigate(collegeData.college_erp_domain_url, {replace: true});
        window.location.href = collegeData.college_erp_domain_url+`${type === 'student' ? 's' : type === 'teacher' ? 't' : 'a'}?token=${response.token}`;
        return ;
      }else {
        setFilter({
        ...filter,
        error: {
          message: `Invalid Opt! Try Again`,
          status: true
        }
      });
      }
    setTime({
      count: time.count,
      status: true
    });
    setFilter({
      ...filter,
      loading: false
    });
      
    }catch(e) {
      console.log(e);
      setFilter({
        ...filter,
        error: {
          message: "Error in Resending the Opt",
          status: false,
        }
      });
    }
  }

  async function handleResend() {
    if (!showbtn) return;
    setShowbtn(false);
    try {
      const response = await resendOtp(user.id , user.type , collegeData._id);
      setTime(20);
      setFilter({
        ...filter,
        info: {
          message: `OTP resent to ${user?.email}`,
          status: true
        }
      });
    }catch(e) {
      console.log(e);
      setFilter({
        ...filter,
        error: {
          message: "Error in Resending the Opt",
          status: false,
        }
      });
    }
  }

  return (
    <div className="font-body text-slate-600 min-h-screen bg-linear-to-br from-brand-600/80 via-white to-brand-600/20 selection:bg-brand-100 selection:text-brand-900 antialiased">

      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-125 h-125 bg-brand-100/30 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-125 h-125 bg-brand-200/20 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 flex flex-col lg:flex-row min-h-screen items-center justify-center lg:justify-end overflow-hidden p-6 md:p-12 lg:p-0 lg:gap-x-20 lg:pr-12 xl:pr-24">

        <div className="relative hidden lg:flex flex-1 min-w-0 items-center justify-center">
          <div className="absolute w-[250%] h-62.5 bg-linear-to-r from-transparent via-brand-600/40 to-transparent blur-2xl opacity-40 animate-soft-light pointer-events-none"></div>
          <div className="w-full max-w-2xl p-4 h-180">
            <Lottie animationData={animationOTP} loop={true} />
          </div>
         </div>

        <div className="relative flex flex-col content-center justify-center w-full max-w-md shrink-0">

          <div className="mb-10 text-center lg:text-left">
            <h1 className="relative inline-block overflow-hidden font-heading font-bold text-3xl text-blue-700 mb-2.5 pb-2 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.75 after:bg-linear-to-r after:from-transparent after:via-[#1957dd] after:to-transparent after:animate-underline-move">
              Welcome Back
            </h1>
            <p className="text-slate-500 mt-2">
              OTP is sent to your registered email <br />
              {/* <span className="font-semibold text-slate-700">{user?.email}</span> */}
            </p>
          </div>

          <div className="mb-3">
            {filter.info.status && (
              <Toast
                message={filter.info.message}
                type='info'
                onClose={onClose}
              />
            )}
            {filter.error.status && (
              <Toast
                message={filter.error.message}
                type='error'
                onClose={onClose}
              />
            )}
          </div>

          <form className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5" htmlFor="otp">
                Enter OTP
              </label>
              <div className="relative group shadow-sm transition-all focus-within:ring-[3px] focus-within:ring-brand-500/18 rounded-xl bg-white">
                <input
                  id="otp"
                  type="text"
                  required
                  placeholder="Enter OTP"
                  value={optValue}
                  onChange={handleOptChanage}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-800 placeholder-slate-400 text-sm transition-all hover:border-slate-300 focus:outline-none focus:border-brand-500 bg-transparent"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                disabled={!showbtn}
                onClick={handleResend}
                className={`text-sm font-medium transition-colors ${showbtn ? "cursor-pointer text-brand-600 hover:text-brand-700" : "text-slate-400 cursor-not-allowed"
                  }`}
              >
                Resend OTP
              </button>

              {!showbtn && (
                <p className={`text-sm ${time.count <= 10 && time.count > 0 ? "text-red-500 font-semibold" : "text-slate-500"}`}>
                  Time Remaining: {formatTime(time.count)}
                </p>
              )}
            </div>

            <button
              type="submit"
              onClick = {handleFormSubmit}
              className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-linear-to-r from-brand-600 to-brand-500 text-white text-sm font-heading font-semibold hover:from-brand-700 hover:to-brand-600 transition-all active:scale-95 shadow-lg shadow-brand-200 ${showbtn || optValue===null || optValue.trim() === '' ? 'cursor-not-allowed opacity-40' : "cursor-pointer"}`} disabled={showbtn || showbtn || optValue===null || optValue.trim() === ''}
            >
              Verify
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}