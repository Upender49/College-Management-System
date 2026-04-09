import { api_cms } from "./api";

export const uploadFile = async (formData) => {
  try {
    const response = await api_cms.post(`/uploads/college/register/time`, formData);
    console.log(response.data);
    return {
      status: true,
      upload: response.data.upload
    }
  } catch (e) {
    console.log(e);
    return {
      status: false,
      upload: null
    }
  }
}

export const deleteFile = async (id) => {
  try {
    const response = await api_cms.delete(`/uploads/college/register/time/${id}`);
    if (response.data.status) {
      return {
        status: true
      }
    } else {
      return {
        status: false
      }
    }

  } catch (e) {
    console.log(e);
    return {
      status: false,
    }
  }
}