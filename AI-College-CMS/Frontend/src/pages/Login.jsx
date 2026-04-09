import { Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";
import Lottie from "lottie-react";
import "../index.css";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Toast } from "../components/Toast";
import animationLogin from "../utils/login.json";
import { getCollege } from "../services/collegelist.services";
import {verifyUserWithMail} from '../services/user.services'
// import collegeList from '../utils/colleges.json';

export function Login() {
  const location = useLocation();
  const navigate = useNavigate();
  const [collegeData, setCollegeData] = useState(null);

  const defaultUser = {
    email: "",
    password: "",
    remember: false,
    type: 'student'
  };

  const defaultFilter = {
    loading: false,
    eyeStatus: false,
    error: {
      message: "",
      status: false,
    },
  };


  const [user, setUser] = useState(defaultUser);
  const [filter, setFilter] = useState(defaultFilter);

  function verify() {
    if (user.email !== "" && user.password !== "") return true;
    else return false;
  }

  useEffect(() => {
    checkCollege();
  }, []);

  async function checkCollege() {
    if (location.pathname.endsWith("/login")) {
      navigate('/college', {
        state: {
          toast: true
        }
      });
    } else {
      const path = location.pathname.split("/");
      const name = path[path.length - 1];
      try {
        const response = await getCollege(name);
        console.log(response);
        setCollegeData(response.data);
      } catch (e) {
        setFilter({
          ...filter,
          error: {
            message: "Error in loading college",
            status: true,
          },
        });
        navigate('/college', {
          state: {
            toast: true
          }
        });
      } finally {
        setFilter({
          ...filter,
          loading: false
        });
      }
    }
  }

  function handleEmailChange(e) {
    setUser({
      ...user,
      email: e.target.value,
    });
  }

  function handlePasswordChange(e) {
    setUser({
      ...user,
      password: e.target.value,
    });
  }

  function handleTypeChange(e) {
    setUser({
      ...user,
      type: e.target.value,
    });
  }

  function handleRememberMeChange(e) {
    setUser({
      ...user,
      remember: e.target.checked,
    });
  }

  function handleEyeStatusClick() {
    setFilter({
      ...filter,
      eyeStatus: !filter.eyeStatus,
    });
  }

  function onClose() {
    setFilter({
      ...filter,
      error: {
        message: "",
        status: false,
      },
    });
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    setFilter({
      ...filter,
      loading: true,
    });

    if (verify()) {
      const data = {
        email: user.email,
        password: user.password,
        remember: user.remember,
        type: user.type
      };
      try {
        const response = await verifyUserWithMail({ college: collegeData._id, ...data});
        console.log(response);
        if (response) {
          navigate(`/login/otp/${collegeData.uniqueName}/${user.type}/${response.id}?remember=${data.remember}`);
        } else {
          setFilter({
            ...filter,
            loading: false,
            error: {
              message: "Invalid Credentials",
              status: true,
            },
          });
        }
      } catch (e) {
        console.log(e);
        setFilter({
          ...filter,
          loading: false,
          error: {
            message: "Server Problem! Try Again Later.",
            status: true,
          },
        });
      }

    } else {
      setFilter({
        ...filter,
        loading: false,
        error: {
          message: "Fill all the fields",
          status: true,
        },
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
          <div className="absolute w-[250%] h-62.5 bg-linear-to-br from-transparent via-brand-600/40 to-transparent blur-2xl opacity-40 animate-soft-light pointer-events-none"></div>
          <div className="w-full flex items-center max-w-3xl py-3  h-130">
            <Lottie animationData={animationLogin} loop={true} />
          </div>
        </div>

        <div className="relative flex flex-col content-center justify-center w-full max-w-md shrink-0">

          <div className="flex items-center gap-2 text-center mb-2.5 pb-2 lg:text-left">
            {collegeData && (
              <img
                src={collegeData.logo?.file_url}
                alt="College image"
                className="w-15 h-15"
              />
            )}

            <h1 className="relative inline-block overflow-hidden font-heading font-bold text-3xl text-blue-700">
              Welcome Back to <u>{collegeData && collegeData.name}</u>
            </h1>

          </div>
          <p className="text-slate-500">Provide credentials to login</p>
          <div className="mb-3">
            {filter.error.status && (
              <Toast
                message={filter.error.message}
                type="error"
                onClose={onClose}
              />
            )}
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-6">

            {/* User Type Dropdown */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5" htmlFor="type">
                User Type
              </label>
              <select
                id="type"
                required
                value={user.type}
                onChange={handleTypeChange}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-800 text-sm transition-all hover:border-slate-300 focus:outline-none focus:border-brand-500 focus:ring-[3px] focus:ring-brand-500/18 bg-white cursor-pointer"
              >
                <option value="" disabled>
                  Select user type
                </option>
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5" htmlFor="email">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                required
                placeholder="Enter your email"
                value={user.email}
                onChange={handleEmailChange}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-800 placeholder-slate-400 text-sm transition-all hover:border-slate-300 focus:outline-none focus:border-brand-500 focus:ring-[3px] focus:ring-brand-500/18 bg-white"
              />
            </div>

            {/* Password */}
            <div>
              <div className="flex justify-between mb-1.5">
                <label className="text-sm font-semibold text-slate-700" htmlFor="password">
                  Password
                </label>
              </div>

              <div className="relative group shadow-sm transition-all focus-within:ring-[3px] focus-within:ring-brand-500/18 rounded-xl bg-white">
                <input
                  type={filter.eyeStatus ? "text" : "password"}
                  id="password"
                  required
                  placeholder="Enter your password"
                  value={user.password}
                  onChange={handlePasswordChange}
                  className="w-full px-4 py-3 pr-12 rounded-xl border border-slate-200 text-slate-800 placeholder-slate-400 text-sm transition-all hover:border-slate-300 focus:outline-none focus:border-brand-500 bg-transparent"
                />

                <button
                  type="button"
                  onClick={handleEyeStatusClick}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
                >
                  {filter.eyeStatus ? <Eye size={20} /> : <EyeOff size={20} />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  id="remember"
                  checked={user.remember}
                  onChange={handleRememberMeChange}
                  className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 transition-all cursor-pointer"
                />
                <span className="text-sm text-slate-500 group-hover:text-slate-700 transition-colors">
                  Remember a Month
                </span>
              </label>

              <Link
                to="#"
                className="text-sm font-medium text-brand-600 hover:text-brand-700 transition-colors"
              >
                Forgot Password?
              </Link>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={filter.loading}
              className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-linear-to-br from-brand-600 to-brand-500 text-white text-sm font-heading font-semibold hover:from-brand-700 hover:to-brand-600 transition-all active:scale-95 shadow-lg shadow-brand-200 ${filter.loading ? "opacity-70 cursor-not-allowed" : ""
                }`}
            >
              {filter.loading ? (
                <span>Loading...</span>
              ) : (
                <>
                  <span>Get OTP</span>
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                    />
                  </svg>
                </>
              )}
            </button>

          </form>

        </div>
      </div>
    </div>
  );
}