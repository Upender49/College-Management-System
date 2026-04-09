import {api_cms} from './api.js';

export const verifyUserWithMail = async (data) => {
  try {
    console.log(data);
    let response = null;
    if(data.type === 'student') {
      response = await api_cms.post(`/student/${data.college}/login` , data);
    }else if(data.type === 'teacher') {
    
      response = await api_cms.post(`/teacher/${data.college}/login` , data);
    }else {
      response = await api_cms.post(`/admin/${data.college}/login`, data);
    }
    return response.data;
  }catch(e) {
    console.log(e);
    return null;
  }
}