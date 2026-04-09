import { api_cms } from "./api";

export const getCollegesList = async () => {
  try {
    const response = await api_cms.get('/college/');
    return response;
  }catch(e) {
    console.log(e);
    return null;
  }
}

export const getCollege = async (name) => {
  try {
    const response = await api_cms.get(`/college/name/${name}`);
    return response;
  }catch(e) {
    console.log(e);
    return null;
  }
}
