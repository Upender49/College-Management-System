import { api_cms } from "./api";

export const registerCollege = async (payload) => {
  try {
    const response = await api_cms.post('/register', payload);
    return {
      status: true,
      data: response.data
    };
  } catch (error) {
    console.error(error);
    return {
      status: false,
      error: error.response?.data?.message || error.message || 'Something went wrong.'
    };
  }
};
