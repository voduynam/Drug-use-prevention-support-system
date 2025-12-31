import axiosInstance from '../utils/axiosInstance';

export const getBlogs = async () => {
  const res = await axiosInstance.get('/blog');
  return res.data;
};

export const getBlogById = async (id) => {
  const res = await axiosInstance.get(`/blog/${id}`);
  return res.data;
}; 