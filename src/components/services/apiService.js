import axiosInstance from "./config/axiosInstance";


export const fetchData = async(endpoint)=>{


const response =
await axiosInstance.get(endpoint);


return response.data;


}