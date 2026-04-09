import { api_cms } from "./api";

export const checkOtp = async (otp , id, type, college, rememeber) => {
  console.log(otp , id, type, college);
  try {
    let response = null;
    if(type === 'student') {
      response = await api_cms.post(`/student/${college}/loginOtp` , {otp, id,rememeber});
    }else if(type === 'admin') {
      response = await api_cms.post(`/admin/${college}/loginOtp` , {otp, id,rememeber});
    }else {
      response = await api_cms.post(`/teacher/${college}/loginOtp` , {otp, id,rememeber});
    }
    return {
      status: response.data.status,
      token : response.data.token
    };
  }catch(e) {
    console.log(e);
    return {
      status: false,
      token : null
    };
  }
} 


export const resendOtp = async (id, type, college) => {
  try {
    // let response = null;
    // if(type === 'student') {
    //   response = await api_cms.post('/student/resendOtp' , {id, college});
    // }else if(type === 'admin') {
    //   response = await api_cms.post('/admin/resendOtp' , {id, college});
    // }else {
    //   response = await api_cms.post('/teacher/resendOtp' , {id, college});
    // }
    return "yes";
  }catch(e) {
    console.log(e);
    return null;
  }
} 

export const removeOtp = async (id, type, college) => {
  try {
    // let response = null;
    // if(type === 'student') {
    //   response = await api_cms.post('/student/removeOtp' , {id, college});
    // }else if(type === 'admin') {
    //   response = await api_cms.post('/admin/removeOtp' , {id, college});
    // }else {
    //   response = await api_cms.post('/teacher/removeOtp' , {id, college});
    // }
    return "yes";
  }catch(e) {
    console.log(e);
    return null;
  }
} 